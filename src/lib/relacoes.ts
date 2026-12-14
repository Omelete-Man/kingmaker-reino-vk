import { atividades, estruturas, evolucao, lideranca, regrasGerais, tabelas } from '../data';
import type { AtividadeReino, EstruturaAssentamento } from '../types/regras';
import { normalizarTexto } from './texto';

export type PaginaId =
  | 'inicio'
  | 'lideranca'
  | 'atividades'
  | 'talentos'
  | 'estruturas'
  | 'turno'
  | 'regras'
  | 'assentamentos'
  | 'eventos'
  | 'tabelas';

export const PAGINAS_VALIDAS: readonly PaginaId[] = [
  'inicio',
  'lideranca',
  'atividades',
  'talentos',
  'estruturas',
  'turno',
  'regras',
  'assentamentos',
  'eventos',
  'tabelas',
];

export const ATRIBUTOS_REINO = ['Cultura', 'Economia', 'Estabilidade', 'Lealdade'] as const;

export const NOMES_PERICIAS = atividades.pericias.map((p) => p.nome);

export const mapaPericiaAtributo = new Map<string, string>(
  atividades.pericias.map((p) => [p.nome, p.atributoChave]),
);

export interface AtividadeEnriquecida extends AtividadeReino {
  periciasValidas: string[];
  atributosValidos: string[];
  qualquerPericia: boolean;
  funcoesEspecializadas: string[];
}

// Mapeia atividades a partir da tabela oficial "Perícias, Atributos Chave e Atividades de Reino"
const mapaAtividadePericias = new Map<string, Set<string>>();
const atividadesQualquerPericia = new Set<string>();

function registrarCelulaTabelaAtividades(pericia: string, celula: string) {
  if (!celula || celula === '—') return;
  const itens = celula.split(/,\s*/);
  for (const bruto of itens) {
    const limpo = bruto
      .replace(/\*+/g, '')
      .replace(/\s*\([^)]*\)\s*/g, '')
      .trim();
    if (!limpo) continue;
    const chave = normalizarTexto(limpo);
    if (pericia === 'Qualquer Perícia') {
      atividadesQualquerPericia.add(chave);
    } else {
      if (!mapaAtividadePericias.has(chave)) mapaAtividadePericias.set(chave, new Set());
      mapaAtividadePericias.get(chave)!.add(pericia);
    }
  }
}

for (const row of atividades.tabelaPericiasAtividades.linhas) {
  const [pericia, , destreinadas, treinadas] = row;
  registrarCelulaTabelaAtividades(pericia, destreinadas);
  registrarCelulaTabelaAtividades(pericia, treinadas);
}

const mapaFuncaoPericiasEsp = new Map<string, Set<string>>(
  lideranca.funcoes.map((f) => [f.nome, new Set(f.periciasEspecializadasLista)]),
);

function enriquecerAtividade(act: AtividadeReino): AtividadeEnriquecida {
  const chave = normalizarTexto(act.nome);
  const qualquerPericia = atividadesQualquerPericia.has(chave);

  const periciasSet = new Set<string>();
  if (!act.geral) {
    periciasSet.add(act.categoria);
  }
  const fromTable = mapaAtividadePericias.get(chave);
  if (fromTable) {
    for (const p of fromTable) periciasSet.add(p);
  }

  const periciasValidas = qualquerPericia
    ? ['Qualquer Perícia']
    : Array.from(periciasSet).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const atributosSet = new Set<string>();
  if (qualquerPericia) {
    for (const attr of ATRIBUTOS_REINO) atributosSet.add(attr);
  } else {
    for (const p of periciasValidas) {
      const attr = mapaPericiaAtributo.get(p);
      if (attr) atributosSet.add(attr);
    }
  }

  const funcoesEspecializadas: string[] = [];
  for (const [nomeFuncao, setPericias] of mapaFuncaoPericiasEsp.entries()) {
    if (qualquerPericia || periciasValidas.some((p) => setPericias.has(p))) {
      funcoesEspecializadas.push(nomeFuncao);
    }
  }

  return {
    ...act,
    periciasValidas,
    atributosValidos: Array.from(atributosSet),
    qualquerPericia,
    funcoesEspecializadas,
  };
}

export const todasAtividadesEnriquecidas: AtividadeEnriquecida[] = [
  ...atividades.atividadesGerais.map(enriquecerAtividade),
  ...atividades.pericias.flatMap((p) => [
    ...p.atividadesDestreinadas.map(enriquecerAtividade),
    ...p.atividadesTreinadas.map(enriquecerAtividade),
  ]),
];

export const tracosAtividades: string[] = Array.from(
  new Set(todasAtividadesEnriquecidas.flatMap((a) => a.tracos)),
).sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const tracosEstruturas: string[] = Array.from(
  new Set(estruturas.estruturas.flatMap((e) => e.tracos)),
).sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const periciasConstrucaoEstruturas: string[] = Array.from(
  new Set(estruturas.estruturas.flatMap((e) => e.construcao.pericias)),
).sort((a, b) => a.localeCompare(b, 'pt-BR'));

