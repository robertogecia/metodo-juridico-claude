'use strict';
// Grafo do caso: confere a amarração pedido ← tese ← fato ← prova e desenha em Mermaid.
// Determinístico: o que o código não sabe julgar (preclusão, essencialidade, se o precedente
// de fato sustenta a tese) fica com o advogado e é dito no resultado.

const TIPOS = { PD: 'Pedido', T: 'Tese', F: 'Fato', A: 'Assunção', PV: 'Prova', PR: 'Precedente', CT: 'Contra-tese' };
const ORDEM = ['PV', 'F', 'A', 'PR', 'T', 'CT', 'PD'];
const crypto = require('crypto');
const resumo = t => crypto.createHash('sha1').update(String(t)).digest('hex').slice(0, 12);
const RE_ID = /^(PD|PV|PR|CT|T|F|A)(\d+[a-z]?)$/;

// tipo de aresta → [prefixos de origem, prefixos de destino, seta mermaid, rótulo]
const ARESTAS = {
  prova: [['PV'], ['F'], '-->', 'prova'],
  prova_fragil: [['PV'], ['F'], '-.->', 'prova frágil'],
  sustenta: [['F', 'A'], ['T'], '-->', 'sustenta'],
  fundamenta: [['T'], ['PD'], '-->', 'fundamenta'],
  reforca: [['PR'], ['T'], '-->', 'reforça'],
  ataca: [['CT'], ['T'], '-.->', 'ataca'],
  responde: [['T'], ['CT'], '-->', 'responde'],
  contradiz: [['F'], ['F'], '-.-', 'contradiz'],
};
const RANK = { neutro: 0, ok: 1, atencao: 2, lacuna: 3 };
const EMOJI = { ok: '🟢', atencao: '🟡', lacuna: '🔴', neutro: '⚪' };
const pior = (...cs) => cs.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'ok');

