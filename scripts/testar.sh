#!/bin/sh
# Roda todos os testes. Sem rede.
set -e
cd "$(dirname "$0")/.."
node test/teste-grafo.js
python3 test/acervo-lint/rodar.py
python3 -B skill/retorica-juridica/scripts/lint_peca.py --selftest
python3 test/teste-servidor.py
