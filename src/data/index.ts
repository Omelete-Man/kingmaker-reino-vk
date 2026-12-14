import type {
  DadosAtividades,
  DadosCriacao,
  DadosEstruturas,
  DadosEventos,
  DadosEvolucao,
  DadosLideranca,
  DadosRegrasGerais,
  DadosTabelas,
  DadosTalentos,
} from '../types/regras';

import criacaoRaw from './criacao.json';
import evolucaoRaw from './evolucao.json';
import liderancaRaw from './lideranca.json';
import atividadesRaw from './atividades.json';
import talentosRaw from './talentos.json';
import regrasGeraisRaw from './regras-gerais.json';
import estruturasRaw from './estruturas.json';
import eventosRaw from './eventos.json';
import tabelasRaw from './tabelas.json';

export const criacao: DadosCriacao = criacaoRaw as DadosCriacao;
export const evolucao: DadosEvolucao = evolucaoRaw as DadosEvolucao;
export const lideranca: DadosLideranca = liderancaRaw as DadosLideranca;
export const atividades: DadosAtividades = atividadesRaw as DadosAtividades;
export const talentos: DadosTalentos = talentosRaw as DadosTalentos;
export const regrasGerais: DadosRegrasGerais = regrasGeraisRaw as DadosRegrasGerais;
export const estruturas: DadosEstruturas = estruturasRaw as DadosEstruturas;
export const eventos: DadosEventos = eventosRaw as DadosEventos;
export const tabelas: DadosTabelas = tabelasRaw as DadosTabelas;
