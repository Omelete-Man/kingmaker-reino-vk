import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_PATH = path.join(ROOT_DIR, 'docs', 'regras-vk.md');
const OUTPUT_DIR = path.join(ROOT_DIR, 'src', 'data');

// ============================================================================
// Utilitários de texto e slug
// ============================================================================

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Remove marcadores de índice/âncora do Scribe `((...))` mantendo o texto limpo
 * e derivando a âncora normalizada a partir do marcador quando presente.
 */
function parseHeadingText(raw) {
  const m = raw.match(/\(\(\s*\+*\s*([^)]+?)\s*\)\)\s*$/);
  const titulo = raw.replace(/\s*\(\([^)]*\)\)\s*$/, '').trim();
  const ancoraBase = m ? m[1].trim() : titulo;
  return {
    titulo,
    ancora: slugify(ancoraBase),
  };
}

function makeUniqueIdFactory() {
  const seen = new Map();
  return (base) => {
    const slug = slugify(base) || 'item';
    const count = seen.get(slug) || 0;
    seen.set(slug, count + 1);
    return count === 0 ? slug : `${slug}-${count + 1}`;
  };
}

function isTableSeparatorLine(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseAlignments(sepLine) {
  return splitTableRow(sepLine).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

function isLayoutDirective(line) {
  const t = line.trim();
  return t === '|' || t === '/' || t === '=' || t === 'pagenumbers';
}

/**
 * Converte linhas de texto/listas Markdown em array estruturado de BlocoTexto,
 * preservando integralmente parágrafos e listas com marcadores.
 */
function parseProseLines(lines) {
  const blocks = [];
  let paraLines = [];
  let listItems = [];

  const flushPara = () => {
    if (paraLines.length > 0) {
      const texto = paraLines.join(' ').trim();
      if (texto) blocks.push({ tipo: 'paragrafo', texto });
      paraLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ tipo: 'lista', itens: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || isLayoutDirective(trimmed)) {
      flushPara();
      flushList();
      continue;
    }

    const bulletMatch = trimmed.match(/^\*\s+(.*)$/);
    if (bulletMatch) {
      flushPara();
      listItems.push(bulletMatch[1].trim());
      continue;
    }

    if (listItems.length > 0) {
      flushList();
    }
    paraLines.push(trimmed);
  }

  flushPara();
  flushList();
  return blocks;
}

// ============================================================================
// Tokenizador Scribe pf2.tools
// ============================================================================

/**
 * Percorre docs/regras-vk.md e emite uma sequência ordenada de tokens:
 * - block (watermark, title, head, note, rules, math, item)
 * - heading (level 1..5)
 * - table (título opcional ##### + colunas + alinhamentos + linhas + rodapé opcional)
 * - text (parágrafos / listas)
 */
function tokenizeScribe(content) {
  const lines = content.split(/\r?\n/);
  const tokens = [];
  const nextTableId = makeUniqueIdFactory();
  const nextNoteId = makeUniqueIdFactory();
  const nextMathId = makeUniqueIdFactory();
  const nextRulesId = makeUniqueIdFactory();

  let i = 0;
  let pendingText = [];
  let pendingTextStart = 1;

  const flushText = () => {
    const blocks = parseProseLines(pendingText);
    if (blocks.length > 0) {
      tokens.push({
        type: 'text',
        blocks,
        linhaInicio: pendingTextStart,
        linhaFim: i,
      });
    }
    pendingText = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || isLayoutDirective(trimmed)) {
      if (pendingText.length > 0) {
        pendingText.push('');
      }
      i++;
      continue;
    }

    // 1. Blocos delimitados Scribe: `nome (` ... `)`
    const blockMatch = line.match(/^([a-zA-Z0-9_-]+)\s*\($/);
    if (blockMatch) {
      flushText();
      const blockType = blockMatch[1];
      const linhaInicio = i + 1;
      const bodyLines = [];
      let depth = 1;
      i++;
      while (i < lines.length && depth > 0) {
        const cur = lines[i];
        if (/^[a-zA-Z0-9_-]+\s*\($/.test(cur)) {
          depth++;
          bodyLines.push(cur);
        } else if (cur.trim() === ')') {
          depth--;
          if (depth > 0) bodyLines.push(cur);
        } else {
          bodyLines.push(cur);
        }
        i++;
      }
      const linhaFim = i;

      if (blockType === 'note') {
        const h1Idx = bodyLines.findIndex((l) => /^#\s+/.test(l));
        const rawH1 = h1Idx >= 0 ? bodyLines[h1Idx].replace(/^#\s+/, '') : 'Nota';
        const { titulo, ancora } = parseHeadingText(rawH1);
        const rest = bodyLines.filter((_, idx) => idx !== h1Idx);
        tokens.push({
          type: 'note',
          data: {
            id: nextNoteId(ancora || titulo),
            titulo,
            ancora,
            conteudo: parseProseLines(rest),
            linhaInicio,
            linhaFim,
          },
          linhaInicio,
          linhaFim,
        });
      } else if (blockType === 'rules') {
        const h1Idx = bodyLines.findIndex((l) => /^#\s+/.test(l));
        const rawH1 = h1Idx >= 0 ? bodyLines[h1Idx].replace(/^#\s+/, '') : 'Regras';
        const { titulo, ancora } = parseHeadingText(rawH1);
        const rest = bodyLines.filter((_, idx) => idx !== h1Idx);
        tokens.push({
          type: 'rules',
          data: {
            id: nextRulesId(ancora || titulo),
            titulo,
            ancora,
            conteudo: parseProseLines(rest),
            linhaInicio,
            linhaFim,
          },
          linhaInicio,
          linhaFim,
        });
      } else if (blockType === 'math') {
        const expressoes = bodyLines
          .map((l) => l.trim())
          .filter((l) => l.length > 0);
        tokens.push({
          type: 'math',
          data: {
            id: nextMathId('formula'),
            expressoes,
            linhaInicio,
            linhaFim,
          },
          linhaInicio,
          linhaFim,
        });
      } else if (blockType === 'head') {
        const h1Idx = bodyLines.findIndex((l) => /^#\s+/.test(l));
        const rawH1 = h1Idx >= 0 ? bodyLines[h1Idx].replace(/^#\s+/, '') : '';
        const { titulo, ancora } = parseHeadingText(rawH1);
        const subtitulos = bodyLines
          .filter((l, idx) => idx !== h1Idx && l.trim() && l.trim() !== '-')
          .map((l) => l.trim());
        tokens.push({
          type: 'head',
          data: { titulo, ancora, subtitulos, linhaInicio, linhaFim },
          linhaInicio,
          linhaFim,
        });
      } else if (blockType === 'watermark' || blockType === 'title') {
        tokens.push({
          type: blockType,
          text: bodyLines.map((l) => l.trim()).filter(Boolean).join(' '),
          linhaInicio,
          linhaFim,
        });
      } else if (blockType === 'item') {
        tokens.push({
          type: 'item',
          lines: bodyLines,
          linhaInicio,
          linhaFim,
        });
      } else {
        throw new Error(`Tipo de bloco Scribe desconhecido "${blockType}" na linha ${linhaInicio}`);
      }
      continue;
    }

    // 2. Tabelas Markdown (com ou sem título ##### imediatamente acima)
    const isH5TableHeader =
      /^#####\s+/.test(line) &&
      i + 2 < lines.length &&
      lines[i + 1].includes('|') &&
      isTableSeparatorLine(lines[i + 2]);

    const isDirectTableHeader =
      !isH5TableHeader &&
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1]);

    if (isH5TableHeader || isDirectTableHeader) {
      flushText();
      let titulo = '';
      let ancora = '';
      let headerIdx = i;
      if (isH5TableHeader) {
        const parsed = parseHeadingText(line.replace(/^#####\s+/, ''));
        titulo = parsed.titulo;
        ancora = parsed.ancora;
        headerIdx = i + 1;
      }

      const linhaInicio = headerIdx + 1; // 1-based line of table header row
      const colunas = splitTableRow(lines[headerIdx]);
      const alinhamentos = parseAlignments(lines[headerIdx + 1]);
      const linhas = [];
      let curIdx = headerIdx + 2;
      while (curIdx < lines.length) {
        const rowLine = lines[curIdx];
        const rowTrim = rowLine.trim();
        if (!rowTrim || rowTrim === '|' || !rowLine.includes('|') || rowTrim.startsWith('. ')) {
          break;
        }
        linhas.push(splitTableRow(rowLine));
        curIdx++;
      }

      const linhaFim = curIdx; // 1-based inclusive line of last table row
      let rodape = null;
      if (curIdx < lines.length && /^\.\s+/.test(lines[curIdx])) {
        rodape = lines[curIdx].replace(/^\.\s+/, '').trim();
        curIdx++;
      }

      if (!titulo) {
        titulo = colunas.join(' / ');
        ancora = slugify(titulo);
      }

      tokens.push({
        type: 'table',
        data: {
          id: nextTableId(ancora || titulo),
          titulo,
          ancora,
          colunas,
          alinhamentos,
          linhas,
          rodape,
          linhaInicio,
          linhaFim,
        },
        linhaInicio,
        linhaFim,
      });

      i = curIdx;
      continue;
    }

    // 3. Cabeçalhos Markdown (# até ####)
    const headingMatch = line.match(/^(#{1,5})\s+(.*)$/);
    if (headingMatch) {
      flushText();
      const level = headingMatch[1].length;
      const { titulo, ancora } = parseHeadingText(headingMatch[2]);
      tokens.push({
        type: 'heading',
        level,
        titulo,
        ancora,
        raw: headingMatch[2],
        linhaInicio: i + 1,
        linhaFim: i + 1,
      });
      i++;
      continue;
    }

    // 4. Prosa / listas
    if (pendingText.length === 0) pendingTextStart = i + 1;
    pendingText.push(line);
    i++;
  }

  flushText();
  return tokens;
}

// ============================================================================
// Parsers especializados de blocos item(...)
// ============================================================================

/**
 * Decompõe um bloco `item(...)` genérico em:
 * - h1 (título + âncora), h2 (subtítulo opcional)
 * - tracos (linhas `; trait1,trait2`)
 * - campos de metadados (antes do segundo `-`, se houver)
 * - descricao (parágrafos/listas antes do primeiro campo `**Campo**` no corpo)
 * - campos (Map preservando ordem e suportando múltiplos parágrafos por campo)
 */
function parseGenericItem(token) {
  const { lines, linhaInicio, linhaFim } = token;
  let h1Raw = '';
  let h2Raw = '';
  const bodyLines = [];

  for (const l of lines) {
    if (!h1Raw && /^#\s+/.test(l)) {
      h1Raw = l.replace(/^#\s+/, '').trim();
      continue;
    }
    if (!h2Raw && /^##\s+/.test(l)) {
      h2Raw = l.replace(/^##\s+/, '').trim();
      continue;
    }
    bodyLines.push(l);
  }

  const { titulo, ancora } = parseHeadingText(h1Raw);

  // Separar por linhas isoladas `-`
  const segments = [[]];
  for (const l of bodyLines) {
    if (l.trim() === '-') {
      segments.push([]);
    } else {
      segments[segments.length - 1].push(l);
    }
  }

  // Remover segmentos iniciais vazios (causados pelo `-` logo após # / ##)
  while (segments.length > 0 && segments[0].every((l) => !l.trim())) {
    segments.shift();
  }

  let tracos = [];
  const metaCampos = new Map();
  let mainLines = [];

  // Analisar se há traços ou campos de cabeçalho no primeiro segmento
  if (segments.length >= 2) {
    const firstSeg = segments[0];
    const hasTraits = firstSeg.some((l) => /^;\s*/.test(l.trim()));
    if (hasTraits) {
      for (const l of firstSeg) {
        const t = l.trim();
        if (!t) continue;
        if (t.startsWith(';')) {
          tracos = t
            .slice(1)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else {
          const fm = t.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
          if (fm) {
            metaCampos.set(fm[1].trim(), fm[2].trim());
          }
        }
      }
      mainLines = segments.slice(1).flatMap((seg, idx) => (idx > 0 ? ['', ...seg] : seg));
    } else {
      // Exemplo: Licença / Região / Governo / Função / Template Estrutura / Template Evento
      // Segmento 0 = descrição; Segmento 1+ = campos **...**
      mainLines = segments.flatMap((seg, idx) => (idx > 0 ? ['', ...seg] : seg));
    }
  } else if (segments.length === 1) {
    const firstSeg = segments[0];
    for (const l of firstSeg) {
      const t = l.trim();
      if (t.startsWith(';')) {
        tracos = t
          .slice(1)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else {
        mainLines.push(l);
      }
    }
  }

  // Agora separar `mainLines` em `descricaoLines` e `campos` (preservando parágrafos múltiplos por campo)
  const descricaoLines = [];
  const campos = new Map();
  let activeField = null;

  const appendToField = (key, text) => {
    if (!campos.has(key)) {
      campos.set(key, [text]);
    } else {
      campos.get(key).push(text);
    }
  };

  for (const rawLine of mainLines) {
    const t = rawLine.trim();
    if (!t) {
      if (!activeField) descricaoLines.push('');
      continue;
    }

    // Linha combinada `**Lotes** X; **Custo** Y`
    const lotesCustoMatch = t.match(/^\*\*Lotes\*\*\s*(.*?);\s*\*\*Custo\*\*\s*(.*)$/);
    if (lotesCustoMatch) {
      activeField = 'Custo';
      campos.set('Lotes', [lotesCustoMatch[1].trim()]);
      campos.set('Custo', [lotesCustoMatch[2].trim()]);
      continue;
    }

    const fieldMatch = t.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
    if (fieldMatch) {
      const key = fieldMatch[1].trim();
      const val = fieldMatch[2].trim();
      activeField = key;
      appendToField(key, val);
      continue;
    }

    if (activeField) {
      appendToField(activeField, t);
    } else {
      descricaoLines.push(rawLine);
    }
  }

  const getField = (key) => {
    if (metaCampos.has(key)) return metaCampos.get(key);
    const arr = campos.get(key);
    if (!arr) return null;
    return arr.filter(Boolean).join('\n\n').trim();
  };

  const descricaoBlocks = parseProseLines(descricaoLines);
  const descricaoTexto = descricaoBlocks
    .map((b) => (b.tipo === 'paragrafo' ? b.texto : b.itens.map((x) => `* ${x}`).join('\n')))
    .join('\n\n');

  return {
    titulo,
    tituloOriginal: h1Raw.replace(/\s*\(\([^)]*\)\)\s*$/, '').trim(),
    subtitulo: h2Raw,
    ancora,
    tracos,
    descricaoBlocks,
    descricaoTexto,
    metaCampos,
    campos,
    getField,
    linhaInicio,
    linhaFim,
  };
}

function parseCost(custoTexto) {
  if (!custoTexto || custoTexto === '—') {
    return { texto: custoTexto || '—', pr: null, materiais: [] };
  }

  let pr = null;
  const prMatch = custoTexto.match(/(\d+)\s*PR\b/i);
  if (prMatch) pr = Number(prMatch[1]);

  const materiais = [];
  const matRegex = /(\d+)\s+(Alimentos|Luxo|Madeira|Minério|Pedra)/gi;
  const hasOu = /\bou\b/i.test(custoTexto);
  let m;
  while ((m = matRegex.exec(custoTexto)) !== null) {
    const entry = {
      tipo: m[2],
      quantidade: Number(m[1]),
    };
    if (hasOu) entry.alternativa = true;
    materiais.push(entry);
  }

  return { texto: custoTexto, pr, materiais };
}

function parseConstruction(construcaoTexto) {
  if (!construcaoTexto || construcaoTexto === '—') {
    return { texto: construcaoTexto || '—', pericias: [], graduacao: null, cd: null };
  }

  const cdMatch = construcaoTexto.match(/CD\s*(\d+)/i);
  const cd = cdMatch ? Number(cdMatch[1]) : null;

  const beforeCd = construcaoTexto.replace(/\s*CD\s*\d+.*$/i, '').trim();
  const gradMatch = beforeCd.match(/\((treinado|especialista|mestre|lendário)\)/i);
  const graduacao = gradMatch ? gradMatch[1].toLowerCase() : 'destreinado';

  const cleanSkills = beforeCd
    .replace(/\([^)]*\)/g, '')
    .split(/,|\bou\b/i)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    texto: construcaoTexto,
    pericias: cleanSkills,
    graduacao,
    cd,
  };
}

function splitUpgradeTargets(texto) {
  if (!texto) return [];
  return texto
    .split(/,|\bou\b|\be\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ============================================================================
// Construção de seções genéricas a partir de fatia de tokens
// ============================================================================

function splitByHeadingLevel(tokens, level) {
  const intro = [];
  const sections = [];
  let current = null;

  for (const tok of tokens) {
    if (tok.type === 'heading' && tok.level === level) {
      if (current) sections.push(current);
      current = { heading: tok, tokens: [] };
    } else if (current) {
      current.tokens.push(tok);
    } else {
      intro.push(tok);
    }
  }
  if (current) sections.push(current);
  return { intro, sections };
}

function collectBlocksFromTokens(tokens) {
  const conteudo = [];
  const notas = [];
  const formulas = [];
  const tabelas = [];
  for (const tok of tokens) {
    if (tok.type === 'text') conteudo.push(...tok.blocks);
    else if (tok.type === 'note') notas.push(tok.data);
    else if (tok.type === 'math') formulas.push(tok.data);
    else if (tok.type === 'table') tabelas.push(tok.data);
  }
  return { conteudo, notas, formulas, tabelas };
}

function buildSecaoTexto(heading, tokens, subLevel = 3, nextId = makeUniqueIdFactory()) {
  const { intro, sections } = splitByHeadingLevel(tokens, subLevel);
  const introCollected = collectBlocksFromTokens(intro);
  const secao = {
    id: nextId(heading.ancora || heading.titulo),
    titulo: heading.titulo,
    ancora: heading.ancora,
    conteudo: introCollected.conteudo,
  };
  if (introCollected.notas.length > 0) secao.notas = introCollected.notas;
  if (introCollected.formulas.length > 0) secao.formulas = introCollected.formulas;
  if (introCollected.tabelas.length > 0) secao.tabelas = introCollected.tabelas;

  if (sections.length > 0) {
    const nextSubId = makeUniqueIdFactory();
    secao.subsecoes = sections.map((sub) =>
      buildSecaoTexto(sub.heading, sub.tokens, subLevel + 1, nextSubId),
    );
  }
  return secao;
}

// ============================================================================
// Extratores dos 9 arquivos JSON
// ============================================================================

function buildCriacao(preTokens, agradecimentosSec, criacaoSec) {
  let watermark = '';
  let tituloDoc = '';
  const heads = [];
  const visaoGeralProse = [];

  for (const tok of preTokens) {
    if (tok.type === 'watermark') watermark = tok.text;
    else if (tok.type === 'title') tituloDoc = tok.text;
    else if (tok.type === 'head') heads.push(tok.data);
  }

  // Após `# Agradecimentos`, existe o segundo `head` ("Visão Geral dos Reinos") e parágrafos
  const agradecimentosProse = [];
  let visaoGeralHead = null;
  let inVisaoGeral = false;

  for (const tok of agradecimentosSec.tokens) {
    if (tok.type === 'head') {
      visaoGeralHead = tok.data;
      inVisaoGeral = true;
    } else if (tok.type === 'text') {
      if (inVisaoGeral) visaoGeralProse.push(...tok.blocks);
      else agradecimentosProse.push(...tok.blocks);
    }
  }

  const { intro: introCriacaoTokens, sections: h2Sections } = splitByHeadingLevel(
    criacaoSec.tokens,
    2,
  );

  // Atributos do Reino
  const atributosSec = h2Sections.find((s) => s.heading.titulo === 'Atributos do Reino');
  const { intro: attrIntroTokens, sections: attrH3 } = splitByHeadingLevel(
    atributosSec.tokens,
    3,
  );
  const attrLista = [];
  let visaoGeralModificadores = null;
  for (const sub of attrH3) {
    const collected = collectBlocksFromTokens(sub.tokens);
    if (sub.heading.titulo.startsWith('Visão Geral')) {
      visaoGeralModificadores = {
        titulo: sub.heading.titulo,
        conteudo: collected.conteudo,
      };
    } else {
      attrLista.push({
        id: slugify(sub.heading.titulo),
        nome: sub.heading.titulo,
        ancora: sub.heading.ancora,
        descricao: collected.conteudo,
      });
    }
  }

  // Passos 1..10 + Licenças, Regiões Centrais e Governos
  const passos = [];
  const licencas = [];
  const regioesCentrais = [];
  const governos = [];

  const nextLicId = makeUniqueIdFactory();
  const nextRegId = makeUniqueIdFactory();
  const nextGovId = makeUniqueIdFactory();

  for (const sec of h2Sections) {
    const mPasso = sec.heading.titulo.match(/^Passo\s+(\d+):\s*(.*)$/);
    if (!mPasso) continue;

    const numero = Number(mPasso[1]);
    const collected = collectBlocksFromTokens(sec.tokens);

    // A nota "Fazendo Grandes Mudanças" aparece no final do Passo 3 no Markdown
    // (entre as regiões centrais e o Passo 4), mas trata de mudança de Governo.
    // Mantemo-la preservada no passo em que ocorre sem perdê-la.
    passos.push({
      numero,
      id: sec.heading.ancora,
      titulo: sec.heading.titulo,
      ancora: sec.heading.ancora,
      conteudo: collected.conteudo,
      notas: collected.notas,
      formulas: collected.formulas,
    });

    for (const tok of sec.tokens) {
      if (tok.type !== 'item') continue;
      const parsed = parseGenericItem(tok);
      if (parsed.subtitulo === 'Licença') {
        const id = nextLicId(parsed.titulo);
        licencas.push({
          id,
          slug: id,
          nome: parsed.titulo,
          subtitulo: parsed.subtitulo,
          descricao: parsed.descricaoTexto,
          melhoriasAtributo: parsed.getField('Melhorias de Atributo') || '',
          defeitoAtributo: parsed.getField('Defeito de Atributo') || '',
          periciasConcedidas: parsed.getField('Perícias Concedidas') || '',
          linhaInicio: parsed.linhaInicio,
          linhaFim: parsed.linhaFim,
        });
      } else if (parsed.subtitulo === 'Região Central') {
        const id = nextRegId(parsed.titulo);
        regioesCentrais.push({
          id,
          slug: id,
          nome: parsed.titulo,
          subtitulo: parsed.subtitulo,
          descricao: parsed.descricaoTexto,
          melhoriaAtributo: parsed.getField('Melhoria de Atributo') || '',
          periciasConcedidas: parsed.getField('Perícias Concedidas') || '',
          linhaInicio: parsed.linhaInicio,
          linhaFim: parsed.linhaFim,
        });
      } else if (parsed.subtitulo === 'Governo') {
        const id = nextGovId(parsed.titulo);
        governos.push({
          id,
          slug: id,
          nome: parsed.titulo,
          subtitulo: parsed.subtitulo,
          descricao: parsed.descricaoTexto,
          melhoriasAtributo: parsed.getField('Melhorias de Atributo') || '',
          proficienciasPericia: parsed.getField('Proficiências de Perícia') || '',
          talentoBonus: parsed.getField('Talento Bônus') || '',
          linhaInicio: parsed.linhaInicio,
          linhaFim: parsed.linhaFim,
        });
      }
    }
  }

  return {
    metadados: {
      watermark,
      titulo: tituloDoc,
      cabecalho: heads[0],
    },
    agradecimentos: {
      titulo: agradecimentosSec.heading.titulo,
      ancora: agradecimentosSec.heading.ancora,
      conteudo: agradecimentosProse,
    },
    visaoGeral: {
      cabecalho: visaoGeralHead,
      conteudo: visaoGeralProse,
    },
    introducaoCriacao: {
      titulo: criacaoSec.heading.titulo,
      ancora: criacaoSec.heading.ancora,
      conteudo: collectBlocksFromTokens(introCriacaoTokens).conteudo,
    },
    atributos: {
      titulo: atributosSec.heading.titulo,
      ancora: atributosSec.heading.ancora,
      introducao: collectBlocksFromTokens(attrIntroTokens).conteudo,
      lista: attrLista,
      visaoGeralModificadores,
    },
    passos,
    licencas,
    regioesCentrais,
    governos,
  };
}

function buildEvolucao(evolucaoSec) {
  const { intro, sections } = splitByHeadingLevel(evolucaoSec.tokens, 2);
  const tabelaEvolucao = intro.find((t) => t.type === 'table').data;

  const niveis = tabelaEvolucao.linhas.map((row) => ({
    nivel: Number(row[0]),
    cdControle: Number(row[1]),
    caracteristicasTexto: row[2],
    caracteristicas: row[2].split(/,\s*/).map((s) => s.trim()).filter(Boolean),
  }));

  const subindoSec = sections[0];
  const { intro: subIntro, sections: habH3 } = splitByHeadingLevel(subindoSec.tokens, 3);
  const nextId = makeUniqueIdFactory();

  const habilidades = habH3.map((h) => {
    const nivelMatch = h.heading.titulo.match(/\((\d+)º\s*Nível\)/i);
    const nivelObtencao = nivelMatch ? Number(nivelMatch[1]) : 1;
    const id = nextId(h.heading.ancora || h.heading.titulo);
    return {
      id,
      slug: id,
      nome: h.heading.titulo,
      ancora: h.heading.ancora,
      nivelObtencao,
      conteudo: collectBlocksFromTokens(h.tokens).conteudo,
    };
  });

  return {
    titulo: evolucaoSec.heading.titulo,
    ancora: evolucaoSec.heading.ancora,
    tabelaEvolucao,
    niveis,
    subindoDeNivel: {
      titulo: subindoSec.heading.titulo,
      ancora: subindoSec.heading.ancora,
      introducao: collectBlocksFromTokens(subIntro).conteudo,
      habilidades,
    },
  };
}

function buildLideranca(liderancaSec) {
  const regrasGerais = [];
  let formatoFuncao = null;
  let tabelaPericiasRelevantes = null;
  let tabelaPericiasEspecializadas = null;
  let tabelaPericiasAtividades = null;
  const funcoes = [];
  const nextId = makeUniqueIdFactory();

  for (const tok of liderancaSec.tokens) {
    if (tok.type === 'text') {
      regrasGerais.push(...tok.blocks);
    } else if (tok.type === 'table') {
      if (tok.data.titulo.includes('Perícias Relevantes')) {
        tabelaPericiasRelevantes = tok.data;
      } else if (tok.data.titulo.includes('Perícias Especializadas')) {
        tabelaPericiasEspecializadas = tok.data;
      } else if (tok.data.titulo.includes('Atributos Chave')) {
        tabelaPericiasAtividades = tok.data;
      }
    } else if (tok.type === 'item') {
      const parsed = parseGenericItem(tok);
      if (!parsed.subtitulo) {
        formatoFuncao = {
          id: slugify(parsed.titulo),
          titulo: parsed.titulo,
          descricao: parsed.descricaoTexto,
          penalidadeDesocupacao: parsed.getField('Penalidade de Desocupação') || '',
          periciasRelevantes: parsed.getField('Perícias Relevantes') || '',
          periciasEspecializadas: parsed.getField('Perícias Especializadas') || '',
          linhaInicio: parsed.linhaInicio,
          linhaFim: parsed.linhaFim,
        };
      } else {
        const id = nextId(parsed.ancora || parsed.titulo);
        const perRel = parsed.getField('Perícias Relevantes') || '';
        const perEsp = parsed.getField('Perícias Especializadas') || '';
        funcoes.push({
          id,
          slug: id,
          nome: parsed.titulo,
          subtitulo: parsed.subtitulo,
          ancora: parsed.ancora,
          descricao: parsed.descricaoTexto,
          penalidadeDesocupacao: parsed.getField('Penalidade de Desocupação') || '',
          periciasRelevantes: perRel,
          periciasRelevantesLista: perRel.split(/,\s*/).map((s) => s.trim()).filter(Boolean),
          periciasEspecializadas: perEsp,
          periciasEspecializadasLista: perEsp.split(/,\s*/).map((s) => s.trim()).filter(Boolean),
          linhaInicio: parsed.linhaInicio,
          linhaFim: parsed.linhaFim,
        });
      }
    }
  }

  return {
    lideranca: {
      titulo: liderancaSec.heading.titulo,
      ancora: liderancaSec.heading.ancora,
      regrasGerais,
      formatoFuncao,
      tabelaPericiasRelevantes,
      tabelaPericiasEspecializadas,
      funcoes,
    },
    tabelaPericiasAtividades,
  };
}

function parseActivityItem(tok, { categoria, geral, treinadaPorSecao, nextId }) {
  const parsed = parseGenericItem(tok);
  const temSufixoTreinado = /\(Treinado\)\s*$/i.test(parsed.tituloOriginal);
  const nome = parsed.tituloOriginal.replace(/\s*\(Treinado\)\s*$/i, '').trim();
  const id = nextId(parsed.ancora || nome);

  return {
    id,
    slug: id,
    nome,
    nomeOriginal: parsed.tituloOriginal,
    ancora: parsed.ancora,
    categoria,
    geral,
    treinada: treinadaPorSecao || temSufixoTreinado,
    tracos: parsed.tracos,
    requerimentos: parsed.getField('Requerimentos'),
    descricao: parsed.descricaoBlocks,
    grausSucesso: {
      sucessoCritico: parsed.getField('Sucesso Crítico'),
      sucesso: parsed.getField('Sucesso'),
      falha: parsed.getField('Falha'),
      falhaCritica: parsed.getField('Falha Crítica'),
    },
    especial: parsed.getField('Especial'),
    linhaInicio: parsed.linhaInicio,
    linhaFim: parsed.linhaFim,
  };
}

function buildAtividades(periciasSec, tabelaPericiasAtividades) {
  const { intro: introTokens, sections: h2Sections } = splitByHeadingLevel(
    periciasSec.tokens,
    2,
  );

  // 1. Fazendo Testes de Perícia de Reino
  const fazendoSec = h2Sections.find((s) => s.heading.titulo.startsWith('Fazendo Testes'));
  const { intro: fazIntroTokens, sections: fazH3 } = splitByHeadingLevel(fazendoSec.tokens, 3);

  const fazIntro = [];
  let formula = null;
  const regrasSucesso = [];
  let tabelaBonusProficiencia = null;
  const modificadores = [];
  let stage = 0; // 0: before math, 1: after math before table, 2: after table

  for (const tok of fazIntroTokens) {
    if (tok.type === 'math') {
      formula = tok.data;
      stage = 1;
    } else if (tok.type === 'table') {
      tabelaBonusProficiencia = tok.data;
      stage = 2;
    } else if (tok.type === 'text') {
      if (stage === 0) fazIntro.push(...tok.blocks);
      else if (stage === 1) regrasSucesso.push(...tok.blocks);
      else modificadores.push(...tok.blocks);
    }
  }

  const testesBasicosSec = fazH3.find((s) => s.heading.titulo.includes('Testes Básicos'));
  const descPericiaSec = fazH3.find((s) => s.heading.titulo.includes('Descrições de Perícia'));

  // 2. Atividades Gerais de Perícia
  const geraisSec = h2Sections.find((s) => s.heading.titulo === 'Atividades Gerais de Perícia');
  const quadrosAuxiliares = [];
  const introducaoAtividadesGerais = [];
  const atividadesGerais = [];
  const nextActId = makeUniqueIdFactory();

  for (const tok of geraisSec.tokens) {
    if (tok.type === 'text') introducaoAtividadesGerais.push(...tok.blocks);
    else if (tok.type === 'note') quadrosAuxiliares.push(tok.data);
    else if (tok.type === 'item') {
      atividadesGerais.push(
        parseActivityItem(tok, {
          categoria: 'Geral',
          geral: true,
          treinadaPorSecao: false,
          nextId: nextActId,
        }),
      );
    }
  }

  // 3. As 16 perícias
  const pericias = [];
  const nextPerId = makeUniqueIdFactory();
  for (const sec of h2Sections) {
    const m = sec.heading.titulo.match(/^(.+?)\s*\((Cultura|Economia|Estabilidade|Lealdade)\)$/);
    if (!m) continue;
    const nome = m[1].trim();
    const atributoChave = m[2].trim();
    const id = nextPerId(sec.heading.ancora || nome);

    const { intro: perIntroTokens, sections: perH3 } = splitByHeadingLevel(sec.tokens, 3);
    const descricao = [];
    const atividadesDestreinadas = [];
    const atividadesTreinadas = [];

    for (const tok of perIntroTokens) {
      if (tok.type === 'text') descricao.push(...tok.blocks);
      else if (tok.type === 'item') {
        atividadesDestreinadas.push(
          parseActivityItem(tok, {
            categoria: nome,
            geral: false,
            treinadaPorSecao: false,
            nextId: nextActId,
          }),
        );
      }
    }

    for (const sub of perH3) {
      const isTreinada = /Treinad/i.test(sub.heading.titulo);
      for (const tok of sub.tokens) {
        if (tok.type === 'item') {
          const act = parseActivityItem(tok, {
            categoria: nome,
            geral: false,
            treinadaPorSecao: isTreinada,
            nextId: nextActId,
          });
          if (act.treinada) atividadesTreinadas.push(act);
          else atividadesDestreinadas.push(act);
        }
      }
    }

    pericias.push({
      id,
      slug: id,
      nome,
      atributoChave,
      ancora: sec.heading.ancora,
      descricao,
      atividadesDestreinadas,
      atividadesTreinadas,
    });
  }

  return {
    tabelaPericiasAtividades,
    titulo: periciasSec.heading.titulo,
    ancora: periciasSec.heading.ancora,
    introducao: collectBlocksFromTokens(introTokens).conteudo,
    fazendoTestes: {
      titulo: fazendoSec.heading.titulo,
      ancora: fazendoSec.heading.ancora,
      introducao: fazIntro,
      formula,
      regrasSucesso,
      tabelaBonusProficiencia,
      modificadores,
      testesBasicos: {
        titulo: testesBasicosSec.heading.titulo,
        conteudo: collectBlocksFromTokens(testesBasicosSec.tokens).conteudo,
      },
      descricoesPericia: {
        titulo: descPericiaSec.heading.titulo,
        conteudo: collectBlocksFromTokens(descPericiaSec.tokens).conteudo,
      },
    },
    quadrosAuxiliares,
    introducaoAtividadesGerais,
    atividadesGerais,
    pericias,
  };
}

function buildTalentos(talentosSec) {
  const introducao = [];
  let tabelaResumo = null;
  const talentos = [];
  const nextId = makeUniqueIdFactory();

  for (const tok of talentosSec.tokens) {
    if (tok.type === 'text') introducao.push(...tok.blocks);
    else if (tok.type === 'table') tabelaResumo = tok.data;
    else if (tok.type === 'item') {
      const parsed = parseGenericItem(tok);
      const mNivel = parsed.subtitulo.match(/Talento\s+(\d+)/i);
      const nivel = mNivel ? Number(mNivel[1]) : 1;
      const id = nextId(parsed.ancora || parsed.titulo);
      talentos.push({
        id,
        slug: id,
        nome: parsed.titulo,
        ancora: parsed.ancora,
        nivel,
        subtitulo: parsed.subtitulo,
        tracos: parsed.tracos,
        preRequisitos: parsed.getField('Pré-requisitos'),
        descricao: parsed.descricaoBlocks,
        especial: parsed.getField('Especial'),
        linhaInicio: parsed.linhaInicio,
        linhaFim: parsed.linhaFim,
      });
    }
  }

  return {
    titulo: talentosSec.heading.titulo,
    ancora: talentosSec.heading.ancora,
    introducao,
    tabelaResumo,
    talentos,
  };
}

function buildRegrasGerais(regrasSec, adminSec, xpSec, assentamentosSec) {
  // 1. Regras de Reino
  const { sections: rrH2 } = splitByHeadingLevel(regrasSec.tokens, 2);
  const nextRrId = makeUniqueIdFactory();
  const rrSecoes = rrH2.map((s) => buildSecaoTexto(s.heading, s.tokens, 3, nextRrId));

  // 2. Administrando um Reino
  const { intro: adminIntroTokens, sections: adminFasesH2 } = splitByHeadingLevel(
    adminSec.tokens,
    2,
  );
  const adminIntro = [];
  let estruturaTurno = null;
  for (const tok of adminIntroTokens) {
    if (tok.type === 'text') adminIntro.push(...tok.blocks);
    else if (tok.type === 'rules') estruturaTurno = tok.data;
  }

  const nextFaseId = makeUniqueIdFactory();
  const fases = adminFasesH2.map((f) => {
    const { intro: fIntroTokens, sections: etapasH3 } = splitByHeadingLevel(f.tokens, 3);
    const fCollected = collectBlocksFromTokens(fIntroTokens);
    const nextEtapaId = makeUniqueIdFactory();
    const etapas = etapasH3.map((e) => {
      const eCollected = collectBlocksFromTokens(e.tokens);
      return {
        id: nextEtapaId(e.heading.ancora || e.heading.titulo),
        titulo: e.heading.titulo,
        ancora: e.heading.ancora,
        conteudo: eCollected.conteudo,
        formulas: eCollected.formulas,
      };
    });
    return {
      id: nextFaseId(f.heading.ancora || f.heading.titulo),
      titulo: f.heading.titulo,
      ancora: f.heading.ancora,
      introducao: fCollected.conteudo,
      tabelas: fCollected.tabelas,
      etapas,
    };
  });

  // 3. Experiência de Reino
  const { intro: xpIntroTokens, sections: xpH2 } = splitByHeadingLevel(xpSec.tokens, 2);
  const nextXpId = makeUniqueIdFactory();
  const xpSecoes = xpH2.map((s) => buildSecaoTexto(s.heading, s.tokens, 3, nextXpId));

  // 4. Assentamentos (separar o template `item (# Nome da Estrutura)` para estruturas.json)
  let formatoEstruturaToken = null;
  const assentamentosTokensSemTemplate = assentamentosSec.tokens.filter((tok) => {
    if (tok.type === 'item') {
      formatoEstruturaToken = tok;
      return false;
    }
    return true;
  });

  const { intro: assIntroTokens, sections: assH2 } = splitByHeadingLevel(
    assentamentosTokensSemTemplate,
    2,
  );

  // Nota: no Markdown, a tabela "Tipos de Assentamento" aparece logo antes do heading "## Tipos de Assentamento"
  // (ao final de "## O Mapa Urbano"). Movemos essa tabela específica para a seção "Tipos de Assentamento"
  // para que fique semanticamente associada ao seu tópico, sem perder a tabela.
  let tabelaTiposAssentamento = null;
  for (const s of assH2) {
    if (s.heading.titulo === 'O Mapa Urbano') {
      s.tokens = s.tokens.filter((tok) => {
        if (tok.type === 'table' && tok.data.titulo === 'Tipos de Assentamento') {
          tabelaTiposAssentamento = tok;
          return false;
        }
        return true;
      });
    }
  }
  if (tabelaTiposAssentamento) {
    const tiposSec = assH2.find((s) => s.heading.titulo === 'Tipos de Assentamento');
    if (tiposSec) {
      tiposSec.tokens.unshift(tabelaTiposAssentamento);
    }
  }

  const nextAssId = makeUniqueIdFactory();
  const assSecoes = assH2.map((s) => buildSecaoTexto(s.heading, s.tokens, 3, nextAssId));

  // Contar estatísticas internas de regras-gerais.json
  const countInSecoes = (secoes) => {
    let totalTabelas = 0;
    let totalNotas = 0;
    let totalFormulas = 0;
    for (const s of secoes) {
      totalTabelas += (s.tabelas || []).length;
      totalNotas += (s.notas || []).length;
      totalFormulas += (s.formulas || []).length;
      if (s.subsecoes) {
        const sub = countInSecoes(s.subsecoes);
        totalTabelas += sub.totalTabelas;
        totalNotas += sub.totalNotas;
        totalFormulas += sub.totalFormulas;
      }
    }
    return { totalTabelas, totalNotas, totalFormulas };
  };

  const c1 = countInSecoes(rrSecoes);
  const c2 = countInSecoes(xpSecoes);
  const c3 = countInSecoes(assSecoes);
  const fTabelas = fases.reduce((acc, f) => acc + f.tabelas.length, 0);
  const fFormulas = fases.reduce(
    (acc, f) => acc + f.etapas.reduce((a2, e) => a2 + e.formulas.length, 0),
    0,
  );

  return {
    regrasGerais: {
      regrasDeReino: {
        titulo: regrasSec.heading.titulo,
        ancora: regrasSec.heading.ancora,
        secoes: rrSecoes,
      },
      administrandoUmReino: {
        titulo: adminSec.heading.titulo,
        ancora: adminSec.heading.ancora,
        introducao: adminIntro,
        estruturaTurno,
        fases,
      },
      experiencia: {
        titulo: xpSec.heading.titulo,
        ancora: xpSec.heading.ancora,
        introducao: collectBlocksFromTokens(xpIntroTokens).conteudo,
        secoes: xpSecoes,
      },
      assentamentos: {
        titulo: assentamentosSec.heading.titulo,
        ancora: assentamentosSec.heading.ancora,
        introducao: collectBlocksFromTokens(assIntroTokens).conteudo,
        secoes: assSecoes,
      },
      estatisticas: {
        totalTabelas: c1.totalTabelas + c2.totalTabelas + c3.totalTabelas + fTabelas,
        totalNotas: c1.totalNotas + c2.totalNotas + c3.totalNotas,
        totalFormulas: c1.totalFormulas + c2.totalFormulas + c3.totalFormulas + fFormulas,
        totalBlocosRegras: estruturaTurno ? 1 : 0,
      },
    },
    formatoEstruturaToken,
  };
}

function buildEstruturas(estruturasSec, formatoEstruturaToken) {
  const fmtParsed = parseGenericItem(formatoEstruturaToken);
  const formatoEstrutura = {
    id: slugify(fmtParsed.titulo),
    titulo: fmtParsed.titulo,
    subtitulo: fmtParsed.subtitulo,
    descricao: fmtParsed.descricaoTexto,
    lotes: fmtParsed.getField('Lotes') || '',
    custo: fmtParsed.getField('Custo') || '',
    construcao: fmtParsed.getField('Construção') || '',
    aprimora: fmtParsed.getField('Aprimora De/Aprimora Para') || '',
    bonusDeItem: fmtParsed.getField('Bônus de Item') || '',
    ruina: fmtParsed.getField('Ruína') || '',
    efeitos: fmtParsed.getField('Efeitos') || '',
    linhaInicio: fmtParsed.linhaInicio,
    linhaFim: fmtParsed.linhaFim,
  };

  const introducao = [];
  const estruturas = [];
  const nextId = makeUniqueIdFactory();

  for (const tok of estruturasSec.tokens) {
    if (tok.type === 'text') introducao.push(...tok.blocks);
    else if (tok.type === 'item') {
      const parsed = parseGenericItem(tok);
      const id = nextId(parsed.ancora || parsed.titulo);
      const nivelTexto = parsed.subtitulo.replace(/^Estrutura\s+/i, '').trim();
      const nivel = /^\d+$/.test(nivelTexto) ? Number(nivelTexto) : null;

      const lotesTexto = parsed.getField('Lotes') || '—';
      const lotes = /^\d+$/.test(lotesTexto) ? Number(lotesTexto) : null;
      const custoTexto = parsed.getField('Custo') || '—';
      const construcaoTexto = parsed.getField('Construção') || '—';
      const aprimoraDeTexto = parsed.getField('Aprimora De');
      const aprimoraParaTexto = parsed.getField('Aprimora Para');

      estruturas.push({
        id,
        slug: id,
        nome: parsed.titulo,
        ancora: parsed.ancora,
        subtitulo: parsed.subtitulo,
        nivel,
        nivelTexto,
        tracos: parsed.tracos,
        requerimentos: parsed.getField('Requerimentos'),
        descricao: parsed.descricaoTexto,
        lotes,
        lotesTexto,
        custo: parseCost(custoTexto),
        construcao: parseConstruction(construcaoTexto),
        aprimoraDe: splitUpgradeTargets(aprimoraDeTexto),
        aprimoraDeTexto,
        aprimoraPara: splitUpgradeTargets(aprimoraParaTexto),
        aprimoraParaTexto,
        bonusDeItem: parsed.getField('Bônus de Item'),
        ruina: parsed.getField('Ruína'),
        efeitos: parsed.getField('Efeitos'),
        linhaInicio: parsed.linhaInicio,
        linhaFim: parsed.linhaFim,
      });
    }
  }

  return {
    titulo: estruturasSec.heading.titulo,
    ancora: estruturasSec.heading.ancora,
    introducao,
    formatoEstrutura,
    estruturas,
  };
}

function buildEventos(eventosSec) {
  const { intro: introTokens, sections: h2Sections } = splitByHeadingLevel(
    eventosSec.tokens,
    2,
  );

  const resolvendoSec = h2Sections.find((s) => s.heading.titulo === 'Resolvendo Eventos de Reino');
  const { intro: resIntro, sections: resH3 } = splitByHeadingLevel(resolvendoSec.tokens, 3);
  const cdsSec = resH3[0];
  const cdsCollected = collectBlocksFromTokens(cdsSec.tokens);

  const descSec = h2Sections.find((s) => s.heading.titulo === 'Descrições de Evento de Reino');
  const descProse = [];
  let formatoEvento = null;

  for (const tok of descSec.tokens) {
    if (tok.type === 'text') descProse.push(...tok.blocks);
    else if (tok.type === 'item') {
      const parsed = parseGenericItem(tok);
      formatoEvento = {
        id: slugify(parsed.titulo),
        titulo: parsed.titulo,
        subtitulo: parsed.subtitulo,
        descricao: parsed.descricaoTexto,
        localizacao: parsed.getField('Localização') || '',
        evento: parsed.getField('Evento') || '',
        periciaDeReino: parsed.getField('Perícia de Reino') || '',
        lider: parsed.getField('Líder') || '',
        resultadosDoEvento: parsed.getField('Resultados do Evento') || '',
        resolucao: parsed.getField('Resolução') || '',
        especial: parsed.getField('Especial') || '',
        linhaInicio: parsed.linhaInicio,
        linhaFim: parsed.linhaFim,
      };
    }
  }

  return {
    titulo: eventosSec.heading.titulo,
    ancora: eventosSec.heading.ancora,
    introducao: collectBlocksFromTokens(introTokens).conteudo,
    resolvendoEventos: {
      titulo: resolvendoSec.heading.titulo,
      ancora: resolvendoSec.heading.ancora,
      conteudo: collectBlocksFromTokens(resIntro).conteudo,
      cdsEvento: {
        titulo: cdsSec.heading.titulo,
        ancora: cdsSec.heading.ancora,
        conteudo: cdsCollected.conteudo,
        formula: cdsCollected.formulas[0],
      },
    },
    descricoesEvento: {
      titulo: descSec.heading.titulo,
      ancora: descSec.heading.ancora,
      conteudo: descProse,
    },
    formatoEvento,
  };
}

function buildTabelas(apendiceSec) {
  const { sections: h2Sections } = splitByHeadingLevel(apendiceSec.tokens, 2);
  const nextSecId = makeUniqueIdFactory();
  const secoes = [];
  const todasTabelas = [];

  for (const sec of h2Sections) {
    const collected = collectBlocksFromTokens(sec.tokens);
    secoes.push({
      id: nextSecId(sec.heading.ancora || sec.heading.titulo),
      titulo: sec.heading.titulo,
      ancora: sec.heading.ancora,
      introducao: collected.conteudo,
      tabelas: collected.tabelas,
    });
    todasTabelas.push(...collected.tabelas);
  }

  return {
    titulo: apendiceSec.heading.titulo,
    ancora: apendiceSec.heading.ancora,
    secoes,
    tabelas: todasTabelas,
  };
}

// ============================================================================
// Execução principal
// ============================================================================

function writeJson(filename, data) {
  const fullPath = path.join(OUTPUT_DIR, filename);
  fs.writeFileSync(fullPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function main() {
  if (!fs.existsSync(SOURCE_PATH)) {
    throw new Error(`Arquivo-fonte não encontrado: ${SOURCE_PATH}`);
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const content = fs.readFileSync(SOURCE_PATH, 'utf8');
  const tokens = tokenizeScribe(content);
  const { intro: preTokens, sections: h1Sections } = splitByHeadingLevel(tokens, 1);

  const byTitle = (title) => {
    const found = h1Sections.find((s) => s.heading.titulo === title);
    if (!found) {
      throw new Error(`Seção H1 esperada não encontrada: "${title}"`);
    }
    return found;
  };

  const criacao = buildCriacao(
    preTokens,
    byTitle('Agradecimentos'),
    byTitle('Criação de Reino'),
  );
  const evolucao = buildEvolucao(byTitle('Evolução do Reino'));
  const { lideranca, tabelaPericiasAtividades } = buildLideranca(byTitle('Funções de Liderança'));
  const atividades = buildAtividades(byTitle('Perícias de Reino'), tabelaPericiasAtividades);
  const talentos = buildTalentos(byTitle('Talentos de Reino'));
  const { regrasGerais, formatoEstruturaToken } = buildRegrasGerais(
    byTitle('Regras de Reino'),
    byTitle('Administrando um Reino'),
    byTitle('Adquirindo Experiência de Reino'),
    byTitle('Assentamentos'),
  );
  const estruturas = buildEstruturas(
    byTitle('Estruturas de Assentamento'),
    formatoEstruturaToken,
  );
  const eventos = buildEventos(byTitle('Eventos de Reino'));
  const tabelas = buildTabelas(byTitle('Apêndices de Referência Rápida'));

  const outputs = [
    ['criacao.json', criacao],
    ['evolucao.json', evolucao],
    ['lideranca.json', lideranca],
    ['atividades.json', atividades],
    ['talentos.json', talentos],
    ['regras-gerais.json', regrasGerais],
    ['estruturas.json', estruturas],
    ['eventos.json', eventos],
    ['tabelas.json', tabelas],
  ];

  for (const [filename, data] of outputs) {
    writeJson(filename, data);
  }

  console.log(`Parser concluído com sucesso! ${outputs.length} arquivos gerados em src/data/:`);
  for (const [filename] of outputs) {
    const stat = fs.statSync(path.join(OUTPUT_DIR, filename));
    console.log(`  - ${filename} (${(stat.size / 1024).toFixed(1)} KB)`);
  }
}

main();
