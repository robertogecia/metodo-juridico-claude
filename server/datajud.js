'use strict';
// Datajud (API Pública do CNJ): capa e movimentos de processo, só leitura, sem login.
// Copyright (c) 2026 Roberto Grécia Bessa. Todos os direitos reservados. Ver LICENSE.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { VERSAO } = require('./atualizacao');
const { API, WIKI_CHAVE, CHAVE_PUBLICA_WIKI_2026_12_22, MAX_LOTE, RE_ALIAS, EntradaRecusada, PortalRecusou, soDigitos, normalizarCnj, formatarCnj, aliasDoNumero, normalizarAlias, validarData, formatarProcesso, formatarNovidades, formatarBusca, corpoProcesso, corpoLote, corpoBusca, validarResposta, extrairChave , envelope } = require('./datajud-lib');

// ───────────── estado local (limitador + chave), compartilhado entre processos da extensão ─────────────
const PASTA = path.join(os.homedir(), ".datajud-processos-mcp");
const ARQ_ESTADO = path.join(PASTA, "limitador.json"), ARQ_CHAVE = path.join(PASTA, "chave.json");
const ESPACAMENTO_MS = 2500, COOLDOWN_INI_MS = 2 * 60_000, COOLDOWN_MAX_MS = 60 * 60_000; // 1 s deu HTTP 429 com 7 consultas seguidas (24/09/2026)
const ESPERA_RETRY_429_MS = 15_000, ESPERA_RETRY_SHARDS_MS = 5_000;
class RetryDepois extends Error { constructor(ms, motivo) { super(motivo); this.ms = ms; this.motivo = motivo; } }
const lerJson = (p) => { try { const e = JSON.parse(fs.readFileSync(p, "utf8")); return e && typeof e === "object" ? e : {}; } catch { return {}; } };
function gravarJson(p, e) { fs.mkdirSync(path.dirname(p), { recursive: true }); const t = `${p}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(e)); fs.renameSync(t, p); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ARQ_TRAVA = path.join(PASTA, "limitador.lock");
function comTrava(fn) { // trava por arquivo entre processos (Desktop + Cowork); trava órfã > 10 s é removida
  fs.mkdirSync(PASTA, { recursive: true });
  const limite = Date.now() + 5000;
  for (;;) {
    try { const fd = fs.openSync(ARQ_TRAVA, "wx"); try { return fn(); } finally { fs.closeSync(fd); try { fs.unlinkSync(ARQ_TRAVA); } catch {} } }
    catch (ex) {
      if (ex.code !== "EEXIST") throw ex;
      try { if (Date.now() - fs.statSync(ARQ_TRAVA).mtimeMs > 10_000) fs.unlinkSync(ARQ_TRAVA); } catch {}
      if (Date.now() > limite) throw new PortalRecusou("[CONSULTA NÃO REALIZADA] limitador ocupado por outro processo há mais de 5 s — tente de novo. Isto NÃO é 'processo não encontrado'.");
      const t = Date.now() + 20; while (Date.now() < t) {} // espera curta síncrona
    }
  }
}
function reservar() { return comTrava(reservarSemTrava); }
function reservarSemTrava() {
  const e = lerJson(ARQ_ESTADO), agora = Date.now(), ate = Number(e.cooldown_ate || 0);
  if (agora < ate) throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] Datajud em cooldown por bloqueio anterior — libera em ${Math.floor((ate - agora) / 60_000) + 1} min. Isto NÃO é 'processo não encontrado'.`);
  const espera = Math.max(0, Number(e.ultima || 0) + ESPACAMENTO_MS - agora);
  e.ultima = agora + espera; gravarJson(ARQ_ESTADO, e);
  return espera;
}
function registrarBloqueio(motivo, retryAfterS = 0) { return comTrava(() => {
  const e = lerJson(ARQ_ESTADO), n = Number(e.bloqueios_seguidos || 0);
  const passo = Math.max(Math.min(COOLDOWN_MAX_MS, COOLDOWN_INI_MS * 2 ** n), retryAfterS * 1000);
  e.bloqueios_seguidos = n + 1; e.cooldown_ate = Date.now() + passo;
  e.incidentes = [...(e.incidentes || []).slice(-19), { quando: new Date().toISOString(), motivo: motivo.slice(0, 200) }];
  gravarJson(ARQ_ESTADO, e);
  return passo;
}); }
function registrarSucesso() { comTrava(() => { const e = lerJson(ARQ_ESTADO); if (e.bloqueios_seguidos) { e.bloqueios_seguidos = 0; gravarJson(ARQ_ESTADO, e); } }); }
function chaveAtual() {
  const env = (process.env.DATAJUD_APIKEY || "").trim();
  if (env) return [env, "variável DATAJUD_APIKEY"];
  const c = lerJson(ARQ_CHAVE);
  if (c.chave) return [String(c.chave), `relida da wiki em ${c.quando || "?"}`];
  return [CHAVE_PUBLICA_WIKI_2026_12_22, "embutida (wiki do CNJ, 22/12/2026)"];
}

