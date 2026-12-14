import { ArrowLeft, ArrowUpRight, BookOpen, X } from 'lucide-react';
import { type EntradaReferencia } from '../lib/ancoras';
import type { PaginaId } from '../lib/relacoes';
import { AtividadeCard, EstruturaCard, FuncaoCard, TalentoCard } from './Cards';
import { RichBlocks, RichText } from './RichText';
import { DataTable, MathBox, NoteBox, RulesBox, SecaoRenderer } from './UiBlocks';

interface ReferenciaDrawerProps {
  historico: EntradaReferencia[];
  onFechar: () => void;
  onVoltar: () => void;
  onAbrirAncora: (ancora: string) => void;
  onIrParaPagina: (pagina: PaginaId) => void;
}

export function ReferenciaDrawer({
  historico,
  onFechar,
  onVoltar,
  onAbrirAncora,
  onIrParaPagina,
}: ReferenciaDrawerProps) {
  if (historico.length === 0) return null;
  const atual = historico[historico.length - 1];

  const renderConteudo = () => {
    switch (atual.tipo) {
      case 'atividade':
        return <AtividadeCard atividade={atual.dados} onAbrirAncora={onAbrirAncora} compacto />;
      case 'estrutura':
        return <EstruturaCard estrutura={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'talento':
        return <TalentoCard talento={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'funcao':
        return <FuncaoCard funcao={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'tabela':
        return <DataTable tabela={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'nota':
        return <NoteBox nota={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'regras':
        return <RulesBox bloco={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'secao':
        return <SecaoRenderer secao={atual.dados} onAbrirAncora={onAbrirAncora} />;
      case 'pericia':
        return (
          <div className="space-y-4">
            <RichBlocks blocos={atual.dados.descricao} onAbrirAncora={onAbrirAncora} />
            <div className="text-xs text-ink-muted">
              Atributo chave: <strong className="text-ink">{atual.dados.atributoChave}</strong>
            </div>
          </div>
        );
      case 'licenca':
        return (
          <div className="surface-card space-y-3 rounded-xl p-4 text-sm text-ink-secondary">
            <p>
              <RichText texto={atual.dados.descricao} onAbrirAncora={onAbrirAncora} />
            </p>
            <div className="space-y-1 border-t border-parchment pt-2 text-xs">
              <p>
                <strong className="text-ink">Melhorias de Atributo:</strong>{' '}
                {atual.dados.melhoriasAtributo}
              </p>
              <p>
                <strong className="text-ink">Defeito de Atributo:</strong>{' '}
                {atual.dados.defeitoAtributo}
              </p>
              <p>
                <strong className="text-ink">Perícias Concedidas:</strong>{' '}
                {atual.dados.periciasConcedidas}
              </p>
            </div>
          </div>
        );
      case 'regiao':
        return (
          <div className="surface-card space-y-3 rounded-xl p-4 text-sm text-ink-secondary">
            <p>
              <RichText texto={atual.dados.descricao} onAbrirAncora={onAbrirAncora} />
            </p>
            <div className="space-y-1 border-t border-parchment pt-2 text-xs">
              <p>
                <strong className="text-ink">Melhoria de Atributo:</strong>{' '}
                {atual.dados.melhoriaAtributo}
              </p>
              <p>
                <strong className="text-ink">Perícias Concedidas:</strong>{' '}
                {atual.dados.periciasConcedidas}
              </p>
            </div>
          </div>
        );
      case 'governo':
        return (
          <div className="surface-card space-y-3 rounded-xl p-4 text-sm text-ink-secondary">
            <p>
              <RichText texto={atual.dados.descricao} onAbrirAncora={onAbrirAncora} />
            </p>
            <div className="space-y-1 border-t border-parchment pt-2 text-xs">
              <p>
                <strong className="text-ink">Melhorias de Atributo:</strong>{' '}
                {atual.dados.melhoriasAtributo}
              </p>
              <p>
                <strong className="text-ink">Proficiências de Perícia:</strong>{' '}
                {atual.dados.proficienciasPericia}
              </p>
              <p>
                <strong className="text-ink">Talento Bônus:</strong> {atual.dados.talentoBonus}
              </p>
            </div>
          </div>
        );
      case 'passo':
        return (
          <div className="space-y-3">
            <RichBlocks blocos={atual.dados.conteudo} onAbrirAncora={onAbrirAncora} />
            {atual.dados.formulas.map((f) => (
              <MathBox key={f.id} formula={f} />
            ))}
            {atual.dados.notas.map((n) => (
              <NoteBox key={n.id} nota={n} onAbrirAncora={onAbrirAncora} />
            ))}
          </div>
        );
      case 'habilidade':
        return (
          <div className="space-y-2">
            <span className="inline-block rounded bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-gold">
              {atual.dados.nivelObtencao}º Nível
            </span>
            <RichBlocks blocos={atual.dados.conteudo} onAbrirAncora={onAbrirAncora} />
          </div>
        );
      case 'fase':
        return (
          <div className="space-y-4">
            <RichBlocks blocos={atual.dados.introducao} onAbrirAncora={onAbrirAncora} />
            {atual.dados.tabelas.map((t) => (
              <DataTable key={t.id} tabela={t} onAbrirAncora={onAbrirAncora} />
            ))}
            {atual.dados.etapas.map((e) => (
              <div key={e.id} className="space-y-2 border-t border-parchment pt-3">
                <h4 className="font-display text-sm font-bold text-crimson">{e.titulo}</h4>
                <RichBlocks blocos={e.conteudo} onAbrirAncora={onAbrirAncora} />
                {e.formulas.map((f) => (
                  <MathBox key={f.id} formula={f} />
                ))}
              </div>
            ))}
          </div>
        );
      case 'etapa':
        return (
          <div className="space-y-3">
            <RichBlocks blocos={atual.dados.conteudo} onAbrirAncora={onAbrirAncora} />
            {atual.dados.formulas.map((f) => (
              <MathBox key={f.id} formula={f} />
            ))}
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]" onClick={onFechar}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Referência rápida: ${atual.titulo}`}
        className="flex h-full w-full max-w-xl flex-col border-l border-[var(--border-strong)] bg-[var(--bg-page)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-parchment bg-[var(--bg-surface)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {historico.length > 1 && (
              <button
                type="button"
                onClick={onVoltar}
                aria-label="Voltar para referência anterior"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-parchment text-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <BookOpen className="h-4 w-4 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold">
                Referência Rápida
              </p>
              <h2 className="truncate font-display text-base font-bold text-ink">{atual.titulo}</h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const destino = atual.pagina;
                onFechar();
                onIrParaPagina(destino);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-crimson hover:border-[var(--accent)] cursor-pointer"
            >
              <span className="hidden sm:inline">Abrir seção</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar painel de referência"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[var(--bg-subtle)] hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">{renderConteudo()}</div>
      </aside>
    </div>
  );
}
