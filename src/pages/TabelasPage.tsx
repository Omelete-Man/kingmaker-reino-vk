import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { tabelas } from '../data';
import { normalizarTexto } from '../lib/texto';
import { RichBlocks } from '../components/RichText';
import { DataTable, EmptyState, PageHeader } from '../components/UiBlocks';

export function TabelasPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [busca, setBusca] = useState('');
  const [secaoFiltro, setSecaoFiltro] = useState<string>('todas');

  const secoesFiltradas = useMemo(() => {
    const q = normalizarTexto(busca);
    return tabelas.secoes
      .filter((s) => secaoFiltro === 'todas' || s.id === secaoFiltro)
      .map((s) => {
        const tabelasComLinhas = s.tabelas
          .map((t) => {
            if (!q) return { tabela: t, linhas: t.linhas };
            if (normalizarTexto(t.titulo).includes(q)) return { tabela: t, linhas: t.linhas };
            const linhas = t.linhas.filter((r) => normalizarTexto(r.join(' ')).includes(q));
            return { tabela: t, linhas };
          })
          .filter((item) => item.linhas.length > 0);

        return { ...s, tabelasComLinhas };
      })
      .filter((s) => s.tabelasComLinhas.length > 0);
  }, [busca, secaoFiltro]);

  const totalTabelasVisiveis = secoesFiltradas.reduce(
    (acc, s) => acc + s.tabelasComLinhas.length,
    0,
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="17 Tabelas Oficiais"
        titulo={tabelas.titulo}
        descricao="Consulta rápida de todas as matrizes e tabelas do apêndice final com filtro instantâneo nas linhas."
      />

      <section className="surface-card space-y-3 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Filtrar linhas em todas as 17 tabelas (ex.: Prefeitura, Catedral, CD 26, Tesouro)…"
              className="w-full rounded-xl border border-parchment bg-[var(--bg-elevated)] py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <select
            value={secaoFiltro}
            onChange={(e) => setSecaoFiltro(e.target.value)}
            aria-label="Filtrar por seção do apêndice"
            className="rounded-xl border border-parchment bg-[var(--bg-elevated)] px-3 py-2 text-sm text-ink sm:max-w-xs"
          >
            <option value="todas">Todas as 6 seções (17 tabelas)</option>
            {tabelas.secoes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo} ({s.tabelas.length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>
            Exibindo <strong className="text-ink">{totalTabelasVisiveis}</strong> de{' '}
            {tabelas.tabelas.length} tabelas
          </span>
          {(busca || secaoFiltro !== 'todas') && (
            <button
              type="button"
              onClick={() => {
                setBusca('');
                setSecaoFiltro('todas');
              }}
              className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          )}
        </div>
      </section>

      {secoesFiltradas.length === 0 ? (
        <EmptyState
          mensagem="Nenhuma linha das tabelas corresponde ao termo buscado."
          onLimpar={() => {
            setBusca('');
            setSecaoFiltro('todas');
          }}
        />
      ) : (
        <div className="space-y-8">
          {secoesFiltradas.map((secao) => (
            <section key={secao.id} className="space-y-4">
              <div className="border-b border-parchment pb-1.5">
                <h2 className="font-display text-lg font-bold text-crimson">{secao.titulo}</h2>
                {secao.introducao.length > 0 && (
                  <div className="mt-2">
                    <RichBlocks blocos={secao.introducao} onAbrirAncora={onAbrirAncora} />
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {secao.tabelasComLinhas.map(({ tabela, linhas }) => (
                  <DataTable
                    key={tabela.id}
                    tabela={tabela}
                    filtroLinhas={linhas}
                    onAbrirAncora={onAbrirAncora}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
