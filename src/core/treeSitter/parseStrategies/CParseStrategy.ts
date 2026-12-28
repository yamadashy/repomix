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

    // A callback can have a whole lambda body on the same line.
    const value =
      parent?.type === 'init_declarator'
        ? parent.childForFieldName('value')
        : declaration.childForFieldName('default_value');
    const end = node.endPosition;
    if (
      value &&
      value.startPosition.row === end.row &&
      lines[end.row].includes('[') &&
      (value.type === 'lambda_expression' ||
        value
          .descendantsOfType('lambda_expression', end, { row: end.row + 1, column: 0 })
          .some((lambda) =>
            lambda
              .childForFieldName('body')
              ?.namedChildren.some((child) => child && !child.isExtra && child.startPosition.row === end.row),
          ))
    ) {
      const prefix = lines.slice(startRow, end.row);
      // The default strategy deduplicates whole rows. Keep any following
      // declaration here because its own capture will be skipped.
      const suffix = value.endPosition.row === end.row ? lines[end.row].slice(value.endPosition.column) : '';
      prefix.push(lines[end.row].slice(0, end.column) + (suffix.trim() === ';' ? '' : suffix));
      return { startRow, content: prefix.join('\n') };
    }
    return startRow === node.startPosition.row
      ? result
      : { startRow, content: lines.slice(startRow, node.endPosition.row + 1).join('\n') };
  }
}
