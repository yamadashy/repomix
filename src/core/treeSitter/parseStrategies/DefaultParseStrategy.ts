import type { Node } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, getNodeEndRow } from './BaseParseStrategy.js';

export const getCoveredRowKey = (row: number): string => `default:covered-row:${row}`;

export class DefaultParseStrategy extends BaseParseStrategy {
  parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): CaptureResult {
    const { node, name } = capture;
    // Skip Rust block expressions (e.g. enum discriminants) and items inside blocks.
    if (name === 'name.nonlocal') {
      for (let current: Node | null = node; current; current = current.parent) {
        if (current.type === 'block') {
          return null;
        }
      }
    }
    const isNameCapture = name.includes('name');
    const isCommentCapture = name.includes('comment');
    const nodeEndRow = getNodeEndRow(node);
    const header = isNameCapture ? this.getHeaderRows(node) : null;
    let startRow = Math.min(node.startPosition.row, header?.startRow ?? Number.POSITIVE_INFINITY);
    // Some queries capture an entire declaration (e.g. a positional record).
    // Leave its leading annotations and comments for their own chunks.
    if (name === 'name.annotated') {
      for (const child of node.children) {
        if (!child || child.isExtra || child.type === 'attribute_list') continue;
        // Java groups keywords and annotations under the same modifiers node.
        const first =
          child.type === 'modifiers'
            ? child.children.find((token) => token && !token.isExtra && !token.type.endsWith('annotation'))
            : child;
        if (!first) continue;
        startRow = first.startPosition.row;
        break;
      }
    }
    const endRow = isCommentCapture
      ? this.getCommentEndRow(lines, startRow, nodeEndRow)
      : Math.max(nodeEndRow, header?.endRow ?? -1);

    // A header row before the name (a C return type on its own line) starts the
    // chunk only if no earlier chunk emitted a row between it and the name (e.g.
    // a comment there); otherwise start after that row rather than repeat it
    for (let row = node.startPosition.row - 1; row >= startRow; row--) {
      if (processedChunks.has(`default:emitted-row:${row}`)) {
        startRow = row + 1;
        break;
      }
    }

    // A capture starting inside a multi-line chunk already emitted (e.g. a
    // comment inside a multi-line field declaration, or code the grammar found
    // inside an extended Ruby comment) would repeat those lines
    if (processedChunks.has(getCoveredRowKey(startRow))) {
      return null;
    }

    const selectedLines = this.extractLines(lines, startRow, endRow);
    if (!selectedLines) {
      return null;
    }

    const isImportCapture = name.includes('import') || name.includes('require');
    const shouldSelect = isNameCapture || isCommentCapture || isImportCapture;

    if (!shouldSelect) {
      return null;
    }

    // Rust module imports are deduplicated by text. Local uses keep their original positions.
    if (name === 'definition.import.use' && !this.checkAndAddToProcessed(node.text, processedChunks)) {
      return null;
    }

    // Dedupe by source position, not by text: two captures of the same lines
    // (e.g. a name and its definition) are duplicates, but an identical line
    // elsewhere in the file (the same method signature or doc comment in
    // another class) is a separate declaration and must be kept.
    const positionKey = `default:${startRow}:${endRow}`;
    if (processedChunks.has(positionKey)) {
      return null;
    }
    processedChunks.add(positionKey);

    // Captures are processed in start-row order, so marking the rows after the
    // first one suppresses later captures that start inside this chunk
    for (let row = startRow + 1; row <= endRow; row++) {
      processedChunks.add(getCoveredRowKey(row));
    }
    for (let row = startRow; row <= endRow; row++) {
      processedChunks.add(`default:emitted-row:${row}`);
    }

    const content = selectedLines.join('\n');
    return startRow === node.startPosition.row ? content : { content, startRow };
  }

  /**
   * Rows of the declaration header a name belongs to, so a signature whose
   * return type, parameters or base list sit on other lines than the name is
   * kept whole (e.g. Rust `pub fn add(\n    x: i32,\n) -> i32 {`, or C
   * `static int\nfoo(void)`). The header ends with the last token before the
   * declaration's body, so a body that opens its own line (Allman braces, Ruby)
   * is left out. A declaration without a body (a prototype or an abstract
   * method) ends with its parameter list. It starts at a `type` written before
   * the name. Returns null when the name is followed by neither, so the caller
   * keeps the name's own rows.
   */
  private getHeaderRows(node: Node): { startRow: number; endRow: number } | null {
    // Hand-built nodes in unit tests may not implement the tree-sitter Node API
    if (typeof node.childForFieldName !== 'function') {
      return null;
    }
    let parametersEndRow = -1;
    let typeStartRow: number | undefined;
    const header = (endRow: number) => ({ startRow: typeStartRow ?? node.startPosition.row, endRow });
    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
      const body = ancestor.childForFieldName('body');
      // A body holding the name belongs to an enclosing declaration (e.g. the
      // class around a method prototype), which says nothing about this header
      if (body && body.startIndex < node.endIndex) {
        break;
      }
      const type = ancestor.childForFieldName('type');
      if (typeStartRow === undefined && type && type.startIndex < node.startIndex) {
        typeStartRow = type.startPosition.row;
      }
      if (body) {
        // End with the last header token rather than the row before the body,
        // so comments between them (e.g. above a Ruby class's first method)
        // stay separate chunks
        let headerEnd: Node | null = null;
        for (const child of ancestor.children) {
          if (!child || child.startIndex >= body.startIndex) {
            break;
          }
          if (!child.isExtra) {
            headerEnd = child;
          }
        }
        return header(headerEnd ? getNodeEndRow(headerEnd) : body.startPosition.row);
      }
      const parameters = ancestor.childForFieldName('parameters');
      if (parametersEndRow === -1 && parameters && parameters.startIndex >= node.endIndex) {
        parametersEndRow = getNodeEndRow(parameters);
      }
    }
    return parametersEndRow === -1 ? null : header(parametersEndRow);
  }

  /**
   * tree-sitter-ruby ends a `=begin` block comment at the first "=end" it sees,
   * even mid-line (e.g. "using =begin/=end syntax"), and parses the real
   * closing "=end" line as code. Extend such a comment to its closing line so
   * the block is emitted whole.
   */
  private getCommentEndRow(lines: string[], startRow: number, endRow: number): number {
    if (!lines[startRow]?.trimStart().startsWith('=begin') || /^\s*=end\b/.test(lines[endRow] ?? '')) {
      return endRow;
    }
    for (let row = endRow + 1; row < lines.length; row++) {
      if (/^\s*=end\b/.test(lines[row])) {
        return row;
      }
    }
    return endRow;
  }
}
