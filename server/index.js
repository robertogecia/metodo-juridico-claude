'use strict';
// Método Jurídico: mapa do caso, retórica jurídica e acervo de teses numa extensão só.
// Copyright (c) 2026 Roberto Grécia Bessa. Todos os direitos reservados. Ver LICENSE.
const { servir } = require('./comum');
const mapa = require('./mapa');
const conferencia = require('./conferencia');
const retorica = require('./retorica');
const acervo = require('./acervo');
const print = require('./print');
const datajud = require('./datajud');
const atualizacao = require('./atualizacao');

const partes = [mapa, conferencia, retorica, print, acervo, datajud, atualizacao];

atualizacao.iniciarAvisoSemanal();

servir({
  nome: 'metodo-juridico',
  versao: atualizacao.VERSAO,
  instrucoes: [
    'Método Jurídico, do advogado @robertogrecia. Três partes, na ordem do trabalho, mais o print de documento (opcional) e a consulta de andamento no Datajud: o MAPA decide o quê (tese, pedido, prova); a RETÓRICA decide como redigir; o ACERVO guarda o que foi usado. Toda saída é rascunho para revisão do advogado, e decisão sobre tese, pedido e protocolo é sempre dele.',
    ...partes.map(p => p.instrucao),
  ].join('\n\n'),
  ferramentas: partes.flatMap(p => p.ferramentas),
  prompts: partes.flatMap(p => p.prompts || []),
  posResposta: atualizacao.acrescentarAviso,
  aoErro: atualizacao.aoErro,
});
