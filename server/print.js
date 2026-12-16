'use strict';
// Print de trecho de documento (PDF), com transcrição visível. Recurso opcional: exige Python 3 e Tesseract.
const path = require('path');
const { execFile } = require('child_process');
const { pastaSkill } = require('./comum');
const SCRIPT = path.join(pastaSkill('print-documento'), 'scripts', 'print_documento.py');

const AJUDA_PYTHON = '[PRINT NÃO REALIZADO] Python 3 não encontrado neste computador. Instale em python.org (no Windows, marque "Add python.exe to PATH") e feche e abra o Claude.';

// Um computador pode ter vários Pythons e só um com as bibliotecas (saída 3 = faltam bibliotecas).
// No Mac, o Claude nem sempre enxerga /usr/local/bin e o Homebrew, por isso os caminhos completos no fim.
const PYTHONS = ['python3', 'python', 'py',
  ...(process.platform === 'darwin' ? ['/usr/local/bin/python3', '/opt/homebrew/bin/python3', '/Library/Frameworks/Python.framework/Versions/Current/bin/python3'] : [])];

function rodar(args, pythons = PYTHONS) {
  let semBibliotecas = null; // primeira mensagem de "faltam bibliotecas": vale se nenhum outro Python servir
  const tentar = cmds => new Promise((ok, falha) => {
    const [cmd, ...resto] = cmds;
    if (!cmd) return falha(new Error(semBibliotecas || AJUDA_PYTHON));
    execFile(cmd, ['-B', SCRIPT, ...args], { timeout: 240000, maxBuffer: 5e6, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }, (e, out, err) => {
      const saida = String(out).trim();
      const atalhoVazio = e && !saida && /was not found|n[aã]o foi encontrad|Microsoft Store/i.test(String(err));
      if (e && (e.code === 'ENOENT' || e.code === 'EACCES' || e.code === 9009 || atalhoVazio)) return tentar(resto).then(ok, falha);
      if (e && e.code === 3) { semBibliotecas = semBibliotecas || saida; return tentar(resto).then(ok, falha); }
      if (saida && (!e || e.code === 2)) return ok(saida); // 2 = gerou, mas com trava: o texto diz qual
      falha(new Error(saida || `[PRINT NÃO REALIZADO] ${(String(err) || (e && e.message) || 'sem saída').slice(0, 2000)}`));
    });
  });
  return tentar(pythons);
}

function fazer(a) {
  const exigir = (v, nome) => { if (typeof v !== 'string' || !v.trim()) throw new Error(`Passe "${nome}".`); return v.trim(); };
  const pdf = exigir(a.pdf, 'pdf');
  if (!path.isAbsolute(pdf)) throw new Error('Passe em "pdf" o caminho completo do arquivo no computador (ex.: C:\\Casos\\autos.pdf ou /Users/nome/Casos/autos.pdf).');
  if (!Number.isInteger(a.pagina) || a.pagina < 1) throw new Error('Passe em "pagina" o número da página do PDF, a partir de 1.');
  const id = exigir(a.id, 'id');
  const args = ['--pdf=' + pdf, '--pagina=' + a.pagina, '--id=' + id];
  if (a.trecho) args.push('--trecho=' + a.trecho);
  if (a.caixa) args.push('--caixa=' + a.caixa);
  if (!a.trecho && !a.caixa) throw new Error('Passe "trecho" (palavras que estão no documento) ou "caixa".');
  if (a.transcricao) args.push('--transcricao=' + a.transcricao);
  return rodar(args);
}

module.exports = {
  rodar,
  instrucao: 'Quando o advogado pedir um print (recorte) de documento para a peça, ou quando um documento for decisivo para o caso, ofereça print_documento: um ou dois por peça, nunca mais. Leia o documento inteiro antes (o anexo pode expor fato indesejado). O print nunca vai sozinho: cole na peça a imagem e, logo abaixo, a transcrição visível; nunca texto escondido. Se a resposta trouxer [TRAVA], não use o print. Transcrição tirada automaticamente é para o advogado conferir palavra por palavra.',
  ferramentas: [{
    name: 'print_documento',
    description: 'Recorta um trecho de um PDF do computador do advogado para colar na peça, com legenda e transcrição visível. Confere se a letra fica legível na página (mínimo 9 pt) e se os números da transcrição batem com o OCR do recorte. Grava o PNG e um .txt numa pasta "prints" ao lado do PDF. Tudo local, sem gastar crédito de OCR. Opcional: exige Python 3 com pypdfium2 e pillow, e o Tesseract com português; sem eles responde [PRINT NÃO REALIZADO] com o que instalar.',
    inputSchema: {
      type: 'object',
      properties: {
        pdf: { type: 'string', description: 'Caminho completo do PDF no computador' },
        pagina: { type: 'integer', minimum: 1, description: 'Página do PDF (não a numeração do tribunal)' },
        id: { type: 'string', description: 'Como o documento aparece nos autos, ex.: "id. 123456789" ou "fls. 45"' },
        trecho: { type: 'string', description: 'Palavras do trecho a recortar, como estão no documento' },
        caixa: { type: 'string', description: 'Opcional: x0,y0,x1,y1 em pontos, canto superior esquerdo (assinatura, carimbo, tabela)' },
        transcricao: { type: 'string', description: 'Opcional: transcrição já conferida pelo advogado' },
      },
      required: ['pdf', 'pagina', 'id'], additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    run: fazer,
  }],
  prompts: [],
};
