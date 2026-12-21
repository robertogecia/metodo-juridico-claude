'use strict';
// Arquivo JSON local do usuário, até 40 entradas (as mais recentes por `em`), escrita atômica.
// Se o disco falhar, vale a memória desta execução: a ferramenta nunca deixa de responder por causa disso.
const fs = require('fs');
const os = require('os');
const path = require('path');
const PASTA_DADOS = process.env.METODO_JURIDICO_DADOS || path.join(os.homedir(), '.metodo-juridico');

function armazem(nome, maximo = 40) {
  const arquivo = path.join(PASTA_DADOS, nome);
  let mem = null;
  const carregar = () => {
    if (mem) return mem;
    try { mem = new Map(Object.entries(JSON.parse(fs.readFileSync(arquivo, 'utf8')))); } catch { mem = new Map(); }
    return mem;
  };
  const gravar = () => {
    try {
      mem = new Map([...mem.entries()].sort((a, b) => String(a[1].em).localeCompare(String(b[1].em))).slice(-maximo));
      fs.mkdirSync(PASTA_DADOS, { recursive: true });
      const tmp = arquivo + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(mem)));
      fs.renameSync(tmp, arquivo);
      return true;
    } catch { return false; }
  };
  return { arquivo, carregar, gravar };
}

module.exports = { armazem };
