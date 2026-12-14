import { AlertTriangle, ArrowRight } from 'lucide-react';
import type {
  EstruturaAssentamento,
  FuncaoLideranca,
  TalentoReino,
} from '../types/regras';
import type { AtividadeEnriquecida } from '../lib/relacoes';
import { slugify } from '../lib/texto';
import { RichBlocks, RichText } from './RichText';
import { TraitBadge } from './UiBlocks';

export function AtividadeCard({
  atividade,
  onAbrirAncora,
  compacto = false,
}: {
  atividade: AtividadeEnriquecida;
  onAbrirAncora: (ancora: string) => void;
  compacto?: boolean;
}) {
  const graus = [
    { rotulo: 'Sucesso Crítico', texto: atividade.grausSucesso.sucessoCritico, cor: 'text-kingmaker' },
    { rotulo: 'Sucesso', texto: atividade.grausSucesso.sucesso, cor: 'text-ink' },
    { rotulo: 'Falha', texto: atividade.grausSucesso.falha, cor: 'text-ink' },
    { rotulo: 'Falha Crítica', texto: atividade.grausSucesso.falhaCritica, cor: 'text-crimson' },
  ].filter((g) => Boolean(g.texto));

  const tipoLabel = `${atividade.geral ? 'GERAL' : atividade.categoria}${atividade.treinada ? ' • TREINADA' : ''}`;

  return (
    <article
      className={`surface-card rounded-sm shadow-xs ${compacto ? 'p-4' : 'p-4 sm:p-5'}`}
    >
      {/* Cabeçalho clássico PF2e: Nome à esquerda, Tipo à direita + linha grossa bordô */}
      <div className="pf-item-header">
        <h3 className="pf-item-title text-base sm:text-[17px]">{atividade.nome}</h3>
        <span className="pf-item-type text-xs sm:text-[13px]">{tipoLabel}</span>
      </div>

      {/* Barra de Traços com borda dourada */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {atividade.tracos.map((t) => (
          <TraitBadge key={t} traco={t} />
        ))}
      </div>

      {/* Metadados com hanging indent */}
      <div className="mt-2.5 space-y-1 border-b border-[var(--border-color)] pb-2.5 font-body text-[14.5px] leading-snug text-ink-secondary">
        <p className="pf-hanging">
          <strong className="font-bold text-ink">Perícias </strong>
          {atividade.periciasValidas.join(', ')}
        </p>
        {atividade.requerimentos && (
          <p className="pf-hanging">
            <strong className="font-bold text-ink">Requerimentos </strong>
            <RichText texto={atividade.requerimentos} onAbrirAncora={onAbrirAncora} />
          </p>
        )}
      </div>

      {/* Descrição em Sabon/Crimson Pro */}
      <div className="mt-3">
        <RichBlocks blocos={atividade.descricao} onAbrirAncora={onAbrirAncora} />
      </div>

      {/* Graus de Sucesso com hanging indent */}
      {graus.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-[var(--border-color)] pt-2.5 font-body text-[14.5px] leading-relaxed text-ink-secondary">
          {graus.map((g) => (
            <p key={g.rotulo} className="pf-hanging">
              <strong className={`font-bold ${g.cor}`}>{g.rotulo} </strong>
              <RichText texto={g.texto!} onAbrirAncora={onAbrirAncora} />
            </p>
          ))}
        </div>
      )}

      {atividade.especial && (
        <p className="pf-hanging mt-2.5 border-t border-[var(--border-color)] pt-2 font-body text-[14.5px] leading-relaxed text-ink-secondary">
          <strong className="font-bold text-crimson">Especial </strong>
          <RichText texto={atividade.especial} onAbrirAncora={onAbrirAncora} />
        </p>
      )}
    </article>
  );
}

