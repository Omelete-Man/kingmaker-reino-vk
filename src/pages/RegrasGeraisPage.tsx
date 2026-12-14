import { useState } from 'react';
import { regrasGerais } from '../data';
import { RichBlocks } from '../components/RichText';
import { PageHeader, SecaoRenderer } from '../components/UiBlocks';

export function RegrasGeraisPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const [grupo, setGrupo] = useState<'reino' | 'xp'>('reino');
  const secoesAtivas =
    grupo === 'reino'
      ? regrasGerais.regrasDeReino.secoes
      : regrasGerais.experiencia.secoes;

  const rolarPara = (ancora: string) => {
    const el = document.getElementById(ancora);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mecânicas Fundamentais"
        titulo="Regras Gerais & Experiência de Reino"
        descricao="Tamanho, Dados de Recursos, PR, Ruína, Desordem, Expansão, Diplomacia, Materiais, Terrenos, Fama/Infâmia/Renome e todas as fontes de XP."
        acoes={
          <div className="inline-flex rounded-xl border border-parchment bg-[var(--bg-elevated)] p-1">
            <button
              type="button"
              onClick={() => setGrupo('reino')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                grupo === 'reino' ? 'bg-[var(--accent)] text-white' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Regras de Reino ({regrasGerais.regrasDeReino.secoes.length})
            </button>
            <button
              type="button"
              onClick={() => setGrupo('xp')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                grupo === 'xp' ? 'bg-[var(--accent)] text-white' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Experiência de Reino ({regrasGerais.experiencia.secoes.length})
            </button>
          </div>
        }
      />

      {/* Índice rápido de salto */}
      <nav aria-label="Índice da página" className="surface-card rounded-xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {secoesAtivas.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => rolarPara(s.ancora)}
              className="rounded-lg border border-parchment bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-[var(--accent)] hover:text-crimson cursor-pointer"
            >
              {s.titulo}
            </button>
          ))}
        </div>
      </nav>

      {grupo === 'xp' && (
        <div className="surface-elevated rounded-xl p-4">
          <RichBlocks blocos={regrasGerais.experiencia.introducao} onAbrirAncora={onAbrirAncora} />
        </div>
      )}

      <div className="space-y-8">
        {secoesAtivas.map((secao) => (
          <div key={secao.id} className="surface-card rounded-2xl p-5 sm:p-6">
            <SecaoRenderer secao={secao} onAbrirAncora={onAbrirAncora} />
          </div>
        ))}
      </div>
    </div>
  );
}
