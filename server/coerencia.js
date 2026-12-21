'use strict';
// Avisos que não dependem do grafo: certeza de jurisprudência sem precedente vinculante citado
// e o mesmo dado escrito de dois jeitos na própria peça. Só avisam (🟡): a regra é fixa e erra.
const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const curto = s => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 120 ? t.slice(0, 119) + '…' : t; };

const CERTEZA = /\b(pacific[oa]s?|pacificad[oa]s?|consolidad[oa]s?|remansos[oa]s?|unanimes?|assentes?|sedimentad[oa]s?)\b/;
const DE_JURIS = /\b(jurisprudencia\w*|entendimento|precedentes?|orientacao|stj|stf|tribuna(?:l|is))\b/;
const VINCULANTE = /\b(sumula(?:\s+vinculante)?|tema|irdr|iac)\s*(?:n[.ºo°]*\s*)?\d|repercussao geral|recurso(?:s)? repetitivo|\b(adi|adc|adpf)\s*(?:n[.ºo°]*\s*)?\d/;

// Frase que nega a certeza ("não há entendimento pacífico") não afirma nada. "Não há dúvida" afirma.
const NEGADA = /\b(nao|nem|longe de|tampouco|inexiste|sem)\b(?![^.;,]{0,12}duvida)[^.;,]{0,45}\b(pacific|consolidad|remansos|unanime|assente|sedimentad)/;

function certezaSemVinculante(texto) {
  const out = [];
  const paragrafos = texto.split(/\n[ \t]*\n/);
  for (const p of paragrafos) {
    // Citação transcrita é a voz de outro, não a da peça.
    const proprio = p.split('\n').filter(l => !/^\s*>/.test(l)).join(' ').replace(/["“][^"”]*["”]/g, ' ');
    if (VINCULANTE.test(sem(proprio))) continue;
    for (const frase of proprio.split(/(?<=[.!?])\s+(?=\p{Lu})/u)) {
      const f = sem(frase);
      if (CERTEZA.test(f) && DE_JURIS.test(f) && !NEGADA.test(f)) out.push(['Y8', sem(curto(frase)), `Certeza de jurisprudência sem súmula, tema ou IRDR citado no parágrafo: "${curto(frase)}". Cite o precedente vinculante ou gradue a afirmação.`]);
    }
  }
  return out;
}

const RE_CNJ = /(?<!\d)\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}(?!\d)/g;
const RE_DOC = /(?<!\d)(?:\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{3}\.\d{3}\.\d{3}-\d{2})(?!\d)/g;
// Dois números que diferem em um ou dois dígitos, ou em dígitos trocados de lugar: provável erro de digitação.
function quaseIguais(a, b) {
  const x = a.replace(/\D/g, ''), y = b.replace(/\D/g, '');
  if (x.length !== y.length || x === y) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++;
  return d <= 2;
}

// Rótulo que só deveria ter um valor na peça.
const DATA = '(\\d{1,2}/\\d{1,2}/\\d{4})';
const ROTULOS = [
  ['valor da causa', new RegExp('(?:valor da causa|d[aá]-se [aà] causa)[^.\\n]{0,40}?R\\$\\s*([\\d.]*\\d(?:,\\d{2})?)', 'gi')],
  ['data de admissão', new RegExp('(?:admitid[oa]|admiss[aã]o)\\b[^.\\n\\d]{0,30}?' + DATA, 'gi')],
  ['data de dispensa', new RegExp('(?:dispensad[oa]|demitid[oa]|dispensa sem justa causa)\\b[^.\\n\\d]{0,30}?' + DATA, 'gi')],
];

// Nomes próprios de três palavras ou mais que só diferem por acento ou por uma letra.
const RE_NOME = /\p{Lu}\p{Ll}+(?:\s+(?:d[aeo]s?|e)\b)?(?:\s+\p{Lu}\p{Ll}+){2,}/gu;
function umaLetra(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
function nomeParecido(a, b) {
  const x = a.split(/\s+/), y = b.split(/\s+/);
  if (x.length !== y.length || a === b) return false;
  const dif = x.map((_, i) => i).filter(i => x[i] !== y[i]);
  if (dif.length !== 1) return false;
  const [p, q] = [x[dif[0]], y[dif[0]]];
  if (sem(p) === sem(q)) return true;
  // Masculino/feminino e singular/plural não são erro de nome.
  if (/^(.+?)(?:a|o|s|as|os)?$/.exec(sem(p))[1] === /^(.+?)(?:a|o|s|as|os)?$/.exec(sem(q))[1]) return false;
  return p.length >= 5 && umaLetra(sem(p), sem(q));
}

// Itens de pedido quase idênticos entre si.
function pedidosEmDobro(texto) {
  const inicio = texto.search(/^\s*#*\s*(?:[IVX\d]+\s*[.\-–)]\s*)?(?:DOS?\s+)?PEDIDOS?\b/im);
  if (inicio < 0) return [];
  const itens = texto.slice(inicio).split('\n')
    .filter(l => /^\s*(?:[-*•]|[a-z]\)|\d+[.)]|[ivx]+\))\s+/i.test(l))
    .map(l => ({ l, w: new Set(sem(l.replace(/^\s*(?:[-*•]|\S+[.)])\s+/, '')).match(/[a-z0-9$,.]+[a-z0-9]|[a-z0-9]/g) || []) }))
    .filter(i => i.w.size >= 6);
  const out = [];
  for (let i = 0; i < itens.length; i++) for (let j = i + 1; j < itens.length; j++) {
    const [a, b] = [itens[i].w, itens[j].w];
    const comum = [...a].filter(w => b.has(w)).length;
    const soDeUm = [...a].filter(w => !b.has(w)).concat([...b].filter(w => !a.has(w)));
    // Uma única palavra diferente costuma ser o que distingue dois pedidos (morais/materiais): só avisa texto igual.
    if (comum / (a.size + b.size - comum) >= 0.95 && !soDeUm.some(w => /\d/.test(w))) out.push(['Y9', 'pedido|' + [...a].sort().join(' '), `Pedido repetido: "${curto(itens[i].l)}" e "${curto(itens[j].l)}".`]);
  }
  return out;
}

