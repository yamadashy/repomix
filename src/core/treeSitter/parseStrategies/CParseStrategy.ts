import type { Node } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { DefaultParseStrategy } from './DefaultParseStrategy.js';

// A field can belong to a local struct, and #if branches can nest at any depth.
// Only cross known declaration scopes, never a function body or an ERROR node.
const isDeclarationScope = (node: Node): boolean => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    switch (parent.type) {
      // A namespace is already outside function scope, even when an outer
      // include guard is malformed.
      case 'namespace_definition':
      case 'translation_unit':
        return true;
      case 'preproc_if':
      case 'preproc_ifdef':
      case 'preproc_else':
      case 'preproc_elif':
      case 'enum_specifier':
      case 'enumerator_list':
      case 'field_declaration_list':
      case 'struct_specifier':
      case 'union_specifier':
      case 'class_specifier':
      case 'type_definition':
      case 'declaration':
      case 'field_declaration':
      case 'template_declaration':
      case 'declaration_list':
      case 'linkage_specification':
      case 'function_declarator':
      case 'pointer_type_declarator':
      case 'qualified_identifier':
        break;
      default:
        return false;
    }
  }
  return false;
};

export class CParseStrategy extends DefaultParseStrategy {
  override parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    context: ParseContext,
  ): CaptureResult {
    const { node, name } = capture;
    if ((name === 'name.definition.export' || name === 'name.definition.enumerator') && !isDeclarationScope(node)) {
      return null;
    }
    if (
      name !== 'name.definition.field' &&
      name !== 'name.definition.variable' &&
      name !== 'name.definition.aggregate'
    ) {
      return super.parseCapture(capture, lines, processedChunks, context);
    }

    const parent = node.parent;
    const declaration =
      parent?.type === 'init_declarator' || name === 'name.definition.aggregate' ? parent?.parent : parent;
    if (!declaration || !isDeclarationScope(declaration) || node.hasError) return null;

    // After a malformed method header, Tree-sitter can read "return items[i];"
    // as a perfectly valid array field with "return" as its type.
    const type = declaration.childForFieldName('type');
    if (
      type?.type === 'type_identifier' &&
      /^(return|throw|goto|else|delete|co_yield|co_return|co_await)$/.test(type.text) &&
      context.tree.language.idForNodeType(type.text, false) !== null
    )
      return null;
    // An error in an initializer need not hide a table, but a broken type can
    // swallow part of a class and turn a constructor initializer into a global.
    if (declaration.hasError && (parent?.type !== 'init_declarator' || type?.hasError)) return null;

    // A broken function or continued macro can leave indented locals directly
    // in a damaged file or #if scope. Keep indented globals in clean scopes.
    if (name === 'name.definition.variable' && declaration.startPosition.column > 0 && declaration.parent?.hasError) {
      return null;
    }

    const result = super.parseCapture(capture, lines, processedChunks, context);
    if (!result) return null;

    // Keep a split type, but never repeat a nested struct or an earlier initializer.
    let startRow = node.startPosition.row;
    if (
      startRow !== declaration.startPosition.row &&
      declaration.childForFieldName('declarator')?.id === (parent?.type === 'init_declarator' ? parent : node).id &&
      !type?.childForFieldName('body') &&
      !declaration.children.some((child) => child?.type === 'comment')
    ) {
      startRow = declaration.startPosition.row;
    }

    const end = node.endPosition;
    const line = lines[end.row];
    if (line.includes('[')) {
      const trimmed = trimCallbackInitializers(context.tree.rootNode, end.row, line);
      if (trimmed !== line) {
        return { startRow, content: [...lines.slice(startRow, end.row), trimmed].join('\n') };
      }
    }
    return startRow === node.startPosition.row
      ? result
      : { startRow, content: lines.slice(startRow, node.endPosition.row + 1).join('\n') };
  }
}

// The default strategy processes each row once. Remove initializer ranges from
// right to left so later declarations survive and source columns remain valid.
const trimCallbackInitializers = (root: Node, row: number, line: string): string => {
  const initializers = root.descendantsOfType(
    ['init_declarator', 'field_declaration'],
    { row, column: 0 },
    { row: row + 1, column: 0 },
  );
  const edits: { start: number; end: number }[] = [];
  for (const owner of initializers) {
    const field = owner.type === 'field_declaration';
    if (!isDeclarationScope(owner)) continue;
    const declarators = owner.childrenForFieldName('declarator').reverse();
    for (const value of owner.childrenForFieldName(field ? 'default_value' : 'value')) {
      if (value.startPosition.row !== row) continue;
      const declarator = declarators.find((item) => item.endIndex <= value.startIndex);
      if (!declarator || declarator.endPosition.row !== row) continue;
      if (
        value.type !== 'lambda_expression' &&
        !value
          .descendantsOfType('lambda_expression', value.startPosition, { row: row + 1, column: 0 })
          .some((lambda) =>
            lambda
              .childForFieldName('body')
              ?.namedChildren.some((child) => child && !child.isExtra && child.startPosition.row === row),
          )
      )
        continue;
      edits.push({
        start: declarator.endPosition.column,
        end: value.endPosition.row === row ? value.endPosition.column : line.length,
      });
    }
  }
  // A nested field can appear before its enclosing field's initializer.
  let result = line;
  for (const { start, end } of edits.sort((a, b) => b.start - a.start)) {
    const suffix = result.slice(end);
    result = result.slice(0, start) + (suffix.trim() === ';' ? '' : suffix);
  }
  return result;
};
