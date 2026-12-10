const { montarGrafo } = require('../server/grafo');
const assert = require('assert');
const caso = {
  titulo: 'Caso fictício de teste',
  nos: [
    { id: 'PD1', texto: 'Rescisão do contrato' }, { id: 'PD2', texto: 'Danos morais' }, { id: 'PD3', texto: 'Lucros cessantes' },
    { id: 'T1', texto: 'Inadimplemento, art. 475 CC' }, { id: 'T2', texto: 'Dano moral "in re ipsa"' },
    { id: 'F1', texto: 'Assinatura em 15/03/2022' }, { id: 'F2', texto: 'Atraso de 8 meses' }, { id: 'F3', texto: 'Entrega em 10/03/2022', status: 'controvertido' },
    { id: 'F4', texto: 'Ré diz que avisou', status: 'alegado pela outra parte' },
    { id: 'A1', texto: 'Cliente é consumidor' },
    { id: 'PV1', texto: 'Contrato, doc-02 fls. 12', forca: 'idonea' }, { id: 'PV2', texto: 'Print de WhatsApp', forca: 'fragil' }, { id: 'PV3', texto: 'Foto solta' },
    { id: 'PR1', texto: 'Ficha REsp X', cruzamento: 'aplica' }, { id: 'PR2', texto: 'Ficha AgInt Y', cruzamento: 'distingue' },
    { id: 'CT1', texto: 'Caso fortuito' }, { id: 'CT2', texto: 'Mero aborrecimento' },
  ],
  arestas: [
    { de: 'PV1', para: 'F1', tipo: 'prova' }, { de: 'PV2', para: 'F2', tipo: 'prova' },
    { de: 'F1', para: 'T1', tipo: 'sustenta' }, { de: 'F2', para: 'T1', tipo: 'sustenta' },
    { de: 'A1', para: 'T2', tipo: 'sustenta' }, { de: 'F3', para: 'T2', tipo: 'sustenta' },
    { de: 'T1', para: 'PD1', tipo: 'fundamenta' }, { de: 'T2', para: 'PD2', tipo: 'fundamenta' },
    { de: 'PR1', para: 'T1', tipo: 'reforça' }, { de: 'PR2', para: 'T2', tipo: 'reforca' },
    { de: 'CT1', para: 'T1', tipo: 'ataca' }, { de: 'T1', para: 'CT1', tipo: 'responde' }, { de: 'CT2', para: 'T2', tipo: 'ataca' },
    { de: 'F1', para: 'F3', tipo: 'contradiz' }, { de: 'F4', para: 'F2', tipo: 'contradiz' },
  ],
};
const r = montarGrafo(caso);
assert(!r.erros, JSON.stringify(r.erros));
const t = r.texto;
for (const s of ['PD3** (lacuna 2)', 'A1** (lacuna 3)', 'CT2** (lacuna 6)', 'PV3** (lacuna 7)', 'F1, F3** (lacuna 5)', 'F4, F2** (lacuna 5)', 'T2, PR2** (lacuna 9)'])
  assert(t.includes(s), 'faltou: ' + s);
assert(/PD1 · Rescisão do contrato \| 🔴/.test(t), 'PD1 deveria herdar o vermelho da contradição em F1');
assert(t.includes(`T2["T2 · Dano moral 'in re ipsa'"]`), 'aspas duplas não sanitizadas');
// erros de montagem
const e = montarGrafo({ nos: [{ id: 'A1', texto: 'x' }, { id: 'PV1', texto: 'y' }, { id: 'PD1', texto: 'z' }, { id: 'PD1', texto: 'w' }], arestas: [{ de: 'PV1', para: 'A1', tipo: 'prova' }, { de: 'PD1', para: 'T9', tipo: 'fundamenta' }] });
assert(e.erros.length === 3 && e.erros.some(x => x.includes('ID repetido')), JSON.stringify(e.erros));
const e2 = montarGrafo({ nos: [{ id: 'A1', texto: 'x' }, { id: 'PV1', texto: 'y' }, { id: 'PD1', texto: 'z' }, { id: 'T1', texto: 't' }], arestas: [{ de: 'PV1', para: 'A1', tipo: 'prova' }, { de: 'PD1', para: 'T1', tipo: 'fundamenta' }, { de: 'T1', para: 'PD1', tipo: 'pede' }] });
assert(e2.erros.length === 3 && e2.erros[0].includes('assunção nunca recebe prova'), JSON.stringify(e2.erros));
// caso grande: divide
const nos = [], ar = [];
for (let i = 1; i <= 4; i++) { nos.push({ id: 'PD' + i, texto: 'pedido ' + i }, { id: 'T' + i, texto: 'tese ' + i }); ar.push({ de: 'T' + i, para: 'PD' + i, tipo: 'fundamenta' });
  for (let j = 1; j <= 2; j++) { const f = `F${i}${'ab'[j-1]}`, pv = `PV${i}${'ab'[j-1]}`; nos.push({ id: f, texto: f }, { id: pv, texto: pv }); ar.push({ de: pv, para: f, tipo: 'prova' }, { de: f, para: 'T' + i, tipo: 'sustenta' }); } }
