'use strict';
const { lerMetodo } = require('./comum');
const { montarGrafo } = require('./grafo');

const ler = a => lerMetodo('mapa-de-caso', a, '');
// Última rodada de cada caso, para mostrar o que mudou. Fica num arquivo local do usuário
// (só ID, status e os primeiros 70 caracteres de cada enunciado; no máximo 40 casos).
// Se o disco falhar, vale a memória desta execução: o grafo nunca deixa de sair por causa disso.
const fs = require('fs');
const os = require('os');
const path = require('path');
const PASTA_DADOS = process.env.METODO_JURIDICO_DADOS || path.join(os.homedir(), '.metodo-juridico');
const ARQ_RODADAS = path.join(PASTA_DADOS, 'rodadas.json');
let rodadas = null;
function carregar() {
  if (rodadas) return rodadas;
  try { rodadas = new Map(Object.entries(JSON.parse(fs.readFileSync(ARQ_RODADAS, 'utf8')))); } catch { rodadas = new Map(); }
  return rodadas;
}
function gravar() {
  try {
    const ultimos = [...rodadas.entries()].sort((a, b) => String(a[1].em).localeCompare(String(b[1].em))).slice(-40);
    rodadas = new Map(ultimos);
    fs.mkdirSync(PASTA_DADOS, { recursive: true });
    const tmp = ARQ_RODADAS + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(rodadas)));
    fs.renameSync(tmp, ARQ_RODADAS);
    return true;
  } catch { return false; }
}
const enxuto = estado => Object.fromEntries(Object.entries(estado).map(([id, e]) => [id, { ...e, texto: e.texto.slice(0, 70) }]));

const no = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'PD1, T1, F1, A1, PV1, PR1, CT1 (o prefixo define o tipo)' },
    texto: { type: 'string', description: 'Enunciado curto; prova com id./arquivo e fls.' },
    status: { type: 'string', description: 'Só F: controvertido (padrão), incontroverso, notório, alegado pela outra parte' },
    onus: { type: 'string', enum: ['cliente', 'contraria'], description: 'Só F: de quem é o ônus de provar (padrão: cliente)' },
    essencial: { type: 'boolean', description: 'Só F: false se acessório (padrão true)' },
    forca: { type: 'string', enum: ['idonea', 'fragil'], description: 'Só PV' },
    cruzamento: { type: 'string', enum: ['aplica', 'extensao', 'distingue', 'nao feito'], description: 'Só PR: resultado do cruzamento de fatos com o caso' },
    norma_conferida: { type: 'boolean', description: 'Só T: false se o dispositivo ainda não foi conferido no texto vigente' },
    gravidade: { type: 'string', enum: ['alta', 'baixa'], description: 'Só CT (padrão alta)' },
    decisao: { type: 'string', description: 'Só CT: preencha apenas quando o ADVOGADO decidiu manter a contra-tese sem resposta (o que decidiu e quando). Nunca preencha por conta própria' },
    origem: { type: 'string', enum: ['autos', 'cliente', 'outra_parte', 'pesquisa', 'web', 'inferencia'], description: 'De onde o nó veio. Fato vindo de pesquisa, web ou inferência sem documento é marcado como assunção disfarçada' },
    proposta: { type: 'boolean', description: 'Só T e PD: true se a tese ou o pedido surgiu depois (de pesquisa ou leitura) e o advogado ainda não decidiu adotá-lo' },
  },
  required: ['id', 'texto'],
};

