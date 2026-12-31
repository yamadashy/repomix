import type { Node } from 'web-tree-sitter';
import type { AnnotationRule } from '../annotations.js';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { BaseParseStrategy, type ParseResult } from './BaseParseStrategy.js';
import { groupModuleStatements, type ModuleCapture } from './moduleStatements.js';

enum CaptureType {
  Comment = 'comment',
  Interface = 'definition.interface',
  Type = 'definition.type',
  Enum = 'definition.enum',
  Class = 'definition.class',
  Import = 'definition.import',
  Function = 'definition.function',
  Method = 'definition.method',
  Constant = 'definition.constant',
  Assignment = 'definition.assignment',
  Property = 'definition.property',
}

const lineLimit = 120;
const isFunctionBinding = (node: Node | null | undefined): boolean => {
  if (node?.type === 'identifier') node = node.parent;
  if (node?.type === 'lexical_declaration' || node?.type === 'variable_declaration')
    return node.namedChildren.some(isFunctionBinding);
  if (node?.type !== 'variable_declarator') return false;
  const type = node.childForFieldName('value')?.type;
  return type === 'function_expression' || type === 'generator_function';
};
const declarationStart = (node: Node) =>
  node.children.find((child) => child && !child.isExtra && child.type !== 'decorator');
// Include decorators on the printed row. The collector handles the ones above it.
const fieldStart = (node: Node) => {
  const start = declarationStart(node);
  if (!start || node.firstChild?.type !== 'decorator') return start;
  return (
    node.children.find((child) => child?.type === 'decorator' && child.startPosition.row === start.startPosition.row) ??
    start
  );
};
const isDeclaration = ({ name }: ModuleCapture) =>
  name === CaptureType.Constant || name === CaptureType.Property || name === CaptureType.Assignment;

type RowPart = { text: string; column: number; declaration: boolean };
const covers = (a: RowPart, b: RowPart) =>
  a.column >= 0 && a.column <= b.column && a.text.startsWith(b.text, b.column - a.column);

export class TypeScriptParseStrategy extends BaseParseStrategy {
  static readonly decorators: AnnotationRule = {
    declaration:
      /^(class|class_declaration|abstract_class_declaration|method_definition|method_signature|abstract_method_signature|public_field_definition|field_definition)$/,
    annotation: /^decorator$/,
    siblings: /^class_body$/,
  };

