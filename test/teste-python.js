'use strict';
// print_documento: se um Python não tem as bibliotecas (saída 3), tenta o próximo.
if (process.platform === 'win32') { console.log('teste-python: pulado no Windows'); process.exit(0); }
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { rodar } = require('../server/print');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'py falsos '));
const falso = (nome, corpo) => {
  const f = path.join(tmp, nome);
  fs.writeFileSync(f, `#!/bin/sh\n${corpo}\n`, { mode: 0o755 });
  return f;
};
const semLib = falso('sem-lib', 'echo "[PRINT NÃO REALIZADO] Faltam as bibliotecas"; exit 3');
const bom = falso('bom', 'echo "print gerado"');
const ausente = path.join(tmp, 'nao-existe');

(async () => {
  assert.strictEqual(await rodar([], [semLib, bom]), 'print gerado');
  await assert.rejects(rodar([], [semLib, ausente]), /Faltam as bibliotecas/);
  await assert.rejects(rodar([], [ausente]), /Python 3 não encontrado/);
  console.log('teste-python: OK');
})().catch(e => { console.error(e); process.exit(1); });