const normId = s => String(s || '').trim().toUpperCase().replace(/^([A-Z]+)(\d+)([A-Z]?)$/, (m, a, b, c) => a + b + c.toLowerCase());
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
function tipoAresta(t) {
  const n = norm(t).replace(/[\s-]+/g, '_');
  if (n === 'prova_fragil' || n === 'fragil') return 'prova_fragil';
  return ARESTAS[n] ? n : null;
}
function rotulo(no) {
  const txt = String(no.texto || '').replace(/["\n\r\t]+/g, m => (m.includes('"') ? "'" : ' ')).replace(/\s+/g, ' ').trim();
  const curto = txt.length > 90 ? txt.slice(0, 87) + '...' : txt;
  return `${no.id}["${no.id}${curto ? ' · ' + curto : ''}"]`;
}

function montarGrafo(entrada, anterior) {
  const erros = [];
  const nos = new Map();
  for (const bruto of entrada.nos || []) {
    const id = normId(bruto.id);
    const m = RE_ID.exec(id);
    if (!m) { erros.push(`ID inválido "${bruto.id}": use PD1, T1, F1, A1, PV1, PR1 ou CT1.`); continue; }
    if (nos.has(id)) { erros.push(`ID repetido: ${id}. Um ID, um enunciado.`); continue; }
    nos.set(id, { ...bruto, id, tipo: m[1], entra: [], sai: [] });
  }
  const arestas = [];
  for (const a of entrada.arestas || []) {
    const de = normId(a.de), para = normId(a.para);
    const tipo = tipoAresta(a.tipo);
    if (!tipo) { erros.push(`Aresta ${de} → ${para}: tipo "${a.tipo}" desconhecido. Use: ${Object.keys(ARESTAS).join(', ')}.`); continue; }
    const A = nos.get(de), B = nos.get(para);
    if (!A || !B) { erros.push(`Aresta ${tipo} ${de} → ${para}: nó ${!A ? de : para} não existe.`); continue; }
    if (['prova', 'prova_fragil'].includes(tipo) && B.tipo === 'A') {
      erros.push(`${de} → ${para}: assunção nunca recebe prova. Se há prova, o nó é fato (F), não assunção (A).`); continue;
    }
    const [orig, dest] = ARESTAS[tipo];
    if (!orig.includes(A.tipo) || !dest.includes(B.tipo)) {
      erros.push(`Aresta ${tipo} ${de} → ${para}: "${tipo}" liga ${orig.join('/')} → ${dest.join('/')}.`); continue;
    }
    const efetivo = tipo === 'prova' && norm(A.forca) === 'fragil' ? 'prova_fragil' : tipo;
    const ar = { de, para, tipo: efetivo };
    arestas.push(ar); A.sai.push(ar); B.entra.push(ar);
  }
  if (erros.length) return { erros };
  if (![...nos.values()].some(n => n.tipo === 'PD')) return { erros: ['Nenhum pedido (PD). O grafo desce de cada pedido até a prova.'] };

  const de = (n, tipo) => n.entra.filter(a => a.tipo === tipo).map(a => nos.get(a.de));
  const para = (n, tipo) => n.sai.filter(a => a.tipo === tipo).map(a => nos.get(a.para));
  const lacunas = [];
  const lac = (sev, codigo, ids, msg) => lacunas.push({ sev, codigo, ids, msg });
  const cls = new Map();

  // Provas
  for (const n of nos.values()) if (n.tipo === 'PV') {
    const alvo = n.sai.filter(a => a.tipo === 'prova' || a.tipo === 'prova_fragil');
    if (!alvo.length) { cls.set(n.id, 'atencao'); lac('atencao', 7, [n.id], 'Prova solta: não prova nenhum fato do mapa.'); }
    else if (norm(n.forca) === 'fragil' || alvo.every(a => a.tipo === 'prova_fragil')) { cls.set(n.id, 'atencao'); lac('atencao', 7, [n.id], 'Prova frágil (unilateral, sem data, testemunha suspeita, print sem ata).'); }
    else cls.set(n.id, 'ok');
  }
  // Precedentes
  for (const n of nos.values()) if (n.tipo === 'PR') {
    const c = norm(n.cruzamento);
    if (c === 'distingue') cls.set(n.id, 'lacuna');
    else if (!c || c === 'nao feito') cls.set(n.id, 'atencao');
    else cls.set(n.id, 'ok');
  }
  // Fatos
  const dispensa = n => ['incontroverso', 'notorio'].includes(norm(n.status)) || norm(n.onus) === 'contraria';
  const daOutraParte = n => norm(n.status).startsWith('alegado');
  for (const n of nos.values()) if (n.tipo === 'F') {
    const provas = [...de(n, 'prova'), ...de(n, 'prova_fragil')];
    const idonea = n.entra.some(a => a.tipo === 'prova');
    let c;
    const deFora = ['pesquisa', 'web', 'inferencia'].includes(norm(n.origem));
    if (deFora && !provas.length) { c = 'lacuna'; lac('lacuna', 3, [n.id], `Fato vindo de ${norm(n.origem)} sem documento nos autos: é assunção (A), não fato. Confirme com o cliente ou com documento antes de virar F.`); }
    else if (daOutraParte(n)) c = 'neutro';
    else if (idonea) c = 'ok';
    else if (dispensa(n)) c = 'ok';
    else if (provas.length) { c = 'atencao'; lac('atencao', 7, [n.id], 'Fato controvertido só com prova frágil.'); }
    else if (n.essencial === false) { c = 'atencao'; lac('atencao', 1, [n.id], 'Alegação órfã (acessória): fato controvertido, de ônus do cliente, sem prova.'); }
    else { c = 'lacuna'; lac('lacuna', 1, [n.id], 'Alegação órfã: fato controvertido, de ônus do cliente, sem prova chegando.'); }
    cls.set(n.id, c);
  }
  // Contradições
  const vistas = new Set();
  for (const a of arestas) if (a.tipo === 'contradiz') {
    const k = [a.de, a.para].sort().join('|'); if (vistas.has(k)) continue; vistas.add(k);
    const [X, Y] = [nos.get(a.de), nos.get(a.para)];
    if (daOutraParte(X) !== daOutraParte(Y)) lac('trunfo', 5, [a.de, a.para], 'Contradição entre a nossa versão e a da outra parte: trunfo, explore na peça.');
    else if (daOutraParte(X)) lac('trunfo', 5, [a.de, a.para], 'A versão da outra parte se contradiz: trunfo.');
    else { for (const id of [a.de, a.para]) cls.set(id, 'lacuna'); lac('lacuna', 5, [a.de, a.para], 'Contradição na narrativa do cliente (confira as datas).'); }
  }
  // Assunções
  for (const n of nos.values()) if (n.tipo === 'A') {
    if (para(n, 'sustenta').length) { cls.set(n.id, 'lacuna'); lac('lacuna', 3, [n.id], `Assunção estruturante: ${para(n, 'sustenta').map(t => t.id).join(', ')} depende(m) dela. Confirmar antes de virar fato.`); }
    else { cls.set(n.id, 'atencao'); lac('atencao', 3, [n.id], 'Assunção a confirmar (não sustenta tese).'); }
  }
  // Contra-teses
  for (const n of nos.values()) if (n.tipo === 'CT') {
    if (de(n, 'responde').length) cls.set(n.id, 'ok');
    else {
      const decisao = String(n.decisao || '').trim();
      const c = decisao || norm(n.gravidade) === 'baixa' ? 'atencao' : 'lacuna';
      cls.set(n.id, c);
      if (decisao) lac('atencao', 0, [n.id], `Contra-tese sem resposta, mantida por decisão do advogado: ${decisao.replace(/\s+/g, ' ').slice(0, 160)}. O risco continua existindo; só deixou de bloquear.`);
      else lac(c, 6, [n.id], 'Contra-tese aberta: nenhuma tese responde a ela.');
    }
  }
  // Teses
  for (const n of nos.values()) if (n.tipo === 'T') {
    const base = de(n, 'sustenta');
    const prs = de(n, 'reforca');
    let c = 'ok';
    if (!base.length) { c = 'lacuna'; lac('lacuna', 2, [n.id], 'Tese sem fato que a sustente: a cadeia não desce até a prova.'); }
    const herda = pior(...base.map(f => cls.get(f.id) === 'neutro' ? 'atencao' : cls.get(f.id)));
    c = pior(c, herda);
    if (!prs.length) {
      c = pior(c, 'atencao');
      if (n.norma_conferida === true) lac('atencao', 4, [n.id], 'Tese só com a norma conferida, sem precedente verificado. Basta quando a matéria é de texto de lei; o verde exige os dois.');
      else lac('atencao', 4, [n.id], 'Tese nua: sem precedente verificado (PR) e sem registro de norma conferida (informe norma_conferida no nó).');
    }
    else {
      const bons = prs.filter(p => cls.get(p.id) === 'ok');
      if (!bons.length && prs.some(p => cls.get(p.id) === 'lacuna') && prs.every(p => cls.get(p.id) !== 'atencao')) { c = pior(c, 'lacuna'); lac('lacuna', 9, [n.id, ...prs.map(p => p.id)], 'O único precedente da tese distingue: não a sustenta.'); }
      else if (!bons.length) { c = pior(c, 'atencao'); lac('atencao', 9, [n.id, ...prs.map(p => p.id)], 'Precedente sem cruzamento de fatos registrado (aplica / extensão / distingue).'); }
    }
    for (const ct of de(n, 'ataca')) if (cls.get(ct.id) !== 'ok') c = pior(c, cls.get(ct.id));
    if (n.proposta) { c = pior(c, 'atencao'); lac('atencao', 0, [n.id], 'Tese sugerida (surgiu de pesquisa ou leitura) — validar: decisão do advogado antes de entrar na peça.'); }
    if (n.norma_conferida === false && prs.length) { c = pior(c, 'atencao'); lac('atencao', 4, [n.id], 'Dispositivo ainda não conferido no texto vigente.'); }
    cls.set(n.id, c);
  }
  // Pedidos: descer até PV
  const chegaNaProva = f => f.tipo === 'F' && (f.entra.some(a => a.tipo === 'prova' || a.tipo === 'prova_fragil') || dispensa(f));
  for (const n of nos.values()) if (n.tipo === 'PD') {
    // Tese sugerida e ainda não adotada não conta para o pedido, a menos que seja a única.
    const todas = de(n, 'fundamenta');
    const adotadas = todas.filter(t => !t.proposta);
    const teses = adotadas.length ? adotadas : todas;
    let c;
    if (!teses.length) { c = 'lacuna'; lac('lacuna', 2, [n.id], 'Pedido descoberto: nenhuma tese o fundamenta.'); }
    else {
      const desce = teses.some(t => de(t, 'sustenta').some(chegaNaProva));
      c = pior(...teses.map(t => cls.get(t.id)));
      if (!desce) { c = 'lacuna'; lac('lacuna', 2, [n.id], 'Pedido descoberto: a descida pedido → tese → fato não chega a nenhuma prova.'); }
    }
    if (n.proposta) { c = pior(c, 'atencao'); lac('atencao', 0, [n.id], 'Pedido sugerido — validar: decisão do advogado antes de entrar na peça.'); }
    cls.set(n.id, c);
  }

  // Mermaid
  const classDefs = [
    '  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d',
    '  classDef atencao fill:#fef9c3,stroke:#ca8a04,color:#713f12',
    '  classDef lacuna fill:#fee2e2,stroke:#dc2626,color:#7f1d1d',
    '  classDef neutro fill:#f1f5f9,stroke:#64748b,color:#1e293b',
  ];
  const SUB = { PV: 'PROVAS', F: 'FATOS', A: 'ASSUNCOES', PR: 'PRECEDENTES', T: 'TESES', CT: 'CONTRATESES', PD: 'PEDIDOS' };
  function desenhar(ids, semVerde) {
    const L = ['graph TD', ...classDefs];
    for (const p of ORDEM) {
      const grupo = [...ids].filter(id => nos.get(id).tipo === p).sort(cmpId);
      if (!grupo.length) continue;
      L.push(`  subgraph ${SUB[p]}`); for (const id of grupo) L.push('    ' + rotulo(nos.get(id))); L.push('  end');
    }
    for (const a of arestas) if (ids.has(a.de) && ids.has(a.para)) { const [, , seta, r] = ARESTAS[a.tipo]; L.push(`  ${a.de} ${seta}|${r}| ${a.para}`); }
    const porClasse = {};
    for (const id of ids) { let c = cls.get(id) || 'neutro'; if (semVerde && c === 'ok') c = 'neutro'; (porClasse[c] ||= []).push(id); }
    for (const [c, l] of Object.entries(porClasse)) L.push(`  class ${l.sort(cmpId).join(',')} ${c}`);
    return '```mermaid\n' + L.join('\n') + '\n```';
  }
  const descendentes = pd => {
    const s = new Set([pd.id]);
    for (const t of de(pd, 'fundamenta')) {
      s.add(t.id);
      for (const x of [...de(t, 'sustenta'), ...de(t, 'reforca'), ...de(t, 'ataca')]) s.add(x.id);
      for (const f of de(t, 'sustenta')) for (const pv of [...de(f, 'prova'), ...de(f, 'prova_fragil')]) s.add(pv.id);
    }
    for (const id of [...s]) { const n = nos.get(id); if (n.tipo === 'F') for (const a of [...n.entra, ...n.sai]) if (a.tipo === 'contradiz') { s.add(a.de); s.add(a.para); } }
    return s;
  };
  const todos = new Set(nos.keys());
  const diagramas = [];
  if (todos.size <= 20) diagramas.push({ titulo: 'Grafo do caso', mermaid: desenhar(todos, false) });
  else {
    const geral = new Set([...todos].filter(id => ['PD', 'T', 'CT'].includes(nos.get(id).tipo)));
    diagramas.push({ titulo: 'Visão geral (pedidos, teses e contra-teses; sem provas, portanto sem verde: status na matriz)', mermaid: desenhar(geral, true) });
    const usados = new Set();
    for (const pd of [...nos.values()].filter(n => n.tipo === 'PD').sort(cmpN)) {
      const s = descendentes(pd);
      s.forEach(id => usados.add(id));
      diagramas.push({ titulo: `${pd.id}${s.size > 20 ? ` (${s.size} nós: acima de 20, considere dividir por tese)` : ''}`, mermaid: desenhar(s, false) });
    }
    const soltos = [...todos].filter(id => !usados.has(id) && !geral.has(id));
    if (soltos.length) diagramas.push({ titulo: 'Nós fora de qualquer pedido', mermaid: desenhar(new Set(soltos), false) });
  }

  // Texto
  const ordemSev = { lacuna: 0, trunfo: 1, atencao: 2 };
  lacunas.sort((a, b) => ordemSev[a.sev] - ordemSev[b.sev] || a.codigo - b.codigo);
  const out = [];
  out.push(`# ${entrada.titulo ? 'Grafo — ' + String(entrada.titulo).replace(/\n/g, ' ') : 'Grafo do caso'}`);
  out.push('', '## Status por pedido', '', '| Pedido | Status | Teses |', '|---|---|---|');
  for (const pd of [...nos.values()].filter(n => n.tipo === 'PD').sort(cmpN)) {
    out.push(`| ${pd.id} · ${String(pd.texto || '').replace(/\|/g, '/')} | ${EMOJI[cls.get(pd.id)]} | ${de(pd, 'fundamenta').map(t => `${t.id} ${EMOJI[cls.get(t.id)]}${t.proposta ? ' (sugerida, fora do status)' : ''}`).join(', ') || '—'} |`);
  }
  out.push('', '*🟢 significa "sem lacuna detectada pelo checklist", não "pronto para protocolar".*');
  const estado = {};
  for (const n of nos.values()) estado[n.id] = { tipo: n.tipo, texto: String(n.texto || ''), h: resumo(n.texto || ''), cls: cls.get(n.id), proposta: !!n.proposta };
  const alcance = id => {
    const vistos = new Set([id]), fila = [id], pds = new Set();
    const SEGUE = ['prova', 'prova_fragil', 'sustenta', 'fundamenta', 'reforca', 'ataca'];
    while (fila.length) {
      const n = nos.get(fila.shift()); if (!n) continue;
      if (n.tipo === 'PD') pds.add(n.id);
      const prox = [...n.sai.filter(a => SEGUE.includes(a.tipo)).map(a => a.para), ...[...n.sai, ...n.entra].filter(a => a.tipo === 'contradiz').map(a => (a.de === n.id ? a.para : a.de))];
      for (const x of prox) if (!vistos.has(x)) { vistos.add(x); fila.push(x); }
    }
    return [...pds];
  };
  if (anterior && Object.keys(anterior).length) out.push('', ...compararRodadas(anterior, estado, alcance));
  const bloco = (sev, titulo) => {
    const l = lacunas.filter(x => x.sev === sev);
    if (!l.length) return;
    out.push('', `## ${titulo}`);
    for (const x of l) out.push(`- **${x.ids.join(', ')}** (${x.codigo ? "lacuna " + x.codigo : "decisão"}): ${x.msg}`);
  };
  bloco('lacuna', '🔴 Lacunas que bloqueiam');
  bloco('trunfo', '⚔️ Trunfos');
  bloco('atencao', '🟡 Atenção');
  if (!lacunas.length) out.push('', 'Nenhuma lacuna detectada pelas regras automáticas.');
  out.push('', '## O que este conferidor NÃO julga',
    '- Preclusão iminente (lacuna 8) e o checklist da peça: rode `references/checklists-cpc.md`.',
    '- Se o fato é mesmo essencial, se a prova é mesmo idônea, de quem é o ônus: vale o que foi informado nos nós.',
    '- Se o precedente de fato sustenta a tese (lacuna 9) e precedente contrário não resolvido (lacuna 10): só a leitura do julgado responde.',
    '- Se o mapa tem todos os fatos e provas dos autos: o grafo confere o que recebeu.');
  for (const d of diagramas) out.push('', `## ${d.titulo}`, '', d.mermaid);
  return { texto: out.join('\n'), estado };
}

// Diferença entre a rodada anterior e esta: o que entrou, saiu, mudou de texto ou de cor,
// e quais pedidos foram afetados. É o que diz se a minuta já escrita ficou velha.
function compararRodadas(antes, agora, alcance = () => []) {
  const L = ['## Mudanças desde a rodada anterior'];
  const ids = [...new Set([...Object.keys(antes), ...Object.keys(agora)])].filter(id => RE_ID.test(id)).sort(cmpId);
  const novos = ids.filter(id => !antes[id] && agora[id]);
  const saiu = ids.filter(id => antes[id] && !agora[id]);
  // A foto da rodada pode guardar o enunciado cortado: quem diz se mudou é o resumo (h) do texto inteiro.
  const mudou = (a, b) => (a.h && b.h ? a.h !== b.h : a.texto !== b.texto);
  const texto = ids.filter(id => antes[id] && agora[id] && mudou(antes[id], agora[id]));
  const cor = ids.filter(id => antes[id] && agora[id] && antes[id].cls !== agora[id].cls);
  if (!novos.length && !saiu.length && !texto.length && !cor.length) return [...L, '', 'Nada mudou: esta rodada não trouxe nó novo nem mudou status. Não há o que reabrir.'];
  const item = id => `${id} · ${(agora[id] || antes[id]).texto.slice(0, 70)}`;
  if (novos.length) L.push('', '**Entraram:**', ...novos.map(id => `- ${item(id)} ${EMOJI[agora[id].cls]}${agora[id].proposta ? ' (sugerido — validar)' : ''}`));
  if (saiu.length) L.push('', '**Saíram:**', ...saiu.map(id => `- ${item(id)}`));
  if (texto.length) L.push('', '**Mudaram de enunciado** (confira se a peça usa a redação nova):', ...texto.map(id => `- ${id}: "${antes[id].texto.slice(0, 50)}" → "${agora[id].texto.slice(0, 50)}"`));
  if (cor.length) L.push('', '**Mudaram de status:**', ...cor.map(id => `- ${id}: ${EMOJI[antes[id].cls]} → ${EMOJI[agora[id].cls]}`));
  const pds = [...new Set([...novos, ...texto, ...cor].flatMap(id => alcance(id)).concat(saiu.filter(id => id.startsWith('PD'))))].sort(cmpId);
  if (saiu.some(id => !id.startsWith('PD'))) L.push('', 'Nó retirado não deixa rastro no grafo atual: confira na matriz quais pedidos ele sustentava.');
  if (pds.length) L.push('', `**Pedidos afetados:** ${pds.join(', ')}. Se a minuta já existe, os trechos desses pedidos estão desatualizados e a conferência adversarial roda de novo depois de corrigir.`);
  return L;
}

function cmpId(a, b) {
  const [, pa, na] = RE_ID.exec(a), [, pb, nb] = RE_ID.exec(b);
  return ORDEM.indexOf(pa) - ORDEM.indexOf(pb) || parseInt(na) - parseInt(nb) || na.localeCompare(nb);
}
const cmpN = (x, y) => cmpId(x.id, y.id);

module.exports = { montarGrafo, compararRodadas, ARESTAS, TIPOS, normId, norm, resumo };