  async expandCaptures(captures: ModuleCapture[], context: ParseContext): Promise<ModuleCapture[]> {
    const grouped = await groupModuleStatements(captures);
    const rows = new Map<number, ModuleCapture[]>();
    const commentEnds = new Map<number, Node>();
    const handled = new Set<number>();
    let printedStart = 0;
    let printedEnd = 0;
    for (const capture of grouped) {
      const { name, node } = capture;
      // A comment can be the only capture showing the rest of a row. Parameter
      // comments inside a printed signature should not bring back the function body.
      const end = node.type === 'class' ? (node.childForFieldName('body')?.startIndex ?? node.endIndex) : node.endIndex;
      if (node.startIndex >= printedStart && end <= printedEnd) {
        if (name !== CaptureType.Comment) continue;
        const { row, column } = node.endPosition;
        if (end + context.lines[row].trimEnd().length - column <= printedEnd) continue;
        let parent = node.parent;
        while (parent && parent.startIndex > printedStart && parent.type !== 'formal_parameters') {
          parent = parent.parent;
        }
        if (parent?.type === 'formal_parameters') continue;
      }
      // Filter inline JSX comments before deciding whether a declaration shares a row.
      if (name === CaptureType.Comment && node.parent?.type.startsWith('jsx_')) {
        const before = context.lines[node.startPosition.row].slice(0, node.startPosition.column);
        const after = context.lines[node.endPosition.row].slice(node.endPosition.column);
        if (/[^\s{]/.test(before) || /[^\s}]/.test(after)) continue;
      }
      if (name === CaptureType.Comment && node.startPosition.row < node.endPosition.row) {
        commentEnds.set(node.endPosition.row, node);
      }
      if (node.type === 'class') {
        // Avoid walking up from every nested class in a minified bundle.
        const row = node.startPosition.row;
        if (context.lines[row].length > lineLimit) {
          if (rows.has(row)) continue;
          if (node.parent?.type === 'arguments') capture.statements = [context.fileContent.slice(node.startIndex, end)];
        }
      }
      if (name === CaptureType.Constant) {
        let declaration = node.childForFieldName('declaration');
        if (declaration?.type === 'ambient_declaration') {
          declaration = declaration.namedChildren.find((child) => child?.type === 'lexical_declaration') ?? null;
        }
        const bindings = declaration?.namedChildren.filter(
          (child): child is Node => child?.type === 'variable_declarator',
        );
        if (
          !bindings?.length ||
          bindings.every((binding) => binding.childForFieldName('value')?.type === 'arrow_function')
        ) {
          continue;
        }
        // A discarded export cannot cover nested declarations or a trailing comment.
        const row = node.startPosition.row;
        if (context.lines[row].length > lineLimit && (bindings.length > 1 || (rows.has(row) && !commentEnds.has(row))))
          continue;
        // The constant already includes any function bindings, even on later rows.
        if (declaration && (bindings.length > 1 || isFunctionBinding(bindings[0]))) {
          handled.add(declaration.id);
          for (const binding of bindings) {
            handled.add(binding.id);
            const identifier = binding.childForFieldName('name');
            if (identifier) handled.add(identifier.id);
          }
        }
        capture.statements = this.constantText(node, bindings, context);
      }
      if (handled.size && handled.has(node.id)) continue;
      const start = name === CaptureType.Property ? fieldStart(node) : node;
      if (!start) continue;
      if (name === CaptureType.Property || name === CaptureType.Assignment) {
        const signatureEnd =
          name === CaptureType.Property
            ? this.bindingEnd(node, context.fileContent)
            : this.findFunctionBody(node)?.startIndex;
        if (!signatureEnd) continue;
        capture.statements = [context.fileContent.slice(start.startIndex, signatureEnd).trimEnd()];
        capture.statementRow = start.startPosition.row;
      }
      // Only the printed span covers nested captures. Decorators and function bodies
      // can have their own comments outside that span.
      if (isDeclaration(capture) && capture.statements?.length === 1) {
        printedStart = start.startIndex;
        printedEnd = printedStart + capture.statements[0].length;
      }
      const row = start.startPosition.row;
      const group = rows.get(row);
      // A nested binding on the assignment's row would include the start of its body.
      if (group?.[0].name === CaptureType.Assignment && isFunctionBinding(node)) continue;
      if (group) group.push(capture);
      else rows.set(row, [capture]);
    }
    const result: ModuleCapture[] = [];
    for (const [row, capturesOnRow] of rows) {
      // A block comment prints its last row in full, even if an initializer continues below it.
      const comment = commentEnds.get(row);
      const group = comment
        ? capturesOnRow.filter((capture) => {
            if (capture.name.endsWith(CaptureType.Class)) {
              return this.findClassNode(capture.node)?.childForFieldName('body')?.startPosition.row !== row;
            }
            if (!isDeclaration(capture)) return capture.node.endPosition.row > row;
            if (capture.statements?.join('\n').includes('\n')) return true;
            // Keep the field as the decorator anchor on the row already printing it.
            if (capture.name === CaptureType.Property && capture.node.startPosition.row < row) {
              result.push({ ...capture, statementRow: comment.startPosition.row });
            }
            return false;
          })
        : capturesOnRow;
      const classes = group.filter(({ name }) => name === CaptureType.Class);
      const sharedClasses =
        classes.length > 1 ||
        (classes.length > 0 && group.some(({ name }) => name.startsWith(CaptureType.Function))) ||
        (classes[0]?.node.type === 'class' &&
          group.some(({ name }) => name !== CaptureType.Comment && !name.endsWith(CaptureType.Class)));
      if (group.length === 1 || (!sharedClasses && !group.some(isDeclaration))) {
        result.push(...group);
        continue;
      }
      // Preserve main's longest chunk. Only combine extra declarations on short rows.
      const previous = group.filter((capture) => !isDeclaration(capture));
      result.push(...previous);
      // A trailing comment can subsume the entire field. Keep its capture for
      // the decorator collector even if only the comment wins on this row.
      if (previous.some(({ name }) => name === CaptureType.Comment)) {
        result.push(
          ...group.filter(({ name, node }) => name === CaptureType.Property && node.firstChild?.type === 'decorator'),
        );
      }
      if (context.lines[row].length > lineLimit) continue;
      // Flow recovery can split a local statement into adjacent JS fields without a semicolon.
      if (
        group.some(
          ({ node }) =>
            node.type === 'field_definition' &&
            node.nextSibling?.type === 'field_definition' &&
            node.nextSibling.startPosition.row === row,
        )
      ) {
        result.push(...group.filter(isDeclaration));
        continue;
      }
      const seen = new Set<string>();
      const parts: RowPart[] = [];
      for (const capture of group) {
        const chunk = this.parseCapture(capture, context.lines, seen, context);
        if (!chunk) continue;
        const text = typeof chunk === 'string' ? chunk : chunk.content;
        const declaration = isDeclaration(capture);
        // A method or comment can start at the beginning of the row. Only collapse
        // text at the same source position, e.g. the "r" field is distinct from "Color".
        const start = capture.name === CaptureType.Property ? fieldStart(capture.node) : capture.node;
        const column = declaration
          ? (start ?? capture.node).startPosition.column
          : context.lines[row].lastIndexOf(text.split('\n', 1)[0], capture.node.startPosition.column);
        const part = { text, column, declaration };
        if (parts.some((previous) => covers(previous, part))) continue;
        while (parts.length && covers(part, parts[parts.length - 1])) parts.pop();
        parts.push(part);
      }
      if (sharedClasses || parts.some((part) => part.declaration)) {
        const anchor = group.find(isDeclaration) ?? group[0];
        result.push({ ...anchor, statementRow: row, statements: parts.map((part) => part.text) });
      }
    }
    return result;
  }

