#!/usr/bin/env python3
"""Print de documento com um PDF fictício digitalizado (gerado na hora). Sem rede.
Sem Tesseract ou sem as bibliotecas, confere só que a ferramenta diz o que falta.
"""
import pathlib, subprocess, sys, tempfile

R = pathlib.Path(__file__).resolve().parent.parent
S = R / "skill" / "print-documento" / "scripts" / "print_documento.py"
tmp = pathlib.Path(tempfile.mkdtemp()) / "caso com espaço"
tmp.mkdir()
FRASE = "O devedor pagara a quantia de R$ 48.350,00 ate o dia 15/03/2025 sob pena de multa."

def rodar(*extra):
    return subprocess.run([sys.executable, "-B", str(S), "--pdf", str(tmp / "doc.pdf"), "--pagina", "1", "--id", "id. 1",
                           "--trecho", FRASE, *extra], capture_output=True, text=True, encoding="utf-8")

def confere(cond, rotulo, r):
    print(("ok   " if cond else "FALHA ") + rotulo)
    if not cond:
        print(r.stdout, r.stderr)
        sys.exit(1)

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    r = rodar()
    confere(r.returncode == 3 and "pip install" in r.stdout, "sem bibliotecas: diz o que instalar", r)
    sys.exit(0)

# página A4 a 200 dpi com texto de ~11 pt, salva como PDF só de imagem
img = Image.new("RGB", (1654, 2339), "white")
d = ImageDraw.Draw(img)
fonte = ImageFont.load_default(size=30)
d.text((150, 300), "O devedor pagara a quantia de R$ 48.350,00 ate o dia 15/03/2025", font=fonte, fill="black")
d.text((150, 340), "sob pena de multa.", font=fonte, fill="black")
Image.init()  # registra o JPEG usado pelo gravador de PDF
img.save(tmp / "doc.pdf", resolution=200)

r = rodar("--transcricao", FRASE)
if r.returncode == 3:
    confere("Tesseract" in r.stdout or "pip install" in r.stdout, "sem programa: diz o que instalar", r)
    sys.exit(0)
confere(r.returncode == 0 and list((tmp / "prints").glob("*.png")) and "48.350,00" in r.stdout, "print gerado ao lado do PDF", r)
r = rodar("--transcricao", FRASE.replace("48.350", "43.350"))
confere(r.returncode == 2 and "[TRAVA]" in r.stdout, "número trocado trava", r)
r = rodar()
confere(r.returncode == 0 and "O devedor pagara a quantia de R$ 48.350,00 ate o dia 15/03/2025" in r.stdout, "transcrição da OCR sai na ordem de leitura", r)