async function requisitar(url, corpo, chave) {
  const espera = reservar(); if (espera) await sleep(espera);
  const headers = { "User-Agent": `Metodo-Juridico/${VERSAO} (consulta publica)`, Accept: "application/json" };
  if (chave) headers.Authorization = `APIKey ${chave}`;
  if (corpo) headers["Content-Type"] = "application/json";
  return fetch(url, { method: corpo ? "POST" : "GET", headers, body: corpo ? JSON.stringify(corpo) : undefined, redirect: "manual", signal: AbortSignal.timeout(90_000) });
}

async function pesquisarUma(alias, corpo, operacao, ultima = true) {
  if (!RE_ALIAS.test(alias)) throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] alias inválido: ${alias.slice(0, 40)}`);
  const url = `${API}/api_publica_${alias}/_search`;
  const [chave] = chaveAtual();
  let r;
  try { r = await requisitar(url, corpo, chave); }
  catch (ex) { if (ex instanceof PortalRecusou) throw ex; throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] falha de rede em ${operacao}: ${ex.name}: ${ex.message}. Isto NÃO é 'processo não encontrado'.`); }
  let notaWiki = "";
  if (r.status === 401 && !(process.env.DATAJUD_APIKEY || "").trim()) { // chave pública trocada? relê a wiki UMA vez; grava só se a nova funcionar (red team #8, #10-12)
    try {
      const w = await requisitar(WIKI_CHAVE, null, null);
      const nova = w.status === 200 ? extrairChave(await w.text()) : "";
      notaWiki = `wiki HTTP ${w.status}` + (w.status === 200 ? "" : " (redirecionamento/indisponível)");
      if (nova && nova !== chave) {
        const r2 = await requisitar(url, corpo, nova);
        if (r2.status === 200) { gravarJson(ARQ_CHAVE, { chave: nova, quando: new Date().toLocaleString("sv-SE", { timeZone: "America/Porto_Velho" }).slice(0, 16) }); r = r2; }
        else if (r2.status !== 401) r = r2;
        else notaWiki += "; a chave lida da wiki TAMBÉM foi recusada (401)";
      } else if (w.status === 200) notaWiki += nova ? "; a wiki traz a mesma chave já recusada" : "; nenhuma chave nova na página";
    } catch (ex) { notaWiki = `releitura da wiki falhou: ${ex.name}: ${ex.message}`; }
  }
  if (r.status === 401) throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] o Datajud recusou a chave pública (HTTP 401) em ${operacao}; ${notaWiki || "wiki não consultada"}. Confira ${WIKI_CHAVE} e defina DATAJUD_APIKEY. Isto NÃO é 'processo não encontrado'.`);
  if ([429, 502, 503, 504].includes(r.status) && !ultima) {
    const h = r.headers.get("retry-after") || "";
    throw new RetryDepois(/^\d+$/.test(h) ? Math.min(+h, 60) * 1000 : ESPERA_RETRY_429_MS, `HTTP ${r.status}`);
  }
  if ([403, 429, 503].includes(r.status)) {
    const h = r.headers.get("retry-after") || "";
    const ra = /^\d+$/.test(h) ? +h : Math.max(0, (Date.parse(h) - Date.now()) / 1000) || 0;
    const passo = registrarBloqueio(`${operacao}: HTTP ${r.status}`, ra);
    throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] o Datajud recusou (HTTP ${r.status}) em ${operacao}; cooldown de ${Math.floor(passo / 60_000)} min armado. Isto NÃO é 'processo não encontrado'.`);
  }
  if (r.status !== 200) throw new PortalRecusou(`[CONSULTA NÃO REALIZADA] HTTP ${r.status} em ${operacao} — isto NÃO é 'processo não encontrado'${r.status === 404 ? " (404 = índice deste tribunal não existe na API pública)" : ""}`);
  let d; try { d = await r.json(); } catch (ex) {
    throw new PortalRecusou(ex?.name === "TimeoutError" || ex?.name === "AbortError"
      ? `[CONSULTA NÃO REALIZADA] tempo esgotado lendo a resposta em ${operacao} — isto NÃO é 'processo não encontrado'.`
      : `[CONSULTA NÃO REALIZADA] resposta não-JSON em ${operacao}`); }
  if (!ultima && d && typeof d === "object" && (d.timed_out || (d._shards && d._shards.failed)))
    throw new RetryDepois(ESPERA_RETRY_SHARDS_MS, `resposta incompleta (shards com falha=${d._shards?.failed})`);
  validarResposta(d, operacao);
  registrarSucesso();
  return d;
}