  private constantText(node: Node, bindings: Node[], { fileContent: source, lines }: ParseContext): string[] {
    const ends = bindings.map((binding) => this.bindingEnd(binding, source));
    if (bindings.every((binding, index) => ends[index] === binding.endIndex)) {
      // Keep a trailing comment with the declaration instead of capturing the last row twice.
      const next = node.endPosition.row > node.startPosition.row && node.nextSibling;
      if (next && next.type === 'comment' && next.startPosition.row === node.endPosition.row) {
        // Leave code after the comment to the regular captures on that row.
        const { row, column } = next.endPosition;
        if (!lines[row].slice(column).trim()) return [source.slice(node.startIndex, next.endIndex)];
      }
      return [node.text];
    }
    if (bindings.length === 1) return [source.slice(node.startIndex, ends[0]).trimEnd()];
    return bindings.map((binding, index) => `export const ${source.slice(binding.startIndex, ends[index]).trimEnd()}`);
  }

  parseCapture(
    capture: ModuleCapture,
    lines: string[],
    processedChunks: Set<string>,
    _context: ParseContext,
  ): CaptureResult {
    if (capture.statements) {
      const content = capture.statements.join('\n');
      return capture.statementRow === undefined ? content : { content, startRow: capture.statementRow };
    }
    const { node, name } = capture;
    // JS methods and unexported classes can start at a decorator. Anchor
    // their signatures to the declaration, leaving decorators to the collector.
    const decorated =
      (name === CaptureType.Method || name === CaptureType.Class) && node.firstChild?.type === 'decorator';
    const startRow = (decorated && declarationStart(node)?.startPosition.row) || node.startPosition.row;
    const endRow = node.endPosition.row;

    if (!this.validateLineExists(lines, startRow)) {
      return null;
    }

    const captureTypes = this.getCaptureTypes(name, CaptureType);

    if (captureTypes.has(CaptureType.Function) || captureTypes.has(CaptureType.Method)) {
      // In a bundle, a later declarator can pull in thousands of characters of preceding
      // code and displace an existing signature. Keep the previous behavior for arrows.
      if (lines[startRow].length > lineLimit && isFunctionBinding(node)) {
        const prefix = lines[startRow].slice(0, node.startPosition.column).trim();
        if (prefix && !/^(?:export\s+)?(?:const|let|var)$/.test(prefix)) return null;
      }
      // Prefer the full capture, which knows where the body begins. Its line-based
      // fallback can miss a name on a later row (e.g. a second arrow declarator).
      const boundGenerator = node.type === 'generator_function' && node.parent?.type === 'variable_declarator';
      if ((name.startsWith('name.') || boundGenerator) && processedChunks.has(`signature-row:${startRow}`)) {
        return null;
      }
      // On a variable declaration row, a later capture can include the entire
      // preceding function body. Only compare starts, not continuation rows.
      const startKey = `signature-start:${startRow}`;
      if (processedChunks.has(startKey) && /(?:const|let|var)\s+[a-zA-Z0-9_$]+\s*=/.test(lines[startRow])) {
        return null;
      }
      const { content } = this.parseFunctionDefinition(node, lines, startRow, endRow, processedChunks);
      if (content !== null) {
        // A newly captured generator must not suppress a following variable on the same row.
        if (name !== 'definition.function.generator' || !lines[endRow].slice(node.endPosition.column).trim())
          processedChunks.add(startKey);
        const end = startRow + content.split('\n').length;
        for (let row = startRow; row < end; row++) {
          processedChunks.add(`signature-row:${row}`);
        }
      }
      return decorated && content ? { content, startRow } : content;
    }

    // Class capture
    if (captureTypes.has(CaptureType.Class)) {
      const content = this.parseClassDefinition(node, lines, startRow, endRow, processedChunks).content;
      if (content && lines[startRow - 1]?.trim() === 'export') {
        return { content, startRow: startRow - 1 };
      }
      return decorated && content ? { content, startRow } : content;
    }

    // Type definition or import capture
    if (
      captureTypes.has(CaptureType.Interface) ||
      captureTypes.has(CaptureType.Type) ||
      captureTypes.has(CaptureType.Enum) ||
      captureTypes.has(CaptureType.Import)
    ) {
      return this.parseTypeOrImport(lines, startRow, endRow, processedChunks, captureTypes.has(CaptureType.Import))
        .content;
    }

    // Comment capture
    if (captureTypes.has(CaptureType.Comment)) {
      return lines
        .slice(startRow, endRow + 1)
        .join('\n')
        .trim();
    }

    return null;
  }

