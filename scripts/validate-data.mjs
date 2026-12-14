import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_PATH = path.join(ROOT_DIR, 'docs', 'regras-vk.md');
const DATA_DIR = path.join(ROOT_DIR, 'src', 'data');

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function assert(condition, msg) {
  if (!condition) fail(msg);
}

function cleanHeading(raw) {
  return String(raw || '')
    .replace(/\s*\(\([^)]*\)\)\s*$/, '')
    .trim();
}

function readJson(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    fail(`Arquivo JSON ausente: src/data/${filename}`);
    return null;
  }
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

// ============================================================================
// Varredura independente do Markdown original (docs/regras-vk.md)
// ============================================================================

function scanSourceMarkdown(content) {
  const lines = content.split(/\r?\n/);
  const blockCounts = {
    watermark: 0,
    title: 0,
    head: 0,
    note: 0,
    rules: 0,
    math: 0,
    item: 0,
  };
  const sourceItems = [];
  const sourceTables = [];

  // 1. Blocos delimitados Scribe
  let depth = 0;
  let curType = null;
  let curStart = 0;
  let curLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (depth === 0) {
      const m = line.match(/^([a-zA-Z0-9_-]+)\s*\($/);
      if (m) {
        curType = m[1];
        curStart = i + 1;
        curLines = [];
        depth = 1;
        if (curType in blockCounts) blockCounts[curType]++;
        else fail(`Bloco Scribe inesperado no fonte: "${curType}" (linha ${curStart})`);
        continue;
      }
    } else {
      if (/^[a-zA-Z0-9_-]+\s*\($/.test(line)) {
        depth++;
        curLines.push(line);
      } else if (line.trim() === ')') {
        depth--;
        if (depth === 0) {
          if (curType === 'item') {
            const h1 = curLines.find((l) => /^#\s+/.test(l)) || '';
            const h2 = curLines.find((l) => /^##\s+/.test(l)) || '';
            sourceItems.push({
              titulo: cleanHeading(h1.replace(/^#\s+/, '')),
              subtitulo: h2.replace(/^##\s+/, '').trim(),
              linhaInicio: curStart,
              linhaFim: i + 1,
            });
          }
          curType = null;
        } else {
          curLines.push(line);
        }
      } else {
        curLines.push(line);
      }
    }
  }

  // 2. Tabelas Markdown via linha separadora
  const sepRegex = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/;
  for (let i = 1; i < lines.length; i++) {
    if (!sepRegex.test(lines[i])) continue;
    const headerIdx = i - 1;
    let titulo = '';
    if (headerIdx > 0 && /^#####\s+/.test(lines[headerIdx - 1])) {
      titulo = cleanHeading(lines[headerIdx - 1].replace(/^#####\s+/, ''));
    }
    const colunas = lines[headerIdx]
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

    let endIdx = i;
    while (
      endIdx + 1 < lines.length &&
      lines[endIdx + 1].includes('|') &&
      lines[endIdx + 1].trim() !== '|' &&
      !lines[endIdx + 1].trim().startsWith('. ')
    ) {
      endIdx++;
    }

    const hasFootnote =
      endIdx + 1 < lines.length && /^\.\s+/.test(lines[endIdx + 1]);

    sourceTables.push({
      titulo: titulo || colunas.join(' / '),
      colunas: colunas.length,
      linhas: endIdx - i,
      hasFootnote,
      linhaInicio: headerIdx + 1,
      linhaFim: endIdx + 1,
    });
  }

  return { totalLinhas: lines.length, blockCounts, sourceItems, sourceTables };
}

// ============================================================================
// Coleta dos dados extraídos nos 9 JSONs
// ============================================================================

function collectSecaoResources(secoes, acc) {
  for (const s of secoes || []) {
    if (s.tabelas) acc.tabelas.push(...s.tabelas);
    if (s.notas) acc.notas.push(...s.notas);
    if (s.formulas) acc.formulas.push(...s.formulas);
    if (s.subsecoes) collectSecaoResources(s.subsecoes, acc);
  }
}

function checkUniqueIds(list, label) {
  const seen = new Set();
  for (const entry of list) {
    assert(entry && typeof entry.id === 'string' && entry.id.length > 0, `${label}: registro sem id`);
    if (entry?.id) {
      if (seen.has(entry.id)) {
        fail(`${label}: id duplicado "${entry.id}"`);
      }
      seen.add(entry.id);
    }
  }
}

function main() {
  const sourceContent = fs.readFileSync(SOURCE_PATH, 'utf8');
  const source = scanSourceMarkdown(sourceContent);

  const criacao = readJson('criacao.json');
  const evolucao = readJson('evolucao.json');
  const lideranca = readJson('lideranca.json');
  const atividades = readJson('atividades.json');
  const talentos = readJson('talentos.json');
  const regrasGerais = readJson('regras-gerais.json');
  const estruturas = readJson('estruturas.json');
  const eventos = readJson('eventos.json');
  const tabelas = readJson('tabelas.json');

  if (errors.length > 0) {
    console.error('Falha ao carregar arquivos JSON:', errors);
    process.exit(1);
  }

  // --------------------------------------------------------------------------
  // 1. Validação por domínio e campos obrigatórios
  // --------------------------------------------------------------------------

  // 1.1 criacao.json
  assert(Boolean(criacao.metadados?.watermark), 'criacao.json: watermark ausente');
  assert(Boolean(criacao.metadados?.titulo), 'criacao.json: titulo ausente');
  assert(Boolean(criacao.metadados?.cabecalho?.titulo), 'criacao.json: cabecalho ausente');
  assert(Boolean(criacao.visaoGeral?.cabecalho?.titulo), 'criacao.json: visaoGeral.cabecalho ausente');
  assert(criacao.atributos.lista.length === 4, `criacao.json: esperados 4 atributos, encontrados ${criacao.atributos.lista.length}`);
  assert(criacao.passos.length === 10, `criacao.json: esperados 10 passos, encontrados ${criacao.passos.length}`);
  assert(criacao.licencas.length === 5, `criacao.json: esperadas 5 licenças, encontradas ${criacao.licencas.length}`);
  assert(criacao.regioesCentrais.length === 4, `criacao.json: esperadas 4 regiões centrais, encontradas ${criacao.regioesCentrais.length}`);
  assert(criacao.governos.length === 6, `criacao.json: esperados 6 governos, encontrados ${criacao.governos.length}`);
  checkUniqueIds(criacao.licencas, 'criacao.licencas');
  checkUniqueIds(criacao.regioesCentrais, 'criacao.regioesCentrais');
  checkUniqueIds(criacao.governos, 'criacao.governos');

  for (const l of criacao.licencas) {
    assert(l.nome && l.descricao && l.melhoriasAtributo && l.defeitoAtributo && l.periciasConcedidas, `Licença incompleta: ${l.nome}`);
  }
  for (const r of criacao.regioesCentrais) {
    assert(r.nome && r.descricao && r.melhoriaAtributo && r.periciasConcedidas, `Região Central incompleta: ${r.nome}`);
  }
  for (const g of criacao.governos) {
    assert(g.nome && g.descricao && g.melhoriasAtributo && g.proficienciasPericia && g.talentoBonus, `Governo incompleto: ${g.nome}`);
  }

  // 1.2 evolucao.json
  assert(evolucao.niveis.length === 20, `evolucao.json: esperados 20 níveis, encontrados ${evolucao.niveis.length}`);
  assert(evolucao.tabelaEvolucao.linhas.length === 20, `evolucao.json: tabelaEvolucao deve ter 20 linhas`);
  assert(evolucao.subindoDeNivel.habilidades.length === 16, `evolucao.json: esperadas 16 habilidades, encontradas ${evolucao.subindoDeNivel.habilidades.length}`);
  checkUniqueIds(evolucao.subindoDeNivel.habilidades, 'evolucao.habilidades');
  for (const h of evolucao.subindoDeNivel.habilidades) {
    assert(h.nome && h.conteudo.length > 0, `Habilidade de evolução sem conteúdo: ${h.nome}`);
  }

  // 1.3 lideranca.json
  assert(lideranca.regrasGerais.length > 0, 'lideranca.json: regrasGerais vazias');
  assert(Boolean(lideranca.formatoFuncao?.titulo), 'lideranca.json: formatoFuncao ausente');
  assert(lideranca.funcoes.length === 8, `lideranca.json: esperadas 8 funções, encontradas ${lideranca.funcoes.length}`);
  checkUniqueIds(lideranca.funcoes, 'lideranca.funcoes');
  for (const f of lideranca.funcoes) {
    assert(
      f.nome && f.descricao && f.penalidadeDesocupacao && f.periciasRelevantes && f.periciasEspecializadas,
      `Função de liderança incompleta: ${f.nome}`,
    );
  }

  // 1.4 atividades.json
  assert(atividades.atividadesGerais.length === 17, `atividades.json: esperadas 17 atividades gerais, encontradas ${atividades.atividadesGerais.length}`);
  assert(atividades.pericias.length === 16, `atividades.json: esperadas 16 perícias, encontradas ${atividades.pericias.length}`);
  assert(atividades.quadrosAuxiliares.length === 2, `atividades.json: esperados 2 quadros auxiliares, encontrados ${atividades.quadrosAuxiliares.length}`);
  assert(Boolean(atividades.fazendoTestes?.formula), 'atividades.json: fórmula de testes ausente');

  const todasAtividadesPericias = atividades.pericias.flatMap((p) => [
    ...p.atividadesDestreinadas,
    ...p.atividadesTreinadas,
  ]);
  const todasAtividades = [...atividades.atividadesGerais, ...todasAtividadesPericias];
  checkUniqueIds(todasAtividades, 'atividades');
  checkUniqueIds(atividades.pericias, 'atividades.pericias');

  for (const a of todasAtividades) {
    assert(a.nome && a.nomeOriginal, `Atividade sem nome (linha ${a.linhaInicio})`);
    assert(a.tracos.length > 0, `Atividade sem traços: ${a.nome}`);
    assert(a.descricao.length > 0, `Atividade sem descrição: ${a.nome}`);
    if (a.nome !== 'Atenção Focada') {
      assert(
        a.grausSucesso.sucessoCritico &&
          a.grausSucesso.sucesso &&
          a.grausSucesso.falha &&
          a.grausSucesso.falhaCritica,
        `Atividade sem todos os 4 graus de sucesso: ${a.nome}`,
      );
    }
  }

  // 1.5 talentos.json
  assert(talentos.tabelaResumo.linhas.length === 19, `talentos.json: tabelaResumo deve ter 19 linhas`);
  assert(talentos.talentos.length === 19, `talentos.json: esperados 19 talentos, encontrados ${talentos.talentos.length}`);
  checkUniqueIds(talentos.talentos, 'talentos');
  const resumoTalentoSet = new Set(talentos.tabelaResumo.linhas.map((r) => `${r[0]}|${r[1]}`));
  for (const t of talentos.talentos) {
    assert(t.nome && t.tracos.length > 0 && t.descricao.length > 0, `Talento incompleto: ${t.nome}`);
    assert(
      resumoTalentoSet.has(`${t.nome}|${t.nivel}`),
      `Talento "${t.nome}" (nível ${t.nivel}) não encontrado na tabelaResumo`,
    );
  }

  // 1.6 regras-gerais.json
  const rgAcc = { tabelas: [], notas: [], formulas: [] };
  collectSecaoResources(regrasGerais.regrasDeReino.secoes, rgAcc);
  collectSecaoResources(regrasGerais.experiencia.secoes, rgAcc);
  collectSecaoResources(regrasGerais.assentamentos.secoes, rgAcc);
  for (const fase of regrasGerais.administrandoUmReino.fases) {
    rgAcc.tabelas.push(...fase.tabelas);
    for (const etapa of fase.etapas) {
      rgAcc.formulas.push(...etapa.formulas);
    }
  }
  assert(Boolean(regrasGerais.administrandoUmReino.estruturaTurno), 'regras-gerais.json: bloco rules Estrutura do Turno ausente');
  assert(regrasGerais.administrandoUmReino.fases.length === 4, `regras-gerais.json: esperadas 4 fases do turno, encontradas ${regrasGerais.administrandoUmReino.fases.length}`);
  assert(rgAcc.tabelas.length === 10, `regras-gerais.json: esperadas 10 tabelas, encontradas ${rgAcc.tabelas.length}`);
  assert(rgAcc.notas.length === 2, `regras-gerais.json: esperadas 2 notas, encontradas ${rgAcc.notas.length}`);
  assert(rgAcc.formulas.length === 2, `regras-gerais.json: esperadas 2 fórmulas, encontradas ${rgAcc.formulas.length}`);

  // 1.7 estruturas.json
  assert(Boolean(estruturas.formatoEstrutura?.titulo), 'estruturas.json: formatoEstrutura ausente');
  assert(estruturas.estruturas.length === 84, `estruturas.json: esperadas 84 estruturas, encontradas ${estruturas.estruturas.length}`);
  checkUniqueIds(estruturas.estruturas, 'estruturas');
  for (const e of estruturas.estruturas) {
    assert(e.nome && e.tracos.length > 0, `Estrutura sem nome ou traços: ${e.nome}`);
    if (e.nome !== 'Loja') {
      assert(Boolean(e.descricao), `Estrutura sem descrição: ${e.nome}`);
    }
    assert(Boolean(e.lotesTexto) && Boolean(e.custo?.texto) && Boolean(e.construcao?.texto), `Estrutura sem lotes/custo/construção: ${e.nome}`);
    assert(
      Boolean(e.bonusDeItem || e.efeitos || e.ruina),
      `Estrutura sem bônus de item, ruína ou efeitos: ${e.nome}`,
    );
    if (e.nome !== 'Detrito') {
      assert(e.nivel !== null && e.nivel >= 0 && e.nivel <= 15, `Estrutura com nível inválido: ${e.nome} (${e.nivelTexto})`);
      assert(e.custo.pr !== null, `Estrutura sem PR numérico em custo: ${e.nome} (${e.custo.texto})`);
      assert(e.construcao.pericias.length > 0 && e.construcao.cd !== null, `Estrutura sem perícia/CD de construção: ${e.nome} (${e.construcao.texto})`);
    }
  }

  // 1.8 eventos.json
  assert(Boolean(eventos.resolvendoEventos?.cdsEvento?.formula), 'eventos.json: fórmula de CD de Evento ausente');
  assert(Boolean(eventos.formatoEvento?.titulo), 'eventos.json: formatoEvento ausente');
  for (const campo of ['descricao', 'localizacao', 'evento', 'periciaDeReino', 'lider', 'resultadosDoEvento', 'resolucao', 'especial']) {
    assert(Boolean(eventos.formatoEvento?.[campo]), `eventos.json: campo "${campo}" ausente em formatoEvento`);
  }

  // 1.9 tabelas.json (Apêndice)
  assert(tabelas.secoes.length === 6, `tabelas.json: esperadas 6 seções no apêndice, encontradas ${tabelas.secoes.length}`);
  assert(tabelas.tabelas.length === 17, `tabelas.json: esperadas 17 tabelas no apêndice, encontradas ${tabelas.tabelas.length}`);
  checkUniqueIds(tabelas.tabelas, 'tabelas');

  // Conferência cruzada: estruturas.json (84) === tabelas de estruturas por nível no apêndice (43 + 41 = 84)
  const tabNiveis = tabelas.tabelas.filter((t) =>
    t.titulo.startsWith('Requisitos de Construção de Estruturas (Níveis'),
  );
  const nomesEstruturasApendice = new Set(tabNiveis.flatMap((t) => t.linhas.map((r) => r[0])));
  assert(
    nomesEstruturasApendice.size === estruturas.estruturas.length,
    `Divergência entre estruturas.json (${estruturas.estruturas.length}) e apêndice por nível (${nomesEstruturasApendice.size})`,
  );
  for (const e of estruturas.estruturas) {
    assert(
      nomesEstruturasApendice.has(e.nome),
      `Estrutura "${e.nome}" presente em estruturas.json mas ausente na tabela de níveis do apêndice`,
    );
  }

  // --------------------------------------------------------------------------
  // 2. Conferência global: Markdown original vs soma dos 9 JSONs
  // --------------------------------------------------------------------------

  const extractedItems = [
    ...criacao.licencas.map((x) => ({ titulo: x.nome, origem: 'criacao.licencas' })),
    ...criacao.regioesCentrais.map((x) => ({ titulo: x.nome, origem: 'criacao.regioesCentrais' })),
    ...criacao.governos.map((x) => ({ titulo: x.nome, origem: 'criacao.governos' })),
    { titulo: lideranca.formatoFuncao.titulo, origem: 'lideranca.formatoFuncao' },
    ...lideranca.funcoes.map((x) => ({ titulo: x.nome, origem: 'lideranca.funcoes' })),
    ...atividades.atividadesGerais.map((x) => ({ titulo: x.nomeOriginal, origem: 'atividades.gerais' })),
    ...todasAtividadesPericias.map((x) => ({ titulo: x.nomeOriginal, origem: 'atividades.pericias' })),
    ...talentos.talentos.map((x) => ({ titulo: x.nome, origem: 'talentos.talentos' })),
    { titulo: estruturas.formatoEstrutura.titulo, origem: 'estruturas.formatoEstrutura' },
    ...estruturas.estruturas.map((x) => ({ titulo: x.nome, origem: 'estruturas.estruturas' })),
    { titulo: eventos.formatoEvento.titulo, origem: 'eventos.formatoEvento' },
  ];

  const extractedNotes = [
    ...criacao.passos.flatMap((p) => p.notas),
    ...atividades.quadrosAuxiliares,
    ...rgAcc.notas,
  ];

  const extractedMath = [
    ...criacao.passos.flatMap((p) => p.formulas),
    atividades.fazendoTestes.formula,
    ...rgAcc.formulas,
    eventos.resolvendoEventos.cdsEvento.formula,
  ].filter(Boolean);

  const extractedRules = regrasGerais.administrandoUmReino.estruturaTurno ? 1 : 0;
  const extractedHeads = [criacao.metadados.cabecalho, criacao.visaoGeral.cabecalho].filter(Boolean).length;

  const extractedTables = [
    evolucao.tabelaEvolucao,
    lideranca.tabelaPericiasRelevantes,
    lideranca.tabelaPericiasEspecializadas,
    atividades.tabelaPericiasAtividades,
    atividades.fazendoTestes.tabelaBonusProficiencia,
    talentos.tabelaResumo,
    ...rgAcc.tabelas,
    ...tabelas.tabelas,
  ].filter(Boolean);

  // Conferir totais de blocos
  assert(
    extractedItems.length === source.blockCounts.item,
    `Contagem de item(...) diverge: fonte=${source.blockCounts.item}, extraído=${extractedItems.length}`,
  );
  assert(
    extractedNotes.length === source.blockCounts.note,
    `Contagem de note(...) diverge: fonte=${source.blockCounts.note}, extraído=${extractedNotes.length}`,
  );
  assert(
    extractedMath.length === source.blockCounts.math,
    `Contagem de math(...) diverge: fonte=${source.blockCounts.math}, extraído=${extractedMath.length}`,
  );
  assert(
    extractedRules === source.blockCounts.rules,
    `Contagem de rules(...) diverge: fonte=${source.blockCounts.rules}, extraído=${extractedRules}`,
  );
  assert(
    extractedHeads === source.blockCounts.head,
    `Contagem de head(...) diverge: fonte=${source.blockCounts.head}, extraído=${extractedHeads}`,
  );

  // Conferência nominal (multiplicidade exata) dos 176 item(...)
  const freqMap = (arr) => {
    const map = new Map();
    for (const k of arr) map.set(k, (map.get(k) || 0) + 1);
    return map;
  };
  const srcItemFreq = freqMap(source.sourceItems.map((i) => i.titulo));
  const extItemFreq = freqMap(extractedItems.map((i) => i.titulo));

  for (const [titulo, count] of srcItemFreq.entries()) {
    const got = extItemFreq.get(titulo) || 0;
    if (got !== count) {
      fail(`Item "${titulo}": esperado ${count}x no fonte, encontrado ${got}x nos JSONs`);
    }
  }
  for (const [titulo, count] of extItemFreq.entries()) {
    if (!srcItemFreq.has(titulo)) {
      fail(`Item extraído "${titulo}" (${count}x) não existe no Markdown original`);
    }
  }

  // Conferência integral das 33 tabelas (quantidade, linhas, colunas e rodapés)
  assert(
    extractedTables.length === source.sourceTables.length,
    `Contagem de tabelas diverge: fonte=${source.sourceTables.length}, extraído=${extractedTables.length}`,
  );

  const extTableByStart = new Map(extractedTables.map((t) => [t.linhaInicio, t]));
  for (const st of source.sourceTables) {
    const et = extTableByStart.get(st.linhaInicio);
    if (!et) {
      fail(`Tabela na linha ${st.linhaInicio} ("${st.titulo}") não encontrada nos JSONs`);
      continue;
    }
    if (et.colunas.length !== st.colunas) {
      fail(`Tabela "${st.titulo}" (L${st.linhaInicio}): colunas fonte=${st.colunas}, extraído=${et.colunas.length}`);
    }
    if (et.linhas.length !== st.linhas) {
      fail(`Tabela "${st.titulo}" (L${st.linhaInicio}): linhas fonte=${st.linhas}, extraído=${et.linhas.length}`);
    }
    if (st.hasFootnote && !et.rodape) {
      fail(`Tabela "${st.titulo}" (L${st.linhaInicio}): rodapé perdido na extração`);
    }
  }

  // --------------------------------------------------------------------------
  // 3. Relatório final
  // --------------------------------------------------------------------------

  console.log('======================================================================');
  console.log('RELATÓRIO DE VALIDAÇÃO — COMPÊNDIO DE REINO V&K (docs/regras-vk.md)');
  console.log('======================================================================');
  console.log(`Linhas no Markdown fonte: ${source.totalLinhas}`);
  console.log('');
  console.log('Conferência de Blocos Scribe e Tabelas (Fonte vs JSONs):');
  console.log(`  item(...)  : ${source.blockCounts.item} no fonte | ${extractedItems.length} nos JSONs`);
  console.log(`  note(...)  : ${source.blockCounts.note} no fonte | ${extractedNotes.length} nos JSONs`);
  console.log(`  rules(...) : ${source.blockCounts.rules} no fonte | ${extractedRules} nos JSONs`);
  console.log(`  math(...)  : ${source.blockCounts.math} no fonte | ${extractedMath.length} nos JSONs`);
  console.log(`  head(...)  : ${source.blockCounts.head} no fonte | ${extractedHeads} nos JSONs`);
  console.log(`  Tabelas    : ${source.sourceTables.length} no fonte | ${extractedTables.length} nos JSONs`);
  console.log('');
  console.log('Detalhamento por arquivo em src/data/:');
  console.log(`  1. criacao.json       : 4 atributos, ${criacao.passos.length} passos, ${criacao.licencas.length} licenças, ${criacao.regioesCentrais.length} regiões centrais, ${criacao.governos.length} governos (15 items, 1 note, 1 math)`);
  console.log(`  2. evolucao.json      : ${evolucao.niveis.length} níveis (tabela), ${evolucao.subindoDeNivel.habilidades.length} habilidades (1 tabela)`);
  console.log(`  3. lideranca.json     : 1 modelo + ${lideranca.funcoes.length} funções (9 items, 2 tabelas)`);
  console.log(`  4. atividades.json    : ${atividades.atividadesGerais.length} gerais + ${todasAtividadesPericias.length} de ${atividades.pericias.length} perícias = ${todasAtividades.length} atividades (47 items, 2 notes, 1 math, 2 tabelas)`);
  console.log(`  5. talentos.json      : ${talentos.talentos.length} talentos (19 items, 1 tabela)`);
  console.log(`  6. regras-gerais.json : ${regrasGerais.regrasDeReino.secoes.length} seções de reino, ${regrasGerais.administrandoUmReino.fases.length} fases do turno, ${regrasGerais.experiencia.secoes.length} seções de XP, ${regrasGerais.assentamentos.secoes.length} seções de assentamentos (${rgAcc.tabelas.length} tabelas, ${rgAcc.notas.length} notes, ${rgAcc.formulas.length} math, 1 rules)`);
  console.log(`  7. estruturas.json    : 1 modelo + ${estruturas.estruturas.length} estruturas (Detrito + níveis 0–15) (85 items)`);
  console.log(`  8. eventos.json       : 1 modelo de evento + regras/CDs (1 item, 1 math)`);
  console.log(`  9. tabelas.json       : ${tabelas.secoes.length} seções do apêndice (${tabelas.tabelas.length} tabelas)`);
  console.log('======================================================================');

  if (errors.length > 0) {
    console.error(`\nFALHA NA VALIDAÇÃO (${errors.length} erro(s)):`);
    for (const err of errors) {
      console.error(`  [ERRO] ${err}`);
    }
    process.exit(1);
  }

  console.log('\nVALIDAÇÃO 100% APROVADA — Nenhum bloco, item, tabela ou campo obrigatório perdido.');
}

main();
