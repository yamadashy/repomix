import type { Node } from 'web-tree-sitter';
import type { CaptureResult, ParseContext } from './BaseParseStrategy.js';
import { DefaultParseStrategy } from './DefaultParseStrategy.js';

const FUNCTION_DEFINITION_TARGETS = new Set(['def', 'defp', 'defmacro', 'defmacrop', 'defguard', 'defguardp']);

/**
 * The Elixir query matches DSL blocks (scope, schema, describe, ...) wherever they
 * are, because nesting the patterns from the module makes the query slow to
 * compile. A DSL-named block inside a function body is executable code, so its
 * declaration captures are dropped here.
 */
export class ElixirParseStrategy extends DefaultParseStrategy {
  parseCapture(
    capture: { node: Node; name: string },
    lines: string[],
    processedChunks: Set<string>,
    context: ParseContext,
  ): CaptureResult {
    const isDslCapture =
      capture.name.includes('definition.declaration') || capture.name.includes('definition.argument');
    if (isDslCapture && isInsideFunctionBody(capture.node)) {
      return null;
    }
    return super.parseCapture(capture, lines, processedChunks, context);
  }
}

// A body is the do...end block of a function definition, or any of its
// arguments after the head (a keyword-form "do:" body)
const isInsideFunctionBody = (node: Node): boolean => {
  let child = node;
  for (let ancestor = node.parent; ancestor; child = ancestor, ancestor = ancestor.parent) {
    const definition = ancestor.type === 'do_block' || ancestor.type === 'arguments' ? ancestor.parent : null;
    const target = definition?.type === 'call' ? definition.childForFieldName('target') : null;
    if (target?.type !== 'identifier' || !FUNCTION_DEFINITION_TARGETS.has(target.text)) {
      continue;
    }
    if (ancestor.type === 'do_block' || !child.equals(ancestor.namedChild(0) as Node)) {
      return true;
    }
  }
  return false;
};
