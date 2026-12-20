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

const isInsideFunctionBody = (node: Node): boolean => {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (ancestor.type !== 'do_block') {
      continue;
    }
    const target = ancestor.parent?.childForFieldName('target');
    if (target?.type === 'identifier' && FUNCTION_DEFINITION_TARGETS.has(target.text)) {
      return true;
    }
  }
  return false;
};
