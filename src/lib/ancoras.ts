import {
  atividades,
  criacao,
  estruturas,
  eventos,
  evolucao,
  lideranca,
  regrasGerais,
  tabelas,
  talentos,
} from '../data';
import type {
  BlocoNota,
  BlocoRegras,
  EstruturaAssentamento,
  EtapaTurno,
  FaseTurno,
  FuncaoLideranca,
  Governo,
  HabilidadeEvolucao,
  Licenca,
  PassoCriacao,
  PericiaReino,
  RegiaoCentral,
  SecaoTexto,
  TabelaMarkdown,
  TalentoReino,
} from '../types/regras';
import {
  type AtividadeEnriquecida,
  type PaginaId,
  todasAtividadesEnriquecidas,
} from './relacoes';
import { slugify } from './texto';

export type EntradaReferencia =
  | { tipo: 'atividade'; pagina: PaginaId; titulo: string; dados: AtividadeEnriquecida }
  | { tipo: 'estrutura'; pagina: PaginaId; titulo: string; dados: EstruturaAssentamento }
  | { tipo: 'talento'; pagina: PaginaId; titulo: string; dados: TalentoReino }
  | { tipo: 'funcao'; pagina: PaginaId; titulo: string; dados: FuncaoLideranca }
  | { tipo: 'pericia'; pagina: PaginaId; titulo: string; dados: PericiaReino }
  | { tipo: 'licenca'; pagina: PaginaId; titulo: string; dados: Licenca }
  | { tipo: 'regiao'; pagina: PaginaId; titulo: string; dados: RegiaoCentral }
  | { tipo: 'governo'; pagina: PaginaId; titulo: string; dados: Governo }
  | { tipo: 'passo'; pagina: PaginaId; titulo: string; dados: PassoCriacao }
  | { tipo: 'habilidade'; pagina: PaginaId; titulo: string; dados: HabilidadeEvolucao }
  | { tipo: 'tabela'; pagina: PaginaId; titulo: string; dados: TabelaMarkdown }
  | { tipo: 'nota'; pagina: PaginaId; titulo: string; dados: BlocoNota }
  | { tipo: 'regras'; pagina: PaginaId; titulo: string; dados: BlocoRegras }
  | { tipo: 'secao'; pagina: PaginaId; titulo: string; dados: SecaoTexto }
  | { tipo: 'fase'; pagina: PaginaId; titulo: string; dados: FaseTurno }
  | { tipo: 'etapa'; pagina: PaginaId; titulo: string; dados: EtapaTurno };

const mapa = new Map<string, EntradaReferencia>();

function registrar(chaves: Array<string | undefined | null>, entrada: EntradaReferencia) {
  for (const k of chaves) {
    if (!k) continue;
    const norm = slugify(k);
    if (norm && !mapa.has(norm)) {
      mapa.set(norm, entrada);
    }
  }
}

// 1. Atividades (47) e Perícias (16)
for (const act of todasAtividadesEnriquecidas) {
  registrar([act.ancora, act.slug, act.id, act.nome], {
    tipo: 'atividade',
    pagina: 'atividades',
    titulo: act.nome,
    dados: act,
  });
}

for (const per of atividades.pericias) {
  registrar([per.ancora, per.slug, per.id, per.nome], {
    tipo: 'pericia',
    pagina: 'atividades',
    titulo: `${per.nome} (${per.atributoChave})`,
    dados: per,
  });
}

for (const nota of atividades.quadrosAuxiliares) {
  registrar([nota.ancora, nota.id, nota.titulo], {
    tipo: 'nota',
    pagina: 'atividades',
    titulo: nota.titulo,
    dados: nota,
  });
}

registrar(
  [atividades.fazendoTestes.tabelaBonusProficiencia.ancora, 'tabela-bonus-de-proficiencia'],
  {
    tipo: 'tabela',
    pagina: 'atividades',
    titulo: atividades.fazendoTestes.tabelaBonusProficiencia.titulo,
    dados: atividades.fazendoTestes.tabelaBonusProficiencia,
  },
);

registrar([atividades.tabelaPericiasAtividades.ancora, 'pericias-de-reino'], {
  tipo: 'tabela',
  pagina: 'atividades',
  titulo: atividades.tabelaPericiasAtividades.titulo,
  dados: atividades.tabelaPericiasAtividades,
});

registrar(['atividades-gerais-de-pericia'], {
  tipo: 'secao',
  pagina: 'atividades',
  titulo: 'Atividades Gerais de Perícia',
  dados: {
    id: 'atividades-gerais-de-pericia',
    titulo: 'Atividades Gerais de Perícia',
    ancora: 'atividades-gerais-de-pericia',
    conteudo: atividades.introducaoAtividadesGerais,
  },
});

