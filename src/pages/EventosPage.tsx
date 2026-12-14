import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { eventos } from '../data';
import { mapaNivelCdBase } from '../lib/relacoes';
import { RichBlocks, RichText } from '../components/RichText';
import { MathBox, PageHeader } from '../components/UiBlocks';

export function EventosPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [nivelReino, setNivelReino] = useState(1);
  const [modTamanho, setModTamanho] = useState(0);
  const [modEvento, setModEvento] = useState(0);

  const cdControle = (mapaNivelCdBase.get(nivelReino) ?? 14) + modTamanho;
  const cdEvento = cdControle + modEvento;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fase de Evento"
        titulo={eventos.titulo}
        descricao="Regras para eventos de história e eventos aleatórios, cálculo da CD de Evento e formato completo dos blocos de estatísticas de evento."
      />

      <section className="surface-card space-y-4 rounded-2xl p-5 sm:p-6">
        <RichBlocks blocos={eventos.introducao} onAbrirAncora={onAbrirAncora} />

        <div className="space-y-3 border-t border-parchment pt-4">
          <h2 className="font-display text-lg font-bold text-crimson">
            {eventos.resolvendoEventos.titulo}
          </h2>
          <RichBlocks blocos={eventos.resolvendoEventos.conteudo} onAbrirAncora={onAbrirAncora} />
        </div>

        <div className="space-y-3 border-t border-parchment pt-4">
          <h3 className="font-display text-base font-bold text-ink">
            {eventos.resolvendoEventos.cdsEvento.titulo}
          </h3>
          <RichBlocks
            blocos={eventos.resolvendoEventos.cdsEvento.conteudo}
            onAbrirAncora={onAbrirAncora}
          />
          <MathBox formula={eventos.resolvendoEventos.cdsEvento.formula} />

          {/* Mini-calculadora de CD de Evento */}
          <div className="rounded-xl border border-parchment bg-[var(--bg-elevated)] p-4">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gold">
              Calculadora Rápida de CD de Evento
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 items-end text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-ink-muted">Nível do Reino</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={nivelReino}
                  onChange={(e) => setNivelReino(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-parchment bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-ink-muted">Mod. de Tamanho</span>
                <select
                  value={modTamanho}
                  onChange={(e) => setModTamanho(Number(e.target.value))}
                  className="w-full rounded-lg border border-parchment bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                >
                  <option value={0}>+0 (1–9 hex.)</option>
                  <option value={1}>+1 (10–24 hex.)</option>
                  <option value={2}>+2 (25–49 hex.)</option>
                  <option value={3}>+3 (50–99 hex.)</option>
                  <option value={4}>+4 (100+ hex.)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-ink-muted">Mod. de Nível do Evento</span>
                <input
                  type="number"
                  min={-4}
                  max={4}
                  value={modEvento}
                  onChange={(e) => setModEvento(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-parchment bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-semibold text-ink"
                />
              </label>
              <div className="rounded-lg border border-[#9a6b2f]/40 bg-[var(--gold-soft)] px-3 py-1.5 text-center">
                <p className="text-[10px] font-bold uppercase text-gold">CD de Evento</p>
                <p className="font-mono text-xl font-bold text-crimson">{cdEvento}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Descrições e Formato de Evento */}
      <section className="surface-card space-y-4 rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-crimson">
          {eventos.descricoesEvento.titulo}
        </h2>
        <RichBlocks blocos={eventos.descricoesEvento.conteudo} onAbrirAncora={onAbrirAncora} />

        <article className="surface-card rounded-sm p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="pf-item-header">
            <h3 className="pf-item-title flex items-center gap-2 text-base sm:text-lg">
              <ShieldAlert className="h-4 w-4 text-crimson" />
              {eventos.formatoEvento.titulo}
            </h3>
            <span className="pf-item-type text-xs sm:text-[13px]">
              {eventos.formatoEvento.subtitulo}
            </span>
          </div>

          <p className="font-body text-[15px] leading-relaxed text-ink-secondary">
            <RichText texto={eventos.formatoEvento.descricao} onAbrirAncora={onAbrirAncora} />
          </p>

          <dl className="space-y-2 border-t border-parchment pt-3 font-body text-[14.5px] text-ink-secondary">
            {(
              [
                ['Localização', eventos.formatoEvento.localizacao],
                ['Evento', eventos.formatoEvento.evento],
                ['Perícia de Reino', eventos.formatoEvento.periciaDeReino],
                ['Líder', eventos.formatoEvento.lider],
                ['Resultados do Evento', eventos.formatoEvento.resultadosDoEvento],
                ['Resolução', eventos.formatoEvento.resolucao],
                ['Especial', eventos.formatoEvento.especial],
              ] as const
            ).map(([rotulo, valor]) => (
              <div key={rotulo} className="pf-hanging">
                <dt className="inline font-bold text-ink">{rotulo} </dt>
                <dd className="inline">
                  <RichText texto={valor} onAbrirAncora={onAbrirAncora} />
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </section>
    </div>
  );
}
