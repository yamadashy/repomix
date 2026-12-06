import type { Node } from 'web-tree-sitter';
import { BaseParseStrategy, type ParseContext, type ParseResult } from './BaseParseStrategy.js';

enum CaptureType {
  Comment = 'comment',
  Class = 'definition.class',
  Function = 'definition.function',
  Docstring = 'docstring',
  TypeAlias = 'definition.type_alias',
}

export class PythonParseStrategy extends BaseParseStrategy {
  getCaptureStartRow(capture: { node: Node; name: string }): number {
    const captureTypes = this.getCaptureTypes(capture.name, CaptureType);
    if (
      (captureTypes.has(CaptureType.Function) || captureTypes.has(CaptureType.Class)) &&
      capture.node.parent?.type === 'decorated_definition'
    ) {
      return capture.node.parent.startPosition.row;
    }
    return capture.node.startPosition.row;
  }

  parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): string | null {
    const { node, name } = capture;
    const startRow = node.startPosition.row;
    const endRow = node.endPosition.row;

    if (!this.validateLineExists(lines, startRow)) {
      return null;
    }

    // `@name.definition.*` is emitted alongside `@definition.*` for the same
    // class/function; skipping it prevents a duplicate header when a multiline
    // decorator shifts the definition's start row above the identifier's row.
    if (name.startsWith('name.')) {
      return null;
    }

    const captureTypes = this.getCaptureTypes(name, CaptureType);

    // Class definition
    if (captureTypes.has(CaptureType.Class)) {
      return this.parseClassDefinition(node, lines, startRow, processedChunks).content;
    }

    // Function definition
    if (captureTypes.has(CaptureType.Function)) {
      return this.parseFunctionDefinition(node, lines, startRow, processedChunks).content;
    }

    // Docstring
    if (captureTypes.has(CaptureType.Docstring)) {
      if (this.isInPreservedHeader(node)) {
        return null;
      }
      return this.parseDocstringOrComment(lines, startRow, endRow, processedChunks).content;
    }

    // Comment
    if (captureTypes.has(CaptureType.Comment)) {
      if (this.isInPreservedHeader(node)) {
        return null;
      }
      return this.parseDocstringOrComment(lines, startRow, endRow, processedChunks).content;
    }

    // Type alias
    if (captureTypes.has(CaptureType.TypeAlias)) {
      if (this.isInPreservedHeader(node)) {
        return null;
      }
      return this.parseTypeAlias(lines, startRow, processedChunks).content;
    }

    return null;
  }

  private getDecorators(node: Node, lines: string[], startRow: number): string[] {
    if (node.parent?.type === 'decorated_definition') {
      const decStart = node.parent.startPosition.row;
      if (decStart >= 0 && decStart < startRow && startRow <= lines.length) {
        return [lines.slice(decStart, startRow).join('\n')];
      }
    }

    const decorators: string[] = [];
    let currentRow = startRow - 1;

    while (currentRow >= 0) {
      const line = lines[currentRow].trim();
      if (line.startsWith('@')) {
        decorators.unshift(line); // Add to beginning to maintain order
      } else {
        break;
      }
      currentRow--;
    }

    return decorators;
  }

  /**
   * Extracts a multi-line (or colon-terminated) class/function header up to the
   * AST `:` token before the body block. Returns null when the node has no `:`
   * child (e.g. a name identifier capture or a test stub).
   */
  private getSignatureBeforeColon(
    node: Node,
    lines: string[],
    startRow: number,
  ): { text: string; colonRow: number } | null {
    if (!Array.isArray(node.children)) {
      return null;
    }
    const colon = node.children.find((child) => child?.type === ':');
    if (!colon) {
      return null;
    }

    const colonRow = colon.startPosition.row;
    const colonCol = colon.startPosition.column;
    if (colonRow < startRow || lines[colonRow] === undefined) {
      return null;
    }

    const body = typeof node.childForFieldName === 'function' ? node.childForFieldName('body') : null;
    const afterColon = lines[colonRow].slice(colonCol + 1);
    const hasTrailingCommentOnly =
      (!body || body.startPosition.row > colonRow) && afterColon.trimStart().startsWith('#');

    const signatureLines = lines.slice(startRow, colonRow + 1);
    if (!hasTrailingCommentOnly) {
      const lastIndex = signatureLines.length - 1;
      signatureLines[lastIndex] = signatureLines[lastIndex].slice(0, colonCol);
    }
    const text = signatureLines.join('\n').trimEnd();
    return text ? { text, colonRow } : null;
  }

  private getClassInheritance(lines: string[], startRow: number): string | null {
    const line = lines[startRow];
    const match = line.match(/class\s+\w+\s*\((.*?)\):/);
    return match ? line.replace(/:\s*$/, '') : line.replace(/:\s*$/, '');
  }

  private getFunctionSignature(lines: string[], startRow: number): string | null {
    const line = lines[startRow];
    const match = line.match(/def\s+(\w+)\s*\((.*?)\)(\s*->\s*[^:]+)?:/);
    if (!match) return null;
    return line.replace(/:\s*$/, '');
  }

  private parseClassDefinition(
    node: Node,
    lines: string[],
    startRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const decorators = this.getDecorators(node, lines, startRow);
    const astSig = this.getSignatureBeforeColon(node, lines, startRow);
    const classDefinition =
      astSig && astSig.colonRow > startRow ? astSig.text : this.getClassInheritance(lines, startRow);
    const fullDefinition = [...decorators, classDefinition].join('\n');

    if (!this.checkAndAddToProcessed(fullDefinition, processedChunks)) {
      return this.createNullResult();
    }

    return this.createResult(fullDefinition);
  }

  private parseFunctionDefinition(
    node: Node,
    lines: string[],
    startRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const decorators = this.getDecorators(node, lines, startRow);
    const astSig = this.getSignatureBeforeColon(node, lines, startRow);
    const signature =
      astSig && astSig.colonRow > startRow
        ? astSig.text
        : (this.getFunctionSignature(lines, startRow) ?? astSig?.text ?? null);

    if (!signature) {
      return this.createNullResult();
    }

    const fullDefinition = [...decorators, signature].join('\n');
    if (!this.checkAndAddToProcessed(fullDefinition, processedChunks)) {
      return this.createNullResult();
    }

    return this.createResult(fullDefinition);
  }

  private isInPreservedHeader(node: Node): boolean {
    let ancestor: Node | null = node.parent;
    while (ancestor) {
      if (ancestor.type === 'decorator' || ancestor.type === 'decorated_definition') {
        return true;
      }
      if (ancestor.type === 'function_definition' || ancestor.type === 'class_definition') {
        const colon = Array.isArray(ancestor.children)
          ? ancestor.children.find((child) => child?.type === ':')
          : undefined;
        if (colon && node.startPosition.row <= colon.startPosition.row) {
          return true;
        }
        return false;
      }
      ancestor = ancestor.parent;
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
