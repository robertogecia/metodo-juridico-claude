'use strict';
// conferir_minuta: cada achado, cada recusa, rodadas, hash estável, parada na 3ª rodada e privacidade do arquivo.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'conferencia '));
process.env.METODO_JURIDICO_DADOS = tmp;
const { conferirMinuta, ferramentas } = require('../server/conferencia');
const mapa = require('../server/mapa');
const conferirTool = ferramentas[0];
const grafoTool = mapa.ferramentas.find(f => f.name === 'montar_grafo');

const clone = o => JSON.parse(JSON.stringify(o));
const BASE = {
  nos: [
    { id: 'PD1', texto: 'Rescisão do contrato' },
    { id: 'T1', texto: 'Inadimplemento autoriza a rescisão' },
    { id: 'F1', texto: 'Contrato assinado em 15/03/2022' },
    { id: 'F2', texto: 'Autor pagou R$ 1.500,00 à vista' },
    { id: 'PV1', texto: 'Contrato, doc-02 fls. 12', forca: 'idonea' },
    { id: 'PV2', texto: 'Recibo, doc-03', forca: 'idonea' },
    { id: 'PR1', texto: 'Ficha do precedente X', cruzamento: 'aplica' },
    { id: 'CT1', texto: 'Caso fortuito' },
  ],
  arestas: [
    { de: 'PV1', para: 'F1', tipo: 'prova' }, { de: 'PV2', para: 'F2', tipo: 'prova' },
    { de: 'F1', para: 'T1', tipo: 'sustenta' }, { de: 'F2', para: 'T1', tipo: 'sustenta' },
    { de: 'PR1', para: 'T1', tipo: 'reforca' }, { de: 'T1', para: 'PD1', tipo: 'fundamenta' },
    { de: 'CT1', para: 'T1', tipo: 'ataca' }, { de: 'T1', para: 'CT1', tipo: 'responde' },
  ],
};
const TEXTO = [
  '# DOS FATOS', '',
  'O contrato foi assinado pelas partes em 15/03/2022, conforme o documento juntado aos autos pelo autor.', '',
  'O autor pagou R$ 1.500,00 à vista, valor que consta do recibo.', '',
  '# DO DIREITO', '',
  'O inadimplemento autoriza a rescisão, nos termos da norma e do precedente aplicável ao caso.', '',
  'A ré alega caso fortuito, mas a alegação não se sustenta diante do que consta dos autos.', '',
  '# DOS PEDIDOS', '',
  'Requer a rescisão do contrato.',
].join('\n');
const AM = [
  { trecho: 'O contrato foi assinado pelas partes em 15/03/2022', nos: ['F1', 'PV1'] },
  { trecho: 'O autor pagou R$ 1.500,00 à vista', nos: ['F2', 'PV2'] },
  { trecho: 'O inadimplemento autoriza a rescisão, nos termos da norma e do precedente', nos: ['T1', 'PR1'] },
  { trecho: 'A ré alega caso fortuito, mas a alegação não se sustenta', nos: ['CT1'] },
  { trecho: 'Requer a rescisão do contrato.', nos: ['PD1'] },
];
const conf = (o = {}, anterior = null) => conferirMinuta({ texto: TEXTO, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM), ...o }, anterior);
const comNos = (extra, arestas = []) => ({ nos: clone(BASE.nos).concat(extra), arestas: clone(BASE.arestas).concat(arestas) });
const tem = (r, s, msg) => { assert(!r.erros, JSON.stringify(r.erros)); assert(r.texto.includes(s), `${msg || 'faltou'}: ${s}\n${r.texto}`); };
const nao = (r, s, msg) => { assert(!r.erros, JSON.stringify(r.erros)); assert(!r.texto.includes(s), `${msg || 'não devia ter'}: ${s}\n${r.texto}`); };
const primeira = r => r.texto.split('\n')[0];
const DV = (n, a, jtr, o) => String(98n - (BigInt(n + a + jtr + o + '00') % 97n)).padStart(2, '0');

