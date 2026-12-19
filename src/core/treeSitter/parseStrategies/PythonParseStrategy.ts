import type { Node } from 'web-tree-sitter';
import type { ParseContext } from './BaseParseStrategy.js';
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
  ): string | null {
    const { node, name } = capture;
    const startRow = node.startPosition.row;
    const endRow = node.endPosition.row;

    if (!this.validateLineExists(lines, startRow)) {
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

  private getDecorators(lines: string[], startRow: number): string[] {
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

  private getClassInheritance(node: Node, lines: string[], startRow: number): string | null {
    // Base classes split across lines (`class A(\n    Base,\n):`) end at the header's colon
    const headerEndRow = this.findHeaderEndRow(node);
    if (headerEndRow !== null && headerEndRow > startRow) {
      return lines
        .slice(startRow, headerEndRow + 1)
        .join('\n')
        .replace(/:\s*$/, '');
    }
    const line = lines[startRow];
    const match = line.match(/class\s+\w+\s*\((.*?)\):/);
    return match ? line.replace(/:\s*$/, '') : line.replace(/:\s*$/, '');
  }

  private getFunctionSignature(node: Node, lines: string[], startRow: number): string | null {
    // A signature split across lines (`def f(\n    x: int,\n) -> int:`) ends at the header's
    // colon. Checked before the regex, which can match a `):` inside a string default.
    const headerEndRow = this.findHeaderEndRow(node);
    if (headerEndRow !== null && headerEndRow > startRow) {
      return lines
        .slice(startRow, headerEndRow + 1)
        .join('\n')
        .replace(/:\s*$/, '');
    }
    const line = lines[startRow];
    // Python identifiers are Unicode (PEP 3131): `\w` alone would drop `def 日本(x):`
    const match = line.match(/def\s+([\p{XID_Start}_]\p{XID_Continue}*)\s*\((.*?)\)(\s*->\s*[^:]+)?:/u);
    if (!match) return null;
    return line.replace(/:\s*$/, '');
  }

  /**
   * Row of the `:` that ends a def or class header, taken from the AST, or null when the
   * node is not a tree-sitter node. Colons inside the header (annotations, lambdas,
   * dict defaults) belong to child nodes, so only the definition's own `:` child counts.
   */
  private findHeaderEndRow(node: Node): number | null {
    // Hand-built nodes in unit tests may not implement the tree-sitter Node API
    if (typeof node.childForFieldName !== 'function') {
      return null;
    }
    // The capture is the definition or its name
    const definition = node.childForFieldName('body') ? node : node.parent;
    const colon = definition?.children.find((child) => child?.type === ':');
    return colon ? colon.startPosition.row : null;
  }

  private parseClassDefinition(
    node: Node,
    lines: string[],
    startRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const decorators = this.getDecorators(lines, startRow);
    const classDefinition = this.getClassInheritance(node, lines, startRow);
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
    const decorators = this.getDecorators(lines, startRow);
    const signature = this.getFunctionSignature(node, lines, startRow);

    if (!signature) {
      return this.createNullResult();
    }

    const fullDefinition = [...decorators, signature].join('\n');
    if (!this.checkAndAddToProcessed(fullDefinition, processedChunks)) {
      return this.createNullResult();
    }

    return this.createResult(fullDefinition);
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
