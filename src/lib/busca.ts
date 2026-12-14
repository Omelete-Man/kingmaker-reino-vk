import {
  criacao,
  estruturas,
  eventos,
  evolucao,
  lideranca,
  regrasGerais,
  tabelas,
  talentos,
} from '../data';
import type { SecaoTexto } from '../types/regras';
import { type PaginaId, todasAtividadesEnriquecidas } from './relacoes';
import { extrairTextoPlano, normalizarTexto } from './texto';

export type CategoriaBusca =
  | 'Atividade'
  | 'Estrutura'
  | 'Talento'
  | 'Liderança'
  | 'Criação'
  | 'Evolução'
  | 'Regras'
  | 'Tabela';

export interface ItemBusca {
  id: string;
  titulo: string;
  subtitulo: string;
  categoria: CategoriaBusca;
  pagina: PaginaId;
  ancora: string;
  tracos?: string[];
  trecho: string;
  tituloNorm: string;
  tracosNorm: string;
  corpoNorm: string;
}

const indice: ItemBusca[] = [];

function adicionar(item: Omit<ItemBusca, 'tituloNorm' | 'tracosNorm' | 'corpoNorm'>, corpoExtra = '') {
  const trechoLimpo = item.trecho.slice(0, 170) + (item.trecho.length > 170 ? '…' : '');
  indice.push({
    ...item,
    trecho: trechoLimpo,
    tituloNorm: normalizarTexto(item.titulo),
    tracosNorm: normalizarTexto((item.tracos || []).join(' ')),
    corpoNorm: normalizarTexto(`${item.subtitulo} ${item.trecho} ${corpoExtra}`),
  });
}

// 1. Atividades (47)
for (const act of todasAtividadesEnriquecidas) {
  const textoDesc = extrairTextoPlano(act.descricao);
  const textoGraus = Object.values(act.grausSucesso).filter(Boolean).join(' ');
  adicionar(
    {
      id: `act:${act.id}`,
      titulo: act.nome,
      subtitulo: `${act.geral ? 'Atividade Geral' : act.categoria}${act.treinada ? ' • Treinada' : ' • Destreinada'}`,
      categoria: 'Atividade',
      pagina: 'atividades',
      ancora: act.ancora,
      tracos: act.tracos,
      trecho: textoDesc,
    },
    `${act.periciasValidas.join(' ')} ${textoGraus} ${act.especial || ''}`,
  );
}

// 2. Estruturas (84)
for (const est of estruturas.estruturas) {
  adicionar(
    {
      id: `est:${est.id}`,
      titulo: est.nome,
      subtitulo: `Nível ${est.nivelTexto} • ${est.custo.texto} • ${est.construcao.texto}`,
      categoria: 'Estrutura',
      pagina: 'estruturas',
      ancora: est.ancora,
      tracos: est.tracos,
      trecho: est.descricao || est.efeitos || est.bonusDeItem || '',
    },
    `${est.bonusDeItem || ''} ${est.efeitos || ''} ${est.ruina || ''} ${est.aprimoraDeTexto || ''} ${est.aprimoraParaTexto || ''}`,
  );
}

// 3. Talentos (19)
for (const tal of talentos.talentos) {
  const desc = extrairTextoPlano(tal.descricao);
  adicionar(
    {
      id: `tal:${tal.id}`,
      titulo: tal.nome,
      subtitulo: `Talento de Reino • Nível ${tal.nivel}${tal.preRequisitos ? ` • Pré-req.: ${tal.preRequisitos}` : ''}`,
      categoria: 'Talento',
      pagina: 'talentos',
      ancora: tal.ancora,
      tracos: tal.tracos,
      trecho: desc,
    },
    tal.especial || '',
  );
}

// 4. Funções de Liderança (8)
for (const fn of lideranca.funcoes) {
  adicionar(
    {
      id: `lid:${fn.id}`,
      titulo: fn.nome,
      subtitulo: `Função de Liderança • Especialidades: ${fn.periciasEspecializadas}`,
      categoria: 'Liderança',
      pagina: 'lideranca',
      ancora: fn.ancora,
      trecho: fn.descricao,
    },
    `${fn.penalidadeDesocupacao} ${fn.periciasRelevantes}`,
  );
}

// 5. Licenças, Regiões Centrais e Governos
for (const lic of criacao.licencas) {
  adicionar({
    id: `lic:${lic.id}`,
    titulo: lic.nome,
    subtitulo: `Licença • ${lic.melhoriasAtributo} • Defeito: ${lic.defeitoAtributo}`,
    categoria: 'Criação',
    pagina: 'inicio',
    ancora: lic.slug,
    trecho: lic.descricao,
  }, lic.periciasConcedidas);
}
for (const reg of criacao.regioesCentrais) {
  adicionar({
    id: `reg:${reg.id}`,
    titulo: reg.nome,
    subtitulo: `Região Central • Melhoria: ${reg.melhoriaAtributo}`,
    categoria: 'Criação',
    pagina: 'inicio',
    ancora: reg.slug,
    trecho: reg.descricao,
  }, reg.periciasConcedidas);
}
for (const gov of criacao.governos) {
  adicionar({
    id: `gov:${gov.id}`,
    titulo: gov.nome,
    subtitulo: `Governo • Talento Bônus: ${gov.talentoBonus}`,
    categoria: 'Criação',
    pagina: 'inicio',
    ancora: gov.slug,
    trecho: gov.descricao,
  }, `${gov.melhoriasAtributo} ${gov.proficienciasPericia}`);
}

