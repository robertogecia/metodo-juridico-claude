#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Print de um trecho de documento (PDF) para colar na peça, com a transcrição
visível. Roda no computador do advogado: pypdfium2 (render e texto), Pillow
(recorte) e Tesseract com português (OCR). Nada sai da máquina.

O print nunca anda sozinho: a ferramenta de IA do tribunal pode não ler imagem
ou ler errado. Por isso a transcrição vai logo abaixo, à vista (nunca camada de
texto escondida). Confere o corpo em que o texto sai numa página A4 com 15 cm
de área útil (mínimo 9 pt) e compara, por OCR, os números do recorte com os da
transcrição.

Saída: 0 = ok; 2 = trava (ilegível ou número que não bate); 3 = falta programa;
4 = trecho ou página não encontrados; 1 = erro de uso.

Copyright (c) 2026 Roberto Grécia Bessa. Todos os direitos reservados.
"""
import argparse
import difflib
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata

for _f in (sys.stdout, sys.stderr):
    try:
        _f.reconfigure(encoding="utf-8")
    except Exception:
        pass


def falhar(codigo, msg):
    print("[PRINT NÃO REALIZADO] " + msg)
    sys.exit(codigo)


try:
    import pypdfium2 as pdfium
    import pypdfium2.raw as pdfium_c
    import PIL  # noqa: F401
except ImportError:
    falhar(3, "Faltam as bibliotecas do print. No Terminal (ou Prompt de Comando) rode: "
              f'"{sys.executable}" -m pip install pypdfium2 pillow')


def achar_tesseract():
    candidatos = [shutil.which("tesseract"), "/opt/homebrew/bin/tesseract", "/usr/local/bin/tesseract",
                  r"C:\Program Files\Tesseract-OCR\tesseract.exe"]
    exe = next((c for c in candidatos if c and os.path.isfile(c)), None)
    if not exe:
        falhar(3, "Falta o Tesseract (programa de OCR). Mac: brew install tesseract tesseract-lang. "
                  "Windows: instale o Tesseract da UB Mannheim marcando o idioma Portuguese. "
                  "Linux: sudo apt install tesseract-ocr tesseract-ocr-por")
    r = subprocess.run([exe, "--list-langs"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if "por" not in (r.stdout + r.stderr).split():
        falhar(3, "O Tesseract está instalado sem o idioma português (por). Mac: brew install tesseract-lang. "
                  "Windows: rode o instalador de novo e marque Portuguese. Linux: sudo apt install tesseract-ocr-por")
    return exe


AREA_UTIL_PT = 8494 / 20.0  # largura útil da peça (twips do build_docx) em pt = 424,7
CORPO_MIN = 9.0     # abaixo disso o print fica ilegível impresso ou na tela do PJe
CORPO_ALVO = 11.0   # corpo da peça
CORPO_MAX = 12.5    # acima disso o print fica desproporcional: reduz a largura
DPI_MIN = 220       # resolução efetiva mínima na peça
LARGURA_MIN = 0.5   # nunca menor que metade da área útil


def normalizar(t):
    t = unicodedata.normalize("NFKD", t)
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()


def numeros(t):
    """Sequências com dígito (datas, valores, CPF, ids), sem pontuação.
    Ordinal (7ª, 2º) vira só o número: o OCR costuma ler "7ª" como "72"."""
    t = re.sub(r"(\d)\s*[ªº°]", r"\1 ", t)
    return sorted(re.sub(r"\D", "", m) for m in re.findall(r"\d[\d.,/\-]*\d|\d", t))


def _confere_numero(n, do_ocr):
    # "7" da transcrição contra "72"/"70" do OCR: ordinal mal lido
    return n in do_ocr or any(o in (n + "2", n + "0", n + "8") for o in do_ocr)


def ocr_tsv(png, psm=6):
    with tempfile.TemporaryDirectory() as d:
        base = os.path.join(d, "o")
        subprocess.run([achar_tesseract(), png, base, "-l", "por", "--psm", str(psm), "tsv"],
                       check=True, capture_output=True)
        linhas = open(base + ".tsv", encoding="utf-8").read().splitlines()
    cab = linhas[0].split("\t")
    out = []
    for l in linhas[1:]:
        c = dict(zip(cab, l.split("\t")))
        if c.get("text", "").strip() and float(c.get("conf", -1)) > 0:
            out.append(c)
    return out


def renderizar(pagina, dpi):
    return pagina.render(scale=dpi / 72.0).to_pil().convert("RGB")


def _camada_de_texto(pagina):
    """Palavras da camada de texto, com origem no canto superior esquerdo."""
    if pagina.get_rotation():
        return []  # página girada: vai por OCR, que enxerga o que se vê
    esq, _, _, topo = pagina.get_bbox()
    tp = pagina.get_textpage()
    palavras, atual = [], []

    def fechar():
        if atual:
            tams = sorted(a[5] for a in atual)
            palavras.append((min(a[0] for a in atual), min(a[1] for a in atual), max(a[2] for a in atual),
                             max(a[3] for a in atual), "".join(a[4] for a in atual), tams[len(tams) // 2]))
            atual.clear()

    for i in range(tp.count_chars()):
        c = chr(pdfium_c.FPDFText_GetUnicode(tp.raw, i))
        if c.isspace() or c == "\x00":
            fechar()
            continue
        x0, y0, x1, y1 = tp.get_charbox(i, loose=True)
        atual.append((x0 - esq, topo - y1, x1 - esq, topo - y0, c,
                      pdfium_c.FPDFText_GetFontSize(tp.raw, i)))
    fechar()
    return palavras


def palavras_da_pagina(pagina, dpi_ocr=300):
    """[(x0,y0,x1,y1,palavra,corpo_pt)] em pontos. Camada de texto ou OCR."""
    ws = _camada_de_texto(pagina)
    # corpo 1 pt é o texto de OCR embutido por alguns scanners: não mede nada
    if len(ws) >= 20 and sorted(w[5] for w in ws)[len(ws) // 2] >= 4:
        return ws, "camada de texto"
    z = dpi_ocr / 72.0
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "pg.png")
        renderizar(pagina, dpi_ocr).save(p)
        out = []
        for c in ocr_tsv(p, psm=3):
            x, y, w, h = (int(c[k]) / z for k in ("left", "top", "width", "height"))
            out.append((x, y, x + w, y + h, c["text"], None))
    return out, "OCR (documento digitalizado)"


class Rect:
    def __init__(self, x0, y0, x1, y1):
        self.x0, self.y0, self.x1, self.y1 = x0, y0, x1, y1

    @property
    def width(self):
        return max(0.0, self.x1 - self.x0)

    def area(self):
        return self.width * max(0.0, self.y1 - self.y0)

    def __and__(self, o):
        return Rect(max(self.x0, o.x0), max(self.y0, o.y0), min(self.x1, o.x1), min(self.y1, o.y1))


def achar_trecho(palavras, trecho):
    """Janela de TOKENS normalizados (não de palavras: "15/03/2025" e "7ª"
    viram vários tokens), devolvida como as palavras que ela toca."""
    alvo = normalizar(trecho).split()
    if not alvo:
        return None
    toks, dono = [], []
    for i, p in enumerate(palavras):
        for t in normalizar(p[4]).split():
            toks.append(t)
            dono.append(i)
    n = len(alvo)
    alvo_s = " ".join(alvo)
    melhor, ini_m = 0.0, None
    for i in range(0, max(1, len(toks) - n + 1)):
        r = difflib.SequenceMatcher(None, " ".join(toks[i:i + n]), alvo_s).ratio()
        if r > melhor:
            melhor, ini_m = r, i
    if ini_m is None or melhor < 0.75:
        return None
    idx = sorted(set(dono[ini_m:ini_m + n]))
    return [palavras[k] for k in idx], melhor


def corpo_do_texto(sel, origem):
    """Corpo (pt) do texto no documento de origem."""
    tams = sorted(p[5] for p in sel if p[5])
    if tams:
        return tams[len(tams) // 2], "camada de texto"
    alts = sorted(p[3] - p[1] for p in sel)
    # palavra com ascendente E descendente (a caixa mais alta da linha) mede
    # ~0,95 do corpo; a mediana pega palavra baixa ("em", "mora") e subestima
    return alts[int(len(alts) * 0.9)] / 0.95, "estimado pela altura das palavras (OCR)"


def ordem_de_leitura(ws):
    """Agrupa em linhas pela altura do meio da palavra e ordena cada linha da esquerda para a direita.
    Ordenar pelo topo embaralha: maiúscula e letra com haste começam mais alto que o resto da linha."""
    linhas = []
    for p in sorted(ws, key=lambda p: (p[1] + p[3]) / 2):
        meio = (p[1] + p[3]) / 2
        if linhas and meio - linhas[-1][0] <= 0.5 * max(p[3] - p[1], linhas[-1][1]):
            linhas[-1][2].append(p)
        else:
            linhas.append([meio, p[3] - p[1], [p]])
    return [p for _, _, ln in linhas for p in sorted(ln, key=lambda p: p[0])]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--pagina", type=int, required=True)
    ap.add_argument("--trecho")
    ap.add_argument("--caixa")
    ap.add_argument("--id", required=True, help='como aparece nos autos: "id. 123456789"')
    ap.add_argument("--saida", help="pasta; sem ela, \"prints\" ao lado do PDF")
    ap.add_argument("--transcricao")
    ap.add_argument("--margem", type=float, default=8.0)
    ap.add_argument("--forcar", action="store_true")
    a = ap.parse_args()
    if not a.trecho and not a.caixa:
        sys.exit("dê --trecho ou --caixa")

    if not os.path.isfile(a.pdf) or not a.pdf.lower().endswith(".pdf"):
        falhar(4, "não achei o PDF em %s" % a.pdf)
    doc = pdfium.PdfDocument(a.pdf)
    if not 1 <= a.pagina <= len(doc):
        falhar(4, "página %d fora do PDF (1 a %d)" % (a.pagina, len(doc)))
    pg = doc[a.pagina - 1]
    pag_l, pag_a = pg.get_size()
    a.saida = a.saida or os.path.join(os.path.dirname(os.path.abspath(a.pdf)), "prints")
    palavras, origem = palavras_da_pagina(pg)
    rel = {"origem_do_texto": origem, "avisos": [], "travas": []}

    sel = None
    if a.caixa:
        x0, y0, x1, y1 = (float(v) for v in a.caixa.split(","))
        rect = Rect(x0, y0, x1, y1)
    else:
        achado = achar_trecho(palavras, a.trecho)
        if not achado:
            falhar(4, "trecho não localizado na p. %d (busca em %s). Confira a página do PDF ou informe a caixa."
                   % (a.pagina, origem))
        sel, sim = achado
        rel["semelhanca_busca"] = round(sim, 3)
        rect = Rect(min(p[0] for p in sel), min(p[1] for p in sel),
                            max(p[2] for p in sel), max(p[3] for p in sel))
        # recorte por LINHAS inteiras: começa na margem esquerda da coluna e
        # vai até a direita das linhas tocadas, para não cortar palavra
        linhas = [p for p in palavras if p[1] < rect.y1 and p[3] > rect.y0]
        rect = Rect(min(p[0] for p in linhas), rect.y0, max(p[2] for p in linhas), rect.y1)
    rect = Rect(rect.x0 - a.margem, rect.y0 - a.margem, rect.x1 + a.margem, rect.y1 + a.margem) & Rect(0, 0, pag_l, pag_a)
    if rect.area() <= 0:
        falhar(4, "a caixa fica fora da página")

    # transcrição padrão = TODAS as palavras do recorte (linhas inteiras), na
    # ordem de leitura, não só as buscadas: é o que o juiz vê no print
    sel = [p for p in palavras if Rect(*p[:4]).area() > 0
           and (Rect(*p[:4]) & rect).area() >= 0.5 * Rect(*p[:4]).area()]
    sel = ordem_de_leitura(sel)
    texto_extraido = " ".join(p[4] for p in sel) if sel else ""
    corpo_origem, como = corpo_do_texto(sel, origem) if sel else (None, None)

    # ---- escala e legibilidade
    largura = 1.0
    if corpo_origem:
        corpo_na_peca = corpo_origem * AREA_UTIL_PT / rect.width
        if corpo_na_peca > CORPO_MAX:
            largura = max(LARGURA_MIN, CORPO_ALVO * rect.width / (corpo_origem * AREA_UTIL_PT))
            corpo_na_peca = corpo_origem * AREA_UTIL_PT * largura / rect.width
        rel["corpo_no_documento_pt"] = round(corpo_origem, 1)
        rel["corpo_do_documento_medido"] = como
        rel["corpo_no_print_na_peca_pt"] = round(corpo_na_peca, 1)
        if corpo_na_peca < CORPO_MIN:
            larg_max = corpo_origem * AREA_UTIL_PT / CORPO_MIN
            rel["travas"].append(
                "ILEGÍVEL NA ESCALA: o texto sairia com %.1f pt na peça (mínimo %.0f). O recorte tem "
                "%.0f pt de largura; para %.0f pt de corpo ele pode ter no máximo %.0f pt. Recorte só a "
                "coluna do trecho (--caixa) ou divida em dois prints."
                % (corpo_na_peca, CORPO_MIN, rect.width, CORPO_MIN, larg_max))
    else:
        rel["avisos"].append("sem texto no recorte (assinatura, carimbo, imagem): corpo não medido; "
                             "confira a legibilidade no PDF gerado")
    larg_pt = AREA_UTIL_PT * largura
    # dpi efetivo na peça = px / (larg_pt/72), com px = rect.width/72 * dpi_render
    dpi_render = max(300.0, DPI_MIN * larg_pt / rect.width)
    dpi_render = min(dpi_render, 600.0)
    z = dpi_render / 72.0
    os.makedirs(a.saida, exist_ok=True)
    rotulo = re.sub(r"\D", "", a.id) or "doc"
    base = os.path.join(a.saida, "print_%s_p%d" % (rotulo, a.pagina))
    png = base + ".png"
    pix = renderizar(pg, dpi_render).crop((int(rect.x0 * z), int(rect.y0 * z), int(rect.x1 * z), int(rect.y1 * z)))
    pix.save(png)
    rel["pixels"] = [pix.width, pix.height]
    rel["dpi_efetivo_na_peca"] = round(pix.width / (larg_pt / 72.0))
    rel["largura_na_peca"] = round(largura, 2)

    # ---- conferência por OCR do próprio recorte
    ocr = " ".join(c["text"] for c in ocr_tsv(png, psm=6))
    transcricao = (a.transcricao or texto_extraido).strip()
    if not a.transcricao:
        rel["avisos"].append("transcrição tirada da %s: o advogado confere palavra por palavra "
                             "contra o print antes de usar" % origem)
    if transcricao and ocr:
        sim = difflib.SequenceMatcher(None, normalizar(ocr), normalizar(transcricao)).ratio()
        rel["semelhanca_ocr_transcricao"] = round(sim, 3)
        n_ocr, n_tr = numeros(ocr), numeros(transcricao)
        faltam = [n for n in n_tr if not _confere_numero(n, n_ocr)]
        if faltam:
            rel["travas"].append("NÚMERO DA TRANSCRIÇÃO NÃO CONFERE com o OCR do print: %s. "
                                 "Releia no documento (data, valor, CPF, id.)." % ", ".join(faltam))
        sobram = [n for n in n_ocr if n not in n_tr and not any(o + d == n for o in n_tr for d in "208")]
        if sobram:
            rel["avisos"].append("número visível no print que a transcrição não traz: %s "
                                 "(pode ser só parte do recorte; confira)" % ", ".join(sobram))
        if sim < 0.85:
            rel["avisos"].append("transcrição e OCR do print diferem (%.0f%%): confira" % (sim * 100))
    elif not ocr:
        rel["avisos"].append("OCR do recorte vazio: confira a imagem")

    legenda = "Doc. %s, p. %d" % (a.id, a.pagina)
    texto = '%s\n\n"%s" (transcrição do trecho acima)\n' % (legenda, transcricao or "[TRANSCRIÇÃO PENDENTE]")
    with open(base + ".txt", "w", encoding="utf-8") as f:
        f.write(texto)

    print("Imagem do print: %s" % os.path.abspath(png))
    print("Legenda e transcrição (também em %s):\n\n%s" % (os.path.abspath(base + ".txt"), texto))
    if "corpo_no_print_na_peca_pt" in rel:
        print("Letra do print na peça: %s pt. Largura sugerida: %d%% da área de texto."
              % (rel["corpo_no_print_na_peca_pt"], round(largura * 100)))
    for t in rel["travas"]:
        print("[TRAVA] " + t)
    for t in rel["avisos"]:
        print("[aviso] " + t)
    if rel["travas"] and not a.forcar:
        print("NÃO use este print antes de resolver a trava.")
        sys.exit(2)


if __name__ == "__main__":
    main()
