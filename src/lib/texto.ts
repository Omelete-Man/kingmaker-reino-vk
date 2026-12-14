export function normalizarTexto(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export type InlineToken =
  | { tipo: 'texto'; valor: string }
  | { tipo: 'negrito'; filhos: InlineToken[] }
  | { tipo: 'italico'; filhos: InlineToken[] }
  | { tipo: 'link'; texto: string; ancora: string };

/**
 * Converte Markdown inline (`[texto](#ancora)`, `**negrito**`, `*itálico*`)
 * em árvore de tokens segura para renderização em React.
 */
export function parseInlineMarkdown(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const regex = /(\[([^\]]+)\]\(#([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ tipo: 'texto', valor: input.slice(lastIndex, match.index) });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      tokens.push({
        tipo: 'link',
        texto: match[2],
        ancora: match[3].trim(),
      });
    } else if (match[4] !== undefined) {
      tokens.push({
        tipo: 'negrito',
        filhos: parseInlineMarkdown(match[4]),
      });
    } else if (match[5] !== undefined) {
      tokens.push({
        tipo: 'italico',
        filhos: parseInlineMarkdown(match[5]),
      });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ tipo: 'texto', valor: input.slice(lastIndex) });
  }

  return tokens;
}

export function extrairTextoPlano(blocos: Array<{ tipo: string; texto?: string; itens?: string[] }>): string {
  return blocos
    .map((b) => (b.tipo === 'paragrafo' ? b.texto || '' : (b.itens || []).join(' ')))
    .join(' ')
    .replace(/\[([^\]]+)\]\(#[^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}