function coerencia(texto) {
  const out = certezaSemVinculante(texto);
  const proprio = texto.split('\n').filter(l => !/^\s*>/.test(l)).join('\n').replace(/["“][^"”\n]*["”]/g, ' ');
  for (const [nome, re] of [['Número de processo', RE_CNJ], ['CPF ou CNPJ', RE_DOC]]) {
    const v = [...new Set([...texto.matchAll(re)].map(m => m[0]))];
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++)
      if (quaseIguais(v[i], v[j])) out.push(['Y9', v[i] + '|' + v[j], `${nome} quase igual escrito de dois jeitos: ${v[i]} e ${v[j]}. Confira no documento (podem ser dois números de verdade).`]);
  }
  for (const [rotulo, re] of ROTULOS) {
    const v = [...new Set([...proprio.matchAll(re)].map(m => m[1].replace(/\b(\d)\//g, '0$1/').replace(/,00$/, '')))];
    if (v.length > 1) out.push(['Y9', rotulo + '|' + v.join('|'), `A peça dá mais de um valor para ${rotulo}: ${v.join(' e ')}.`]);
  }
  const nomes = [...new Set([...proprio.matchAll(RE_NOME)].map(m => m[0].replace(/\s+/g, ' ')))].slice(0, 400);
  for (let i = 0; i < nomes.length; i++) for (let j = i + 1; j < nomes.length; j++)
    if (nomeParecido(nomes[i], nomes[j])) out.push(['Y9', nomes[i] + '|' + nomes[j], `Nome escrito de dois jeitos: "${nomes[i]}" e "${nomes[j]}".`]);
  return out.concat(pedidosEmDobro(texto));
}

module.exports = { coerencia };
