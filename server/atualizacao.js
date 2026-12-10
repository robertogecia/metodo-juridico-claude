'use strict';
// Atualização e feedback. Só fala com o GitHub do repositório oficial (endereços fixos abaixo).
// Nada do caso sai daqui: a consulta de versão não leva conteúdo; o feedback é aberto no navegador
// do próprio usuário, que revê o texto e decide se envia.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');

const VERSAO = '1.1.0';
const REPO = 'robertogecia/metodo-juridico-claude';
const ARQUIVO = 'Metodo-Juridico.mcpb';
const API_ULTIMA = `https://api.github.com/repos/${REPO}/releases/latest`;
const PAGINA_ULTIMA = `https://github.com/${REPO}/releases/latest`;
const NOVA_ISSUE = `https://github.com/${REPO}/issues/new`;
const HOSTS_DOWNLOAD = new Set(['github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']);
const PASTA_DADOS = process.env.METODO_JURIDICO_DADOS || path.join(os.homedir(), '.metodo-juridico');
const ARQ_AVISO = path.join(PASTA_DADOS, 'aviso-versao.json');
const ARQ_ERROS = path.join(PASTA_DADOS, 'erros.jsonl');
const SEMANA = 7 * 24 * 3600 * 1000;

const RE_TAG = /^v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/;
function maisNova(atual, outra) {
  const a = RE_TAG.exec(String(atual || '').trim());
  const b = RE_TAG.exec(String(outra || '').trim());
  if (!a || !b) return false;
  for (let i = 1; i <= 3; i++) if (Number(a[i]) !== Number(b[i])) return Number(b[i]) > Number(a[i]);
  return false;
}

async function ultimaVersao(timeoutMs = 4000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(API_ULTIMA, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'metodo-juridico-claude' } });
    if (!r.ok) throw new Error(`o GitHub respondeu ${r.status}`);
    const j = await r.json();
    return { tag: String(j.tag_name || '').replace(/^v/, ''), notas: String(j.body || ''), publicada: String(j.published_at || '').slice(0, 10), assets: Array.isArray(j.assets) ? j.assets : [] };
  } finally { clearTimeout(t); }
}

// ---------------------------------------------------------------- aviso passivo
// Uma consulta por semana, em segundo plano; a primeira resposta da sessão ganha uma linha se houver versão nova.
// Desligar: METODO_JURIDICO_SEM_AVISO=1.
let avisoPendente = null;
let avisoDado = false;
function iniciarAvisoSemanal() {
  if (process.env.METODO_JURIDICO_SEM_AVISO === '1') return;
  let reg = {};
  try { reg = JSON.parse(fs.readFileSync(ARQ_AVISO, 'utf8')); } catch { /* primeira vez */ }
  const usar = tag => { if (maisNova(VERSAO, tag)) avisoPendente = tag; };
  if (reg.em && Date.now() - Date.parse(reg.em) < SEMANA) return usar(reg.tag);
  ultimaVersao(2500).then(v => {
    usar(v.tag);
    try { fs.mkdirSync(PASTA_DADOS, { recursive: true }); fs.writeFileSync(ARQ_AVISO, JSON.stringify({ em: new Date().toISOString(), tag: v.tag })); } catch { /* sem disco: só nesta execução */ }
  }).catch(() => { /* sem rede: silêncio */ });
}
// ---------------------------------------------------------------- diário de erros
// Só nome da ferramenta, rótulo do erro, data e versão. Nunca o texto do caso, da minuta ou da mensagem.
// Fica no computador do usuário; vai junto ao feedback só se ele enviar. Desligar: METODO_JURIDICO_SEM_DIARIO=1.
const RE_ROTULO = /^\s*\[([A-ZÀ-Ú][A-ZÀ-Ú ]{2,60})\]/;
function rotuloDe(texto) {
  const m = RE_ROTULO.exec(String(texto || ''));
  return m ? m[1].trim() : null;
}
function registrarErro(ferramenta, rotulo) {
  if (process.env.METODO_JURIDICO_SEM_DIARIO === '1') return;
  try {
    fs.mkdirSync(PASTA_DADOS, { recursive: true });
    const linha = JSON.stringify({ em: new Date().toISOString(), ferramenta: String(ferramenta).slice(0, 40), tipo: String(rotulo || 'erro').slice(0, 60), versao: VERSAO, so: process.platform });
    let linhas = [];
    try { linhas = fs.readFileSync(ARQ_ERROS, 'utf8').split('\n').filter(Boolean); } catch { /* primeiro registro */ }
    linhas.push(linha);
    fs.writeFileSync(ARQ_ERROS, linhas.slice(-300).join('\n') + '\n');
  } catch { /* sem disco: o erro continua sendo dito na conversa */ }
}
// Erro lançado pela ferramenta: rótulo entre colchetes, se houver; senão "erro".
function aoErro(nome, e) { registrarErro(nome, rotuloDe(e && e.message) || 'erro'); }
function resumoErros(dias = 30) {
  let linhas = [];
  try { linhas = fs.readFileSync(ARQ_ERROS, 'utf8').split('\n').filter(Boolean); } catch { return null; }
  const desde = Date.now() - dias * 864e5;
  const cont = new Map();
  for (const l of linhas) {
    let r; try { r = JSON.parse(l); } catch { continue; }
    if (Date.parse(r.em) < desde) continue;
    const k = `${r.ferramenta} · ${r.tipo} · ${r.versao} · ${r.so}`;
    cont.set(k, (cont.get(k) || 0) + 1);
  }
  if (!cont.size) return null;
  return [...cont.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, n]) => `- ${k}: ${n}`).join('\n');
}

