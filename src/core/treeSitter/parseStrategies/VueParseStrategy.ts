import type { Node, QueryCapture, Tree } from 'web-tree-sitter';
import type { SupportedLang } from '../languageConfig.js';
import type { LanguageParser } from '../languageParser.js';
import type { ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, getNodeEndRow } from './BaseParseStrategy.js';
import { CssParseStrategy } from './CssParseStrategy.js';

type Capture = Pick<QueryCapture, 'name' | 'node'>;

// Sends a capture to the CSS strategy
const STYLE_PREFIX = 'style:';

enum CaptureType {
  Rows = 'rows', // Every row the node touches
  Text = 'text', // The node's own text
  ComponentName = 'component', // `<Name` without its attributes
}

const SCRIPT_LANGS: Record<string, SupportedLang> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  tsx: 'tsx',
};
const STYLE_LANGS: Record<string, SupportedLang> = { css: 'css', postcss: 'css' };

const FUNCTION_TYPES = new Set([
  'arrow_function',
  'function_declaration',
  'function_expression',
  'generator_function',
  'generator_function_declaration',
  'method_definition',
]);
// Functions in here hold prop defaults, allowed prop values or the component's state
const KEPT_WHOLE = new Set(['data', 'props', 'defineModel', 'defineProps', 'withDefaults']);

/**
 * Compresses each block of a single-file component: scripts lose their function bodies,
 * styles go through the CSS strategy, and templates keep their slots, child components
 * and comments. A block that cannot be compressed stays whole.
 */
export class VueParseStrategy extends BaseParseStrategy {
  private readonly styleStrategy = new CssParseStrategy();

  /**
   * Replaces the captures of the .vue grammar with those of the blocks' own languages.
   * Embedded trees are added to `trees`; the caller frees them.
   */
  async expandCaptures(
    captures: Capture[],
    { fileContent }: ParseContext,
    languageParser: LanguageParser,
    trees: Tree[],
  ): Promise<Capture[]> {
    const result: Capture[] = [];
    let previousEnd = 0;

    for (const { name, node } of captures) {
      // Nested templates and comments belong to the block around them
      if (node.startIndex < previousEnd) {
        continue;
      }
      previousEnd = node.endIndex;

      let expanded: Capture[] | null = null;
      if (name === 'template') {
        expanded = this.getTemplateCaptures(node);
      } else if (name === 'script' || name === 'style') {
        const langs = name === 'script' ? SCRIPT_LANGS : STYLE_LANGS;
        // Own-property lookup: a lang attribute such as `constructor` or `__proto__` must be
        // treated as an unknown language, not resolve to an inherited Object.prototype member.
        const langName = getLangAttribute(node) ?? (name === 'script' ? 'js' : 'css');
        const lang = Object.hasOwn(langs, langName) ? langs[langName] : undefined;
        const code = node.namedChildren.find((child) => child?.type === 'raw_text');
        // Code on the row of the opening tag cannot be told apart from it by row
        if (lang && code && /^\s*\n/.test(code.text) && code.text.trim()) {
          const query = await languageParser.getQueryForLang(lang);
          const parser = await languageParser.getParserForLang(lang);
          // Parsing the block in place keeps the rows and columns of the .vue file
          const tree = parser.parse(fileContent, null, {
            includedRanges: [
              {
                startIndex: code.startIndex,
                endIndex: code.endIndex,
                startPosition: code.startPosition,
                endPosition: code.endPosition,
              },
            ],
          });
          if (tree) {
            trees.push(tree);
            if (!tree.rootNode.hasError) {
              if (name === 'script') {
                result.push(...this.getScriptCaptures(node, tree.rootNode));
                continue;
              }
              expanded = query
                .captures(tree.rootNode)
                .map((capture) => ({ name: STYLE_PREFIX + capture.name, node: capture.node }));
            }
          }
        }
      }

      const openTag = node.namedChildren[0];
      if (expanded && openTag) {
        result.push({ name: CaptureType.Text, node: openTag }, ...expanded);
      } else {
        result.push({ name: CaptureType.Rows, node });
      }
    }
    return result;
  }

  parseCapture(
    capture: Capture,
    lines: string[],
    processedChunks: Set<string>,
    context: ParseContext,
  ): ReturnType<CssParseStrategy['parseCapture']> {
    const { name, node } = capture;
    if (name.startsWith(STYLE_PREFIX)) {
      const styleCapture = { name: name.slice(STYLE_PREFIX.length), node };
      return this.styleStrategy.parseCapture(styleCapture, lines, processedChunks, context);
    }
    if (name === CaptureType.Text) {
      return node.text;
    }
    if (name === CaptureType.ComponentName) {
      return `<${node.text}`;
    }

    return this.extractLines(lines, node.startPosition.row, getNodeEndRow(node))?.join('\n') ?? null;
  }