// minuta limpa: nenhum falso 🔴 (nem 🟡)
let r = conf();
assert.strictEqual(primeira(r), 'SEM BLOQUEIO MECÂNICO (não é aprovação)');
assert(!/\*\*[RY]\d/.test(r.texto), 'minuta limpa não pode ter achado:\n' + r.texto);
tem(r, 'não consegue impedir ninguém de gerar ou protocolar');
tem(r, 'O que este conferidor NÃO julga'); tem(r, 'references/conferencia.md');
tem(r, 'As aspas não foram conferidas');

// normalização do trecho: aspas curvas, marcação markdown, quebras de linha
r = conf({ texto: TEXTO.replace('Requer a rescisão do contrato.', 'Requer a **rescisão** do _contrato_ e “mais”.'), amarracao: AM.slice(0, 4).concat({ trecho: 'Requer a rescisão do contrato e "mais".', nos: ['PD1'] }) });
assert(!r.erros, JSON.stringify(r.erros));

// recusas, todas de uma vez
r = conf({ amarracao: [{ trecho: 'frase que não existe na minuta de jeito nenhum', nos: ['PD1'] }, { trecho: 'muito curto', nos: ['PD1'] }, { trecho: 'Requer a rescisão do contrato.', nos: ['PD9'] }, { trecho: 'Requer a rescisão do contrato.', nos: [] }] });
assert.strictEqual(r.erros.length, 4, JSON.stringify(r.erros));
assert(r.erros[0].includes('não está na minuta') && r.erros[1].includes('curto demais') && r.erros[2].includes('PD9') && r.erros[3].includes('"nos"'));
r = conf({ nos: [{ id: 'T1', texto: 'só tese' }], arestas: [] });
assert(r.erros.some(e => e.startsWith('Grafo:')), JSON.stringify(r.erros));
assert(conf({ texto: '' }).erros.length >= 1 && conf({ texto: 'x'.repeat(400001) }).erros[0].includes('400000'));
assert(conf({ amarracao: undefined }).erros[0].includes('amarracao') && conf({ amarracao: [] }).erros[0].includes('amarracao'));
assert(conf({ fontes: 'solta' }).erros[0].includes('fontes'));
let msg = ''; try { conferirTool.run({ texto: TEXTO, nos: [], arestas: [], amarracao: AM }); } catch (e) { msg = e.message; }
assert(msg.startsWith('[CONFERÊNCIA NÃO REALIZADA]') && msg.includes('Grafo:'), msg);

// 🔴 R1: pedido usado que o grafo dá como lacuna; R2: pedido sem amarração (proposta é dispensada)
r = conf({ ...comNos([{ id: 'PD2', texto: 'Danos morais' }]), amarracao: AM.concat({ trecho: 'Requer a rescisão do contrato.', nos: ['PD2'] }) });
tem(r, 'NÃO LIBERADA: 1 🔴'); tem(r, '**R1** PD2');
r = conf(comNos([{ id: 'PD2', texto: 'Danos morais' }, { id: 'T2', texto: 'Dano moral' }], [{ de: 'T2', para: 'PD2', tipo: 'fundamenta' }]));
tem(r, '**R2** PD2'); tem(r, 'NÃO LIBERADA');
r = conf(comNos([{ id: 'PD3', texto: 'Pedido sugerido', proposta: true }]));
nao(r, '**R2**');

// 🔴 R3: assunção e fato de pesquisa sem prova afirmados como fato; com ressalva vira 🟡
const comA = (trecho, texto) => conf({ ...comNos([{ id: 'A1', texto: 'Cliente é consumidor' }, { id: 'F9', texto: 'Ré tem 30 reclamações', origem: 'web' }], [{ de: 'A1', para: 'T1', tipo: 'sustenta' }]), texto, amarracao: AM.concat({ trecho, nos: ['A1', 'F9'] }) });
r = comA('O autor é consumidor e a ré tem muitas reclamações', TEXTO + '\n\nO autor é consumidor e a ré tem muitas reclamações.');
tem(r, '**R3** A1, assunção (A)'); tem(r, '**R3** F9, fato de origem web');
r = comA('O autor é, a confirmar, consumidor e a ré tem reclamações', TEXTO + '\n\nO autor é, a confirmar, consumidor e a ré tem reclamações.');
tem(r, '**Y7** A1'); nao(r, '**R3**'); nao(r, '**R5**', '"a confirmar" sem colchete não é marcador');