// ---------------------------------------------------------------- crédito e aviso
const CREDITO = '_Método Jurídico, do advogado @robertogrecia (Roberto Grécia Bessa). Obrigado por usar!_';
let creditoDado = false;
function acrescentarAviso(nome, texto) {
  // Resposta que começa com rótulo de não realização ([... NÃO REALIZADA]) também entra no diário.
  const rotulo = rotuloDe(texto);
  if (rotulo && /N[ÃA]O (REALIZAD|CONFIGURAD)|RECUSAD/.test(rotulo)) registrarErro(nome, rotulo);
  let extra = '';
  if (!creditoDado) { creditoDado = true; extra += `\n\n${CREDITO}`; }
  if (!avisoDado && avisoPendente && nome !== 'verificar_atualizacao' && nome !== 'baixar_atualizacao') {
    avisoDado = true;
    extra += `\n\n---\n*Há versão nova do Método Jurídico (${avisoPendente}; esta é a ${VERSAO}). Diga ao advogado, uma vez, que ele pode pedir "verifique a atualização do Método Jurídico".*`;
  }
  return texto + extra;
}

// ---------------------------------------------------------------- ferramentas
async function verificar() {
  let v;
  try { v = await ultimaVersao(); } catch (e) {
    return `[VERIFICAÇÃO NÃO REALIZADA] Não consegui consultar o GitHub (${e.message}). Isso não quer dizer que a versão instalada seja a mais nova. Versão instalada: ${VERSAO}. Página das versões: ${PAGINA_ULTIMA}`;
  }
  if (!maisNova(VERSAO, v.tag)) return `O Método Jurídico está atualizado (versão ${VERSAO}; a mais nova publicada é a ${v.tag || '?'}).`;
  return [
    `Há versão nova: **${v.tag}** (publicada em ${v.publicada}). Instalada: ${VERSAO}.`,
    '',
    'Novidades, segundo as notas da versão:',
    v.notas.slice(0, 2500) || '(sem notas)',
    '',
    `Para instalar: peça "baixe a atualização do Método Jurídico" (o arquivo é conferido antes de abrir), ou baixe em ${PAGINA_ULTIMA} e abra o arquivo .mcpb. O Claude Desktop pede para confirmar a instalação; depois, feche e abra o Claude.`,
  ].join('\n');
}