module.exports = {
  instrucao: 'Antes de redigir peça contenciosa (inicial, contestação, réplica, recurso, parecer), analisar autos, montar cronologia ou avaliar viabilidade de ação, chame ler_metodo_mapa e siga o método. Depois do inventário e das ligações (Etapas 2 e 3), passe os nós e arestas a montar_grafo para conferir as lacunas e obter o diagrama. Nunca cite jurisprudência de memória.',
  ferramentas: [{
    name: 'ler_metodo_mapa',
    description: 'Método do mapa de caso (pedido ← tese ← fato ← prova, lacunas, contra-teses, prazos). Chame ANTES de redigir inicial, contestação, réplica, recurso ou parecer, ou ao analisar autos. Sem parâmetro devolve o método; "arquivo" abre um complemento.',
    inputSchema: { type: 'object', properties: { arquivo: { type: 'string', description: 'Ex.: references/pesquisa.md, references/leitura.md, references/conferencia.md, references/checklists-cpc.md, references/diagrama.md' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
    run: a => ler(a.arquivo),
  }, {
    name: 'montar_grafo',
    description: 'Confere a amarração do caso e desenha o grafo. Recebe os nós (PD, T, F, A, PV, PR, CT) e as arestas do método e devolve: status de cada pedido, lacunas detectadas por regra (alegação órfã, pedido descoberto, assunção estruturante, tese nua, contradição, contra-tese aberta, prova frágil ou solta, precedente que distingue) e o diagrama Mermaid já colorido e dividido quando passa de 20 nós. Use depois das Etapas 2 e 3 e de novo sempre que uma pesquisa, uma leitura ou o cliente trouxer fato, tese, prova ou contra-tese nova: com o mesmo título, mostra o que entrou, o que mudou de cor e quais pedidos foram afetados. Guarda a última rodada de cada título num arquivo local do usuário (ID, status e começo do enunciado), para a comparação sobreviver ao fechamento do aplicativo. Não julga preclusão nem se o precedente sustenta a tese.',
    inputSchema: {
      type: 'object',
      properties: {
        titulo: { type: 'string', description: 'Identificação curta do caso. Use sempre o mesmo título: a ferramenta compara com a rodada anterior desse título e mostra o que mudou' },
        nova_rodada: { type: 'boolean', description: 'false para não comparar com a rodada anterior' },
        apagar_historico: { type: 'boolean', description: 'true apaga a rodada guardada deste título (com nos vazio, só apaga)' },
        nos: { type: 'array', items: no },
        arestas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              de: { type: 'string' }, para: { type: 'string' },
              tipo: { type: 'string', enum: ['prova', 'prova_fragil', 'sustenta', 'fundamenta', 'reforca', 'ataca', 'responde', 'contradiz'], description: 'prova/prova_fragil: PV→F · sustenta: F ou A→T · fundamenta: T→PD · reforca: PR→T · ataca: CT→T · responde: T→CT · contradiz: F–F' },
            },
            required: ['de', 'para', 'tipo'],
          },
        },
      },
      required: ['nos', 'arestas'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    run: a => {
      const chave = String(a.titulo || '').trim().toLowerCase();
      const mapa = carregar();
      if (a.apagar_historico) {
        const havia = mapa.delete(chave);
        const ok = gravar();
        if (!a.nos || !a.nos.length) return havia ? `Histórico de rodadas de "${a.titulo}" apagado${ok ? '' : ' só nesta execução (o arquivo não pôde ser regravado)'}.` : `Não havia histórico guardado para "${a.titulo}".`;
      }
      const guardado = mapa.get(chave);
      const r = montarGrafo(a, a.nova_rodada === false || !guardado ? null : guardado.estado);
      if (r.erros) throw new Error('O grafo não foi montado. Corrija e chame de novo:\n- ' + r.erros.join('\n- '));
      let nota = '';
      if (chave && !a.apagar_historico) {
        mapa.set(chave, { em: new Date().toISOString(), estado: enxuto(r.estado) });
        nota = gravar()
          ? `\n\n*Rodada guardada neste computador (${ARQ_RODADAS}) para a próxima comparação: só ID, status e o começo de cada enunciado. Para apagar, peça "apague o histórico do grafo deste caso".*`
          : '\n\n*A rodada não pôde ser gravada em disco: a comparação vale só até o Claude Desktop fechar.*';
      } else if (!chave) nota = '\n\n*Sem `titulo`, esta rodada não é guardada e a próxima não terá comparação.*';
      return r.texto + nota;
    },
  }],
  prompts: [{ name: 'mapa_de_caso', description: 'Montar o mapa do caso antes de redigir', text: () => ler() + '\n\nMonte o mapa do meu caso seguindo esse método. Comece pedindo os documentos, se ainda não estiverem na conversa.' }],
};
