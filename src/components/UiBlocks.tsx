import type { ReactNode } from 'react';
import { BookMarked, Calculator, Info, ScrollText } from 'lucide-react';
import type {
  BlocoMath,
  BlocoNota,
  BlocoRegras,
  SecaoTexto,
  TabelaMarkdown,
} from '../types/regras';
import { RichBlocks, RichText } from './RichText';

const GREEN_TRAITS = new Set(['cívico', 'infraestrutura']);

export function TraitBadge({ traco }: { traco: string }) {
  const isGreen = GREEN_TRAITS.has(traco.toLowerCase());
  return <span className={`pf-trait ${isGreen ? 'pf-trait-green' : ''}`}>{traco}</span>;
}

export function NoteBox({
  nota,
  onAbrirAncora,
}: {
  nota: BlocoNota;
  onAbrirAncora: (ancora: string) => void;
}) {
  return (
    <aside className="pf-note-box rounded-sm p-4 sm:p-5">
      <div className="mb-2 flex items-center gap-2 font-display text-base font-bold uppercase tracking-wide text-kingmaker">
        <Info className="h-4 w-4 shrink-0" />
        <span>{nota.titulo}</span>
      </div>
      <RichBlocks blocos={nota.conteudo} onAbrirAncora={onAbrirAncora} />
    </aside>
  );
}