  private bindingEnd(node: Node, source: string): number {
    const value = node.childForFieldName('value');
    if (!value) {
      return node.endIndex;
    }
    if (['arrow_function', 'function_expression', 'generator_function'].includes(value.type)) {
      return this.findFunctionBody(node)?.startIndex ?? value.startIndex;
    }
    // Preserve a factory call or tagged template opener without reading the entire initializer.
    if (node.startPosition.row < value.startPosition.row) {
      let equals = value.previousSibling;
      while (equals?.isExtra) equals = equals.previousSibling;
      if (equals && equals.endPosition.row < value.startPosition.row) return equals.endIndex;
    }
    const firstLine = source
      .slice(value.startIndex, Math.min(value.endIndex, value.startIndex + lineLimit + 1))
      .split(/[\r\n]/, 1)[0];
    return firstLine.length > lineLimit ? value.startIndex : value.startIndex + firstLine.length;
  }

  private parseFunctionDefinition(
    node: Node,
    lines: string[],
    startRow: number,
    endRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const cleanedSignature =
      this.getSignatureBeforeBody(node, lines, startRow) ??
      this.cleanFunctionSignature(lines.slice(startRow, this.findSignatureEnd(lines, startRow, endRow) + 1));

    if (!this.checkAndAddToProcessed(cleanedSignature, processedChunks, startRow)) {
      return this.createNullResult();
    }

    return this.createResult(cleanedSignature);
  }

