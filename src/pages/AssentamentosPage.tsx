import { regrasGerais } from '../data';
import { RichBlocks } from '../components/RichText';
import { PageHeader, SecaoRenderer } from '../components/UiBlocks';

export function AssentamentosPage({
  onAbrirAncora,
}: {
  onAbrirAncora: (ancora: string) => void;
}) {
  const ass = regrasGerais.assentamentos;

  const rolarPara = (ancora: string) => {
    const el = document.getElementById(ancora);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Urbanismo & Infraestrutura"
        titulo={ass.titulo}
        descricao="Mapa Urbano, Fronteiras, deslocamento, Tipos de Assentamento, fundação de aldeias, Superlotação e Detrito."
      />

      <nav aria-label="Índice de Assentamentos" className="surface-card rounded-xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {ass.secoes.map((s) => (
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

      <div className="surface-elevated rounded-xl p-4 sm:p-5">
        <RichBlocks blocos={ass.introducao} onAbrirAncora={onAbrirAncora} />
      </div>

      <div className="space-y-6">
        {ass.secoes.map((secao) => (
          <div key={secao.id} className="surface-card rounded-2xl p-5 sm:p-6">
            <SecaoRenderer secao={secao} onAbrirAncora={onAbrirAncora} />
          </div>
        ))}
      </div>
    </div>
  );
}
