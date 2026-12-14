import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  buscarGlobal,
  CATEGORIAS_BUSCA,
  type CategoriaBusca,
  type ItemBusca,
} from '../lib/busca';
import type { PaginaId } from '../lib/relacoes';
import { TraitBadge } from './UiBlocks';

interface BuscaGlobalModalProps {
  aberto: boolean;
  onFechar: () => void;
  onAbrirAncora: (ancora: string) => void;
  onIrParaPagina: (pagina: PaginaId, ancora?: string) => void;
}

export function BuscaGlobalModal({
  aberto,
  onFechar,
  onAbrirAncora,
  onIrParaPagina,
}: BuscaGlobalModalProps) {
  const [consulta, setConsulta] = useState('');
  const [categoria, setCategoria] = useState<CategoriaBusca | 'Todas'>('Todas');
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const resultados = useMemo(
    () => buscarGlobal(consulta, categoria, 35),
    [consulta, categoria],
  );

  useEffect(() => {
    if (aberto) {
      setIndiceAtivo(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [aberto]);

  useEffect(() => {
    setIndiceAtivo(0);
  }, [consulta, categoria]);

  if (!aberto) return null;

  const abrirItem = (item: ItemBusca, irDireto = false) => {
    onFechar();
    if (irDireto) {
      onIrParaPagina(item.pagina, item.ancora);
    } else {
      onAbrirAncora(item.ancora);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onFechar();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndiceAtivo((prev) => Math.min(resultados.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndiceAtivo((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && resultados[indiceAtivo]) {
      e.preventDefault();
      abrirItem(resultados[indiceAtivo], e.shiftKey);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-3 pt-10 sm:pt-16 backdrop-blur-[2px]"
      onClick={onFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Busca global no compêndio"
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Campo de busca */}
        <div className="flex items-center gap-2 border-b border-parchment px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-gold" />
          <input
            ref={inputRef}
            type="text"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            placeholder="Buscar atividades, estruturas, talentos, funções, regras ou tabelas…"
            className="w-full bg-transparent text-sm sm:text-base text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {consulta && (
            <button
              type="button"
              onClick={() => setConsulta('')}
              className="rounded p-1 text-ink-muted hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-parchment px-2 py-0.5 font-mono text-xs text-ink-muted hover:text-ink cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Filtro rápido por categoria */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-parchment bg-[var(--bg-elevated)] px-4 py-2">
          {CATEGORIAS_BUSCA.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                categoria === cat
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-parchment bg-[var(--bg-surface)] text-ink-secondary hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Resultados */}
        <div className="flex-1 overflow-y-auto p-2">
          {resultados.length === 0 ? (
            <div className="py-12 text-center text-sm text-ink-muted">
              Nenhum resultado encontrado para &ldquo;{consulta}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {resultados.map((item, idx) => {
                const selecionado = idx === indiceAtivo;
                return (
                  <li key={item.id}>
                    <div
                      onMouseEnter={() => setIndiceAtivo(idx)}
                      className={`group flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                        selecionado
                          ? 'bg-[var(--bg-subtle)] ring-1 ring-[var(--border-strong)]'
                          : 'hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => abrirItem(item, false)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-ink">
                            {item.titulo}
                          </span>
                          <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                            {item.categoria}
                          </span>
                          {item.tracos?.slice(0, 3).map((t) => (
                            <TraitBadge key={t} traco={t} />
                          ))}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-ink-muted">
                          {item.subtitulo}
                        </p>
                        {item.trecho && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
                            {item.trecho}
                          </p>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirItem(item, true)}
                        title="Abrir página completa"
                        className="shrink-0 rounded-lg border border-transparent p-1.5 text-ink-muted hover:border-parchment hover:bg-[var(--bg-surface)] hover:text-crimson cursor-pointer"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé de atalhos */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-parchment bg-[var(--bg-elevated)] px-4 py-2 text-[11px] text-ink-muted">
          <span>{resultados.length} resultado(s) exibido(s)</span>
          <span className="hidden sm:inline">
            Enter: painel rápido • Shift+Enter: abrir seção completa • ↑↓ navegar
          </span>
        </div>
      </div>
    </div>
  );
}