  /** The rows of a script without the rows inside its outermost function bodies. */
  private getScriptCaptures(script: Node, root: Node): Capture[] {
    const captures: Capture[] = [];
    const events = new Set<string | undefined>();
    let startRow = script.startPosition.row;
    let droppedBody: Node | null = null;
    let skipUntil = 0;
    let keptRow = 0; // Last row already emitted from the dropped body
    let setupStart = -1;

    for (const node of root.descendantsOfType([...FUNCTION_TYPES, 'pair', 'call_expression'])) {
      if (!node) {
        continue;
      }
      const callee = node.childForFieldName('function');
      if (node.startIndex < skipUntil) {
        // Vue 2 components rarely declare `emits`, so their events show only in these calls
        const args = node.childForFieldName('arguments')?.namedChildren;
        const event = args?.find((arg) => arg?.type !== 'comment')?.text;
        if (droppedBody && callee?.childForFieldName('property')?.text === '$emit' && !events.has(event)) {
          events.add(event);
          const start = Math.max(node.startPosition.row, keptRow + 1);
          const end = Math.min(node.endPosition.row, droppedBody.endPosition.row - 1);
          if (start <= end) {
            captures.push({ name: CaptureType.Rows, node: rowSpan(start, end) });
            keptRow = end;
          }
        }
        continue;
      }

      const name = (callee ?? node.childForFieldName('key') ?? node.childForFieldName('name'))?.text.replace(
        /^['"]|['"]$/g,
        '',
      );
      if (name && KEPT_WHOLE.has(name) && node.type !== 'function_declaration') {
        droppedBody = null;
        skipUntil = node.endIndex;
        continue;
      }
      // `setup()` holds what `<script setup>` has at its top level, so only the functions in it lose their bodies
      if (name === 'setup' && (node.type === 'pair' || node.type === 'method_definition')) {
        setupStart = (node.childForFieldName('value') ?? node).startIndex;
      }
      const isSetup = node.startIndex === setupStart;
      const body = FUNCTION_TYPES.has(node.type) && !isSetup ? node.childForFieldName('body') : null;
      if (body && body.endPosition.row - body.startPosition.row > 1) {
        captures.push({ name: CaptureType.Rows, node: rowSpan(startRow, body.startPosition.row) });
        startRow = body.endPosition.row;
        droppedBody = body;
        keptRow = body.startPosition.row;
        skipUntil = body.endIndex;
      }
    }
    captures.push({ name: CaptureType.Rows, node: rowSpan(startRow, getNodeEndRow(script)) });
    return captures;
  }

  private getTemplateCaptures(template: Node): Capture[] | null {
    const lang = getLangAttribute(template);
    const openTag = template.namedChildren[0];
    const isEmpty = template.namedChildCount < 3; // Only the opening and closing tags
    if (!openTag || isEmpty || template.hasError || (lang && lang !== 'html')) {
      return null;
    }

    const seen = new Set<string>();
    const byRow = new Map([[openTag.startPosition.row, { name: CaptureType.Text, node: openTag } as Capture]]);
    for (const node of template.descendantsOfType(['start_tag', 'self_closing_tag', 'comment'])) {
      if (!node) {
        continue;
      }
      const tagName = node.type === 'comment' ? null : node.namedChildren[0];
      let capture: Capture;
      if (!tagName || tagName.text === 'slot') {
        capture = { name: CaptureType.Text, node };
      } else if (/^[A-Z]|-/.test(tagName.text)) {
        capture = { name: CaptureType.ComponentName, node: tagName };
      } else {
        continue;
      }
      const key = capture.name + capture.node.text;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      // Only one chunk per row survives, so a row with several of them is kept as it is
      const row = capture.node.startPosition.row;
      byRow.set(row, byRow.has(row) ? { name: CaptureType.Rows, node } : capture);
    }
    return [...byRow.values()];
  }
}

const getLangAttribute = (block: Node): string | undefined => {
  for (const attribute of block.namedChildren[0]?.namedChildren ?? []) {
    if (attribute?.type === 'attribute' && attribute.namedChildren[0]?.text === 'lang') {
      return attribute.descendantsOfType('attribute_value')[0]?.text.toLowerCase();
    }
  }
  return undefined;
};

/** A stand-in node that covers whole rows. */
const rowSpan = (startRow: number, endRow: number) =>
  ({ startPosition: { row: startRow, column: 0 }, endPosition: { row: endRow + 1, column: 0 } }) as Node;
