#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Conferência mecânica da parte de retórica do Método Jurídico.

Lê o texto da minuta pela entrada padrão e aplica as regras de lint_peca.py.
Na extensão, travessão e seção padrão de cabimento são preferência de estilo
(aviso), não erro. Uso:  python3 conferir.py [--recurso-excepcional] < minuta.md
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lint_peca as L  # noqa: E402


def conferir(texto, recurso_excepcional=False):
    rel = L.Relatorio()
    L._check_injecao_texto(texto, rel)
    L._check_caixa_alta(texto, rel)
    L._check_negrito_italico_combinados_md(texto, rel)
    n_negrito = sum(len(re.findall(r"\S+", t)) for t in L._RE_BOLD_MD.findall(texto))
    L._check_densidade_negrito(texto, n_negrito, rel)
    L._check_frases_longas(texto, rel)
    L._check_paragrafos_longos(texto, rel)
    L._check_vagueza_factual(texto, rel)
    L._check_valor_so_no_meio(texto, rel)
    n = len(L._RE_TRAVESSAO.findall(texto))
    if n:
        rel.avisos.append(
            "travessão usado %d vez(es): preferência de estilo do método é "
            "vírgula, ponto ou parênteses. Ignore se o advogado usa travessão." % n)
    if not recurso_excepcional:
        achados = [m.group(0).strip() for m in L._RE_CABIMENTO.finditer(texto)]
        if achados:
            rel.avisos.append(
                "seção padrão de cabimento/tempestividade/prequestionamento (%s): "
                "confirme com o advogado se o recurso exige o tópico; em recurso "
                "especial ou extraordinário, passe recurso_excepcional." % "; ".join(achados))
    return rel


def main():
    texto = sys.stdin.buffer.read().decode("utf-8", errors="replace")
    rel = conferir(texto, "--recurso-excepcional" in sys.argv[1:])
    saida = rel.texto().replace("Lint de formato", "Conferência mecânica")
    sys.stdout.buffer.write((saida + "\n").encode("utf-8"))


if __name__ == "__main__":
    main()