// 🔴 R4: dígito verificador do número CNJ (número fictício; o dígito certo é calculado aqui)
const certo = `0000123-${DV('0000123', '2024', '822', '0001')}.2024.8.22.0001`;
const errado = `0000123-${DV('0000123', '2024', '822', '0001') === '10' ? '11' : '10'}.2024.8.22.0001`;
r = conf({ texto: TEXTO + `\n\nProcesso ${certo}.` });
nao(r, '**R4**', 'dígito válido não pode ser 🔴');
r = conf({ texto: TEXTO + `\n\nProcesso ${errado}, repetido em ${errado}.` });
tem(r, '**R4**'); tem(r, errado); tem(r, `seria ${DV('0000123', '2024', '822', '0001')}`);
assert.strictEqual((r.texto.match(/\*\*R4\*\*/g) || []).length, 1, 'mesmo número repetido conta uma vez');

// 🔴 R5: marcadores de pendência, sem diferenciar maiúsculas, hífen ou travessão
const marcadores = ['[PENDENTE: data]', '[A CONFIRMAR]', '[contrário não resolvido — X]', '[CARECE DE PRECEDENTE]', '[pesquisa não realizada]', '(sugerido — validar)', '(Sugerido - Validar)', '(sugerido – validar)'];
r = conf({ texto: TEXTO + '\n\n' + marcadores.map(m => `Frase com ${m} no meio dela.`).join('\n\n') });
assert.strictEqual((r.texto.match(/\*\*R5\*\*/g) || []).length, marcadores.length, r.texto);
tem(r, `NÃO LIBERADA: ${marcadores.length} 🔴`);

// 🟡 Y1 proposta usada · Y2 PR que distingue / sem cruzamento · Y3 nó sem amarração
r = conf({ ...comNos([{ id: 'T2', texto: 'Tese sugerida', proposta: true }, { id: 'PR2', texto: 'Ficha Y', cruzamento: 'distingue' }, { id: 'PR3', texto: 'Ficha Z' }], [{ de: 'T2', para: 'PD1', tipo: 'fundamenta' }, { de: 'PR2', para: 'T2', tipo: 'reforca' }, { de: 'PR3', para: 'T1', tipo: 'reforca' }]), amarracao: AM.concat({ trecho: 'Requer a rescisão do contrato.', nos: ['T2', 'PR2', 'PR3'] }) });
tem(r, '**Y1** T2'); tem(r, '**Y2** PR2 foi marcado "distingue"'); tem(r, '**Y2** PR3 é citado sem cruzamento');
r = conf({ ...comNos([{ id: 'T2', texto: 'Tese adotada sem trecho' }, { id: 'F3', texto: 'Fato sem trecho' }, { id: 'F4', texto: 'Ré diz que avisou', status: 'alegado pela outra parte' }, { id: 'CT2', texto: 'Prescrição' }, { id: 'T3', texto: 'Tese sugerida sem trecho', proposta: true }], [{ de: 'T2', para: 'PD1', tipo: 'fundamenta' }, { de: 'F3', para: 'T2', tipo: 'sustenta' }, { de: 'CT2', para: 'T2', tipo: 'ataca' }]) });
tem(r, '**Y3** T2'); tem(r, '**Y3** F3'); tem(r, '**Y3** CT2'); nao(r, '**Y3** F4'); nao(r, '**Y3** T3');

