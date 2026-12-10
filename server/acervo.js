'use strict';
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { lerMetodo: lerParte, pastaSkill } = require('./comum');
const SKILL = pastaSkill('segundo-cerebro');
const lerMetodo = (a, p) => lerParte('segundo-cerebro', a, p);

const PASTAS = ['teses', 'precedentes', 'casos'];
const PREAMBULO = '';

function base() {
  const b = (process.env.PASTA_ACERVO || '').trim();
  if (!b || b.includes('${')) throw new Error('[ACERVO NÃO CONFIGURADO] O acervo é opcional e ainda não tem pasta. Para usar: Configurações > Extensões > Método Jurídico > Pasta do acervo (uma pasta vazia, só para isso). Sem ele, o mapa e a retórica funcionam normalmente.');
  if (!fs.existsSync(b) || !fs.statSync(b).isDirectory()) throw new Error(`[ACERVO NÃO ACESSÍVEL] A pasta não existe ou não está disponível: ${b}`);
  return fs.realpathSync(b);
}

// Só .md dentro do acervo: indice.md ou teses/, precedentes/, casos/.
function alvo(rel) {
  const b = base();
  const partes = String(rel || '').replace(/\\/g, '/').split('/');
  // No Windows, CON, NUL, COM1... são dispositivos, e nome terminado em ponto ou espaço é reescrito pelo sistema.
  const reservado = s => /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(s) || /[. ]$/.test(s) || /[<>"|?*]/.test(s);
  const valido = partes.every(s => s && s !== '.' && s !== '..' && !s.startsWith('.') && !s.includes(':') && !reservado(s))
    && partes[partes.length - 1].endsWith('.md')
    && ((partes.length === 1 && partes[0] === 'indice.md') || (partes.length > 1 && PASTAS.includes(partes[0])));
  if (!valido) throw new Error(`Caminho recusado: "${rel}". Use indice.md ou teses/, precedentes/, casos/ + nome.md`);
  const destino = path.join(b, ...partes);
  let atual = b;
  for (const s of partes) { // atalho (symlink) poderia apontar para fora do acervo
    atual = path.join(atual, s);
    let st; try { st = fs.lstatSync(atual); } catch { break; }
    if (st.isSymbolicLink()) throw new Error(`Caminho recusado: "${rel}" passa por um atalho.`);
  }
  return destino;
}

function notas() {
  const b = base();
  const out = [];
  const andar = rel => {
    let itens; try { itens = fs.readdirSync(path.join(b, rel), { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
    for (const e of itens) {
      if (e.name.startsWith('.')) continue;
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) andar(r); else if (e.isFile() && e.name.endsWith('.md')) out.push(r);
    }
  };
  PASTAS.forEach(andar);
  return out.sort();
}

function listar() {
  const idx = path.join(base(), 'indice.md');
  const indice = fs.existsSync(idx) ? fs.readFileSync(alvo('indice.md'), 'utf8') : '(sem indice.md — use criar_esqueleto_acervo, com OK do advogado)';
  const n = notas();
  return `# indice.md\n${indice}\n\n# Notas no disco (${n.length})\n${n.join('\n') || 'nenhuma'}`;
}

const dobrar = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function buscar({ termos }) {
  const t = dobrar(String(termos || '')).split(/\s+/).filter(Boolean);
  if (!t.length) throw new Error('Informe "termos".');
  const achados = notas().filter(r => { const c = dobrar(r + '\n' + fs.readFileSync(alvo(r), 'utf8')); return t.every(x => c.includes(x)); });
  return achados.length ? achados.join('\n') : 'Nenhuma nota com todas essas palavras. A busca casa palavras, não sentido: confira também listar_acervo.';
}

function salvar({ caminho, conteudo, substituir }) {
  const destino = alvo(caminho);
  if (typeof conteudo !== 'string' || !conteudo.trim()) throw new Error('Conteúdo vazio: nada gravado.');
  const existe = fs.existsSync(destino);
  if (existe && !substituir) throw new Error(`Já existe: ${caminho}. Leia a nota e, se for para substituir, repita com substituir=true.`);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  let copia = '';
  if (existe) {
    const bak = `${destino}.bak-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    fs.copyFileSync(destino, bak, fs.constants.COPYFILE_EXCL);
    copia = ` Versão anterior guardada em ${path.basename(bak)}.`;
  }
  fs.writeFileSync(destino, conteudo, 'utf8');
  return `Gravado: ${caminho}.${copia}${caminho === 'indice.md' ? '' : ' Atualize a linha correspondente no indice.md.'}`;
}

function criarEsqueleto() {
  const b = base();
  PASTAS.forEach(p => fs.mkdirSync(path.join(b, p), { recursive: true }));
  const idx = path.join(b, 'indice.md');
  try { fs.writeFileSync(idx, '# Índice do acervo\n\n## Teses\n\n## Precedentes\n\n## Casos\n', { flag: 'wx' }); }
  catch (e) { if (e.code !== 'EEXIST') throw e; }
  return `Esqueleto pronto em ${b} (nada existente foi alterado).`;
}

function conferir() {
  const b = base();
  const script = path.join(SKILL, 'scripts', 'lint.py');
  const tentar = cmds => new Promise((ok, falha) => {
    const [cmd, ...resto] = cmds;
    if (!cmd) return falha(new Error('[LINT NÃO REALIZADO] Python 3 não encontrado neste computador. Instale em python.org (no Windows, marque "Add python.exe to PATH") e feche e abra o Claude. O acervo não foi conferido: isso não quer dizer que esteja em ordem.'));
    execFile(cmd, ['-B', script, '--base', b], { timeout: 60000, maxBuffer: 5e6, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }, (e, out, err) => {
      // Windows sem Python: 'python3' é um atalho da Microsoft Store que sai com 9009 e a frase "was not found".
      const atalhoVazio = e && !out.trim() && /was not found|n[aã]o foi encontrad|Microsoft Store/i.test(String(err));
      if (e && (e.code === 'ENOENT' || e.code === 'EACCES' || e.code === 9009 || atalhoVazio)) return tentar(resto).then(ok, falha);
      if (out.trim() && (!e || typeof e.code === 'number')) return ok(out);
      falha(new Error(`[LINT NÃO REALIZADO] ${(err || (e && e.message) || 'sem saída').slice(0, 2000)}`));
    });
  });
  return tentar(['python3', 'python', 'py']);
}

const obj = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const str = description => ({ type: 'string', description });
const leitura = { readOnlyHint: true, openWorldHint: false };
const escrita = d => ({ readOnlyHint: false, destructiveHint: d, openWorldHint: false });

module.exports = {
  instrucao: 'Antes de pesquisar uma tese, ou quando pedirem para guardar tese/precedente, use o acervo (ferramentas listar_acervo, buscar_no_acervo; se responder [ACERVO NÃO CONFIGURADO], siga sem ele); leia ler_metodo_acervo antes de gravar. Nunca grave sem confirmação do advogado.',
  ferramentas: [
    { name: 'ler_metodo_acervo', description: 'Regras do segundo cérebro jurídico: o que consultar antes de pesquisar, quando e como depositar tese, precedente e caso. Leia antes de gravar.', inputSchema: obj({ arquivo: str('Opcional') }), annotations: leitura, run: a => lerMetodo(a.arquivo, PREAMBULO) },
    { name: 'listar_acervo', description: 'Índice e lista de notas. Use ANTES de pesquisar jurisprudência ("já usei essa tese?").', inputSchema: obj(), annotations: leitura, run: listar },
    { name: 'ler_nota', description: 'Lê uma nota do acervo.', inputSchema: obj({ caminho: str('Ex.: teses/atraso-de-obra.md') }, ['caminho']), annotations: leitura, run: a => fs.readFileSync(alvo(a.caminho), 'utf8') },
    { name: 'buscar_no_acervo', description: 'Notas que contêm todas as palavras (ignora acento).', inputSchema: obj({ termos: str('Palavras') }, ['termos']), annotations: leitura, run: buscar },
    { name: 'salvar_nota', description: 'Grava nota (só após confirmação do advogado). Precedente só se verificado; não substitui sem substituir=true.', inputSchema: obj({ caminho: str('indice.md ou teses|precedentes|casos/nome.md'), conteudo: str('Markdown completo'), substituir: { type: 'boolean' } }, ['caminho', 'conteudo']), annotations: escrita(true), run: salvar },
    { name: 'criar_esqueleto_acervo', description: 'Cria indice.md, teses/, precedentes/ e casos/ na pasta escolhida, sem sobrescrever. Só com OK do advogado.', inputSchema: obj(), annotations: escrita(false), run: criarEsqueleto },
    { name: 'conferir_acervo', description: 'Lint: verificações vencidas, referências quebradas, notas fora do índice. Só quando o usuário pedir. Requer Python 3.', inputSchema: obj(), annotations: leitura, run: conferir },
  ],
  prompts: [{ name: 'segundo_cerebro', description: 'Consultar ou alimentar o acervo de teses', text: () => lerMetodo(null, PREAMBULO) + '\n\nMostre o que já há no meu acervo e pergunte o que quero consultar ou guardar.' }],
};