// 6. Habilidades de Evolução (16)
for (const hab of evolucao.subindoDeNivel.habilidades) {
  const desc = extrairTextoPlano(hab.conteudo);
  adicionar({
    id: `hab:${hab.id}`,
    titulo: hab.nome,
    subtitulo: `Habilidade de Evolução • ${hab.nivelObtencao}º Nível`,
    categoria: 'Evolução',
    pagina: 'inicio',
    ancora: hab.ancora,
    trecho: desc,
  });
}

// 7. Regras Gerais, Turno, XP, Assentamentos e Eventos
function indexarSecoes(secoes: SecaoTexto[], pagina: PaginaId, prefixo: string) {
  for (const s of secoes) {
    const desc = extrairTextoPlano(s.conteudo);
    adicionar({
      id: `sec:${pagina}:${s.id}`,
      titulo: s.titulo,
      subtitulo: prefixo,
      categoria: 'Regras',
      pagina,
      ancora: s.ancora,
      trecho: desc,
    });
    if (s.subsecoes) indexarSecoes(s.subsecoes, pagina, `${prefixo} › ${s.titulo}`);
  }
}

indexarSecoes(regrasGerais.regrasDeReino.secoes, 'regras', 'Regras de Reino');
indexarSecoes(regrasGerais.experiencia.secoes, 'regras', 'Experiência de Reino');
indexarSecoes(regrasGerais.assentamentos.secoes, 'assentamentos', 'Assentamentos');

for (const fase of regrasGerais.administrandoUmReino.fases) {
  adicionar({
    id: `fase:${fase.id}`,
    titulo: fase.titulo,
    subtitulo: 'Turno de Reino',
    categoria: 'Regras',
    pagina: 'turno',
    ancora: fase.ancora,
    trecho: extrairTextoPlano(fase.introducao),
  });
  for (const etapa of fase.etapas) {
    adicionar({
      id: `etapa:${etapa.id}`,
      titulo: etapa.titulo,
      subtitulo: `Turno de Reino › ${fase.titulo}`,
      categoria: 'Regras',
      pagina: 'turno',
      ancora: etapa.ancora,
      trecho: extrairTextoPlano(etapa.conteudo),
    });
  }
}

adicionar({
  id: 'sec:eventos',
  titulo: eventos.titulo,
  subtitulo: 'Eventos de Reino',
  categoria: 'Regras',
  pagina: 'eventos',
  ancora: eventos.ancora,
  trecho: extrairTextoPlano(eventos.introducao),
});

// 8. Tabelas do Apêndice (17)
for (const tab of tabelas.tabelas) {
  adicionar(
    {
      id: `tab:${tab.id}`,
      titulo: tab.titulo,
      subtitulo: `Tabela de Referência • ${tab.linhas.length} linhas`,
      categoria: 'Tabela',
      pagina: 'tabelas',
      ancora: tab.ancora,
      trecho: tab.colunas.join(' • '),
    },
    tab.linhas.map((r) => r.join(' ')).join(' '),
  );
}

export const CATEGORIAS_BUSCA: Array<CategoriaBusca | 'Todas'> = [
  'Todas',
  'Atividade',
  'Estrutura',
  'Talento',
  'Liderança',
  'Criação',
  'Evolução',
  'Regras',
  'Tabela',
];

export function buscarGlobal(
  consulta: string,
  categoria: CategoriaBusca | 'Todas' = 'Todas',
  limite = 40,
): ItemBusca[] {
  const norm = normalizarTexto(consulta);
  const pool =
    categoria === 'Todas' ? indice : indice.filter((item) => item.categoria === categoria);

  if (!norm) {
    return pool.slice(0, limite);
  }

  const termos = norm.split(' ').filter(Boolean);
  const scored: Array<{ item: ItemBusca; score: number }> = [];

  for (const item of pool) {
    const combinado = `${item.tituloNorm} ${item.tracosNorm} ${item.corpoNorm}`;
    if (!termos.every((t) => combinado.includes(t))) continue;

    let score = 0;
    if (item.tituloNorm === norm) score += 100;
    else if (item.tituloNorm.startsWith(norm)) score += 70;
    else if (item.tituloNorm.includes(norm)) score += 45;

    for (const t of termos) {
      if (item.tituloNorm.includes(t)) score += 20;
      else if (item.tracosNorm.includes(t)) score += 12;
      else score += 5;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.titulo.localeCompare(b.item.titulo, 'pt-BR'));
  return scored.slice(0, limite).map((s) => s.item);
}
