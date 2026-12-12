'use strict';
const path = require('path');
const { execFile } = require('child_process');
const { lerMetodo, pastaSkill } = require('./comum');
const SKILL = pastaSkill('retorica-juridica');

const LIMITE = 400000; // caracteres por conferência

function conferir(texto, recursoExcepcional) {
  if (typeof texto !== 'string' || !texto.trim()) throw new Error('Passe em "texto" a minuta a conferir (texto puro ou markdown).');
  if (texto.length > LIMITE) throw new Error(`[CONFERÊNCIA NÃO REALIZADA] Texto com ${texto.length} caracteres; o limite é ${LIMITE}. Divida a minuta em partes.`);
  const script = path.join(SKILL, 'scripts', 'conferir.py');
  const args = ['-B', script].concat(recursoExcepcional ? ['--recurso-excepcional'] : []);
  const tentar = cmds => new Promise((ok, falha) => {
    const [cmd, ...resto] = cmds;
    if (!cmd) return falha(new Error('[CONFERÊNCIA NÃO REALIZADA] Python 3 não encontrado neste computador. Instale em python.org (no Windows, marque "Add python.exe to PATH") e feche e abra o Claude. O texto não foi conferido: isso não quer dizer que esteja em ordem.'));
    const filho = execFile(cmd, args, { timeout: 60000, maxBuffer: 5e6, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }, (e, out, err) => {
      // Windows sem Python: 'python3' é um atalho da Microsoft Store que sai com 9009 e a frase "was not found".
      const atalhoVazio = e && !String(out).trim() && /was not found|n[aã]o foi encontrad|Microsoft Store/i.test(String(err));
      if (e && (e.code === 'ENOENT' || e.code === 'EACCES' || e.code === 9009 || atalhoVazio)) return tentar(resto).then(ok, falha);
      if (!e && String(out).trim()) return ok(out + '\nEsta conferência cobre só regra fixa sobre o texto recebido. Não enxerga formatação de Word nem substitui a leitura, seção por seção, do método.');
      falha(new Error(`[CONFERÊNCIA NÃO REALIZADA] ${(String(err) || (e && e.message) || 'sem saída').slice(0, 2000)}`));
    });
    filho.stdin.on('error', () => {});
    filho.stdin.end(texto, 'utf8');
  });
  return tentar(['python3', 'python', 'py']);
}

module.exports = {
  instrucao: 'Ao redigir, reescrever ou melhorar a fundamentação de peça processual (inicial, contestação, réplica, recurso, contrarrazões, parecer, memorial), ou ao auditar a peça adversária, chame ler_metodo_retorica e siga o método. Ele decide COMO redigir, nunca fato, tese ou pedido: isso é do advogado. Antes de entregar a minuta, passe o texto a conferir_redacao. Nunca cite jurisprudência de memória.',
  ferramentas: [{
    name: 'ler_metodo_retorica',
    description: 'Método de redação persuasiva de peça jurídica: estrutura clássica, ordem dos argumentos, narrativa, ancoragem, enquadramento, pathos comedido, refutação de falácias, formato para leitura seletiva e por IA, clareza e coesão, hierarquia de argumentos, jurisprudência do próprio julgador, atrito calibrado e peça lida por IA (resumo, perda de dado, precedente sem margem para distorção; abra references/leitura-por-ia.md). Chame ANTES de redigir ou reescrever a fundamentação de qualquer peça, ou para auditar a peça adversária. Sem parâmetro devolve o método; "arquivo" abre um guia de aprofundamento.',
    inputSchema: { type: 'object', properties: { arquivo: { type: 'string', description: 'Ex.: references/leitura-por-ia.md, references/refutacao-falacias.md, references/escrita-persuasiva-formato.md, references/pathos-comedido.md, references/vieses-cognitivos.md' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
    run: a => lerMetodo('retorica-juridica', a.arquivo, ''),
  }, {
    name: 'conferir_redacao',
    description: 'Conferência mecânica da minuta, por regra fixa. ERRO: CAIXA ALTA para ênfase, negrito combinado com itálico, caractere invisível ou bidirecional, comentário HTML, estilo de ocultação e frase dirigida a IA. Aviso: frase ou parágrafo longo, negrito em excesso, quantificador vago de fato sem número, valor em R$ que aparece só no meio de peça longa, travessão, seção padrão de cabimento/tempestividade/prequestionamento. Recebe o texto (puro ou markdown); não lê arquivo nem formatação de Word. Exige Python 3; sem ele responde [CONFERÊNCIA NÃO REALIZADA], que nunca significa texto em ordem. Não avalia a qualidade do argumento.',
    inputSchema: {
      type: 'object',
      properties: {
        texto: { type: 'string', description: 'A minuta, inteira, em texto puro ou markdown' },
        recurso_excepcional: { type: 'boolean', description: 'true se a peça é recurso especial ou extraordinário (não avisa de seção de cabimento, tempestividade e prequestionamento)' },
      },
      required: ['texto'], additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
    run: a => conferir(a.texto, a.recurso_excepcional === true),
  }],
  prompts: [{
    name: 'retorica_juridica',
    description: 'Redigir a fundamentação com o método de retórica jurídica',
    text: () => 'Use ler_metodo_retorica e aplique o método à peça desta conversa. Antes de redigir, confirme comigo a tese, os pedidos e a prova de cada fato. Ao final, passe a minuta por conferir_redacao e me mostre o resultado.',
  }],
};
