import { Fragment, type ReactNode } from 'react';
import type { BlocoTexto } from '../types/regras';
import { type InlineToken, parseInlineMarkdown } from '../lib/texto';

interface RichTextProps {
  texto: string;
  onAbrirAncora: (ancora: string) => void;
  className?: string;
}

function renderTokens(
  tokens: InlineToken[],
  onAbrirAncora: (ancora: string) => void,
  prefix = 't',
): ReactNode[] {
  return tokens.map((tok, idx) => {
    const key = `${prefix}-${idx}`;
    if (tok.tipo === 'texto') {
      return <Fragment key={key}>{tok.valor}</Fragment>;
    }
    if (tok.tipo === 'negrito') {
      return (
        <strong key={key} className="font-bold text-ink">
          {renderTokens(tok.filhos, onAbrirAncora, `${key}-b`)}
        </strong>
      );
    }
    if (tok.tipo === 'italico') {
      return (
        <em key={key} className="italic">
          {renderTokens(tok.filhos, onAbrirAncora, `${key}-i`)}
        </em>
      );
    }
    return (
      <button
        key={key}
        type="button"
        onClick={() => onAbrirAncora(tok.ancora)}
        className="inline font-body font-semibold text-crimson underline decoration-dotted underline-offset-2 hover:decoration-solid cursor-pointer text-left"
        title={`Abrir referência: ${tok.texto}`}
      >
        {tok.texto}
      </button>
    );
  });
}

export function RichText({ texto, onAbrirAncora, className }: RichTextProps) {
  const paragrafos = texto.split(/\n\n+/);
  if (paragrafos.length === 1) {
    return (
      <span className={className}>{renderTokens(parseInlineMarkdown(texto), onAbrirAncora)}</span>
    );
  }
  return (
    <div className={`space-y-2 ${className || ''}`}>
      {paragrafos.map((p, i) => (
        <p key={i} className="leading-relaxed">
          {renderTokens(parseInlineMarkdown(p), onAbrirAncora, `p-${i}`)}
        </p>
      ))}
    </div>
  );
}

interface RichBlocksProps {
  blocos: BlocoTexto[];
  onAbrirAncora: (ancora: string) => void;
  className?: string;
}

export function RichBlocks({ blocos, onAbrirAncora, className }: RichBlocksProps) {
  return (
    <div
      className={`space-y-2.5 font-body text-[15px] leading-relaxed text-ink-secondary ${className || ''}`}
    >
      {blocos.map((bloco, i) => {
        if (bloco.tipo === 'paragrafo') {
          return (
            <p key={i}>
              <RichText texto={bloco.texto} onAbrirAncora={onAbrirAncora} />
            </p>
          );
        }
        return (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-crimson">
            {bloco.itens.map((item, j) => (
              <li key={j}>
                <RichText texto={item} onAbrirAncora={onAbrirAncora} />
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}
