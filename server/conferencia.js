'use strict';
// Conferência mecânica da minuta contra o grafo do caso. O veredito sai do código; o que o código
// não sabe julgar (se o documento prova o fato, se o precedente sustenta a tese) fica dito no resultado.
const { montarGrafo, normId, norm, resumo } = require('./grafo');
const { armazem } = require('./dados');
const { coerencia } = require('./coerencia');
const { esquemaNo, esquemaArestas } = require('./mapa');

const LIMITE = 400000; // caracteres da minuta
const MIN_PALAVRAS_TRECHO = 4;
const PARAGRAFO_LONGO = 25;
const ASPAS_LONGAS = 8;
const { carregar, gravar, arquivo: ARQ_CONFERENCIAS } = armazem('conferencias.json');

// Normaliza para comparar: aspas curvas = retas, sem marcação markdown, sem marcador de citação, espaços únicos.
const nz = s => String(s).normalize('NFC').replace(/^[ \t]*>[ \t]?/gm, '').replace(/[“”„«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/[*_#]/g, '').replace(/\s+/g, ' ').trim();
const palavras = s => (String(s).match(/[\p{L}\p{N}]+/gu) || []).length;
const corte = (s, n = 90) => { const t = nz(s); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const hashe = (c, chave) => resumo(c + '|' + chave).slice(0, 10);

// Dígito verificador do número CNJ (ISO 7064, módulo 97 base 10): NNNNNNN AAAA JTR OOOO + DD deve dar resto 1.
const dvCnj = (n, ano, jtr, o) => String(98n - (BigInt(n + ano + jtr + o + '00') % 97n)).padStart(2, '0');

const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dois = n => String(n).padStart(2, '0');
// Valor canônico, já multiplicado por "mil", "milhão" ou "bilhão".
const dinheiro = (i, d, escala) => (Number(i.replace(/\./g, '') + '.' + (d || '0')) * (!escala ? 1 : /^b/i.test(escala) ? 1e9 : /^milh/i.test(escala) ? 1e6 : 1e3)).toFixed(2);
const NUMERO = String.raw`(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(?!\d)`;
const ESCALA = String.raw`(?:\s*(mil|milhão|milhões|bilhão|bilhões)(?![A-Za-zÀ-ÿ]))?`;
const RE_RS = new RegExp(String.raw`R\$\s*` + NUMERO + ESCALA, 'gi');
const RE_NUM = new RegExp(String.raw`(R\$\s*)?(?<![\d.,])` + NUMERO + ESCALA + String.raw`(\s+(?:de\s+)?reais)?`, 'gi');
const RE_DATA = /(?<!\d)(\d{1,2})\/(\d{1,2})\/(\d{4})(?!\d)/g;
const RE_DATA_FONTE = /(?<!\d)(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?!\d)/g;
const RE_DATA_EXT = /(?<!\d)(\d{1,2})º?\s+de\s+([A-Za-zçÇ]+)\s+de\s+(\d{4})/gi;
const RE_PCT = /(\d+(?:[.,]\d+)?)\s?%/g;
const RE_CNPJ = /(?<!\d)\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}(?!\d)/g;
const RE_CPF = /(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/g;
const RE_DOC_CRU = /(?<!\d)(?:\d{11}|\d{14})(?!\d)/g;
const RE_CNJ = /(?<!\d)(\d{7})-(\d{2})\.(\d{4})\.(\d)\.(\d{2})\.(\d{4})(?!\d)/g;
const pct = s => String(Number(s.replace(',', '.')));
const soDigitos = s => s.replace(/\D/g, '');

// Tudo o que a peça traz de dado numérico, por tipo: canônico → texto como aparece na peça.
function dadosDaPeca(texto) {
  const g = { 'valores em R$': new Map(), 'datas': new Map(), 'percentuais': new Map(), 'CNPJ/CPF': new Map() };
  const poe = (t, k, v) => { if (!g[t].has(k)) g[t].set(k, v); };
  for (const m of texto.matchAll(RE_RS)) poe('valores em R$', dinheiro(m[1], m[2], m[3]), m[0].replace(/\s+/g, ' '));
  for (const m of texto.matchAll(RE_DATA)) poe('datas', `${dois(m[1])}/${dois(m[2])}/${m[3]}`, m[0]);
  for (const m of texto.matchAll(RE_PCT)) poe('percentuais', pct(m[1]), m[0]);
  for (const m of texto.matchAll(RE_CNPJ)) poe('CNPJ/CPF', soDigitos(m[0]), m[0]);
  for (const m of texto.matchAll(RE_CPF)) poe('CNPJ/CPF', soDigitos(m[0]), m[0]);
  return g;
}
// O mesmo, do que há nos nós e nas fontes: conjunto de formas canônicas por tipo.
function dadosDoCorpus(corpus) {
  const g = { 'valores em R$': new Set(), 'datas': new Set(), 'percentuais': new Set(), 'CNPJ/CPF': new Set() };
  // Número solto (ano, artigo, folha) não é valor: exige R$, centavos, separador de milhar ou "reais".
  for (const m of corpus.matchAll(RE_NUM)) {
    const [, rs, inteiro, decimal, escala, reais] = m;
    if (rs || reais || (decimal && decimal.length === 2) || inteiro.includes('.')) g['valores em R$'].add(dinheiro(inteiro, decimal, escala));
  }
  for (const m of corpus.matchAll(RE_DATA_FONTE)) g.datas.add(`${dois(m[1])}/${dois(m[2])}/${m[3]}`);
  for (const m of corpus.matchAll(RE_DATA_EXT)) { const i = MESES.indexOf(norm(m[2])); if (i >= 0) g.datas.add(`${dois(m[1])}/${dois(i + 1)}/${m[3]}`); }
  for (const m of corpus.matchAll(RE_PCT)) g.percentuais.add(pct(m[1]));
  for (const re of [RE_CNPJ, RE_CPF, RE_DOC_CRU]) for (const m of corpus.matchAll(re)) g['CNPJ/CPF'].add(soDigitos(m[0]));
  return g;
}

// Abreviatura com ponto não fecha frase nem parágrafo ("art. 5", "fls. 3", "id. 12", "n. 2").
const ABREVIATURA = /(?:^|[\s("])(?:arts?|fls?|ids?|n|nº|incs?|par|des|min|rel|dra?|sra?|cf|ex|pp?|proc|docs?|prof|ed|v|al|ss|[A-ZÀ-Ú])\.$/i;

// Parágrafo acaba em linha em branco ou em quebra depois de pontuação final; quebra dura no meio
// da frase não parte. Título e citação em bloco ficam em blocos próprios.
function blocos(texto) {
  const out = [];
  let atual = [], citacao = false;
  const fecha = () => { if (atual.length) out.push({ bruto: atual.join('\n'), citacao }); atual = []; citacao = false; };
  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim()) { fecha(); continue; }
    if (/^\s*#/.test(linha)) { fecha(); out.push({ bruto: linha, titulo: true }); continue; }
    const cita = /^\s*>/.test(linha);
    if (cita !== citacao) fecha();
    citacao = cita;
    atual.push(linha);
    const fim = linha.replace(/[*_\s]+$/, '');
    if (/[.;:!?"”]$/.test(fim) && !ABREVIATURA.test(fim)) fecha();
  }
  fecha();
  return out;
}

// Frases de um parágrafo já normalizado, com a posição de cada uma nele.
function frases(n) {
  const out = [];
  let ini = 0;
  for (const m of n.matchAll(/[.!?]["')\]]* (?=["'(\[]*[\p{Lu}\d])/gu)) {
    if (ABREVIATURA.test(n.slice(ini, m.index + 1))) continue;
    out.push({ t: n.slice(ini, m.index + m[0].length - 1), ini });
    ini = m.index + m[0].length;
  }
  out.push({ t: n.slice(ini), ini });
  return out;
}

const MARCADORES = /\[\s*(?:PENDENTE|A CONFIRMAR|CONTRÁRIO NÃO RESOLVIDO|CARECE DE PRECEDENTE|PESQUISA NÃO REALIZADA)|\(\s*sugerido\s*[—–-]\s*validar\s*\)/gi;
const RESSALVA = /presumi|a confirmar|salvo prova em contr[aá]rio/i;

function conferirMinuta(entrada, anterior) {
  const erros = [];
  const erro = m => erros.push(m);
  const texto = entrada.texto;
  if (typeof texto !== 'string' || !texto.trim()) erro('Passe em "texto" a minuta inteira (texto puro ou markdown).');
  else if (texto.length > LIMITE) erro(`Texto com ${texto.length} caracteres; o limite é ${LIMITE}. Divida a minuta em partes.`);
  if (!Array.isArray(entrada.amarracao) || !entrada.amarracao.length) erro('"amarracao" é obrigatória: lista de {trecho, nos} ligando cada passagem da minuta aos nós do grafo que ela usa.');
  if (entrada.fontes !== undefined && (!Array.isArray(entrada.fontes) || entrada.fontes.some(f => typeof f !== 'string'))) erro('"fontes" deve ser uma lista de textos.');

  const g = montarGrafo({ nos: entrada.nos, arestas: entrada.arestas });
  if (g.erros) for (const e of g.erros) erro('Grafo: ' + e);
  if (typeof texto !== 'string' || !texto.trim() || !Array.isArray(entrada.amarracao)) return { erros };

  // Minuta em parágrafos normalizados; `doc` é a minuta inteira normalizada e cada parágrafo tem seu intervalo nela.
  const paragrafos = [];
  let doc = '';
  for (const b of blocos(texto)) {
    const n = nz(b.bruto);
    if (!n) continue;
    paragrafos.push({ ...b, n, ini: doc.length, fim: doc.length + n.length });
    doc += n + ' ';
  }
  const cobertos = [];
  const usados = new Map(); // id → trechos que o usam
  entrada.amarracao.forEach((am, i) => {
    const rot = `Amarração ${i + 1}`;
    if (!am || typeof am.trecho !== 'string' || !Array.isArray(am.nos) || !am.nos.length) return erro(`${rot}: precisa de "trecho" (texto) e "nos" (lista de IDs, ao menos um).`);
    const t = nz(am.trecho);
    if (palavras(t) < MIN_PALAVRAS_TRECHO) return erro(`${rot}: trecho curto demais (${palavras(t)} palavra(s); o mínimo é ${MIN_PALAVRAS_TRECHO}). Copie a passagem inteira da minuta.`);
    let pos = doc.indexOf(t);
    if (pos < 0) erro(`${rot}: o trecho não está na minuta (comparação sem diferença de espaços, aspas curvas ou retas e marcação markdown): "${corte(t)}"`);
    for (; pos >= 0; pos = doc.indexOf(t, pos + 1)) cobertos.push([pos, pos + t.length]);
    for (const bruto of am.nos) {
      const id = normId(bruto);
      if (!g.estado) continue;
      if (!g.estado[id]) erro(`${rot}: o nó "${bruto}" não existe no grafo.`);
      else { if (!usados.has(id)) usados.set(id, []); usados.get(id).push(t); }
    }
  });
  if (erros.length) return { erros };

  const estado = g.estado;
  const bruto = new Map(entrada.nos.map(n => [normId(n.id), n]));
  const ids = tipo => Object.keys(estado).filter(id => estado[id].tipo === tipo);
  const achados = [];
  const acha = (c, chave, msg, grupo) => achados.push({ c, h: hashe(c, chave), msg, grupo });

  // 🔴 — pedido
  for (const id of ids('PD')) {
    if (usados.has(id) && estado[id].cls === 'lacuna') acha('R1', id, `${id} está na peça, mas no grafo é 🔴 (lacuna): "${corte(estado[id].texto, 70)}".`);
    if (!usados.has(id) && !estado[id].proposta) acha('R2', id, `${id} está no grafo e em nenhuma amarração: pedido que a peça não faz, ou amarração que falta. "${corte(estado[id].texto, 70)}"`);
  }
  // 🔴/🟡 — afirmação de fato sem lastro
  const vistoAfirma = new Set();
  for (const [id, trechos] of usados) {
    const n = bruto.get(id), tipo = estado[id].tipo;
    const semLastro = tipo === 'A' || (tipo === 'F' && ['pesquisa', 'web', 'inferencia'].includes(norm(n.origem)) && estado[id].cls === 'lacuna');
    if (!semLastro) continue;
    for (const t of trechos) {
      if (vistoAfirma.has(id + t)) continue; vistoAfirma.add(id + t);
      const ressalva = RESSALVA.test(t);
      const por = tipo === 'A' ? 'assunção (A)' : `fato de origem ${norm(n.origem)} sem prova (lacuna)`;
      acha(ressalva ? 'Y7' : 'R3', id + t, `${id}, ${por}, ${ressalva ? 'com ressalva no trecho; confira se a ressalva é clara' : 'afirmado como fato'}: "${corte(t)}"`);
    }
  }
  // 🔴 — número de processo
  const vistoCnj = new Set();
  for (const m of texto.matchAll(RE_CNJ)) {
    if (vistoCnj.has(m[0])) continue; vistoCnj.add(m[0]);
    const dv = dvCnj(m[1], m[3], m[4] + m[5], m[6]);
    if (dv !== m[2]) acha('R4', m[0], `Número de processo com dígito verificador inválido: ${m[0]} (o dígito calculado seria ${dv}). Confira no documento: pode ser erro de digitação.`);
  }
  // 🔴 — marcador de pendência
  const vistoMarc = new Map();
  for (const p of paragrafos) for (const m of p.bruto.matchAll(MARCADORES)) {
    const a = Math.max(0, m.index - 30), ctx = nz(p.bruto.slice(a, m.index + m[0].length + 50));
    const k = nz(m[0]).toLowerCase() + '|' + ctx.toLowerCase();
    const ocorrencia = (vistoMarc.get(k) || 0) + 1; vistoMarc.set(k, ocorrencia);
    acha('R5', k + '|' + ocorrencia, `Marcador de pendência no texto: "${nz(m[0])}" em "…${ctx}…"`);
  }

  // 🟡 — nós
  for (const [id] of usados) {
    const n = bruto.get(id);
    if (estado[id].proposta) acha('Y1', id, `${id} está marcado "proposta" (sugerido, sem decisão do advogado) e a peça o usa.`);
    if (estado[id].tipo === 'PR') {
      const c = norm(n.cruzamento);
      if (c === 'distingue') acha('Y2', id + 'd', `${id} foi marcado "distingue" no cruzamento: confirme que a peça o distingue do caso, em vez de citá-lo como apoio.`);
      else if (!c || c === 'nao feito') acha('Y2', id + 'n', `${id} é citado sem cruzamento de fatos feito: o grafo não sabe se ele aplica.`);
    }
  }
  const semAmarracao = tipo => ids(tipo).filter(id => !usados.has(id) && !estado[id].proposta && !(tipo === 'F' && norm(bruto.get(id).status).startsWith('alegado')));
  for (const tipo of ['T', 'F', 'CT']) for (const id of semAmarracao(tipo)) acha('Y3', id, `${id} (${{ T: 'tese adotada', F: 'fato', CT: 'contra-tese' }[tipo]}) está no grafo e em nenhuma amarração: "${corte(estado[id].texto, 70)}"`);

  // 🟡 — parágrafos e frases sem amarração
  const coberto = (ini, fim) => cobertos.some(([a, b]) => a < fim && b > ini);
  const elegiveis = paragrafos.filter(p => !p.titulo && !p.citacao && palavras(p.n) >= PARAGRAFO_LONGO);
  const soltos = elegiveis.filter(p => !coberto(p.ini, p.fim));
  for (const p of soltos) acha('Y4', p.n.slice(0, 120), corte(p.n), 'trecho');
  // Frase longa solta dentro de parágrafo amarrado: é onde o texto inventado se esconde.
  let frasesSoltas = 0;
  for (const p of paragrafos) {
    if (p.titulo || p.citacao || soltos.includes(p)) continue;
    for (const f of frases(p.n)) if (palavras(f.t) >= PARAGRAFO_LONGO && !coberto(p.ini + f.ini, p.ini + f.ini + f.t.length)) { frasesSoltas++; acha('Y4', f.t.slice(0, 120), corte(f.t), 'trecho'); }
  }

  // 🟡 — dados que só existem na peça
  const corpusNos = Object.values(estado).map(e => e.texto);
  const fontes = Array.isArray(entrada.fontes) ? entrada.fontes : [];
  const corpus = dadosDoCorpus(corpusNos.concat(fontes).join('\n'));
  const dadosPeca = dadosDaPeca(texto);
  for (const [tipo, mapa] of Object.entries(dadosPeca)) for (const [k, original] of mapa) if (!corpus[tipo].has(k)) acha('Y5', tipo + '|' + k, original, tipo);

  // 🟡 — aspas que não estão nas fontes
  if (fontes.length) {
    const base = fontes.map(f => nz(f).toLowerCase()).join('\n');
    const vistoQ = new Set();
    // Aspas podem atravessar quebra de linha: aqui o parágrafo é só o de linha em branco.
    for (const par of texto.split(/\n[ \t\r]*\n/)) for (const m of nz(par).matchAll(/"([^"]{10,}?)"/g)) {
      if (palavras(m[1]) < ASPAS_LONGAS) continue;
      const trechos = m[1].split(/\[\s*\.{3}\s*\]|\(\s*\.{3}\s*\)|…|\.{3}/).map(s => s.replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, '').toLowerCase()).filter(s => palavras(s) >= 3);
      if (!trechos.length || trechos.every(s => base.includes(s)) || vistoQ.has(m[1])) continue;
      vistoQ.add(m[1]);
      acha('Y6', m[1].slice(0, 120), `Passagem entre aspas (${palavras(m[1])} palavras) que não está em nenhuma fonte: "${corte(m[1])}"`);
    }
  }

  // 🟡 — certeza sem precedente vinculante e incoerência dentro da própria peça
  const vistoC = new Set();
  for (const [c, chave, msg] of coerencia(texto)) if (!vistoC.has(c + chave)) { vistoC.add(c + chave); acha(c, chave, msg); }

  // Rodadas
  const sev = a => (a.c[0] === 'R' ? 'R' : 'Y');
  const vermelhos = achados.filter(a => sev(a) === 'R');
  const rodada = (anterior && anterior.rodada ? anterior.rodada : 0) + 1;
  const seguidas = vermelhos.length ? ((anterior && anterior.seguidas) || 0) + 1 : 0;
  const antes = new Map((anterior && anterior.achados || []).map(([c, h]) => [h, c]));
  const agora = new Map(achados.map(a => [a.h, a]));
  const persistentes = achados.filter(a => antes.has(a.h));
  const novos = achados.filter(a => !antes.has(a.h));
  const resolvidos = [...antes].filter(([h]) => !agora.has(h));

  const out = [];
  out.push(vermelhos.length ? `NÃO LIBERADA: ${vermelhos.length} 🔴` : 'SEM BLOQUEIO MECÂNICO (não é aprovação)');
  const amarrados = Object.fromEntries(['PD', 'T', 'F', 'CT', 'PR'].map(t => [t, `${t} ${ids(t).filter(id => usados.has(id)).length}/${ids(t).length}`]));
  out.push('', `Achados: ${vermelhos.length} 🔴 · ${achados.length - vermelhos.length} 🟡. Nós amarrados: ${Object.values(amarrados).join(' · ')}.`);
  if (entrada.titulo) {
    const cod = l => l.map(x => x.c || x[1]).join(', ') || '—';
    out.push('', `## Rodada ${rodada}`, '', anterior
      ? `Resolvidos: ${resolvidos.length} (${cod(resolvidos)}) · Persistentes: ${persistentes.length} (${cod(persistentes)}) · Novos: ${novos.length} (${cod(novos)})`
      : 'Primeira conferência deste título: não há rodada anterior para comparar.');
    if (seguidas >= 3) {
      const abertos = persistentes.filter(a => sev(a) === 'R');
      out.push('', `**PARE de corrigir sozinho.** São ${seguidas} rodadas seguidas com 🔴. Leve ao advogado ${abertos.length ? 'os 🔴 persistentes' : 'os 🔴 abertos'}:`, ...(abertos.length ? abertos : vermelhos).map(a => `- **${a.c}** ${a.msg}`), '', 'Cada um depende de documento, de pesquisa ou de decisão que não é sua. Correção que cria fato, tese ou pedido novo não é correção: é reabertura do mapa.');
    } else if (!vermelhos.length) out.push('', 'Sem 🔴: o ciclo mecânico fechou. Falta a leitura adversarial da minuta (references/conferencia.md), de preferência em conversa nova.');
  }

  const linhas = (sevA, titulo) => {
    const l = achados.filter(a => sev(a) === sevA);
    if (!l.length) return;
    out.push('', `## ${titulo}`);
    const dito = new Set();
    for (const a of l) {
      if (!a.grupo) { out.push(`- **${a.c}** ${a.msg}`); continue; }
      const k = a.c + a.grupo; if (dito.has(k)) continue; dito.add(k);
      const mesmos = l.filter(x => x.c === a.c && x.grupo === a.grupo);
      if (a.c === 'Y4') out.push(`- **Y4** ${mesmos.length} parágrafo(s) ou frase(s) de ${PARAGRAFO_LONGO} palavras ou mais sem nenhuma amarração (candidatos a "introduzido na redação"; ${mesmos.length > 10 ? 'primeiros 10' : 'todos'}):`, ...mesmos.slice(0, 10).map(x => `  - "${x.msg}"`));
      else out.push(`- **Y5** Dado só na peça (${a.grupo}, ${mesmos.length}): ${mesmos.map(x => x.msg).join('; ')}. Não está em nenhum nó nem nas fontes: confira no documento. Data ou valor de lei e de julgado pode ser falso positivo.`);
    }
  };
  linhas('R', '🔴 Bloqueiam');
  linhas('Y', '🟡 Corrigir ou confirmar');

  out.push('', '## Cobertura');
  out.push(`- Nós usados: ${Object.values(amarrados).join(' · ')}. Amarrações: ${entrada.amarracao.length}.`);
  out.push(elegiveis.length
    ? `- Parágrafos de ${PARAGRAFO_LONGO} palavras ou mais: ${elegiveis.length - soltos.length} de ${elegiveis.length} têm amarração (${Math.round(100 * (elegiveis.length - soltos.length) / elegiveis.length)}%).`
    : `- Nenhum parágrafo de ${PARAGRAFO_LONGO} palavras ou mais (títulos e citações em bloco ficam de fora).`);
  if (frasesSoltas) out.push(`- Frases de ${PARAGRAFO_LONGO} palavras ou mais sem amarração dentro de parágrafos amarrados: ${frasesSoltas}.`);

  const naoConferido = [];
  if (!fontes.length) naoConferido.push('As aspas não foram conferidas: nenhuma fonte foi informada em `fontes`.', 'Valores, datas, percentuais, CNPJ e CPF foram comparados só com o texto dos nós, não com os documentos.');
  if (naoConferido.length) out.push('', '## O que não foi conferido', ...naoConferido.map(x => '- ' + x));
  out.push('', '## O que este conferidor NÃO julga',
    '- Se o documento prova o que a peça diz.',
    '- Se a amarração informada é verdadeira: ela vale o que a honestidade de quem a montou. Amarrar trecho a nó só para fechar cobertura anula a conferência.',
    '- Se o precedente sustenta a tese, nem se o contrário foi enfrentado.',
    '- Preclusão, impugnação específica (art. 341) e prazo.',
    '- A redação (caixa alta, texto oculto, frase longa): rode também `conferir_redacao`.',
    '', 'O roteiro completo da conferência adversarial está em `references/conferencia.md` (abra por `ler_metodo_mapa`).');
  out.push('', '*Esta extensão não consegue impedir ninguém de gerar ou protocolar a peça: "NÃO LIBERADA" é um veredito deste conferidor, não um bloqueio técnico. Quem decide é o advogado.*');
  return { texto: out.join('\n'), estado: { rodada, seguidas, achados: achados.map(a => [a.c, a.h]) } };
}

module.exports = {
  conferirMinuta,
  instrucao: 'Com a minuta pronta, passe-a a conferir_minuta com o grafo e a amarração honesta de cada trecho aos nós; o veredito é do código, e a leitura adversarial segue em references/conferencia.md.',
  ferramentas: [{
    name: 'conferir_minuta',
    description: 'Cruza a minuta com o grafo do caso por regra fixa e devolve um veredito calculado pelo código: "NÃO LIBERADA: N 🔴" ou "SEM BLOQUEIO MECÂNICO (não é aprovação)". Recebe a minuta inteira, os nós e arestas do grafo (os mesmos de montar_grafo), a amarração (lista de {trecho, nos}: cada trecho é cópia literal de passagem da minuta com ao menos 4 palavras, e nos são os nós que ela usa; seja honesto, não amarre para fechar cobertura) e, opcionalmente, as fontes (documentos, fichas, mapa) contra as quais conferir dados e aspas. 🔴: pedido em lacuna usado, pedido sem amarração, assunção ou fato sem prova afirmado como fato, número de processo com dígito verificador errado, marcador de pendência no texto. 🟡: proposta usada, precedente que distingue ou sem cruzamento, nó sem amarração, parágrafo sem amarração, dado só na peça, aspas que não estão nas fontes, certeza de jurisprudência sem precedente vinculante citado, o mesmo dado escrito de dois jeitos (número quase igual, valor da causa, data de admissão ou dispensa, nome) e pedido repetido. Com `titulo`, mostra a rodada, o que foi resolvido, o que persiste e o que é novo, e depois de três rodadas seguidas com 🔴 manda parar e levar ao advogado; guarda só número da rodada, contagem de rodadas seguidas com 🔴, data e hash dos achados (nunca trecho da peça nem o título) num arquivo local. Não julga se o documento prova o fato nem se o precedente sustenta a tese. Roda no computador, sem Python.',
    inputSchema: {
      type: 'object',
      properties: {
        texto: { type: 'string', description: `A minuta inteira, em texto puro ou markdown (até ${LIMITE} caracteres)` },
        titulo: { type: 'string', description: 'Identificação curta do caso, igual em todas as rodadas: a ferramenta compara com a rodada anterior desse título. Só o hash dele é guardado' },
        apagar_historico: { type: 'boolean', description: 'true apaga as rodadas guardadas deste título (com nos vazio, só apaga)' },
        nos: { type: 'array', items: esquemaNo },
        arestas: esquemaArestas,
        amarracao: {
          type: 'array',
          description: 'Cada passagem da minuta e os nós do grafo que ela usa',
          items: {
            type: 'object',
            properties: {
              trecho: { type: 'string', description: 'Cópia literal de uma passagem da minuta, com ao menos 4 palavras' },
              nos: { type: 'array', items: { type: 'string' }, description: 'IDs dos nós que a passagem usa (PD1, T1, F2, PV3...)' },
            },
            required: ['trecho', 'nos'],
          },
        },
        fontes: { type: 'array', items: { type: 'string' }, description: 'Opcional: textos (documentos, fichas, mapa) contra os quais conferir valores, datas e aspas' },
      },
      required: ['texto', 'nos', 'arestas', 'amarracao'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    run: a => {
      const titulo = String(a.titulo || '').trim();
      const chave = titulo ? resumo(titulo.toLowerCase()) : '';
      const guardado = carregar();
      if (a.apagar_historico) {
        const havia = chave && guardado.delete(chave);
        const ok = gravar();
        if (!a.nos || !a.nos.length) return havia ? `Rodadas guardadas deste título apagadas${ok ? '' : ' só nesta execução (o arquivo não pôde ser regravado)'}.` : 'Não havia rodadas guardadas para este título.';
      }
      const r = conferirMinuta({ ...a, titulo }, a.apagar_historico || !chave ? null : guardado.get(chave));
      if (r.erros) throw new Error('[CONFERÊNCIA NÃO REALIZADA] Corrija e chame de novo:\n- ' + r.erros.join('\n- '));
      let nota = '';
      if (chave) {
        guardado.set(chave, { em: new Date().toISOString(), rodada: r.estado.rodada, seguidas: r.estado.seguidas, achados: r.estado.achados });
        nota = gravar()
          ? `\n\n*Rodada guardada neste computador (${ARQ_CONFERENCIAS}): só o número, a contagem de rodadas seguidas com 🔴, a data e o código e o hash de cada achado; nada da peça nem do título. Para apagar, peça "apague o histórico de conferências deste caso".*`
          : '\n\n*A rodada não pôde ser gravada em disco: a comparação vale só até o Claude Desktop fechar.*';
      } else nota = '\n\n*Sem `titulo`, esta rodada não é guardada e a próxima não terá comparação.*';
      return r.texto + nota;
    },
  }],
  prompts: [{
    name: 'conferencia_adversarial',
    description: 'Conferência adversarial da minuta, em conversa nova',
    text: () => 'Esta é uma conversa nova, para conferir uma minuta que não fui eu quem redigiu. Chame ler_metodo_mapa com arquivo "references/conferencia.md" e siga o guia. Peça-me a minuta, o mapa ou o grafo do caso, as fichas de precedente e os documentos dos autos; sem os documentos, a conferência é parcial e você diz isso. Procure o que está errado, sem reescrever a peça. Chame conferir_minuta (com a amarração de cada trecho aos nós, feita com honestidade) e conferir_redacao, e devolva o resultado no formato do guia, 🔴 primeiro, com o que foi lido e o que ficou de fora.',
  }],
};