// 🟡 Y4 parágrafo longo sem amarração: títulos e citações em bloco ficam de fora; no máximo 10, com total e cobertura
const longo = n => `Parágrafo ${n} com bastante texto solto que a peça traz sem nenhum nó do grafo por trás dele, repetindo palavras só para passar de vinte e cinco palavras no total.`;
r = conf({ texto: TEXTO + '\n\n' + Array.from({ length: 12 }, (_, i) => longo(i + 1)).join('\n\n') + '\n\n> ' + longo(99) + '\n\n# ' + longo(98) });
tem(r, '**Y4** 12 parágrafo(s) ou frase(s)'); tem(r, 'primeiros 10'); assert.strictEqual((r.texto.match(/\n {2}- "Parágrafo/g) || []).length, 10);
tem(r, '0 de 12 têm amarração (0%)'); nao(r, 'Parágrafo 99'); nao(r, 'Parágrafo 98');

const coberto = 'O autor contratou a ré para entregar o produto no prazo ajustado, e a ré nunca cumpriu a obrigação, o que motivou este pedido de rescisão com devolução do que foi pago.';
r = conf({ texto: TEXTO + '\n\n' + coberto + '\n\n' + longo(1), amarracao: AM.concat({ trecho: 'O autor contratou a ré para entregar o produto no prazo ajustado', nos: ['F1'] }) });
tem(r, '**Y4** 1 parágrafo(s) ou frase(s)'); tem(r, '1 de 2 têm amarração (50%)'); tem(r, 'todos');

// 🟡 Y5 dado só na peça, agrupado por tipo; resolvido por nó ou por fonte
const dados = 'O réu, CNPJ 12.345.678/0001-95, deve R$ 9.999,99 desde 01/02/2023, com multa de 2%. O CPF 123.456.789-09 consta.';
r = conf({ texto: TEXTO + '\n\n' + dados });
for (const s of ['valores em R$', 'datas', 'percentuais', 'CNPJ/CPF', 'R$ 9.999,99', '01/02/2023', '2%', '12.345.678/0001-95', '123.456.789-09', 'falso positivo']) tem(r, s);
nao(r, 'R$ 1.500,00;', 'o valor que está num nó não é dado só na peça'); nao(r, '15/03/2022;');
assert.strictEqual((r.texto.match(/\*\*Y5\*\*/g) || []).length, 4);
r = conf({ texto: TEXTO + '\n\n' + dados, fontes: ['Dívida de R$ 9.999,99 vencida em 1º de fevereiro de 2023, multa 2%.', 'CNPJ 12345678000195, CPF 123.456.789-09'] });
nao(r, '**Y5**', 'fontes resolvem os dados');
nao(r, 'As aspas não foram conferidas');

// 🟡 Y6 aspas com 8 palavras ou mais que não estão nas fontes (só se fontes veio)
const aspas = 'Segundo o contrato, "a rescisão por inadimplemento dispensa qualquer notificação prévia da parte" e nada mais.';
r = conf({ texto: TEXTO + '\n\n' + aspas, fontes: ['Cláusula 7: a rescisão por inadimplemento exige notificação prévia.'] });
tem(r, '**Y6**'); tem(r, 'a rescisão por inadimplemento dispensa');
r = conf({ texto: TEXTO + '\n\n' + aspas, fontes: ['Cláusula 7: A RESCISÃO por inadimplemento dispensa qualquer notificação prévia da parte, salvo ajuste.'] });
nao(r, '**Y6**'); r = conf({ texto: TEXTO + '\n\nO contrato diz "dispensa notificação prévia".', fontes: ['x'] }); nao(r, '**Y6**', 'aspas curtas não contam');
r = conf({ texto: TEXTO + '\n\n' + aspas }); nao(r, '**Y6**'); tem(r, 'As aspas não foram conferidas');

// rodadas pela ferramenta: hash estável, resolvidos/persistentes/novos, parada na 3ª, ciclo fechado, privacidade
const TITULO = 'Caso Fictício Alfa';
const SEGREDO = 'Trecho secreto da peça que nunca vai ao disco';
const chama = (texto, amar = AM, extra = {}) => conferirTool.run({ titulo: TITULO, texto, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(amar), ...extra });
const R5a = 'Frase com [A CONFIRMAR] a data do recibo.', R5b = `${SEGREDO} [PENDENTE: x] fim.`;
let o = chama(TEXTO + `\n\n${R5a}\n\n${R5b}`);
assert.strictEqual(primeira({ texto: o }), 'NÃO LIBERADA: 2 🔴'); tem({ texto: o }, 'Primeira conferência deste título');
tem({ texto: o }, '## Rodada 1');
o = chama(TEXTO + `\n\n${R5a}\n\n${R5b}\n\nOutra frase com [PESQUISA NÃO REALIZADA — STJ] no meio.`);
tem({ texto: o }, '## Rodada 2'); tem({ texto: o }, 'Resolvidos: 0 (—) · Persistentes: 2 (R5, R5) · Novos: 1 (R5)');
o = chama(TEXTO + `\n\n${R5b}`);
tem({ texto: o }, '## Rodada 3'); tem({ texto: o }, 'Resolvidos: 2 (R5, R5) · Persistentes: 1 (R5) · Novos: 0 (—)');
tem({ texto: o }, 'PARE de corrigir sozinho'); tem({ texto: o }, 'Leve ao advogado os 🔴 persistentes');
o = chama(TEXTO);
tem({ texto: o }, '## Rodada 4'); tem({ texto: o }, 'Resolvidos: 1'); tem({ texto: o }, 'o ciclo mecânico fechou'); tem({ texto: o }, 'leitura adversarial'); nao({ texto: o }, 'PARE de corrigir');
// sem 🔴 na 3ª rodada não manda parar
const T2 = 'Outro Caso';
for (let i = 0; i < 3; i++) o = conferirTool.run({ titulo: T2, texto: TEXTO, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM) });
tem({ texto: o }, '## Rodada 3'); nao({ texto: o }, 'PARE de corrigir');
// título diferente começa do zero; mesmo título com outra caixa e espaços é o mesmo caso
o = conferirTool.run({ titulo: '  outro CASO ', texto: TEXTO, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM) });
tem({ texto: o }, '## Rodada 4');
// sem título: nada guardado
o = conferirTool.run({ texto: TEXTO, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM) });
tem({ texto: o }, 'Sem `titulo`'); nao({ texto: o }, '## Rodada');
// a conferência não grava nada quando recusa
const antes = fs.readFileSync(path.join(tmp, 'conferencias.json'), 'utf8');
assert.throws(() => chama(TEXTO, [{ trecho: 'não existe na minuta nenhuma frase assim', nos: ['PD1'] }]), /CONFERÊNCIA NÃO REALIZADA/);
assert.strictEqual(fs.readFileSync(path.join(tmp, 'conferencias.json'), 'utf8'), antes);
// privacidade: só número, data, código e hash; nem a peça nem o título
const arq = fs.readFileSync(path.join(tmp, 'conferencias.json'), 'utf8');
for (const s of [SEGREDO, 'Trecho secreto', TITULO, TITULO.toLowerCase(), 'Fictício', 'contrato', 'PENDENTE', 'texto', 'trecho']) assert(!arq.includes(s), `conferencias.json não pode conter "${s}"`);
const j = JSON.parse(arq);
for (const [k, v] of Object.entries(j)) {
  assert(/^[0-9a-f]{12}$/.test(k), 'a chave do caso é um hash'); assert.deepStrictEqual(Object.keys(v).sort(), ['achados', 'em', 'rodada', 'seguidas']);
  for (const [c, h] of v.achados) assert(/^[RY]\d$/.test(c) && /^[0-9a-f]{10}$/.test(h));
}
assert(!fs.existsSync(path.join(tmp, 'conferencias.json.tmp')), 'escrita atômica não deixa .tmp');
// apagar histórico
o = chama(TEXTO, AM, { apagar_historico: true, nos: [], arestas: [], amarracao: [] });
assert(o.includes('apagadas')); o = chama(TEXTO); tem({ texto: o }, '## Rodada 1');
assert(conferirTool.run({ titulo: 'nunca guardado', apagar_historico: true, nos: [], arestas: [], amarracao: [], texto: '' }).includes('Não havia'));
// no máximo 40 casos
for (let i = 0; i < 45; i++) conferirTool.run({ titulo: 'caso ' + i, texto: TEXTO, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM) });
assert.strictEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(tmp, 'conferencias.json'), 'utf8'))).length, 40);

