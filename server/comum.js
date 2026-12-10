'use strict';
// Servidor MCP mínimo (stdio, JSON-RPC por linha), sem dependências.
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const RAIZ_SKILL = path.join(__dirname, '..', 'skill');
const pastaSkill = nome => path.join(RAIZ_SKILL, nome);

function arquivos(dir, prefixo = '') {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefixo + e.name;
    if (e.isDirectory()) { if (rel !== 'scripts') out.push(...arquivos(path.join(dir, e.name), rel + '/')); }
    else if (e.name.endsWith('.md')) out.push(rel);
  }
  return out.sort();
}

// Lê o método de uma das três partes (mapa-de-caso, segundo-cerebro, retorica-juridica).
function lerMetodo(skill, arquivo, preambulo) {
  const dir = pastaSkill(skill);
  const nome = arquivo || 'SKILL.md';
  const lista = arquivos(dir);
  if (!lista.includes(nome)) throw new Error(`Arquivo inexistente: ${nome}. Disponíveis: ${lista.join(', ')}`);
  const texto = fs.readFileSync(path.join(dir, nome), 'utf8');
  if (nome !== 'SKILL.md') return texto;
  const extras = lista.filter(f => f !== 'SKILL.md');
  return `${preambulo ? preambulo + '\n\n---\n\n' : ''}${texto}${extras.length ? `\n\n---\nArquivos complementares (peça pelo nome em "arquivo"): ${extras.join(', ')}` : ''}`;
}

// posResposta(nome, texto) pode acrescentar um aviso (ex.: versão nova) ao texto devolvido.
function servir({ nome, versao, instrucoes, ferramentas, prompts = [], posResposta = (n, t) => t, aoErro = () => {} }) {
  const enviar = m => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', async linha => {
    let m;
    try { m = JSON.parse(linha); } catch { return enviar({ id: null, error: { code: -32700, message: 'JSON inválido' } }); }
    if (!m || m.id === undefined || !m.method) return; // notificações e respostas
    const ok = result => enviar({ id: m.id, result });
    const erro = (code, message) => enviar({ id: m.id, error: { code, message } });
    const p = m.params || {};
    switch (m.method) {
      case 'initialize':
        return ok({ protocolVersion: p.protocolVersion || '2025-06-18', capabilities: { tools: {}, prompts: {} }, serverInfo: { name: nome, version: versao }, instructions: instrucoes });
      case 'ping': return ok({});
      case 'tools/list':
        return ok({ tools: ferramentas.map(({ name, description, inputSchema, annotations }) => ({ name, description, inputSchema, annotations })) });
      case 'tools/call': {
        const f = ferramentas.find(x => x.name === p.name);
        if (!f) return erro(-32602, `Ferramenta desconhecida: ${p.name}`);
        try { return ok({ content: [{ type: 'text', text: posResposta(f.name, await f.run(p.arguments || {})) }] }); }
        catch (e) { aoErro(f.name, e); return ok({ isError: true, content: [{ type: 'text', text: e.message }] }); }
      }
      case 'prompts/list': return ok({ prompts: prompts.map(({ name, description }) => ({ name, description })) });
      case 'prompts/get': {
        const pr = prompts.find(x => x.name === p.name);
        if (!pr) return erro(-32602, 'Prompt desconhecido');
        return ok({ messages: [{ role: 'user', content: { type: 'text', text: pr.text() } }] });
      }
      default: return erro(-32601, `Método não suportado: ${m.method}`);
    }
  });
}

module.exports = { servir, lerMetodo, arquivos, pastaSkill };
