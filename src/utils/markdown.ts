import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeKatex from 'rehype-katex';
import rehypeShiki from '@shikijs/rehype';
import rehypeStringify from 'rehype-stringify';
import { normalizeLatexDelimiters } from './normalizeMath';

export interface HeadingItem {
  depth: number;
  slug: string;
  text: string;
}

export interface RenderedMarkdown {
  html: string;
  headings: HeadingItem[];
  readingMinutes: number;
  wordCount: number;
  plainText: string;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function getClassList(node: HastNode): string[] {
  const cls = node.properties?.className;
  if (Array.isArray(cls)) return cls.map(String);
  if (typeof cls === 'string') return cls.split(/\s+/);
  return [];
}

function extractText(node: HastNode, skipKatexMathML = false): string {
  if (node.type === 'text') return node.value || '';
  if (skipKatexMathML && getClassList(node).includes('katex-mathml')) {
    return '';
  }
  if (!node.children) return '';
  return node.children.map((c) => extractText(c, skipKatexMathML)).join('');
}

/**
 * Strips a single leading `# Title` (which is already rendered in the page header),
 * or shifts all headings down by 1 level if the body uses multiple `#` section headings.
 */
function normalizeHeadings(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  let fenceChar = '';
  const h1Indices: number[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const char = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = char;
      } else if (char === fenceChar) {
        inFence = false;
      }
      continue;
    }
    if (!inFence && /^#\s+/.test(line)) {
      h1Indices.push(i);
    }
  }

  // Case 1: Single `# Title` at the first non-empty line -> strip duplicate page title
  const firstNonEmpty = lines.findIndex((l) => l.trim().length > 0);
  if (h1Indices.length === 1 && h1Indices[0] === firstNonEmpty) {
    lines.splice(firstNonEmpty, 1);
    return lines.join('\n').trimStart();
  }

  // Case 2: Multiple `#` section headings -> shift headings down by 1 level (# -> ##)
  if (h1Indices.length >= 2) {
    inFence = false;
    fenceChar = '';
    return lines
      .map((line) => {
        const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
        if (fenceMatch) {
          const char = fenceMatch[1][0];
          if (!inFence) {
            inFence = true;
            fenceChar = char;
          } else if (char === fenceChar) {
            inFence = false;
          }
          return line;
        }
        if (!inFence && /^#{1,5}\s+/.test(line)) {
          return `#${line}`;
        }
        return line;
      })
      .join('\n');
  }

  return lines.join('\n');
}

function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(plainText: string): number {
  const cjkCount = (plainText.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjkText = plainText.replace(/[\u4e00-\u9fff]/g, ' ');
  const latinWords = nonCjkText
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9]/.test(token)).length;
  return cjkCount + latinWords;
}

function rehypeTablesAndMermaid() {
  return (tree: HastNode) => {
    const transformChildren = (parent: HastNode) => {
      if (!parent.children) return;
      const nextChildren: HastNode[] = [];

      for (const child of parent.children) {
        // Wrap tables in scrollable container
        if (child.type === 'element' && child.tagName === 'table') {
          nextChildren.push({
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrapper'] },
            children: [child],
          });
          continue;
        }

        // Convert ```mermaid fenced blocks into raw <pre class="mermaid"> before Shiki runs
        if (
          child.type === 'element' &&
          child.tagName === 'pre' &&
          child.children?.length === 1 &&
          child.children[0].type === 'element' &&
          child.children[0].tagName === 'code' &&
          getClassList(child.children[0]).includes('language-mermaid')
        ) {
          const rawDiagram = extractText(child.children[0]).trim();
          nextChildren.push({
            type: 'element',
            tagName: 'div',
            properties: { className: ['mermaid-wrapper'] },
            children: [
              {
                type: 'element',
                tagName: 'pre',
                properties: {
                  className: ['mermaid'],
                  'data-mermaid-src': rawDiagram,
                },
                children: [{ type: 'text', value: rawDiagram }],
              },
            ],
          });
          continue;
        }

        transformChildren(child);
        nextChildren.push(child);
      }

      parent.children = nextChildren;
    };

    transformChildren(tree);
  };
}

function rehypeCollectHeadings(target: HeadingItem[]) {
  return (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (
        node.type === 'element' &&
        (node.tagName === 'h2' || node.tagName === 'h3') &&
        typeof node.properties?.id === 'string'
      ) {
        const text = extractText(node, true).trim();
        if (text) {
          target.push({
            depth: node.tagName === 'h2' ? 2 : 3,
            slug: node.properties.id,
            text,
          });
        }
      }
      if (node.children) {
        for (const child of node.children) walk(child);
      }
    };
    walk(tree);
  };
}

export async function renderMarkdown(
  rawBody: string,
): Promise<RenderedMarkdown> {
  const headingAdjusted = normalizeHeadings(rawBody);
  const mathNormalized = normalizeLatexDelimiters(headingAdjusted);
  const plainText = stripMarkdownToPlainText(mathNormalized);
  const wordCount = countWords(plainText);
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 350));

  const headings: HeadingItem[] = [];

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeTablesAndMermaid)
    .use(rehypeSlug)
    .use(rehypeKatex, { strict: false, throwOnError: false })
    .use(rehypeShiki, {
      themes: {
        light: 'vitesse-light',
        dark: 'vitesse-dark',
      },
      transformers: [
        {
          pre(node) {
            if (this.options.lang) {
              node.properties['data-language'] = this.options.lang;
            }
          },
        },
      ],
    })
    .use(() => rehypeCollectHeadings(headings))
    .use(rehypeStringify)
    .process(mathNormalized);

  return {
    html: String(file),
    headings,
    readingMinutes,
    wordCount,
    plainText,
  };
}
