import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Crown, Filter, Search } from 'lucide-react';
import { lideranca } from '../data';
import { normalizarTexto } from '../lib/texto';
import { FuncaoCard } from '../components/Cards';
import { RichBlocks } from '../components/RichText';
import { PageHeader } from '../components/UiBlocks';

type TipoMatriz = 'especializadas' | 'relevantes';

export function LiderancaPage({
  onAbrirAncora,
  onIrParaAtividadesPericia,
}: {
  onAbrirAncora: (ancora: string) => void;
  onIrParaAtividadesPericia: (pericia: string) => void;
}) {
  const [mostrarRegras, setMostrarRegras] = useState(false);
  const [tipoMatriz, setTipoMatriz] = useState<TipoMatriz>('especializadas');
  const [buscaMatriz, setBuscaMatriz] = useState('');
  const [funcaoDestaque, setFuncaoDestaque] = useState<string>('todas');

  const tabelaAtiva =
    tipoMatriz === 'especializadas'
      ? lideranca.tabelaPericiasEspecializadas
      : lideranca.tabelaPericiasRelevantes;

  const funcoesColunas = tabelaAtiva.colunas.slice(1);
  const indiceFuncao =
    funcaoDestaque === 'todas' ? -1 : funcoesColunas.indexOf(funcaoDestaque);

  const linhasFiltradas = useMemo(() => {
    const q = normalizarTexto(buscaMatriz);
    return tabelaAtiva.linhas.filter((row) => {
      if (q && !normalizarTexto(row[0]).includes(q)) return false;
      if (indiceFuncao >= 0 && row[indiceFuncao + 1] !== '●') return false;
      return true;
    });
  }, [tabelaAtiva, buscaMatriz, indiceFuncao]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bônus de Liderança & Alçadas"
        titulo={lideranca.titulo}
        descricao="As 8 funções de liderança do reino, penalidades de desocupação, perícias relevantes para PJs e matriz interativa de perícias especializadas."
      />

      {/* Regras completas recolhíveis */}
      <section className="surface-card overflow-hidden rounded-xl">
        <button
          type="button"
          onClick={() => setMostrarRegras((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <span className="flex items-center gap-2 font-display text-sm font-bold text-ink">
            <Crown className="h-4 w-4 text-gold" />
            Regras de Recesso, Bônus de Liderança (PJ / PdM) e Formato da Função
          </span>
          {mostrarRegras ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          )}
        </button>
        {mostrarRegras && (
          <div className="space-y-4 border-t border-parchment p-4 sm:p-5">
            <RichBlocks blocos={lideranca.regrasGerais} onAbrirAncora={onAbrirAncora} />
            <div className="surface-elevated rounded-xl p-4 space-y-2 text-xs sm:text-sm text-ink-secondary">
              <h3 className="font-display text-sm font-bold text-crimson">
                Modelo: {lideranca.formatoFuncao.titulo}
              </h3>
              <p>{lideranca.formatoFuncao.descricao}</p>
              <p>
                <strong className="text-ink">Penalidade de Desocupação:</strong>{' '}
                {lideranca.formatoFuncao.penalidadeDesocupacao}
              </p>
              <p>
                <strong className="text-ink">Perícias Relevantes:</strong>{' '}
                {lideranca.formatoFuncao.periciasRelevantes}
              </p>
              <p>
                <strong className="text-ink">Perícias Especializadas:</strong>{' '}
                {lideranca.formatoFuncao.periciasEspecializadas}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Matriz Interativa Filtrável */}
      <section className="surface-card overflow-hidden rounded-2xl shadow-xs">
        <div className="space-y-3 border-b border-parchment bg-[var(--bg-elevated)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">
              Matriz Interativa de Perícias por Função
            </h2>
            <div className="inline-flex rounded-lg border border-parchment bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setTipoMatriz('especializadas')}
                className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                  tipoMatriz === 'especializadas'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                Perícias Especializadas (Reino)
              </button>
              <button
                type="button"
                onClick={() => setTipoMatriz('relevantes')}
                className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                  tipoMatriz === 'relevantes'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                Perícias Relevantes (PJs)
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={buscaMatriz}
                onChange={(e) => setBuscaMatriz(e.target.value)}
                placeholder="Filtrar perícia na matriz…"
                className="w-full rounded-lg border border-parchment bg-[var(--bg-surface)] py-1.5 pr-3 pl-9 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-ink-muted shrink-0" />
              <select
                value={funcaoDestaque}
                onChange={(e) => setFuncaoDestaque(e.target.value)}
                aria-label="Filtrar matriz por função de liderança"
                className="rounded-lg border border-parchment bg-[var(--bg-surface)] px-3 py-1.5 text-xs sm:text-sm font-medium text-ink"
              >
                <option value="todas">Todas as 8 funções</option>
                {funcoesColunas.map((f) => (
                  <option key={f} value={f}>
                    Apenas {f}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-ui text-xs tabular-nums">
            <thead>
              <tr className="border-b-2 border-[var(--gold-border)] bg-[var(--table-head-bg)] text-[var(--table-head-text)]">
                <th className="px-2.5 py-2 text-left font-heading text-[11px] font-bold uppercase tracking-wider">
                  {tabelaAtiva.colunas[0]}
                </th>
                {funcoesColunas.map((col) => (
                  <th
                    key={col}
                    className={`px-1.5 py-2 text-center font-heading text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                      funcaoDestaque === col ? 'bg-[var(--secondary)] text-white' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setFuncaoDestaque((prev) => (prev === col ? 'todas' : col))
                      }
                      className="hover:underline cursor-pointer uppercase"
                      title={`Filtrar por ${col}`}
                    >
                      {col}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {linhasFiltradas.map((row) => (
                <tr
                  key={row[0]}
                  className="odd:bg-[var(--bg-surface)] even:bg-[var(--table-row-alt)] hover:bg-[var(--gold-soft)]/70 transition-colors"
                >
                  <td className="px-2.5 py-2 font-semibold text-ink whitespace-nowrap">
                    {tipoMatriz === 'especializadas' ? (
                      <button
                        type="button"
                        onClick={() => onIrParaAtividadesPericia(row[0])}
                        className="text-crimson underline decoration-dotted hover:decoration-solid cursor-pointer"
                        title={`Abrir atividades de ${row[0]}`}
                      >
                        {row[0]}
                      </button>
                    ) : (
                      row[0]
                    )}
                  </td>
                  {row.slice(1).map((cell, idx) => (
                    <td
                      key={idx}
                      className={`px-1.5 py-2 text-center ${
                        funcaoDestaque === funcoesColunas[idx] ? 'bg-[var(--secondary-soft)]' : ''
                      }`}
                    >
                      {cell === '●' ? (
                        <span
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--secondary)] text-[11px] font-bold text-white"
                          aria-label="Sim"
                        >
                          ●
                        </span>
                      ) : (
                        <span className="text-ink-muted/40">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Cards das 8 Funções */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-crimson">
          As 8 Funções de Liderança
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {lideranca.funcoes.map((fn) => (
            <FuncaoCard
              key={fn.id}
              funcao={fn}
              onAbrirAncora={onAbrirAncora}
              onFiltrarPericia={onIrParaAtividadesPericia}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