/** No máximo UMA nova tentativa: 429/503 (Retry-After, teto 60 s, ou 15 s) e shards falhando (5 s). Só a 2ª falha arma o cooldown. */
async function pesquisar(alias, corpo, operacao) {
  try { return await pesquisarUma(alias, corpo, operacao, false); }
  catch (ex) {
    if (!(ex instanceof RetryDepois)) throw ex;
    await sleep(ex.ms);
    return pesquisarUma(alias, corpo, `${operacao} (2ª tentativa após ${ex.motivo})`, true);
  }
}

// ───────────── operações ─────────────
async function consultarProcesso({ numero, tribunal = "", max_movimentos = 30, desde = "" }) {
  const d20 = normalizarCnj(numero), alias = tribunal ? normalizarAlias(tribunal) : aliasDoNumero(d20);
  desde = validarData(desde, "desde");
  const r = await pesquisar(alias, corpoProcesso(d20), `consulta de ${formatarCnj(d20)}`);
  return formatarProcesso(r.hits.hits || [], d20, Math.max(1, Math.min(+max_movimentos || 30, 300)), desde);
}
async function novidades({ numeros, desde }) {
  desde = validarData(desde, "desde");
  if (!desde) throw new EntradaRecusada("`desde` (AAAA-MM-DD) é obrigatório");
  if (!numeros?.length || numeros.length > MAX_LOTE) throw new EntradaRecusada(`informe de 1 a ${MAX_LOTE} números por chamada`);
  const porAlias = {}, falhas = {}, porNumero = {};
  for (const bruto of numeros) {
    try { const d20 = normalizarCnj(bruto); (porAlias[aliasDoNumero(d20)] ??= []).push(d20); }
    catch (ex) { falhas[soDigitos(bruto) || String(bruto).slice(0, 30)] = ex.message; }
  }
  for (const [alias, l] of Object.entries(porAlias)) {
    const lote = [...new Set(l)];
    let r;
    try { r = await pesquisar(alias, corpoLote(lote), `lote ${alias.toUpperCase()}`); }
    catch (ex) { const m = ex instanceof PortalRecusou ? ex.message : `[CONSULTA NÃO REALIZADA] erro interno: ${ex?.message || ex}`; for (const n of lote) falhas[n] = m.slice(0, 160); continue; }
    for (const n of lote) porNumero[n] = [];
    const hits = r.hits.hits || [], tot = r.hits.total?.value || 0;
    if (tot > hits.length) { for (const n of lote) falhas[n] = `[CONSULTA NÃO REALIZADA] lote ${alias.toUpperCase()} truncado (${tot} registros, ${hits.length} devolvidos) — consulte menos números por vez`; continue; }
    for (const h of hits) (porNumero[(h._source || {}).numeroProcesso || ""] ??= []).push(h);
  }
  return formatarNovidades(porNumero, falhas, desde);
}
async function buscar(args) {
  const alias = normalizarAlias(args.tribunal);
  return formatarBusca(await pesquisar(alias, corpoBusca(args), `busca ${alias.toUpperCase()}`), alias);
}
function diagnostico() {
  const e = lerJson(ARQ_ESTADO), [, origem] = chaveAtual(), cd = Number(e.cooldown_ate || 0), agora = Date.now();
  return [`Datajud no Método Jurídico ${VERSAO} — sem rede`, `Chave pública: ${origem}`,
    `Cooldown: ${agora < cd ? `ATIVO por mais ${Math.floor((cd - agora) / 60_000) + 1} min` : "nenhum"}`,
    `Espaçamento mínimo: ${ESPACAMENTO_MS / 1000}s · lote máximo: ${MAX_LOTE} números · estado em ${PASTA}`,
    ...(e.incidentes || []).slice(-5).map((i) => `  incidente ${i.quando}: ${i.motivo}`)].join("\n");
}

