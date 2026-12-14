import { useMemo, useState } from 'react';
import { LayoutGrid, RotateCcw, Search, Table2 } from 'lucide-react';
import { talentos } from '../data';
import { extrairTextoPlano, normalizarTexto } from '../lib/texto';
import { TalentoCard } from '../components/Cards';
import { RichBlocks } from '../components/RichText';
import { DataTable, EmptyState, PageHeader } from '../components/UiBlocks';

const NIVEIS_TALENTO = Array.from(new Set(talentos.talentos.map((t) => t.nivel))).sort(
  (a, b) => a - b,
);

export function TalentosPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [busca, setBusca] = useState('');
  const [nivel, setNivel] = useState<number | 'todos'>('todos');
  const [modo, setModo] = useState<'cards' | 'tabela'>('cards');

  const filtrados = useMemo(() => {
    const q = normalizarTexto(busca);
    return talentos.talentos.filter((t) => {
      if (nivel !== 'todos' && t.nivel !== nivel) return false;
      if (q) {
        const alvo = normalizarTexto(
          `${t.nome} ${t.preRequisitos || ''} ${extrairTextoPlano(t.descricao)} ${t.especial || ''}`,
        );
        if (!alvo.includes(q)) return false;
      }
      return true;
    });
  }, [busca, nivel]);

  const linhasTabelaFiltradas = useMemo(() => {
    const nomes = new Set(filtrados.map((t) => t.nome));
    return talentos.tabelaResumo.linhas.filter((r) => nomes.has(r[0]));
  }, [filtrados]);

  const limpar = () => {
    setBusca('');
    setNivel('todos');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Progressão do Reino"
        titulo={talentos.titulo}
        acoes={
          <div className="inline-flex rounded-xl border border-parchment bg-[var(--bg-elevated)] p-1">
            <button
              type="button"
              onClick={() => setModo('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                modo === 'cards' ? 'bg-[var(--accent)] text-white' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Cards
            </button>
            <button
              type="button"
              onClick={() => setModo('tabela')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                modo === 'tabela' ? 'bg-[var(--accent)] text-white' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> Tabela Resumo
            </button>
          </div>
        }
      />

      <div className="surface-elevated rounded-xl p-4">
        <RichBlocks blocos={talentos.introducao} onAbrirAncora={onAbrirAncora} />
      </div>

      {/* Barra de filtros */}
      <section className="surface-card space-y-3 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar talento por nome, pré-requisito ou efeito…"
              className="w-full rounded-xl border border-parchment bg-[var(--bg-elevated)] py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNivel('todos')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                nivel === 'todos'
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-parchment bg-[var(--bg-elevated)] text-ink-secondary hover:text-ink'
              }`}
            >
              Todos
            </button>
            {NIVEIS_TALENTO.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNivel(n)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  nivel === n
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-parchment bg-[var(--bg-elevated)] text-ink-secondary hover:text-ink'
                }`}
              >
                {n}º Nível
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>
            Exibindo <strong className="text-ink">{filtrados.length}</strong> de{' '}
            {talentos.talentos.length} talentos
          </span>
          {(busca || nivel !== 'todos') && (
            <button
              type="button"
              onClick={limpar}
              className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          )}
        </div>
      </section>

      {filtrados.length === 0 ? (
        <EmptyState mensagem="Nenhum talento encontrado para os filtros aplicados." onLimpar={limpar} />
      ) : modo === 'tabela' ? (
        <DataTable
          tabela={talentos.tabelaResumo}
          filtroLinhas={linhasTabelaFiltradas}
          onAbrirAncora={onAbrirAncora}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtrados.map((t) => (
            <TalentoCard key={t.id} talento={t} onAbrirAncora={onAbrirAncora} />
          ))}
        </div>
      )}
    </div>
  );
}
