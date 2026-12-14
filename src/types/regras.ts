export type AlinhamentoColuna = 'left' | 'center' | 'right';

export type BlocoTexto =
  | { tipo: 'paragrafo'; texto: string }
  | { tipo: 'lista'; itens: string[] };

export interface TabelaMarkdown {
  id: string;
  titulo: string;
  ancora: string;
  colunas: string[];
  alinhamentos: AlinhamentoColuna[];
  linhas: string[][];
  rodape: string | null;
  linhaInicio: number;
  linhaFim: number;
}

export interface BlocoNota {
  id: string;
  titulo: string;
  ancora: string;
  conteudo: BlocoTexto[];
  linhaInicio: number;
  linhaFim: number;
}

export interface BlocoMath {
  id: string;
  expressoes: string[];
  linhaInicio: number;
  linhaFim: number;
}

export interface BlocoRegras {
  id: string;
  titulo: string;
  ancora: string;
  conteudo: BlocoTexto[];
  linhaInicio: number;
  linhaFim: number;
}

export interface BlocoCabecalho {
  titulo: string;
  ancora: string;
  subtitulos: string[];
  linhaInicio: number;
  linhaFim: number;
}

export interface SecaoTexto {
  id: string;
  titulo: string;
  ancora: string;
  conteudo: BlocoTexto[];
  notas?: BlocoNota[];
  formulas?: BlocoMath[];
  tabelas?: TabelaMarkdown[];
  subsecoes?: SecaoTexto[];
}

// ============================================================================
// 1. criacao.json
// ============================================================================

export interface Licenca {
  id: string;
  slug: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  melhoriasAtributo: string;
  defeitoAtributo: string;
  periciasConcedidas: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface RegiaoCentral {
  id: string;
  slug: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  melhoriaAtributo: string;
  periciasConcedidas: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface Governo {
  id: string;
  slug: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  melhoriasAtributo: string;
  proficienciasPericia: string;
  talentoBonus: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface PassoCriacao {
  numero: number;
  id: string;
  titulo: string;
  ancora: string;
  conteudo: BlocoTexto[];
  notas: BlocoNota[];
  formulas: BlocoMath[];
}

export interface DadosCriacao {
  metadados: {
    watermark: string;
    titulo: string;
    cabecalho: BlocoCabecalho;
  };
  agradecimentos: {
    titulo: string;
    ancora: string;
    conteudo: BlocoTexto[];
  };
  visaoGeral: {
    cabecalho: BlocoCabecalho;
    conteudo: BlocoTexto[];
  };
  introducaoCriacao: {
    titulo: string;
    ancora: string;
    conteudo: BlocoTexto[];
  };
  atributos: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    lista: Array<{
      id: string;
      nome: string;
      ancora: string;
      descricao: BlocoTexto[];
    }>;
    visaoGeralModificadores: {
      titulo: string;
      conteudo: BlocoTexto[];
    };
  };
  passos: PassoCriacao[];
  licencas: Licenca[];
  regioesCentrais: RegiaoCentral[];
  governos: Governo[];
}

// ============================================================================
// 2. evolucao.json
// ============================================================================

export interface LinhaEvolucao {
  nivel: number;
  cdControle: number;
  caracteristicasTexto: string;
  caracteristicas: string[];
}

export interface HabilidadeEvolucao {
  id: string;
  slug: string;
  nome: string;
  ancora: string;
  nivelObtencao: number;
  conteudo: BlocoTexto[];
}

export interface DadosEvolucao {
  titulo: string;
  ancora: string;
  tabelaEvolucao: TabelaMarkdown;
  niveis: LinhaEvolucao[];
  subindoDeNivel: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    habilidades: HabilidadeEvolucao[];
  };
}

// ============================================================================
// 3. lideranca.json
// ============================================================================

export interface FormatoFuncaoLideranca {
  id: string;
  titulo: string;
  descricao: string;
  penalidadeDesocupacao: string;
  periciasRelevantes: string;
  periciasEspecializadas: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface FuncaoLideranca {
  id: string;
  slug: string;
  nome: string;
  subtitulo: string;
  ancora: string;
  descricao: string;
  penalidadeDesocupacao: string;
  periciasRelevantes: string;
  periciasRelevantesLista: string[];
  periciasEspecializadas: string;
  periciasEspecializadasLista: string[];
  linhaInicio: number;
  linhaFim: number;
}

export interface DadosLideranca {
  titulo: string;
  ancora: string;
  regrasGerais: BlocoTexto[];
  formatoFuncao: FormatoFuncaoLideranca;
  tabelaPericiasRelevantes: TabelaMarkdown;
  tabelaPericiasEspecializadas: TabelaMarkdown;
  funcoes: FuncaoLideranca[];
}

// ============================================================================
// 4. atividades.json
// ============================================================================

export interface GrausSucesso {
  sucessoCritico: string | null;
  sucesso: string | null;
  falha: string | null;
  falhaCritica: string | null;
}

export interface AtividadeReino {
  id: string;
  slug: string;
  nome: string;
  nomeOriginal: string;
  ancora: string;
  categoria: string;
  geral: boolean;
  treinada: boolean;
  tracos: string[];
  requerimentos: string | null;
  descricao: BlocoTexto[];
  grausSucesso: GrausSucesso;
  especial: string | null;
  linhaInicio: number;
  linhaFim: number;
}

export interface PericiaReino {
  id: string;
  slug: string;
  nome: string;
  atributoChave: string;
  ancora: string;
  descricao: BlocoTexto[];
  atividadesDestreinadas: AtividadeReino[];
  atividadesTreinadas: AtividadeReino[];
}

export interface DadosAtividades {
  tabelaPericiasAtividades: TabelaMarkdown;
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  fazendoTestes: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    formula: BlocoMath;
    regrasSucesso: BlocoTexto[];
    tabelaBonusProficiencia: TabelaMarkdown;
    modificadores: BlocoTexto[];
    testesBasicos: {
      titulo: string;
      conteudo: BlocoTexto[];
    };
    descricoesPericia: {
      titulo: string;
      conteudo: BlocoTexto[];
    };
  };
  quadrosAuxiliares: BlocoNota[];
  introducaoAtividadesGerais: BlocoTexto[];
  atividadesGerais: AtividadeReino[];
  pericias: PericiaReino[];
}

// ============================================================================
// 5. talentos.json
// ============================================================================

export interface TalentoReino {
  id: string;
  slug: string;
  nome: string;
  ancora: string;
  nivel: number;
  subtitulo: string;
  tracos: string[];
  preRequisitos: string | null;
  descricao: BlocoTexto[];
  especial: string | null;
  linhaInicio: number;
  linhaFim: number;
}

export interface DadosTalentos {
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  tabelaResumo: TabelaMarkdown;
  talentos: TalentoReino[];
}

// ============================================================================
// 6. regras-gerais.json
// ============================================================================

export interface EtapaTurno {
  id: string;
  titulo: string;
  ancora: string;
  conteudo: BlocoTexto[];
  formulas: BlocoMath[];
}

export interface FaseTurno {
  id: string;
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  tabelas: TabelaMarkdown[];
  etapas: EtapaTurno[];
}

export interface DadosRegrasGerais {
  regrasDeReino: {
    titulo: string;
    ancora: string;
    secoes: SecaoTexto[];
  };
  administrandoUmReino: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    estruturaTurno: BlocoRegras;
    fases: FaseTurno[];
  };
  experiencia: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    secoes: SecaoTexto[];
  };
  assentamentos: {
    titulo: string;
    ancora: string;
    introducao: BlocoTexto[];
    secoes: SecaoTexto[];
  };
  estatisticas: {
    totalTabelas: number;
    totalNotas: number;
    totalFormulas: number;
    totalBlocosRegras: number;
  };
}