export function EstruturaCard({
  estrutura,
  onAbrirAncora,
}: {
  estrutura: EstruturaAssentamento;
  onAbrirAncora: (ancora: string) => void;
}) {
  return (
    <article className="surface-card flex flex-col rounded-sm p-4 sm:p-5 shadow-xs">
      {/* Cabeçalho clássico PF2e */}
      <div className="pf-item-header">
        <h3 className="pf-item-title text-base sm:text-[17px]">{estrutura.nome}</h3>
        <span className="pf-item-type text-xs sm:text-[13px]">
          ESTRUTURA {estrutura.nivelTexto}
        </span>
      </div>

      {/* Barra de Traços */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {estrutura.tracos.map((t) => (
          <TraitBadge key={t} traco={t} />
        ))}
      </div>

      {estrutura.requerimentos && (
        <p className="pf-hanging mt-2 font-body text-[14.5px] leading-snug text-ink-secondary">
          <strong className="font-bold text-ink">Requerimentos </strong>
          <RichText texto={estrutura.requerimentos} onAbrirAncora={onAbrirAncora} />
        </p>
      )}

      {/* Descrição breve no topo */}
      {estrutura.descricao && (
        <p className="mt-2.5 border-t border-[var(--border-color)] pt-2.5 font-body text-[15px] leading-relaxed text-ink-secondary">
          <RichText texto={estrutura.descricao} onAbrirAncora={onAbrirAncora} />
        </p>
      )}

      {/* Bloco de estatísticas com hanging indent */}
      <div className="mt-2.5 space-y-1.5 border-t border-[var(--border-color)] pt-2.5 font-body text-[14.5px] leading-relaxed text-ink-secondary">
        <p className="pf-hanging tabular-nums">
          <strong className="font-bold text-ink">Lotes </strong>
          {estrutura.lotesTexto}; <strong className="font-bold text-ink">Custo </strong>
          {estrutura.custo.texto}
        </p>

        <p className="pf-hanging tabular-nums">
          <strong className="font-bold text-ink">Construção </strong>
          {estrutura.construcao.texto}
        </p>

        {estrutura.aprimoraDe.length > 0 && (
          <p className="pf-hanging">
            <strong className="font-bold text-ink">Aprimora De </strong>
            {estrutura.aprimoraDe.map((alvo, idx) => (
              <span key={alvo}>
                {idx > 0 && ', '}
                <button
                  type="button"
                  onClick={() => onAbrirAncora(slugify(alvo))}
                  className="font-body font-semibold capitalize text-crimson underline decoration-dotted hover:decoration-solid cursor-pointer"
                >
                  {alvo}
                </button>
              </span>
            ))}
          </p>
        )}

        {estrutura.aprimoraPara.length > 0 && (
          <p className="pf-hanging">
            <strong className="font-bold text-ink">
              Aprimora Para <ArrowRight className="inline h-3 w-3 text-gold" />{' '}
            </strong>
            {estrutura.aprimoraPara.map((alvo, idx) => (
              <span key={alvo}>
                {idx > 0 && ', '}
                <button
                  type="button"
                  onClick={() => onAbrirAncora(slugify(alvo))}
                  className="font-body font-semibold capitalize text-crimson underline decoration-dotted hover:decoration-solid cursor-pointer"
                >
                  {alvo}
                </button>
              </span>
            ))}
          </p>
        )}

        {estrutura.bonusDeItem && (
          <p className="pf-hanging">
            <strong className="font-bold text-kingmaker">Bônus de Item </strong>
            <RichText texto={estrutura.bonusDeItem} onAbrirAncora={onAbrirAncora} />
          </p>
        )}

        {estrutura.ruina && (
          <p className="pf-hanging">
            <strong className="font-bold text-crimson">
              <AlertTriangle className="mr-1 inline h-3.5 w-3.5 align-text-bottom" />
              Ruína{' '}
            </strong>
            <RichText texto={estrutura.ruina} onAbrirAncora={onAbrirAncora} />
          </p>
        )}

        {estrutura.efeitos && (() => {
          const paragrafos = estrutura.efeitos.split(/\n\n+/);
          return (
            <div className="space-y-1.5">
              <p className="pf-hanging">
                <strong className="font-bold text-ink">Efeitos </strong>
                <RichText texto={paragrafos[0]} onAbrirAncora={onAbrirAncora} />
              </p>
              {paragrafos.slice(1).map((par, i) => (
                <p key={i} className="pl-4 leading-relaxed">
                  <RichText texto={par} onAbrirAncora={onAbrirAncora} />
                </p>
              ))}
            </div>
          );
        })()}
      </div>
    </article>
  );
}

export function TalentoCard({
  talento,
  onAbrirAncora,
}: {
  talento: TalentoReino;
  onAbrirAncora: (ancora: string) => void;
}) {
  return (
    <article className="surface-card rounded-sm p-4 sm:p-5 shadow-xs">
      <div className="pf-item-header">
        <h3 className="pf-item-title text-base sm:text-[17px]">{talento.nome}</h3>
        <span className="pf-item-type text-xs sm:text-[13px]">TALENTO {talento.nivel}</span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {talento.tracos.map((t) => (
          <TraitBadge key={t} traco={t} />
        ))}
      </div>

      {talento.preRequisitos && (
        <p className="pf-hanging mt-2 border-b border-[var(--border-color)] pb-2 font-body text-[14.5px] text-ink-secondary">
          <strong className="font-bold text-ink">Pré-requisitos </strong>
          {talento.preRequisitos}
        </p>
      )}

      <div className="mt-3">
        <RichBlocks blocos={talento.descricao} onAbrirAncora={onAbrirAncora} />
      </div>

      {talento.especial && (
        <p className="pf-hanging mt-2.5 border-t border-[var(--border-color)] pt-2 font-body text-[14.5px] leading-relaxed text-ink-secondary">
          <strong className="font-bold text-crimson">Especial </strong>
          <RichText texto={talento.especial} onAbrirAncora={onAbrirAncora} />
        </p>
      )}
    </article>
  );
}

export function FuncaoCard({
  funcao,
  onAbrirAncora,
  onFiltrarPericia,
}: {
  funcao: FuncaoLideranca;
  onAbrirAncora: (ancora: string) => void;
  onFiltrarPericia?: (pericia: string) => void;
}) {
  return (
    <article className="surface-card flex flex-col rounded-sm p-4 sm:p-5 shadow-xs">
      <div className="pf-item-header">
        <h3 className="pf-item-title text-base sm:text-[17px]">{funcao.nome}</h3>
        <span className="pf-item-type text-[11px] sm:text-xs">{funcao.subtitulo}</span>
      </div>

      <p className="mt-3 font-body text-[15px] leading-relaxed text-ink-secondary">
        <RichText texto={funcao.descricao} onAbrirAncora={onAbrirAncora} />
      </p>

      <div className="mt-3 space-y-2 border-t border-[var(--border-color)] pt-2.5 font-body text-[14.5px] leading-relaxed text-ink-secondary">
        <p className="pf-hanging">
          <strong className="font-bold text-crimson">Penalidade de Desocupação </strong>
          {funcao.penalidadeDesocupacao}
        </p>

        <p className="pf-hanging">
          <strong className="font-bold text-ink">Perícias Relevantes </strong>
          {funcao.periciasRelevantes}
        </p>

        <div className="pf-hanging">
          <strong className="font-bold text-kingmaker">Perícias Especializadas </strong>
          <span className="inline-flex flex-wrap gap-1.5 align-baseline">
            {funcao.periciasEspecializadasLista.map((p) =>
              onFiltrarPericia ? (
                <button
                  key={p}
                  type="button"
                  onClick={() => onFiltrarPericia(p)}
                  className="rounded-sm border border-[var(--gold-border)] bg-[var(--secondary-soft)] px-1.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wide text-kingmaker hover:bg-[var(--secondary)] hover:text-white cursor-pointer transition-colors"
                  title={`Ver atividades de ${p}`}
                >
                  {p}
                </button>
              ) : (
                <span
                  key={p}
                  className="rounded-sm border border-[var(--gold-border)] bg-[var(--secondary-soft)] px-1.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wide text-kingmaker"
                >
                  {p}
                </span>
              ),
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