export function MathBox({ formula }: { formula: BlocoMath }) {
  return (
    <div className="pf-math-box rounded-sm px-4 py-3.5">
      <div className="mb-1.5 flex items-center justify-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-widest text-gold">
        <Calculator className="h-3.5 w-3.5" />
        <span>Fórmula</span>
      </div>
      <div className="space-y-1 font-mono text-xs sm:text-sm font-bold text-ink">
        {formula.expressoes.map((expr, i) => (
          <div key={i} className="leading-relaxed">
            {expr}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RulesBox({
  bloco,
  onAbrirAncora,
}: {
  bloco: BlocoRegras;
  onAbrirAncora: (ancora: string) => void;
}) {
  return (
    <div className="pf-rules-box rounded-sm p-4 sm:p-5 shadow-xs">
      <div className="mb-3 flex items-center gap-2 border-b-2 border-[var(--accent)] pb-2 font-display text-base font-bold uppercase tracking-wide text-crimson">
        <ScrollText className="h-4 w-4 shrink-0" />
        <span>{bloco.titulo}</span>
      </div>
      <RichBlocks blocos={bloco.conteudo} onAbrirAncora={onAbrirAncora} />
    </div>
  );
}

export function DataTable({
  tabela,
  onAbrirAncora,
  destaqueLinha,
  filtroLinhas,
}: {
  tabela: TabelaMarkdown;
  onAbrirAncora: (ancora: string) => void;
  destaqueLinha?: (row: string[], index: number) => boolean;
  filtroLinhas?: string[][];
}) {
  const linhas = filtroLinhas ?? tabela.linhas;
  const alignClass = (a: string) =>
    a === 'center' ? 'text-center' : a === 'right' ? 'text-right' : 'text-left';

  return (
    <div className="space-y-1.5">
      <div className="surface-card overflow-hidden rounded-sm shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--gold-border)] bg-[var(--table-head-bg)] px-3.5 py-2 text-[var(--table-head-text)]">
          <h4 className="font-heading text-xs sm:text-sm font-bold uppercase tracking-wider">
            {tabela.titulo}
          </h4>
          <span className="shrink-0 font-ui text-[11px] opacity-85 tabular-nums">
            {linhas.length} {linhas.length === 1 ? 'linha' : 'linhas'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-ui text-xs sm:text-[13px] tabular-nums">
            <thead>
              <tr className="border-b-2 border-[var(--gold-border)] bg-[var(--table-head-bg)] text-[var(--table-head-text)]">
                {tabela.colunas.map((col, idx) => (
                  <th
                    key={idx}
                    className={`px-3 py-2 font-heading text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap ${alignClass(
                      tabela.alinhamentos[idx] || 'left',
                    )}`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {linhas.map((row, rIdx) => {
                const highlighted = destaqueLinha?.(row, rIdx);
                return (
                  <tr
                    key={rIdx}
                    className={
                      highlighted
                        ? 'bg-[var(--secondary-soft)] font-semibold'
                        : 'odd:bg-[var(--bg-surface)] even:bg-[var(--table-row-alt)] hover:bg-[var(--gold-soft)]/70 transition-colors'
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2 align-top text-ink-secondary ${alignClass(
                          tabela.alinhamentos[cIdx] || 'left',
                        )} ${cIdx === 0 ? 'font-semibold text-ink' : ''}`}
                      >
                        <RichText texto={cell} onAbrirAncora={onAbrirAncora} />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {tabela.rodape && (
        <p className="px-1 font-body text-xs italic leading-snug text-ink-muted">
          <RichText texto={tabela.rodape} onAbrirAncora={onAbrirAncora} />
        </p>
      )}
    </div>
  );
}

export function SecaoRenderer({
  secao,
  onAbrirAncora,
  nivel = 2,
}: {
  secao: SecaoTexto;
  onAbrirAncora: (ancora: string) => void;
  nivel?: 2 | 3;
}) {
  return (
    <section id={secao.ancora} className="scroll-mt-20 space-y-3">
      {nivel === 2 ? (
        <h2 className="flex items-center gap-2 border-b-2 border-[var(--accent)] pb-1.5 font-display text-lg sm:text-xl font-bold uppercase tracking-wide text-crimson">
          <BookMarked className="h-4 w-4 shrink-0 text-gold" />
          <span>{secao.titulo}</span>
        </h2>
      ) : (
        <h3 className="font-heading text-sm sm:text-base font-bold uppercase tracking-wide text-kingmaker">
          {secao.titulo}
        </h3>
      )}

      {secao.conteudo.length > 0 && (
        <RichBlocks blocos={secao.conteudo} onAbrirAncora={onAbrirAncora} />
      )}
      {secao.formulas?.map((f) => <MathBox key={f.id} formula={f} />)}
      {secao.tabelas?.map((t) => (
        <DataTable key={t.id} tabela={t} onAbrirAncora={onAbrirAncora} />
      ))}
      {secao.notas?.map((n) => (
        <NoteBox key={n.id} nota={n} onAbrirAncora={onAbrirAncora} />
      ))}
      {secao.subsecoes && secao.subsecoes.length > 0 && (
        <div className="space-y-4 pt-1 pl-0 sm:pl-4 sm:border-l-2 sm:border-[var(--border-color)]">
          {secao.subsecoes.map((sub) => (
            <SecaoRenderer
              key={sub.id}
              secao={sub}
              onAbrirAncora={onAbrirAncora}
              nivel={3}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  titulo,
  descricao,
  acoes,
}: {
  eyebrow?: string;
  titulo: string;
  descricao?: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 border-b-2 border-[var(--accent)] pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        {eyebrow && (
          <p className="font-heading text-xs font-bold uppercase tracking-widest text-kingmaker">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-crimson">
          {titulo}
        </h1>
        {descricao && (
          <div className="max-w-3xl font-body text-[15px] leading-relaxed text-ink-secondary">
            {descricao}
          </div>
        )}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </header>
  );
}

export function EmptyState({
  mensagem,
  onLimpar,
}: {
  mensagem: string;
  onLimpar?: () => void;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center gap-3 rounded-sm px-6 py-12 text-center">
      <p className="font-body text-[15px] text-ink-muted">{mensagem}</p>
      {onLimpar && (
        <button
          type="button"
          onClick={onLimpar}
          className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 font-heading text-xs font-bold uppercase tracking-wider text-ink hover:border-[var(--accent)] cursor-pointer"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
