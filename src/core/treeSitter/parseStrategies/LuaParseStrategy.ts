import type { Node } from 'web-tree-sitter';
import { BaseParseStrategy, type CaptureResult, type ParseContext } from './BaseParseStrategy.js';

export class LuaParseStrategy extends BaseParseStrategy {
  parseCapture(
    { node, name }: { node: Node; name: string },
    _lines: string[],
    _processedChunks: Set<string>,
    context: ParseContext,
  ): CaptureResult {
    if (name === 'comment' || name === 'plugin') return node.text;

    // Configuration files often consist entirely of setup calls. Stop at
    // a table or callback argument, including when its body is inline.
    if (name === 'call') {
      const args = node.childForFieldName('arguments');
      for (const arg of args?.namedChildren ?? []) {
        if (arg?.type === 'table_constructor') return context.fileContent.slice(node.startIndex, arg.startIndex + 1);
        if (arg?.type === 'function_definition') {
          const params = arg.childForFieldName('parameters');
          if (params) return context.fileContent.slice(node.startIndex, params.endIndex);
        }
      }
      return node.text;
    }

    // Start at the statement so local, the assignment target and the method
    // receiver survive even when the parameter list starts on a later row.
    let statement = node;
    while (statement.parent && !['block', 'chunk'].includes(statement.parent.type)) {
      statement = statement.parent;
    }

    // A conditional import can live inside a block. Skip imports inside
    // function bodies and table fields without copying the enclosing block.
    if (name === 'require') {
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (['function_definition', 'function_declaration', 'table_constructor'].includes(parent.type)) {
          return null;
        }
      }
    }
    const end = name === 'require' ? requireEnd(node) : node.endIndex;
    return { content: context.fileContent.slice(statement.startIndex, end), startRow: statement.startPosition.row };
  }
}

// End a require after field accesses on its result (`require("a").b.c`) so the
// import is not cut mid-expression, but stop before any further call, whose
// arguments can hold a whole table or callback.
const requireEnd = (node: Node): number => {
  let end = node.parent ?? node;
  while (end.parent && ['dot_index_expression', 'bracket_index_expression'].includes(end.parent.type)) {
    if (end.parent.childForFieldName('table')?.id !== end.id) break;
    end = end.parent;
  }
  return end.endIndex;
};