const g = montarGrafo({ nos, arestas: ar });
assert(!g.erros, JSON.stringify(g.erros));
assert((g.texto.match(/```mermaid/g) || []).length === 5, 'deveria ter visão geral + 4 diagramas');
assert(!/class [^\n]* ok\n[^`]*```[\s\S]*## PD1/.test(g.texto.split('## PD1')[0].split('Visão geral')[1] + '## PD1'), 'visão geral não pode ter verde');

// reabertura: rodada 2 com fato da web, tese sugerida e contra-tese achada na pesquisa
const r2in = JSON.parse(JSON.stringify(caso));
r2in.nos.push({ id: 'F5', texto: 'Ré tem 30 reclamações iguais', origem: 'web' }, { id: 'T3', texto: 'Prática abusiva reiterada', proposta: true }, { id: 'CT3', texto: 'Prescrição trienal' });
r2in.arestas.push({ de: 'F5', para: 'T3', tipo: 'sustenta' }, { de: 'T3', para: 'PD2', tipo: 'fundamenta' }, { de: 'CT3', para: 'T1', tipo: 'ataca' });
r2in.nos.find(n => n.id === 'F3').texto = 'Entrega em 12/03/2022';
const r2 = montarGrafo(r2in, r.estado);
assert(!r2.erros, JSON.stringify(r2.erros));
for (const s2 of ['## Mudanças desde a rodada anterior', 'F5 · Ré tem 30', 'T3 · Prática abusiva reiterada 🔴 (sugerido — validar)', 'CT3 · Prescrição trienal 🔴', 'Mudaram de enunciado', 'F3: "Entrega em 10/03/2022"', 'F5** (lacuna 3): Fato vindo de web', 'T3** (decisão)'])
  assert(r2.texto.includes(s2), 'rodada 2, faltou: ' + s2);
assert(/Pedidos afetados:\*\* PD1, PD2\./.test(r2.texto), 'PD1 (CT3) e PD2 (T3) deveriam estar afetados');
assert(/PD2 · Danos morais \| 🔴 \| T2 🔴, T3 🔴 \(sugerida, fora do status\)/.test(r2.texto), 'tese sugerida deveria aparecer fora do status');
const so = montarGrafo({ nos: [{ id: 'PD1', texto: 'p' }, { id: 'T1', texto: 't' }, { id: 'F1', texto: 'f' }, { id: 'PV1', texto: 'd' }, { id: 'T2', texto: 's', proposta: true }], arestas: [{ de: 'PV1', para: 'F1', tipo: 'prova' }, { de: 'F1', para: 'T1', tipo: 'sustenta' }, { de: 'T1', para: 'PD1', tipo: 'fundamenta' }, { de: 'T2', para: 'PD1', tipo: 'fundamenta' }] });
assert(/PD1 · p \| 🟡/.test(so.texto), 'sugerida vermelha não pode puxar o pedido para 🔴');
const dec = JSON.parse(JSON.stringify(caso)); dec.nos.find(n => n.id === 'CT2').decisao = 'advogado aceitou o risco em 10/12';
const rd = montarGrafo(dec);
assert(rd.texto.includes('CT2** (decisão): Contra-tese sem resposta, mantida por decisão do advogado') && !rd.texto.includes('CT2** (lacuna 6)'), 'decisão do advogado deveria rebaixar a CT para atenção');
const r3 = montarGrafo(r2in, r2.estado);
assert(r3.texto.includes('Nada mudou'), 'rodada igual deveria dizer que nada mudou');
console.log('\nOK: todos os testes passaram');