// 2. Estruturas (84) + modelo
for (const est of estruturas.estruturas) {
  registrar([est.ancora, est.slug, est.id, est.nome], {
    tipo: 'estrutura',
    pagina: 'estruturas',
    titulo: est.nome,
    dados: est,
  });
}

// 3. Talentos (19) + tabela
for (const tal of talentos.talentos) {
  registrar([tal.ancora, tal.slug, tal.id, tal.nome], {
    tipo: 'talento',
    pagina: 'talentos',
    titulo: tal.nome,
    dados: tal,
  });
}

registrar([talentos.ancora, 'talentos-de-reino'], {
  tipo: 'tabela',
  pagina: 'talentos',
  titulo: talentos.tabelaResumo.titulo,
  dados: talentos.tabelaResumo,
});

// 4. Funções de Liderança (8) + tabelas + seção geral
for (const fn of lideranca.funcoes) {
  registrar([fn.ancora, fn.slug, fn.id, fn.nome], {
    tipo: 'funcao',
    pagina: 'lideranca',
    titulo: fn.nome,
    dados: fn,
  });
}

registrar([lideranca.ancora, 'funcoes-de-lideranca'], {
  tipo: 'secao',
  pagina: 'lideranca',
  titulo: lideranca.titulo,
  dados: {
    id: lideranca.ancora,
    titulo: lideranca.titulo,
    ancora: lideranca.ancora,
    conteudo: lideranca.regrasGerais,
  },
});

registrar([lideranca.tabelaPericiasRelevantes.ancora], {
  tipo: 'tabela',
  pagina: 'lideranca',
  titulo: lideranca.tabelaPericiasRelevantes.titulo,
  dados: lideranca.tabelaPericiasRelevantes,
});

registrar([lideranca.tabelaPericiasEspecializadas.ancora], {
  tipo: 'tabela',
  pagina: 'lideranca',
  titulo: lideranca.tabelaPericiasEspecializadas.titulo,
  dados: lideranca.tabelaPericiasEspecializadas,
});

// 5. Criação & Evolução
for (const lic of criacao.licencas) {
  registrar([lic.slug, lic.id, lic.nome], {
    tipo: 'licenca',
    pagina: 'inicio',
    titulo: `Licença: ${lic.nome}`,
    dados: lic,
  });
}
for (const reg of criacao.regioesCentrais) {
  registrar([reg.slug, reg.id, reg.nome], {
    tipo: 'regiao',
    pagina: 'inicio',
    titulo: `Região Central: ${reg.nome}`,
    dados: reg,
  });
}
for (const gov of criacao.governos) {
  registrar([gov.slug, gov.id, gov.nome], {
    tipo: 'governo',
    pagina: 'inicio',
    titulo: `Governo: ${gov.nome}`,
    dados: gov,
  });
}
for (const passo of criacao.passos) {
  registrar([passo.ancora, passo.id], {
    tipo: 'passo',
    pagina: 'inicio',
    titulo: passo.titulo,
    dados: passo,
  });
  for (const n of passo.notas) {
    registrar([n.ancora, n.id], {
      tipo: 'nota',
      pagina: 'inicio',
      titulo: n.titulo,
      dados: n,
    });
  }
}

registrar([evolucao.ancora, evolucao.tabelaEvolucao.ancora], {
  tipo: 'tabela',
  pagina: 'inicio',
  titulo: evolucao.tabelaEvolucao.titulo,
  dados: evolucao.tabelaEvolucao,
});

registrar([evolucao.subindoDeNivel.ancora], {
  tipo: 'secao',
  pagina: 'inicio',
  titulo: evolucao.subindoDeNivel.titulo,
  dados: {
    id: evolucao.subindoDeNivel.ancora,
    titulo: evolucao.subindoDeNivel.titulo,
    ancora: evolucao.subindoDeNivel.ancora,
    conteudo: evolucao.subindoDeNivel.introducao,
  },
});

for (const hab of evolucao.subindoDeNivel.habilidades) {
  registrar([hab.ancora, hab.slug, hab.id], {
    tipo: 'habilidade',
    pagina: 'inicio',
    titulo: hab.nome,
    dados: hab,
  });
}