const seguro = async fn => {
  try { return envelope(await fn()); }
  catch (ex) {
    if (ex instanceof EntradaRecusada) return `[ENTRADA RECUSADA] ${ex.message}`;
    if (ex instanceof PortalRecusou) return ex.message;
    throw new Error(`[CONSULTA NÃO REALIZADA] erro interno: ${ex?.message || ex}`);
  }
};

const str = { type: 'string' }, int = { type: 'integer' };
const obj = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const rede = { readOnlyHint: true, openWorldHint: true };

module.exports = {
  instrucao: 'Para saber o que andou num processo (capa e movimentos pelo número CNJ) use consultar_processo_datajud; para vários, novidades_processos_datajud. É metadado público com dias ou semanas de atraso, sem partes nem teor: nunca conte prazo por ele, e [CONSULTA NÃO REALIZADA] nunca é "processo não encontrado".',
  ferramentas: [
    { name: 'consultar_processo_datajud', description: "Capa e movimentos de UM processo pelo número CNJ, em todos os graus que o tribunal carregou (1º grau, 2º grau, juizado, turma recursal). " +
    "O tribunal sai do próprio número (segmento J.TR); `tribunal` só para forçar outro índice (ex.: recurso no STJ de processo de origem estadual — o número de origem NÃO acha o processo no STJ; lá o número é outro). `desde` AAAA-MM-DD. " +
    "NÃO traz partes, advogados, peças nem teor de decisão/intimação; sigiloso não aparece; o índice chega com dias ou SEMANAS de atraso (a saída mostra a data da última carga). " +
    "NUNCA use data daqui para contar prazo — prazo é DJEN + uma calculadora de prazo. `[CONSULTA NÃO REALIZADA]` nunca equivale a 'processo não encontrado'. " +
    "VÁRIOS números: use novidades_processos_datajud (1 requisição por tribunal), nunca várias chamadas desta em paralelo — o Datajud devolve HTTP 429.",
      inputSchema: obj({ numero: str, tribunal: str, max_movimentos: int, desde: str }, ['numero']), annotations: rede, run: a => seguro(() => consultarProcesso(a)) },
    { name: 'novidades_processos_datajud', description: "FORMA CERTA de consultar vários processos de uma vez (não dispare consultar_processo_datajud em paralelo: dá HTTP 429). Para uma lista de até 25 números CNJ (de qualquer tribunal, misturados), diz quais tiveram movimento desde `desde` (AAAA-MM-DD) e quais não — uma requisição por tribunal. " +
    "Serve para a varredura da carteira ('o que andou?') e para achar movimento que NÃO gerou publicação no DJEN (conclusão, juntada, remessa). Não substitui o DJEN: 'sem movimento novo' só é dito quando a carga do índice alcança o período; carga anterior a `desde` sai como 'JANELA NÃO COBERTA'. A saída marca ⚠ a defasagem.",
      inputSchema: obj({ numeros: { type: 'array', items: str, minItems: 1, maxItems: MAX_LOTE }, desde: str }, ['numeros', 'desde']), annotations: rede, run: a => seguro(() => novidades(a)) },
    { name: 'buscar_processos_datajud', description: "Lista processos de um tribunal por código de classe, de assunto (Tabelas Processuais Unificadas do CNJ), de órgão julgador e/ou grau (G1, G2, JE, TR…), com a contagem total do índice. " +
    "Os códigos aparecem entre colchetes na saída de consultar_processo_datajud — consulte um processo conhecido para descobri-los. NÃO busca por nome de parte, advogado, OAB nem texto livre (a API pública não tem esses campos). Contagem é do índice público, sem sigilosos: indício, não estatística.",
      inputSchema: obj({ tribunal: str, classe_codigo: int, assunto_codigo: int, orgao_julgador_codigo: int, grau: str, atualizado_desde: str, limite: int }, ['tribunal']), annotations: rede, run: a => seguro(() => buscar(a)) },
    { name: 'diagnostico_datajud', description: "Origem da chave pública em uso, cooldown e últimos incidentes do limitador. Não usa rede.",
      inputSchema: obj({}), annotations: { readOnlyHint: true, openWorldHint: false }, run: async () => diagnostico() },
  ],
};
