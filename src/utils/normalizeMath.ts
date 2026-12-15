/**
 * Normalizes \(...\) and \[...\] LaTeX delimiters into $...$ and $$...$$
 * BEFORE CommonMark/remark parses the Markdown document, while preserving
 * fenced code blocks and inline code spans untouched.
 *
 * This guarantees CommonMark will not strip backslashes or turn matrix `\\`
 * into `<br>` hard breaks or underscores into `<em>`.
 */
export function normalizeLatexDelimiters(raw: string): string {
  const placeholders: string[] = [];
  const mask = (match: string): string => {
    const idx = placeholders.length;
    placeholders.push(match);
    return `\u0000CODE_${idx}\u0000`;
  };

  // Normalize CRLF -> LF first for consistent multiline regex behavior
  let text = raw.replace(/\r\n/g, '\n');

  // Step A: Mask fenced code blocks (``` or ~~~) and inline code spans (`...`)
  text = text.replace(
    /^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n\1\2[ \t]*$/gm,
    mask,
  );
  text = text.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, mask);

  // Step B: Standalone single \[ ... \] block (single-line or multi-line, optionally bold-wrapped)
  text = text.replace(
    /^[ \t]*(>\s*)?(?:\*\*)?\\\[((?:(?!\\\[|\\\])[\s\S])*?)\\\](?:\*\*)?[ \t]*$/gm,
    (_, quotePrefix: string | undefined, expr: string) => {
      const inner = expr.trim();
      if (quotePrefix) {
        const prefix = quotePrefix.trimEnd() + ' ';
        const indented = inner
          .split('\n')
          .map((line) => `${prefix}${line}`)
          .join('\n');
        return `${prefix}$$\n${indented}\n${prefix}$$`;
      }
      return `\n\n$$\n${inner}\n$$\n\n`;
    },
  );

  // Step C: Standalone line containing 2+ \[ ... \] blocks separated only by whitespace
  // e.g. `\[ \min ... \]  \[ \text{s.t.} ... \]`
  text = text
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (
        /^(?:(?:\*\*)?\\\[(?:(?!\\\[|\\\])[^\n])*?\\\](?:\*\*)?\s*){2,}$/.test(
          trimmed,
        )
      ) {
        const parts: string[] = [];
        const re = /\\\[((?:(?!\\\[|\\\])[^\n])*?)\\\]/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(trimmed)) !== null) {
          parts.push(m[1].trim());
        }
        if (parts.length >= 2) {
          return `\n\n$$\n${parts.join(' \\qquad ')}\n$$\n\n`;
        }
      }
      return line;
    })
    .join('\n');

  // Step D: Inline \[ ... \] mixed with prose on the same line
  // Handle bold-wrapped `**\[ ... \]**` first to avoid CommonMark flanking issues
  text = text.replace(
    /\*\*\\\[((?:(?!\\\[|\\\])[\s\S])*?)\\\]\*\*/g,
    (_, expr: string) => `$\\displaystyle ${expr.trim()}$`,
  );
  text = text.replace(
    /\\\[((?:(?!\\\[|\\\])[\s\S])*?)\\\]/g,
    (_, expr: string) => `$\\displaystyle ${expr.trim()}$`,
  );

  // Step E: Inline \( ... \) -> $...$ (trim edges so remark-math parses cleanly)
  text = text.replace(
    /\\\(([\s\S]*?)\\\)/g,
    (_, expr: string) => `$${expr.trim()}$`,
  );

  // Step F: Restore masked code spans and fenced blocks
  text = text.replace(
    /\u0000CODE_(\d+)\u0000/g,
    (_, idx: string) => placeholders[Number(idx)] ?? '',
  );

  return text;
}
