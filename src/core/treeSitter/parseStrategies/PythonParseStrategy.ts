import type { Node } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, type ParseResult } from './BaseParseStrategy.js';

enum CaptureType {
  Comment = 'comment',
  Class = 'definition.class',
  Function = 'definition.function',
  Docstring = 'docstring',
  TypeAlias = 'definition.type_alias',
}

export class PythonParseStrategy extends BaseParseStrategy {
  parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): CaptureResult {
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
    const colonRow = this.headerEndRow(node);
    if (colonRow === undefined) {
      return null;
    }

    const parent = node.parent;
    const decorated = parent?.type === 'decorated_definition' ? parent : null;
    const startRow = (decorated ?? node).startPosition.row;
    const header = lines.slice(startRow, colonRow + 1);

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

    const content = header.join('\n').replace(/:\s*$/, '');
    return this.checkAndAddToProcessed(content, processedChunks) ? { content, startRow } : null;
  }

  private headerEndRow(node: Node): number | undefined {
    // Colons in annotations and defaults belong to descendants, not the definition.
    return node.children.find((child) => child?.type === ':')?.startPosition.row;
  }

  private isInHeader(node: Node): boolean {
    // Decorator comments can be captured before the definition. Check containment
    // in the AST instead of relying on which captures have already been processed.
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent.type === 'decorated_definition') {
        return true;
      }
      if (parent.type === 'function_definition' || parent.type === 'class_definition') {
        const colonRow = this.headerEndRow(parent);
        return colonRow !== undefined && node.endPosition.row <= colonRow;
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
