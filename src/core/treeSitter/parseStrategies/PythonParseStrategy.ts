import type { Node } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, type ParseResult } from './BaseParseStrategy.js';
import { groupModuleStatements, type ModuleCapture } from './moduleStatements.js';

enum CaptureType {
  Comment = 'comment',
  Class = 'definition.class',
  Function = 'definition.function',
  Docstring = 'docstring',
  TypeAlias = 'definition.type_alias',
}

export class PythonParseStrategy extends BaseParseStrategy {
  expandCaptures = groupModuleStatements;

  parseCapture(
    capture: ModuleCapture,
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): CaptureResult {
    if (capture.statements) {
      return capture.statements.join('\n');
    }
    const { node, name } = capture;
    const startRow = node.startPosition.row;
    const endRow = node.endPosition.row;

    if (!this.validateLineExists(lines, startRow)) {
      return null;
    }

    const captureTypes = this.getCaptureTypes(name, CaptureType);

    if (captureTypes.has(CaptureType.Class) || captureTypes.has(CaptureType.Function)) {
      // The query captures both the definition and its name. Only the former owns the header.
      return node.type === 'identifier' ? null : this.parseDefinition(node, lines, processedChunks);
    }

    if (captureTypes.size === 0 || this.isInHeader(node)) {
      return null;
    }

    // Docstring
    if (captureTypes.has(CaptureType.Docstring)) {
      return this.parseDocstringOrComment(lines, startRow, endRow, processedChunks).content;
    }

    // Comment
    if (captureTypes.has(CaptureType.Comment)) {
      return this.parseDocstringOrComment(lines, startRow, endRow, processedChunks).content;
    }

    // Type alias
    if (captureTypes.has(CaptureType.TypeAlias)) {
      return this.parseTypeAlias(lines, startRow, processedChunks).content;
    }

    return null;
  }

  private parseDefinition(node: Node, lines: string[], processedChunks: Set<string>): CaptureResult {
    const range = this.headerRange(node);
    if (!range) {
      return null;
    }

    const parent = node.parent;
    const decorated = parent?.type === 'decorated_definition' ? parent : null;
    const startRow = (decorated ?? node).startPosition.row;
    const header = lines.slice(startRow, range.endRow + 1);

    // Keep the existing flush-left decorator style, including stacked method decorators.
    // Continuation lines and the definition itself retain their original indentation.
    if (decorated) {
      for (const child of decorated.children) {
        if (child?.type === 'decorator') {
          const index = child.startPosition.row - startRow;
          header[index] = header[index].trimStart();
        }
      }
    }

    // Drop the definition's own colon, but not one that ends a trailing comment.
    const { row, column } = range.colon.startPosition;
    if (lines[row].slice(column + 1).trim() === '') {
      header[row - startRow] = lines[row].slice(0, column);
    }

    const content = header.join('\n');
    return this.checkAndAddToProcessed(content, processedChunks, node.startPosition.row) ? { content, startRow } : null;
  }

  private headerRange(node: Node): { colon: Node; endRow: number } | null {
    // Colons in annotations and defaults belong to descendants, not the definition.
    const colon = node.children.find((child) => child?.type === ':');
    if (!colon) {
      return null;
    }

    // Keep an inline body whole, including any continuation lines.
    const colonRow = colon.startPosition.row;
    const body = node.childForFieldName('body');
    const endRow = body?.startPosition.row === colonRow ? body.endPosition.row : colonRow;
    return { colon, endRow };
  }

  private isInHeader(node: Node): boolean {
    // Decorator comments can be captured before the definition. Check containment
    // in the AST instead of relying on which captures have already been processed.
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent.type === 'decorated_definition') {
        return true;
      }
      if (parent.type === 'function_definition' || parent.type === 'class_definition') {
        const endRow = this.headerRange(parent)?.endRow;
        return endRow !== undefined && node.startPosition.row <= endRow;
      }
    }
    return false;
  }

  private parseDocstringOrComment(
    lines: string[],
    startRow: number,
    endRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const content = lines.slice(startRow, endRow + 1).join('\n');

    if (!this.checkAndAddToProcessed(content, processedChunks)) {
      return this.createNullResult();
    }

    return this.createResult(content);
  }

  private parseTypeAlias(lines: string[], startRow: number, processedChunks: Set<string>): ParseResult {
    const typeAlias = lines[startRow].trim();

    if (!this.checkAndAddToProcessed(typeAlias, processedChunks)) {
      return this.createNullResult();
    }

    return this.createResult(typeAlias);
  }
}