  /**
   * Returns the source text from the start of the capture up to the function body,
   * using the AST instead of scanning for "{" or "=>". Text heuristics break on
   * destructured parameters (`function f({ a }) {`), inline comments after the
   * opening brace, and arrow functions whose body is a parenthesized JSX block.
   * Returns null when the node has no body (e.g. overload signatures), so the
   * caller can fall back to the line-based heuristic.
   */
  private getSignatureBeforeBody(node: Node, lines: string[], startRow: number): string | null {
    const body = this.findFunctionBody(node);
    if (!body) {
      return null;
    }

    const bodyRow = body.startPosition.row;
    if (bodyRow < startRow || lines[bodyRow] === undefined) {
      return null;
    }

    const signatureLines = lines.slice(startRow, bodyRow + 1);
    const lastIndex = signatureLines.length - 1;
    signatureLines[lastIndex] = signatureLines[lastIndex].slice(0, body.startPosition.column);
    return signatureLines.join('\n').trim() || null;
  }

  private findFunctionBody(node: Node): Node | null {
    // Hand-built nodes in unit tests may not implement the tree-sitter Node API
    if (typeof node.childForFieldName !== 'function') {
      return null;
    }

    let target: Node | null = node;
    // `const f = () => {}` is captured as the whole declaration in the TS query
    if (target.type === 'lexical_declaration' || target.type === 'variable_declaration') {
      const declarators = target.namedChildren.filter((child) => child?.type === 'variable_declarator');
      // Split at the first function body. Later bindings have their own name
      // captures. Keep the line-based fallback for existing multi-arrow declarations.
      if (declarators.length > 1 && declarators.some((d) => d?.childForFieldName('value')?.type === 'arrow_function'))
        return null;
      target = declarators.length === 1 ? declarators[0] : (declarators.find(isFunctionBinding) ?? null);
    } else if (node.type === 'identifier' && isFunctionBinding(node.parent)) {
      target = node.parent;
    }
    if (!target) {
      return null;
    }

    // Declarators, assignments and object pairs hold the function in a field
    const fn = target.childForFieldName('value') ?? target.childForFieldName('right') ?? target;
    let body = fn.childForFieldName('body');
    // Keep the parameters of every arrow in `(a) => (b) => {}`
    while (body?.type === 'arrow_function') {
      body = body.childForFieldName('body');
    }
    return body;
  }

  private findSignatureEnd(lines: string[], startRow: number, endRow: number): number {
    for (let i = startRow; i <= endRow; i++) {
      const line = lines[i].trim();
      if (line.includes(')') && (line.endsWith('{') || line.endsWith('=>') || line.endsWith(';'))) {
        return i;
      }
    }
    return startRow;
  }

  private cleanFunctionSignature(lines: string[]): string {
    const result = [...lines];
    const lastLineIndex = result.length - 1;
    const lastLine = result[lastLineIndex];

    if (lastLine) {
      if (lastLine.includes('{')) {
        result[lastLineIndex] = lastLine.substring(0, lastLine.indexOf('{')).trim();
      } else if (lastLine.includes('=>')) {
        result[lastLineIndex] = lastLine.substring(0, lastLine.indexOf('=>')).trim();
      }
    }

    return result.join('\n').trim();
  }