// ============================================================================
// 7. estruturas.json
// ============================================================================

export interface MaterialCusto {
  tipo: string;
  quantidade: number;
  alternativa?: boolean;
}

export interface CustoEstrutura {
  texto: string;
  pr: number | null;
  materiais: MaterialCusto[];
}

export interface TesteConstrucaoEstrutura {
  texto: string;
  pericias: string[];
  graduacao: string | null;
  cd: number | null;
}

export interface FormatoEstrutura {
  id: string;
  titulo: string;
  subtitulo: string;
  descricao: string;
  lotes: string;
  custo: string;
  construcao: string;
  aprimora: string;
  bonusDeItem: string;
  ruina: string;
  efeitos: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface EstruturaAssentamento {
  id: string;
  slug: string;
  nome: string;
  ancora: string;
  subtitulo: string;
  nivel: number | null;
  nivelTexto: string;
  tracos: string[];
  requerimentos: string | null;
  descricao: string;
  lotes: number | null;
  lotesTexto: string;
  custo: CustoEstrutura;
  construcao: TesteConstrucaoEstrutura;
  aprimoraDe: string[];
  aprimoraDeTexto: string | null;
  aprimoraPara: string[];
  aprimoraParaTexto: string | null;
  bonusDeItem: string | null;
  ruina: string | null;
  efeitos: string | null;
  linhaInicio: number;
  linhaFim: number;
}

export interface DadosEstruturas {
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  formatoEstrutura: FormatoEstrutura;
  estruturas: EstruturaAssentamento[];
}

// ============================================================================
// 8. eventos.json
// ============================================================================

export interface FormatoEvento {
  id: string;
  titulo: string;
  subtitulo: string;
  descricao: string;
  localizacao: string;
  evento: string;
  periciaDeReino: string;
  lider: string;
  resultadosDoEvento: string;
  resolucao: string;
  especial: string;
  linhaInicio: number;
  linhaFim: number;
}

export interface DadosEventos {
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  resolvendoEventos: {
    titulo: string;
    ancora: string;
    conteudo: BlocoTexto[];
    cdsEvento: {
      titulo: string;
      ancora: string;
      conteudo: BlocoTexto[];
      formula: BlocoMath;
    };
  };
  descricoesEvento: {
    titulo: string;
    ancora: string;
    conteudo: BlocoTexto[];
  };
  formatoEvento: FormatoEvento;
}

// ============================================================================
// 9. tabelas.json
// ============================================================================

export interface SecaoApendice {
  id: string;
  titulo: string;
  ancora: string;
  introducao: BlocoTexto[];
  tabelas: TabelaMarkdown[];
}

export interface DadosTabelas {
  titulo: string;
  ancora: string;
  secoes: SecaoApendice[];
  tabelas: TabelaMarkdown[];
}
