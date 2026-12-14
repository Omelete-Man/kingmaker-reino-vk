import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search } from 'lucide-react';
import { atividades, lideranca } from '../data';
import {
  ATRIBUTOS_REINO,
  NOMES_PERICIAS,
  todasAtividadesEnriquecidas,
  tracosAtividades,
} from '../lib/relacoes';
import { extrairTextoPlano, normalizarTexto } from '../lib/texto';
import { AtividadeCard } from '../components/Cards';
import { RichBlocks } from '../components/RichText';
import { DataTable, EmptyState, MathBox, NoteBox, PageHeader } from '../components/UiBlocks';

export function AtividadesPage({
  onAbrirAncora,
  periciaInicial,
  onConsumirPericiaInicial,
}: {
  onAbrirAncora: (ancora: string) => void;
  periciaInicial?: string | null;
  onConsumirPericiaInicial?: () => void;
}) {
  const [busca, setBusca] = useState('');
  const [pericia, setPericia] = useState<string>('todas');
  const [atributo, setAtributo] = useState<string>('todos');
  const [traco, setTraco] = useState<string>('todos');
  const [proficiencia, setProficiencia] = useState<'todas' | 'destreinada' | 'treinada'>('todas');
  const [funcao, setFuncao] = useState<string>('todas');
  const [mostrarReferencias, setMostrarReferencias] = useState(false);

  useEffect(() => {
    if (periciaInicial) {
      setPericia(periciaInicial);
      onConsumirPericiaInicial?.();
    }
  }, [periciaInicial, onConsumirPericiaInicial]);

  const temFiltroAtivo =
    Boolean(busca) ||
    pericia !== 'todas' ||
    atributo !== 'todos' ||
    traco !== 'todos' ||
    proficiencia !== 'todas' ||
    funcao !== 'todas';

  const limparFiltros = () => {
    setBusca('');
    setPericia('todas');
    setAtributo('todos');
    setTraco('todos');
    setProficiencia('todas');
    setFuncao('todas');
  };

  const filtradas = useMemo(() => {
    const q = normalizarTexto(busca);
    return todasAtividadesEnriquecidas.filter((act) => {
      if (pericia === 'Geral' && !act.geral) return false;
      if (
        pericia !== 'todas' &&
        pericia !== 'Geral' &&
        !act.qualquerPericia &&
        !act.periciasValidas.includes(pericia)
      ) {
        return false;
      }
      if (atributo !== 'todos' && !act.atributosValidos.includes(atributo)) return false;
      if (traco !== 'todos' && !act.tracos.includes(traco)) return false;
      if (proficiencia === 'treinada' && !act.treinada) return false;
      if (proficiencia === 'destreinada' && act.treinada) return false;
      if (funcao !== 'todas' && !act.funcoesEspecializadas.includes(funcao)) return false;
      if (q) {
        const alvo = normalizarTexto(
          `${act.nome} ${act.categoria} ${act.tracos.join(' ')} ${act.periciasValidas.join(' ')} ${extrairTextoPlano(act.descricao)} ${Object.values(act.grausSucesso).filter(Boolean).join(' ')} ${act.especial || ''}`,
        );
        if (!alvo.includes(q)) return false;
      }
      return true;
    });
  }, [busca, pericia, atributo, traco, proficiencia, funcao]);

  const periciaSelecionadaObj =
    pericia !== 'todas' && pericia !== 'Geral'
      ? atividades.pericias.find((p) => p.nome === pericia)
      : null;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="17 Atividades Gerais + 30 Atividades de 16 Perícias"
        titulo="Atividades de Reino"
        descricao="Consulte e filtre todas as 47 atividades de perícia de Reino por perícia, atributo chave, traço, graduação e função de liderança especializada."
      />

      {/* Referências rápidas recolhíveis (Testes + Quadros Auxiliares + Tabela Geral) */}
      <section className="surface-card overflow-hidden rounded-xl">
        <button
          type="button"
          onClick={() => setMostrarReferencias((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <span className="font-display text-sm font-bold text-ink">
            Regras de Testes, Bônus de Proficiência, Quadros Auxiliares e Tabela Geral de Perícias
          </span>
          {mostrarReferencias ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          )}
        </button>

        {mostrarReferencias && (
          <div className="space-y-5 border-t border-parchment p-4 sm:p-5">
            <RichBlocks blocos={atividades.introducao} onAbrirAncora={onAbrirAncora} />

            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-crimson">
                {atividades.fazendoTestes.titulo}
              </h3>
              <RichBlocks
                blocos={atividades.fazendoTestes.introducao}
                onAbrirAncora={onAbrirAncora}
              />
              <MathBox formula={atividades.fazendoTestes.formula} />
              <RichBlocks
                blocos={atividades.fazendoTestes.regrasSucesso}
                onAbrirAncora={onAbrirAncora}
              />
              <DataTable
                tabela={atividades.fazendoTestes.tabelaBonusProficiencia}
                onAbrirAncora={onAbrirAncora}
              />
              <RichBlocks
                blocos={atividades.fazendoTestes.modificadores}
                onAbrirAncora={onAbrirAncora}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {atividades.quadrosAuxiliares.map((nota) => (
                <NoteBox key={nota.id} nota={nota} onAbrirAncora={onAbrirAncora} />
              ))}
            </div>

            <DataTable
              tabela={atividades.tabelaPericiasAtividades}
              onAbrirAncora={onAbrirAncora}
            />
          </div>
        )}
      </section>

      {/* Painel de Filtros Combinados */}
      <section className="surface-card space-y-3 rounded-2xl p-4 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar atividades por nome, descrição, graus de sucesso ou efeito…"
            className="w-full rounded-xl border border-parchment bg-[var(--bg-elevated)] py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Perícia</span>
            <select
              value={pericia}
              onChange={(e) => setPericia(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todas">Todas as perícias</option>
              <option value="Geral">Apenas Atividades Gerais (17)</option>
              {NOMES_PERICIAS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Atributo Chave</span>
            <select
              value={atributo}
              onChange={(e) => setAtributo(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todos">Todos os atributos</option>
              {ATRIBUTOS_REINO.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Traço</span>
            <select
              value={traco}
              onChange={(e) => setTraco(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink capitalize"
            >
              <option value="todos">Todos os traços</option>
              {tracosAtividades.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Proficiência</span>
            <select
              value={proficiencia}
              onChange={(e) =>
                setProficiencia(e.target.value as 'todas' | 'destreinada' | 'treinada')
              }
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todas">Todas</option>
              <option value="destreinada">Destreinada</option>
              <option value="treinada">Treinada</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-semibold text-ink-muted">Função Especializada</span>
            <select
              value={funcao}
              onChange={(e) => setFuncao(e.target.value)}
              className="w-full rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="todas">Qualquer líder</option>
              {lideranca.funcoes.map((f) => (
                <option key={f.id} value={f.nome}>
                  {f.nome}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-muted">
          <span>
            Exibindo <strong className="text-ink">{filtradas.length}</strong> de{' '}
            {todasAtividadesEnriquecidas.length} atividades
          </span>
          {temFiltroAtivo && (
            <button
              type="button"
              onClick={limparFiltros}
              className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          )}
        </div>
      </section>

      {/* Descrição oficial da perícia quando uma perícia específica está filtrada */}
      {periciaSelecionadaObj && (
        <div className="surface-elevated rounded-xl p-4 space-y-1.5">
          <h2 className="font-display text-base font-bold text-crimson">
            {periciaSelecionadaObj.nome} ({periciaSelecionadaObj.atributoChave})
          </h2>
          <RichBlocks blocos={periciaSelecionadaObj.descricao} onAbrirAncora={onAbrirAncora} />
        </div>
      )}

      {/* Lista de Cards */}
      {filtradas.length === 0 ? (
        <EmptyState
          mensagem="Nenhuma atividade corresponde aos filtros selecionados."
          onLimpar={limparFiltros}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start">
          {filtradas.map((act) => (
            <AtividadeCard key={act.id} atividade={act} onAbrirAncora={onAbrirAncora} />
          ))}
        </div>
      )}
    </div>
  );
}