// 6. Regras Gerais, Turno, XP e Assentamentos
function registrarSecoes(secoes: SecaoTexto[], pagina: PaginaId) {
  for (const s of secoes) {
    registrar([s.ancora, s.id], {
      tipo: 'secao',
      pagina,
      titulo: s.titulo,
      dados: s,
    });
    for (const t of s.tabelas || []) {
      registrar([t.ancora, t.id, `tabela-${t.ancora}`], {
        tipo: 'tabela',
        pagina,
        titulo: t.titulo,
        dados: t,
      });
    }
    for (const n of s.notas || []) {
      registrar([n.ancora, n.id], {
        tipo: 'nota',
        pagina,
        titulo: n.titulo,
        dados: n,
      });
    }
    if (s.subsecoes) registrarSecoes(s.subsecoes, pagina);
  }
}

registrarSecoes(regrasGerais.regrasDeReino.secoes, 'regras');
registrarSecoes(regrasGerais.experiencia.secoes, 'regras');
registrarSecoes(regrasGerais.assentamentos.secoes, 'assentamentos');

registrar([regrasGerais.assentamentos.ancora], {
  tipo: 'secao',
  pagina: 'assentamentos',
  titulo: regrasGerais.assentamentos.titulo,
  dados: {
    id: regrasGerais.assentamentos.ancora,
    titulo: regrasGerais.assentamentos.titulo,
    ancora: regrasGerais.assentamentos.ancora,
    conteudo: regrasGerais.assentamentos.introducao,
  },
});

// Turno de Reino (Estrutura, Fases, Etapas, Tabelas de Construção)
registrar([regrasGerais.administrandoUmReino.estruturaTurno.ancora], {
  tipo: 'regras',
  pagina: 'turno',
  titulo: regrasGerais.administrandoUmReino.estruturaTurno.titulo,
  dados: regrasGerais.administrandoUmReino.estruturaTurno,
});

for (const fase of regrasGerais.administrandoUmReino.fases) {
  registrar([fase.ancora, fase.id], {
    tipo: 'fase',
    pagina: 'turno',
    titulo: fase.titulo,
    dados: fase,
  });
  for (const t of fase.tabelas) {
    registrar([t.ancora, t.id, `tabela-${t.ancora}`], {
      tipo: 'tabela',
      pagina: 'turno',
      titulo: t.titulo,
      dados: t,
    });
  }
  for (const etapa of fase.etapas) {
    const semPrefixoEtapa = etapa.ancora.replace(/^etapa-\d+-/, '');
    registrar([etapa.ancora, etapa.id, semPrefixoEtapa], {
      tipo: 'etapa',
      pagina: 'turno',
      titulo: etapa.titulo,
      dados: etapa,
    });
  }
}

// 7. Eventos
registrar([eventos.ancora, 'eventos-de-reino'], {
  tipo: 'secao',
  pagina: 'eventos',
  titulo: eventos.titulo,
  dados: {
    id: eventos.ancora,
    titulo: eventos.titulo,
    ancora: eventos.ancora,
    conteudo: [...eventos.introducao, ...eventos.resolvendoEventos.conteudo],
  },
});

// 8. Tabelas do Apêndice
for (const t of tabelas.tabelas) {
  registrar([t.ancora, t.id, `tabela-${t.ancora}`], {
    tipo: 'tabela',
    pagina: 'tabelas',
    titulo: t.titulo,
    dados: t,
  });
}

// Aliases explícitos extras para 100% de cobertura dos 192 links internos
const ALIASES: Record<string, string> = {
  'tabela-tamanho-do-reino': 'tamanho-do-reino',
  'tabela-tipos-de-assentamento': 'tipos-de-assentamento',
  'tabela-proporcoes-de-conversao-de-pr-para-xp': 'proporcoes-de-conversao-de-pr-para-xp',
  'tabela-recompensas-de-xp-por-hexagono-reivindicado': 'recompensas-de-xp-por-hexagono-reivindicado',
  'tabela-pr-maximo-com-canteiro-de-obras': 'pr-maximo-com-canteiro-de-obras',
  'atividades-de-reino': 'etapa-1-atividades-de-reino',
  'construcao-em-andamento': 'etapa-1-construcao-em-andamento',
  'pagar-o-consumo': 'etapa-4-pagar-o-consumo',
};

export function resolverAncora(ancora: string): EntradaReferencia | null {
  const norm = slugify(ancora);
  if (mapa.has(norm)) return mapa.get(norm)!;
  const alias = ALIASES[norm];
  if (alias && mapa.has(alias)) return mapa.get(alias)!;
  if (norm.startsWith('tabela-')) {
    const semTab = norm.slice('tabela-'.length);
    if (mapa.has(semTab)) return mapa.get(semTab)!;
  }
  return null;
}
