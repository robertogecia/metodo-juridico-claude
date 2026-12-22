#!/bin/sh
# Roda todos os testes. Sem rede. Use PY=python no Windows, se não houver python3.
set -e
cd "$(dirname "$0")/.."
PY="${PY:-python3}"
node test/teste-grafo.js
node test/teste-conferencia.js
node test/teste-coerencia.js
node test/teste-python.js
node test/teste-datajud.js
"$PY" test/acervo-lint/rodar.py
"$PY" -B skill/retorica-juridica/scripts/lint_peca.py --selftest
"$PY" test/teste-print.py
"$PY" test/teste-servidor.py
"$PY" test/teste-pacote.py