// Lista de atividades que recebem bônus de item de alguma estrutura (via Apêndice oficial)
const tabelaBonusPorAtividade = tabelas.tabelas.find((t) =>
  t.titulo.includes('Bônus de Item por Atividade'),
);

export const atividadesComBonusDeEstrutura: string[] = tabelaBonusPorAtividade
  ? Array.from(
      new Set(
        tabelaBonusPorAtividade.linhas
          .filter((r) => r[1] && r[1] !== '—')
          .map((r) => r[0].replace(/\s*\([^)]*\)\s*$/, '').trim()),
      ),
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  : [];

export function estruturaConcedeBonusPara(est: EstruturaAssentamento, atividadeNome: string): boolean {
  if (!est.bonusDeItem) return false;
  return normalizarTexto(est.bonusDeItem).includes(normalizarTexto(atividadeNome));
}

// Tabela oficial de CD de Controle base por nível (1..20)
export const mapaNivelCdBase = new Map<number, number>(
  evolucao.niveis.map((n) => [n.nivel, n.cdControle]),
);

// Tabela oficial de Tamanho do Reino (extraída de regras-gerais.json)
export interface FaixaTamanhoReino {
  rotulo: string;
  minHex: number;
  maxHex: number;
  tipoNacao: string;
  dado: string;
  dadoLados: number;
  modCd: number;
  armazenamento: number;
}

const secaoTamanho = regrasGerais.regrasDeReino.secoes.find((s) => s.ancora === 'tamanho-do-reino');
const tabTamanho = secaoTamanho?.tabelas?.[0];

export const faixasTamanhoReino: FaixaTamanhoReino[] = (tabTamanho?.linhas || []).map((row) => {
  const [faixa, tipoNacao, dado, modCdStr, armStr] = row;
  let minHex = 1;
  let maxHex = Infinity;
  const mRange = faixa.match(/(\d+)\s*[–-]\s*(\d+)/);
  const mPlus = faixa.match(/(\d+)\+/);
  if (mRange) {
    minHex = Number(mRange[1]);
    maxHex = Number(mRange[2]);
  } else if (mPlus) {
    minHex = Number(mPlus[1]);
  }
  const dadoLados = Number(dado.replace(/[^0-9]/g, '')) || 4;
  return {
    rotulo: faixa,
    minHex,
    maxHex,
    tipoNacao,
    dado,
    dadoLados,
    modCd: Number(modCdStr.replace('+', '')) || 0,
    armazenamento: Number(armStr) || 4,
  };
});

export function obterFaixaTamanho(hexagonos: number): FaixaTamanhoReino {
  const n = Math.max(1, Math.floor(hexagonos || 1));
  return (
    faixasTamanhoReino.find((f) => n >= f.minHex && n <= f.maxHex) || faixasTamanhoReino[0]
  );
}

// Tabelas oficiais de PR Máximo de Construção (Base e com Canteiro de Obras)
const faseConstrucao = regrasGerais.administrandoUmReino.fases.find(
  (f) => f.ancora === 'fase-de-construcao',
);

export interface LinhaPrConstrucao {
  dado: string;
  normal: number;
  residencial: number;
  infraestrutura: number;
  edificio: number;
}

function parseTabelaPr(linhas: string[][]): LinhaPrConstrucao[] {
  return linhas.map((r) => ({
    dado: r[0],
    normal: Number(r[1]),
    residencial: Number(r[2]),
    infraestrutura: Number(r[3]),
    edificio: Number(r[4]),
  }));
}

export const prConstrucaoBase: LinhaPrConstrucao[] = parseTabelaPr(
  faseConstrucao?.tabelas[0]?.linhas || [],
);
export const prConstrucaoCanteiro: LinhaPrConstrucao[] = parseTabelaPr(
  faseConstrucao?.tabelas[1]?.linhas || [],
);

// Taxas oficiais de conversão de PR excedente para XP
const secaoPrXp = regrasGerais.experiencia.secoes.find(
  (s) => s.ancora === 'recompensas-de-xp-por-pr-excedente',
);

export interface FaixaPrXp {
  minNivel: number;
  maxNivel: number;
  rotulo: string;
  taxa: number;
}

export const faixasPrXp: FaixaPrXp[] = (secaoPrXp?.tabelas?.[0]?.linhas || []).map((r) => {
  const [faixa, taxaStr] = r;
  let minNivel = 1;
  let maxNivel = 20;
  const mRange = faixa.match(/(\d+)\s*[–-]\s*(\d+)/);
  const mPlus = faixa.match(/(\d+)\+/);
  if (mRange) {
    minNivel = Number(mRange[1]);
    maxNivel = Number(mRange[2]);
  } else if (mPlus) {
    minNivel = Number(mPlus[1]);
  }
  return { minNivel, maxNivel, rotulo: faixa, taxa: Number(taxaStr) };
});

export function obterTaxaPrXp(nivel: number): FaixaPrXp {
  const n = Math.min(20, Math.max(1, Math.floor(nivel || 1)));
  return faixasPrXp.find((f) => n >= f.minNivel && n <= f.maxNivel) || faixasPrXp[0];
}
