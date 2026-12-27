import type { Node } from 'web-tree-sitter';

export type ModuleCapture = { node: Node; name: string; statements?: string[] };

// parseFile keeps one chunk per starting row. Group imports sharing a row without
// including unrelated statements on that line (e.g. the rest of a minified file).
export const groupModuleStatements = async (captures: ModuleCapture[]): Promise<ModuleCapture[]> => {
  const result: ModuleCapture[] = [];
  const seen = new Set<string>();
  let group: ModuleCapture | undefined;
  for (const capture of captures) {
    const { name, node } = capture;
    if (name !== 'definition.import' && name !== 'definition.require') {
      result.push(capture);
      continue;
    }
    const text = node.text;
    if (seen.has(text) || insideFunction(node)) {
      continue;
    }
    seen.add(text);
    const statement = name === 'definition.require' && node.namedChildCount > 1 ? requireStatement(node, text) : text;
    if (group?.statements && group.node.startPosition.row === node.startPosition.row) {
      group.statements.push(statement);
    } else {
      group = { name, node, statements: [statement] };
      result.push(group);
    }
  }
  return result;
};

const insideFunction = (node: Node): boolean => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (
      [
        'function_definition',
        'function_declaration',
        'method_definition',
        'function_expression',
        'arrow_function',
        'generator_function',
        'generator_function_declaration',
      ].includes(parent.type)
    ) {
      return true;
    }
  }
  return false;
};

const requireStatement = (node: Node, text: string): string => {
  // Keep grouped requires together without pulling in unrelated initializers.
  const declarations = node.namedChildren.filter((child) => child?.type === 'variable_declarator');
  const imports = declarations.filter((child) => {
    const value = child?.childForFieldName('value');
    return value?.type === 'call_expression' && value.childForFieldName('function')?.text === 'require';
  });
  return imports.length === declarations.length ? text : imports.map((child) => child?.text).join('\n');
};
