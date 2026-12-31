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

    // Configuration files often consist entirely of setup calls. Stop at the
    // first table or callback anywhere in the call (nested arguments, or a
    // receiver like `f({...}):g(...)`), so an inline body is never copied.
    if (name === 'call') {
      const first = node
        .descendantsOfType(['table_constructor', 'function_definition'])
        .filter((child) => child !== null)
        .sort((a, b) => a.startIndex - b.startIndex)[0];
      if (first?.type === 'table_constructor') return context.fileContent.slice(node.startIndex, first.startIndex + 1);
      const params = first?.childForFieldName('parameters');
      if (params) return context.fileContent.slice(node.startIndex, params.endIndex);
      return node.text;
    }

    // A one-line returned table such as `return { "a", { "b" } }` would keep
    // only one of its same-row captures. Emit the lines a multi-line table
    // would produce instead: the header, positional plugin names (also the
    // first one of each sub-table) and `name = function(args)` fields. Each
    // line is a fragment of the source line; configuration stays hidden.
    if (name === 'table' && node.parent?.parent?.parent?.type === 'return_statement') {
      const table = node.parent;
      const statement = table.parent?.parent;
      if (statement && table.startPosition.row === table.endPosition.row) {
        const parts = [context.fileContent.slice(statement.startIndex, node.endIndex)];
        for (const field of table.namedChildren) {
          if (field?.type !== 'field') continue;
          const value = field.childForFieldName('value');
          const plugin = !field.childForFieldName('name') && pluginName(value);
          if (plugin) parts.push(plugin);
          const params = value?.type === 'function_definition' ? value.childForFieldName('parameters') : null;
          if (params && field.childForFieldName('name')) {
            parts.push(context.fileContent.slice(field.startIndex, params.endIndex));
          }
        }
        // A same-row trailing comment would otherwise compete with this chunk.
        const comment = statement.nextNamedSibling;
        if (comment?.type === 'comment' && comment.startPosition.row === statement.endPosition.row) {
          parts.push(comment.text);
        }
        return { content: parts.join('\n'), startRow: statement.startPosition.row };
      }
    }

    // A function stored in a module table field: keep `name = function(args)`.
    if (name === 'field') {
      const field = node.parent?.parent ?? node;
      return { content: context.fileContent.slice(field.startIndex, node.endIndex), startRow: field.startPosition.row };
    }

    // Start at the statement so local, the assignment target and the method
    // receiver survive even when the parameter list starts on a later row.
    let statement = node;
    while (statement.parent && !['block', 'chunk'].includes(statement.parent.type)) {
      statement = statement.parent;
    }

    // Follow module-level branches and do blocks, stopping at function bodies.
    if (name === 'wrapped' || (name === 'signature' && statement.parent?.type === 'block')) {
      for (let parent = statement.parent; parent && parent.type !== 'chunk'; parent = parent.parent) {
        if (!['block', 'do_statement', 'if_statement', 'elseif_statement', 'else_statement'].includes(parent.type)) {
          return null;
        }
        const test = parent.childForFieldName('condition');
        if (test?.endPosition.row !== statement.startPosition.row) continue;
        const sameRow = context.query.captures(test).filter((c) => c.node.startPosition.row === test.endPosition.row);
        if (sameRow.some((c) => c.name === 'require' && this.parseCapture(c, _lines, _processedChunks, context)))
          return null;
      }
      // A longer signature would displace a neighboring statement on the same row.
      for (const scope of [statement, context.tree.rootNode.childWithDescendant(node)]) {
        const { previousSibling: prev, nextSibling: next } = scope ?? {};
        const after = next?.type === 'empty_statement' ? next.nextSibling : next;
        const nextRow = after?.type === 'comment' && scope?.parent?.type === 'block' ? null : after?.startPosition.row;
        if ([prev?.endPosition.row, nextRow].includes(statement.startPosition.row)) return null;
      }
      // A computed key or receiver can itself contain a callback or a table.
      const prefix = statement.descendantsOfType(
        ['function_definition', 'table_constructor'],
        statement.startPosition,
        node.startPosition,
      );
      if (prefix.some((child) => child.endIndex <= node.startIndex)) return null;
    }

    // A conditional import can live inside a block. Skip imports inside
    // function bodies and table fields without copying the enclosing block.
    if (name === 'require') {
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (['function_definition', 'function_declaration', 'table_constructor'].includes(parent.type)) {
          return null;
        }
      }
      // Include the assignment target only when the require is the assigned
      // value. Otherwise (a condition, a call argument) start at the require
      // itself so preceding branches or arguments are not copied.
      const end = requireEnd(node);
      const assigned =
        end.parent?.type === 'expression_list' &&
        // Values before it must not hold a callback or table to copy.
        end.parent.namedChildren.every(
          (value) =>
            !value ||
            value.startIndex >= end.startIndex ||
            value.descendantsOfType(['function_definition', 'table_constructor']).length === 0,
        ) &&
        end.parent.parent?.type === 'assignment_statement' &&
        (end.parent.parent.id === statement.id || end.parent.parent.parent?.id === statement.id);
      const start = assigned ? statement : (node.parent ?? node);
      return { content: context.fileContent.slice(start.startIndex, end.endIndex), startRow: start.startPosition.row };
    }
    return {
      content: context.fileContent.slice(statement.startIndex, node.endIndex),
      startRow: statement.startPosition.row,
    };
  }
}

// End a require after field accesses on its result (`require("a").b.c`) so the
// import is not cut mid-expression, but stop before any further call, whose
// arguments can hold a whole table or callback.
const requireEnd = (node: Node): Node => {
  let end = node.parent ?? node;
  while (end.parent && ['dot_index_expression', 'bracket_index_expression'].includes(end.parent.type)) {
    if (end.parent.childForFieldName('table')?.id !== end.id) break;
    // Stop before a computed index that builds a table or callback.
    const field = end.parent.childForFieldName('field');
    if (field && field.descendantsOfType(['table_constructor', 'function_definition']).length > 0) break;
    end = end.parent;
  }
  return end;
};

// A positional plugin spec: a string, or a table whose first positional field
// is a string (`{ "owner/name", opts = ... }`).
const pluginName = (value: Node | null): string | null => {
  if (value?.type === 'string') return value.text;
  if (value?.type !== 'table_constructor') return null;
  const first = value.namedChildren.find((child) => child?.type === 'field');
  const inner = first && !first.childForFieldName('name') ? first.childForFieldName('value') : null;
  return inner?.type === 'string' ? inner.text : null;
};
