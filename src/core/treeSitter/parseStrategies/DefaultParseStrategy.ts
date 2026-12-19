import type { Node } from 'web-tree-sitter';
import type { ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, getNodeEndRow } from './BaseParseStrategy.js';

export class DefaultParseStrategy extends BaseParseStrategy {
  parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): string | null {
    const { node, name } = capture;
    const startRow = node.startPosition.row;
    const isNameCapture = name.includes('name');
    const isCommentCapture = name.includes('comment');
    const nodeEndRow = getNodeEndRow(node);
    const endRow = isCommentCapture
      ? this.getCommentEndRow(lines, startRow, nodeEndRow)
      : isNameCapture
        ? Math.max(nodeEndRow, this.getHeaderEndRow(node))
        : nodeEndRow;

    // A capture starting inside a multi-line chunk already emitted (e.g. a
    // comment inside a multi-line field declaration, or code the grammar found
    // inside an extended Ruby comment) would repeat those lines
    if (processedChunks.has(`default:covered-row:${startRow}`)) {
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
      processedChunks.add(`default:covered-row:${row}`);
    }

    return selectedLines.join('\n');
  }

  /**
   * Last row of the declaration header a name belongs to, so a signature whose
   * parameters, return type or base list continue past the name's line is kept
   * whole (e.g. Rust `pub fn add(\n    x: i32,\n) -> i32 {`). The header ends
   * with the last token before the declaration's body, so a body that opens its
   * own line (Allman braces, Ruby) is left out. A declaration without a body (a
   * prototype or an abstract method) ends with its parameter list. Returns -1
   * when the name is not followed by either, so the caller keeps the name's own
   * rows.
   */
  private getHeaderEndRow(node: Node): number {
    // Hand-built nodes in unit tests may not implement the tree-sitter Node API
    if (typeof node.childForFieldName !== 'function') {
      return -1;
    }
    let parametersEndRow = -1;
    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
      const body = ancestor.childForFieldName('body');
      if (body) {
        // A body holding the name belongs to an enclosing declaration (e.g. the
        // class around a method prototype), which says nothing about this header
        if (body.startIndex < node.endIndex) {
          break;
        }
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
        return headerEnd ? getNodeEndRow(headerEnd) : body.startPosition.row;
      }
      const parameters = ancestor.childForFieldName('parameters');
      if (parametersEndRow === -1 && parameters && parameters.startIndex >= node.endIndex) {
        parametersEndRow = getNodeEndRow(parameters);
      }
    }
    return parametersEndRow;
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
