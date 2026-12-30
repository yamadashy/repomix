import type { Node } from 'web-tree-sitter';

export interface AnnotationRule {
  declaration: RegExp;
  annotation: RegExp;
  wrapper?: RegExp;
  siblings?: RegExp;
}

// Index each sibling list once. Walking previousSibling for every item in a wide
// module can rescan the same parent thousands of times.
export const createAnnotationCollector = (rule: AnnotationRule, lines: string[]) => {
  const indexed = new Set<number>();
  const preceding = new Map<number, Node[]>();
  const seen = new Set<number>();
  const commentEndRows = new Set<number>();

  // A comment prints its whole final row, including any annotation after it.
  const rememberComment = (node: Node) => {
    const { row, column } = node.endPosition;
    if (row > node.startPosition.row && column > 0) commentEndRows.add(row);
  };

  const index = (parent: Node) => {
    if (indexed.has(parent.id)) return;
    indexed.add(parent.id);
    let pending: Node[] = [];
    for (const child of parent.children) {
      if (!child || (child.isExtra && !(child.isError && rule.declaration.test(child.type)))) continue;
      if (rule.annotation.test(child.type)) {
        pending.push(child);
      } else if (pending.length) {
        // Dart puts the type and modifiers before a top-level variable list.
        if (parent.type === 'program' && !rule.declaration.test(child.type) && child.type !== ';') continue;
        preceding.set(child.id, pending);
        // A tuple comment can select either the visibility or the field type.
        if (parent.type === 'ordered_field_declaration_list' && child.type === 'visibility_modifier') continue;
        pending = [];
      }
    }
  };

  return (
    capture: { node: Node; name: string },
    startRow: number,
    chunks: { content: string; startRow: number; endRow: number }[],
  ) => {
    let node: Node | null = capture.node;
    // A comment may be the only capture printing a local or tuple field.
    if (capture.name === 'comment') {
      rememberComment(node);
      // A block comment can print a declaration on its final row.
      const end = node.endPosition;
      const onCommentRow = (row: number | undefined) => row === startRow || (end.column > 0 && row === end.row);
      const container = node.parent;
      if (!container) return;
      if (container.type === 'block' || container.type === 'ordered_field_declaration_list') {
        let prefix = lines[startRow].slice(0, node.startPosition.column).trimEnd();
        if (container.type === 'ordered_field_declaration_list' && prefix.endsWith(',')) {
          prefix = prefix.slice(0, -1).trimEnd();
        }
        const index = prefix ? node.startIndex - node.startPosition.column + prefix.length - 1 : node.endIndex;
        node = container.firstNamedChildForIndex(index);
        if (!node || node.isExtra) return;
      } else node = container;
      if (container.type !== 'ordered_field_declaration_list') {
        if (!['local_variable_declaration', 'let_declaration', 'local_function_statement'].includes(node.type)) return;
        // Do not attach metadata to a closing brace or initializer continuation.
        const first = node.children.find(
          (child) => child && !child.isExtra && !/^(modifiers|attribute_list|annotation)$/.test(child.type),
        );
        const name =
          node.childForFieldName('name') ??
          first?.childForFieldName('name') ??
          node.childForFieldName('declarator')?.childForFieldName('name');
        if (!onCommentRow(first?.startPosition.row) && !onCommentRow(name?.startPosition.row)) return;
      } else if (!onCommentRow(node.startPosition.row)) return;
    }
    while (capture.name !== 'comment' && node && !rule.declaration.test(node.type)) {
      // Rust tuple field captures are the types themselves.
      if (node.parent?.type === 'ordered_field_declaration_list') break;
      if (/^(program|class_body|block|declaration_list|statement_block)$/.test(node.type)) return;
      node = node.parent;
    }
    // C# nests variable_declaration inside the attributed field.
    if (node?.type === 'variable_declaration') node = node.parent;
    // A named field can print a local Rust variant on the same row.
    if (node?.type === 'field_declaration' && node.parent?.type === 'field_declaration_list') {
      const variant = node.parent.parent;
      if (variant?.type === 'enum_variant' && variant.startPosition.row === startRow) node = variant;
    }
    // Dart puts metadata outside the signature, including on local functions.
    if (node?.parent?.type === 'lambda_expression' && node.parent.parent?.type === 'local_function_declaration') {
      node = node.parent.parent;
    }
    if (node?.parent?.type === 'method_signature' || node?.parent?.type === 'declaration') node = node.parent;
    if (!node || seen.has(node.id)) return;
    seen.add(node.id);
    const parent = node.parent;
    if (parent && rule.siblings?.test(parent.type)) index(parent);
    const annotations = preceding.get(node.id) ?? [];
    const collect = (owner: Node) => {
      for (const child of owner.children) {
        if (!child) continue;
        // The enclosing declaration can be captured before an intervening comment.
        if (child.isExtra) {
          if (child.type.endsWith('comment')) rememberComment(child);
          continue;
        }
        if (rule.annotation.test(child.type)) annotations.push(child);
        else if (rule.wrapper?.test(child.type)) collect(child);
        else if (!rule.wrapper?.test(owner.type)) break;
      }
    };
    collect(node);
    if (parent?.type === 'export_statement') collect(parent);
    for (const annotation of annotations) {
      const row = annotation.startPosition.row;
      if (row >= startRow || commentEndRows.has(row)) continue;
      // The grammar sometimes treats a standalone export as an expression.
      const previous = lines[row - 1]?.trim();
      const splitExport =
        annotation.type === 'decorator' &&
        (node.type === 'class_declaration' || node.type === 'abstract_class_declaration' || node.type === 'class') &&
        (parent?.type === 'program' || parent?.type === 'export_statement') &&
        row === node.startPosition.row &&
        (previous === 'export' || (parent?.type === 'export_statement' && previous === 'export default'));
      const content = (splitExport ? `${previous} ` : '') + lines[row].trim();
      chunks.push({ content, startRow: row, endRow: row });
    }
  };
};
