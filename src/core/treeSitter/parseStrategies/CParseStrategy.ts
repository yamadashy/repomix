import type { Node, Tree } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { DefaultParseStrategy, getCoveredRowKey } from './DefaultParseStrategy.js';

// Each #elif nests under the previous branch. Reuse the scope of their
// common ancestors so a chain of declarations takes one walk up each path.
const declarationScopes = new WeakMap<Tree, Map<number, boolean>>();

// Only cross known declaration scopes, never a function body or an ERROR node.
const isDeclarationScope = (node: Node): boolean => {
  let scopes = declarationScopes.get(node.tree);
  if (!scopes) {
    scopes = new Map();
    declarationScopes.set(node.tree, scopes);
  }
  const path: number[] = [];
  let allowed = false;
  for (let parent = node.parent; parent; parent = parent.parent) {
    const cached = scopes.get(parent.id);
    if (cached !== undefined) {
      allowed = cached;
      break;
    }
    switch (parent.type) {
      // A namespace is already outside function scope, even when an outer
      // include guard is malformed.
      case 'namespace_definition':
      case 'translation_unit':
        allowed = true;
        break;
      case 'preproc_if':
      case 'preproc_ifdef':
      case 'preproc_else':
      case 'preproc_elif':
      case 'preproc_elifdef':
      case 'enum_specifier':
      case 'enumerator_list':
      case 'field_declaration_list':
      case 'struct_specifier':
      case 'union_specifier':
      case 'class_specifier':
      case 'type_definition':
      case 'declaration':
      case 'field_declaration':
      case 'friend_declaration':
      case 'template_declaration':
      case 'declaration_list':
      case 'linkage_specification':
      case 'function_declarator':
      case 'pointer_type_declarator':
      case 'qualified_identifier':
        path.push(parent.id);
        continue;
    }
    break;
  }
  for (const id of path) scopes.set(id, allowed);
  return allowed;
};

const lastRange = new WeakMap<Tree, { start: number; end: number }>();