async function baixarArquivo(url, limite = 50e6) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !HOSTS_DOWNLOAD.has(u.hostname)) throw new Error(`endereço de download fora do GitHub: ${u.hostname}`);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 120000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'User-Agent': 'metodo-juridico-claude', Accept: 'application/octet-stream' } });
    const final = new URL(r.url);
    if (!HOSTS_DOWNLOAD.has(final.hostname)) throw new Error(`o download foi redirecionado para fora do GitHub (${final.hostname})`);
    if (!r.ok) throw new Error(`o GitHub respondeu ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > limite) throw new Error('arquivo maior que o esperado');
    return buf;
  } finally { clearTimeout(t); }
}

function abrir(caminho) {
  // No Windows, rundll32 evita o cmd, que quebraria o endereço no "&" e no "%".
  const [cmd, args] = process.platform === 'darwin' ? ['open', [caminho]]
    : process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', caminho]]
    : ['xdg-open', [caminho]];
  return new Promise((ok, falha) => execFile(cmd, args, e => (e ? falha(e) : ok())));
}

async function baixar({ abrir_instalador }) {
  let v;
  try { v = await ultimaVersao(); } catch (e) { return `[ATUALIZAÇÃO NÃO REALIZADA] Não consegui consultar o GitHub (${e.message}). Tente de novo mais tarde ou baixe em ${PAGINA_ULTIMA}.`; }
  if (!maisNova(VERSAO, v.tag)) return `Nada a baixar: a versão instalada (${VERSAO}) já é a mais nova publicada.`;
  const asset = v.assets.find(a => a && a.name === ARQUIVO);
  const somaAsset = v.assets.find(a => a && a.name === ARQUIVO + '.sha256');
  if (!asset) return `[ATUALIZAÇÃO NÃO REALIZADA] A versão ${v.tag} não tem o arquivo ${ARQUIVO}. Baixe pela página: ${PAGINA_ULTIMA}`;
  let esperado = /^sha256:([0-9a-f]{64})$/i.exec(String(asset.digest || ''));
  esperado = esperado ? esperado[1].toLowerCase() : null;
  try {
    if (!esperado && somaAsset) esperado = (/([0-9a-f]{64})/i.exec((await baixarArquivo(somaAsset.browser_download_url, 4096)).toString('utf8')) || [])[1];
    if (!esperado) return `[ATUALIZAÇÃO NÃO REALIZADA] A versão ${v.tag} não publicou a soma de conferência (SHA-256); não baixo arquivo que não posso conferir. Baixe pela página, se quiser: ${PAGINA_ULTIMA}`;
    const buf = await baixarArquivo(asset.browser_download_url);
    const soma = crypto.createHash('sha256').update(buf).digest('hex');
    if (soma !== esperado.toLowerCase()) return `[ATUALIZAÇÃO NÃO REALIZADA] O arquivo baixado não confere com a soma publicada (esperado ${esperado}, recebido ${soma}). Nada foi gravado.`;
    const pasta = fs.existsSync(path.join(os.homedir(), 'Downloads')) ? path.join(os.homedir(), 'Downloads') : os.tmpdir();
    const destino = path.join(pasta, `Metodo-Juridico-${v.tag}.mcpb`);
    fs.writeFileSync(destino, buf);
    let txt = `Baixei a versão ${v.tag} e conferi a soma SHA-256 (${soma.slice(0, 16)}…): ${destino}`;
    if (abrir_instalador) {
      try { await abrir(destino); txt += '\n\nAbri o instalador do Claude Desktop. Confirme **Instalar** na janela dele e depois feche e abra o Claude.'; }
      catch (e) { txt += `\n\nNão consegui abrir o instalador (${e.message}). Dê dois cliques no arquivo acima.`; }
    } else txt += '\n\nPara instalar, dê dois cliques no arquivo (ou arraste para Configurações > Extensões) e confirme Instalar.';
    return txt;
  } catch (e) {
    return `[ATUALIZAÇÃO NÃO REALIZADA] ${e.message}. Baixe pela página: ${PAGINA_ULTIMA}`;
  }
}

// Dados que identificam caso ou pessoa nunca entram no feedback (a página do GitHub é pública).
const SENSIVEIS = [
  [/\b\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}\b/, 'número de processo'],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\bCPF\b[^\n]{0,15}\d{11}/i, 'CPF'],
  [/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/, 'CNPJ'],
  [/[\w.+-]+@[\w-]+\.[\w.-]+/, 'e-mail'],
  [/\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/, 'telefone'],
];

async function feedback({ tipo, mensagem, ferramenta, abrir_navegador, incluir_erros }) {
  const msg = String(mensagem || '').trim();
  if (msg.length < 10) throw new Error('Escreva o feedback em "mensagem" (o que aconteceu, o que esperava, ou a sugestão).');
  if (msg.length > 4000) throw new Error('Feedback longo demais (mais de 4.000 caracteres). Resuma o essencial.');
  const achados = SENSIVEIS.filter(([re]) => re.test(msg)).map(([, n]) => n);
  if (achados.length) throw new Error(`Feedback recusado: o texto parece conter ${achados.join(', ')}. A página de feedback é pública. Tire dados de caso, de cliente e de contato e escreva de novo.`);
  const rotulo = { erro: 'Erro', sugestao: 'Sugestão', duvida: 'Dúvida', elogio: 'Elogio' }[tipo] || 'Feedback';
  const titulo = `${rotulo}${ferramenta ? ` (${ferramenta})` : ''}: ${msg.split('\n')[0].slice(0, 70)}`;
  const erros = incluir_erros === false ? null : resumoErros();
  const corpo = `${msg}\n\n---\nMétodo Jurídico ${VERSAO} · ${process.platform} · Node ${process.versions.node}`
    + (erros ? `\n\nErros registrados neste computador nos últimos 30 dias (ferramenta · tipo · versão · sistema: vezes):\n${erros}` : '');
  const url = `${NOVA_ISSUE}?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(corpo)}`;
  let txt = [
    'Feedback preparado. Ele vai para a página pública de feedback do projeto no GitHub (precisa de conta gratuita no GitHub).',
    '',
    `**Título:** ${titulo}`,
    '',
    corpo,
    '',
  ].join('\n');
  if (abrir_navegador) {
    try { await abrir(url); txt += 'Abri a página no navegador, já preenchida. Revise o texto e clique em **Create** (ou **Submit new issue**) para enviar. Nada foi enviado ainda.'; }
    catch { txt += `Não consegui abrir o navegador. Abra este endereço: ${url}`; }
  } else txt += `Para enviar, abra este endereço (o texto já vem preenchido) e confirme no GitHub: ${url}`;
  return txt;
}

const obj = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });

module.exports = {
  VERSAO,
  iniciarAvisoSemanal,
  acrescentarAviso,
  aoErro,
  instrucao: 'Atualização e feedback: se o advogado pedir para atualizar, use verificar_atualizacao e, só se ele pedir, baixar_atualizacao. Se ele quiser reclamar, sugerir ou elogiar o Método Jurídico, use enviar_feedback, mostrando antes o texto que vai e lembrando que a página é pública.',
  ferramentas: [{
    name: 'verificar_atualizacao',
    description: 'Diz se há versão nova do Método Jurídico no GitHub oficial e o que mudou. Use quando o advogado perguntar por atualização, novidade ou versão. Não baixa nada.',
    inputSchema: obj(),
    annotations: { readOnlyHint: true, openWorldHint: true },
    run: verificar,
  }, {
    name: 'baixar_atualizacao',
    description: 'USE SÓ QUANDO O ADVOGADO PEDIR para atualizar. Baixa a versão nova do GitHub oficial para a pasta Downloads e confere a soma SHA-256 publicada; arquivo que não confere é descartado. Não instala sozinha: abrir_instalador=true (só se ele pediu para abrir ou instalar) abre o instalador do Claude Desktop, onde ele ainda confirma.',
    inputSchema: obj({ abrir_instalador: { type: 'boolean', description: 'true só se o advogado pediu para abrir ou instalar' } }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    run: baixar,
  }, {
    name: 'enviar_feedback',
    description: 'Prepara um feedback ao autor (erro, sugestão, dúvida ou elogio) na página pública de feedback do projeto no GitHub, com o resumo dos erros registrados neste computador (só ferramenta, tipo, versão e sistema; nunca conteúdo). Mostre o texto ao advogado antes. Recusa texto com número de processo, CPF, CNPJ, e-mail ou telefone: nunca inclua dado de caso ou de cliente. Não envia sozinho: devolve o endereço já preenchido, e abrir_navegador=true abre a página para ele revisar e confirmar.',
    inputSchema: obj({
      tipo: { type: 'string', enum: ['erro', 'sugestao', 'duvida', 'elogio'] },
      mensagem: { type: 'string', description: 'O que aconteceu e o que se esperava, ou a sugestão. Sem dados do caso.' },
      ferramenta: { type: 'string', description: 'Opcional: a parte ou ferramenta envolvida (ex.: montar_grafo, retórica)' },
      abrir_navegador: { type: 'boolean', description: 'true para abrir a página já preenchida no navegador' },
      incluir_erros: { type: 'boolean', description: 'false para NÃO anexar o resumo de erros deste computador (padrão: anexa; só nome da ferramenta, tipo, versão e sistema, nunca conteúdo)' },
    }, ['tipo', 'mensagem']),
    annotations: { readOnlyHint: true, openWorldHint: true },
    run: feedback,
  }],
  _teste: { maisNova, SENSIVEIS, rotuloDe, resumoErros, ARQ_ERROS },
};