  private parseClassDefinition(
    node: Node,
    lines: string[],
    startRow: number,
    endRow: number,
    processedChunks: Set<string>,
  ): ParseResult {
    const classNode = this.findClassNode(node);
    const bodyStart = classNode?.childForFieldName('body')?.startPosition;
    let lastRow = startRow;
    // Only expand the declaration, not the separate capture of its name.
    if (classNode === node && bodyStart && bodyStart.row > startRow) {
      // Flow recovery can put whole methods in the heritage clause. A multiline
      // mixin argument can also contain code that should stay out of the header.
      const heritage = classNode.namedChildren.find((child) => child?.type === 'class_heritage');
      const containers = ['arguments', 'class_body', 'statement_block', 'arrow_function', 'object', 'array'];
      const expressions = heritage?.descendantsOfType([...containers, 'ternary_expression', 'sequence_expression']);
      if (
        !heritage?.hasError &&
        !expressions?.some((part) => part && part.startPosition.row !== part.endPosition.row)
      ) {
        lastRow = bodyStart.row;
      }
    }
    const selectedLines = lines.slice(startRow, lastRow + 1);
    // Keep the declaration fallback for members without a query capture, e.g. quoted methods.
    if (lastRow === startRow && startRow < endRow && (node.type !== 'class' || bodyStart?.row !== startRow)) {
      const nextLine = lines[startRow + 1].trim();
      if (nextLine.includes('extends') || nextLine.includes('implements')) {
        selectedLines.push(nextLine);
      }
    }

    // On the row where the class body starts, cut at the body, and keep the rows between the
    // class name and the body whole: a `{` there belongs to a type (`class C<T extends {id: string}> {`).
    // Rows before the name (decorators) drop everything from their first `{` as before;
    // [\s\S] instead of `.`, which does not match the CR that CRLF input leaves at the end of the line
    const nameRow = classNode?.childForFieldName('name')?.startPosition.row;
    const cleanedLines = selectedLines.map((line, index) => {
      const row = startRow + index;
      // Start at the statement holding the class when it begins on this row, so an earlier
      // statement on the same line (`class A { x = 1; } class B {`) is not included
      const lineStart = row === startRow && classNode ? this.getStatementStartColumn(classNode, row) : 0;
      if (bodyStart?.row === row) {
        return lines[row].slice(lineStart, bodyStart.column).trim();
      }
      if (bodyStart && (nameRow ?? startRow) <= row && row < bodyStart.row) {
        return (row === startRow ? lines[row].slice(lineStart) : line).trim();
      }
      return line.replace(/\{[\s\S]*$/, '').trim();
    });
    // The TS grammar can parse a standalone export as an expression statement.
    const splitExport = classNode && lines[startRow - 1]?.trim() === 'export';
    const definition = (splitExport ? 'export ' : '') + cleanedLines.join('\n').trim();

    if (!this.checkAndAddToProcessed(definition, processedChunks, classNode?.startIndex ?? startRow)) {
      return this.createNullResult();
    }

    return this.createResult(definition);
  }

  // Column where the statement containing `node` starts, climbing through wrappers such as
  // `export` or `const K = class` that start on the same row
  private getStatementStartColumn(node: Node, row: number): number {
    let current = node;
    while (
      current.parent &&
      current.parent.startPosition.row === row &&
      !['program', 'statement_block', 'class_body', 'switch_case', 'switch_default'].includes(current.parent.type)
    ) {
      current = current.parent;
    }
    // Decorators can put the export statement on an earlier row than its keyword.
    if (current.parent?.type === 'export_statement') {
      const keyword = current.parent.children.find(
        (child) => child?.type === 'export' || (child?.type === 'decorator' && child.startPosition.row === row),
      );
      if (keyword?.startPosition.row === row) {
        return keyword.startPosition.column;
      }
    }
    return current.startPosition.row === row ? current.startPosition.column : 0;
  }

  private findClassNode(node: Node): Node | null {
    // Hand-built nodes in unit tests may not implement the tree-sitter Node API
    if (typeof node.childForFieldName !== 'function') {
      return null;
    }
    // The capture is the class declaration or its name
    return node.childForFieldName('body') ? node : node.parent;
  }

  private parseTypeOrImport(
    lines: string[],
    startRow: number,
    endRow: number,
    processedChunks: Set<string>,
    isImport: boolean,
  ): ParseResult {
    const selectedLines = lines.slice(startRow, endRow + 1);
    const definition = selectedLines.join('\n').trim();

    if (!this.checkAndAddToProcessed(definition, processedChunks, isImport ? undefined : startRow)) {
      return this.createNullResult();
    }

    return this.createResult(definition);
  }
}
