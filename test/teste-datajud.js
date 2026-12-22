// Datajud, sem rede: número CNJ, leitura da chave na wiki e releitura após 401. Número fictício.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-datajud-'));
process.env.HOME = process.env.USERPROFILE = casa;
delete process.env.DATAJUD_APIKEY;
const L = require('../server/datajud-lib');
const { ferramentas } = require('../server/datajud');
const rodar = (n, a) => ferramentas.find(f => f.name === n).run(a);

const base = '0000001' + '2026' + '8' + '22' + '0001';
const dd = String(98n - (BigInt('0000001' + '2026' + '822' + '0001' + '00') % 97n)).padStart(2, '0');
const numero = base.slice(0, 7) + dd + base.slice(7);
const nova = 'N'.repeat(40) + '==';

(async () => {
  assert.strictEqual(L.aliasDoNumero(L.normalizarCnj(numero)), 'tjro');
  assert.strictEqual(L.extrairChave(`Authorization: APIKey <!-- -->[Chave]<!-- --> APIKey <strong>${nova}</strong>`), nova);
  const usadas = [];
  global.fetch = async (url, o) => {
    if (url === L.WIKI_CHAVE) return new Response(`Authorization: APIKey <strong>${nova}</strong>`, { status: 200 });
    usadas.push(o.headers.Authorization);
    return o.headers.Authorization === `APIKey ${nova}`
      ? new Response(JSON.stringify({ hits: { total: { value: 0 }, hits: [] } }), { status: 200 })
      : new Response('', { status: 401 });
  };
  const saida = await rodar('consultar_processo_datajud', { numero });
  assert.strictEqual(usadas.length, 2);
  assert.ok(!saida.includes('NÃO REALIZADA'), saida);
  assert.match(await rodar('diagnostico_datajud', {}), /relida da wiki/);
  assert.match(await rodar('consultar_processo_datajud', { numero: '123' }), /ENTRADA RECUSADA/);
  console.log('datajud ok');
})().catch(e => { console.error(e); process.exit(1); });