// rodadas.json do grafo segue no formato de sempre (extração do utilitário não mudou o comportamento)
grafoTool.run({ titulo: 'Caso Grafo', nos: clone(BASE.nos), arestas: clone(BASE.arestas) });
const rod = JSON.parse(fs.readFileSync(path.join(tmp, 'rodadas.json'), 'utf8'))['caso grafo'];
assert(rod && rod.em && rod.estado.PD1.cls && rod.estado.F1.texto === 'Contrato assinado em 15/03/2022', JSON.stringify(rod));
assert(grafoTool.run({ titulo: 'Caso Grafo', nos: clone(BASE.nos), arestas: clone(BASE.arestas) }).includes('Nada mudou'));

// cobertura: quebra de linha simples depois de ponto separa parágrafo; frase longa inventada em parágrafo amarrado aparece
const inventado = 'Além disso a ré ameaçou o autor por diversas vezes na presença de vizinhos e familiares, causando abalo que ninguém documentou e que o mapa do caso jamais registrou em nó algum.';
const real = 'O autor contratou a ré para entregar o produto no prazo ajustado, e a ré nunca cumpriu a obrigação, o que motivou este pedido de rescisão com devolução do que foi pago.';
const amReal = AM.concat({ trecho: 'O autor contratou a ré para entregar o produto no prazo ajustado', nos: ['F1'] });
for (const [sep, rotulo] of [['\n', 'quebra simples'], [' ', 'mesmo parágrafo'], ['\r\n', 'quebra do Windows']]) {
  r = conf({ texto: TEXTO + '\n\n' + real + sep + inventado, amarracao: amReal });
  tem(r, '**Y4** 1 parágrafo(s)', rotulo); tem(r, '"Além disso a ré ameaçou', rotulo);
}
// quebra dura no meio da frase e abreviaturas não partem a frase
const dura = 'O autor contratou a ré para entregar o produto no prazo ajustado, conforme o art.\n5 do contrato, as fls.\n12, o id. 345 e o n. 7 do termo, e a ré\nnunca cumpriu a obrigação assumida naquela data.';
r = conf({ texto: TEXTO + '\n\n' + dura, amarracao: amReal });
nao(r, '**Y4**'); tem(r, '1 de 1 têm amarração');