export class CParseStrategy extends DefaultParseStrategy {
  override parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    context: ParseContext,
  ): CaptureResult {
    // Captures arrive in source order. Compare their final ranges, after expanding
    // split types, so a comment or prototype sharing the last row keeps its tail.
    const previous = lastRange.get(context.tree);
    const result = this.captureDeclaration(capture, lines, processedChunks, context, previous?.end ?? -1);
    if (!result) return null;
    const startRow = typeof result === 'string' ? capture.node.startPosition.row : result.startRow;
    const rows = (typeof result === 'string' ? result : result.content).split('\n');
    const endRow = startRow + rows.length - 1;
    if (previous && endRow <= previous.end) return null;
    // parseFile already keeps the longer of two chunks with the same start.
    const start = previous && startRow !== previous.start ? Math.max(startRow, previous.end + 1) : startRow;
    lastRange.set(context.tree, { start, end: endRow });
    return start === startRow ? result : { startRow: start, content: rows.slice(start - startRow).join('\n') };
  }

  private captureDeclaration(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    context: ParseContext,
    previous: number,
  ): CaptureResult {
    const { node, name } = capture;
    if (name === 'name.definition.using') {
      return isDeclarationScope(node) ? lines.slice(node.startPosition.row, node.endPosition.row + 1).join('\n') : null;
    }
    if ((name === 'name.definition.export' || name === 'name.definition.enumerator') && !isDeclarationScope(node)) {
      return null;
    }
    // Macro parameters can span rows. Neither macros nor enumerators need
    // the default search for a function signature up the entire #elif chain.
    if (name === 'name.definition.macro' || node.type === 'enumerator') {
      const parameters = name === 'name.definition.macro' && node.parent?.childForFieldName('parameters');
      return lines.slice(node.startPosition.row, (parameters || node).endPosition.row + 1).join('\n');
    }
    const anonymous = name === 'name.definition.aggregate';
    if (anonymous && (node.parent?.hasError || !isDeclarationScope(node))) return null;
    if (name !== 'name.definition.field' && name !== 'name.definition.variable') {
      // Let our range check handle partial overlap, but retain the default
      // header boundary so a list of prototypes never rescans earlier rows.
      if (node.startPosition.row <= previous) processedChunks.delete(getCoveredRowKey(node.startPosition.row));
      let result = super.parseCapture(capture, lines, processedChunks, context);
      // Type headers can start before the declarator that owns their prefix.
      if (typeof result !== 'string' || (!anonymous && node.type !== 'type_identifier')) return result;
      if (anonymous && result.includes('['))
        result = trimCallbackInitializers(context.tree, node.startPosition.row, result);
      const owner = node.parent?.parent;
      if (owner?.type !== 'declaration' && owner?.type !== 'field_declaration') return result;
      const startRow = owner.startPosition.row;
      if (startRow === node.startPosition.row || !isDeclarationScope(owner)) return result;
      return { startRow, content: [...lines.slice(startRow, node.startPosition.row), result].join('\n') };
    }

    if (node.endPosition.row <= previous) return null;
    const parent = node.parent;
    const declaration = parent?.type === 'init_declarator' ? parent.parent : parent;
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

    // Keep a split type, but never repeat a nested struct or an earlier initializer.
    let startRow = node.startPosition.row;
    if (
      startRow !== declaration.startPosition.row &&
      declaration.childForFieldName('declarator')?.id === (parent?.type === 'init_declarator' ? parent : node).id &&
      !type?.childForFieldName('body')
    ) {
      startRow = declaration.startPosition.row;
    }

    const end = node.endPosition;
    const line = lines[end.row];
    if (line.includes('[')) {
      const trimmed = trimCallbackInitializers(context.tree, end.row, line);
      if (trimmed !== line) {
        return { startRow, content: [...lines.slice(startRow, end.row), trimmed].join('\n') };
      }
    }
    return { startRow, content: lines.slice(startRow, end.row + 1).join('\n') };
  }
}

type Edit = { start: number; end: number };
const callbackEdits = new WeakMap<Tree, Map<number, Edit[]>>();

// A root search for each '[' makes files full of array declarations quadratic.
// Visit lambdas once and process each enclosing initializer only once.
const indexCallbackEdits = (tree: Tree): Map<number, Edit[]> => {
  const rows = new Map<number, Edit[]>();
  if (tree.language.idForNodeType('lambda_expression', true) === null) return rows;

  const seen = new Set<number>();
  for (const lambda of tree.rootNode.descendantsOfType('lambda_expression')) {
    let owner = lambda.parent;
    while (owner && owner.type !== 'init_declarator' && owner.type !== 'field_declaration') {
      owner = owner.parent;
    }
    if (!owner || seen.has(owner.id)) continue;
    seen.add(owner.id);
    const field = owner.type === 'field_declaration';
    if (!isDeclarationScope(owner)) continue;
    const declarators = owner.childrenForFieldName('declarator').reverse();
    for (const value of owner.childrenForFieldName(field ? 'default_value' : 'value')) {
      const row = value.startPosition.row;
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
      const edits = rows.get(row) ?? [];
      rows.set(row, edits);
      edits.push({
        start: declarator.endPosition.column,
        end: value.endPosition.row === row ? value.endPosition.column : Infinity,
      });
    }
  }
  return rows;
};

const trimCallbackInitializers = (tree: Tree, row: number, line: string): string => {
  let rows = callbackEdits.get(tree);
  if (!rows) {
    rows = indexCallbackEdits(tree);
    callbackEdits.set(tree, rows);
  }
  const edits = rows.get(row);
  if (!edits) return line;
  // A nested field can appear before its enclosing field's initializer.
  let result = line;
  for (const { start, end } of edits.sort((a, b) => b.start - a.start)) {
    const suffix = result.slice(end);
    result = result.slice(0, start) + (suffix.trim() === ';' ? '' : suffix);
  }
  return result;
};