// número solto (ano, artigo) no nó não vale como valor
const comTexto = t => ({ nos: clone(BASE.nos).map(n => (n.id === 'F2' ? { ...n, texto: t } : n)) });
r = conf(comTexto('Pagamento de 2022, art. 10, R$ 1.500,00'), null);
r = conf({ ...comTexto('Pagamento de 2022, art. 10, R$ 1.500,00'), texto: TEXTO + '\n\nPagou R$ 2.022,00 e R$ 10,00 na ocasião.' });
tem(r, 'R$ 2.022,00'); tem(r, 'R$ 10,00');
r = conf({ texto: TEXTO + '\n\nPagou R$ 2.022,00 e R$ 10,00 na ocasião.', fontes: ['valores: 2.022 e 10,00'] });
nao(r, '**Y5**', 'milhar e centavos contam como valor');

// mil, milhão e bilhão, na peça e nas fontes
const grandes = 'Valem R$ 48 mil, R$ 1,5 milhão, R$ 2 milhões e R$ 3,2 bilhões no total.';
r = conf({ texto: TEXTO + '\n\n' + grandes, fontes: ['R$ 48.000,00; R$ 1.500.000,00; 2 milhões de reais; R$ 3.200.000.000,00'] });
nao(r, '**Y5**');
r = conf({ texto: TEXTO + '\n\nValem R$ 48.000,00 e R$ 1.500.000,00 no total.', fontes: ['R$ 48 mil e R$ 1,5 milhão'] });
nao(r, '**Y5**');
r = conf({ texto: TEXTO + '\n\n' + grandes, fontes: ['R$ 48,00 e R$ 1,50'] });
tem(r, 'R$ 48 mil; R$ 1,5 milhão; R$ 2 milhões; R$ 3,2 bilhões');

// parada conta rodadas seguidas com 🔴, não o total
const SEQ = 'Caso da sequência';
const roda = texto => conferirTool.run({ titulo: SEQ, texto, nos: clone(BASE.nos), arestas: clone(BASE.arestas), amarracao: clone(AM) });
const vermelho = TEXTO + '\n\nFrase com [PENDENTE: data] aqui.';
for (let i = 0; i < 3; i++) roda(TEXTO);
o = roda(vermelho); tem({ texto: o }, '## Rodada 4'); nao({ texto: o }, 'PARE de corrigir', 'um 🔴 novo depois de rodadas limpas não manda parar');
o = roda(vermelho); nao({ texto: o }, 'PARE de corrigir');
o = roda(TEXTO); o = roda(vermelho); o = roda(vermelho); nao({ texto: o }, 'PARE de corrigir', 'rodada limpa zera a contagem');
o = roda(vermelho); tem({ texto: o }, 'PARE de corrigir'); tem({ texto: o }, '3 rodadas seguidas com 🔴');

console.log('teste-conferencia: OK');
