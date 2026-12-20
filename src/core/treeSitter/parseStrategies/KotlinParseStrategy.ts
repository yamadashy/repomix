import type { Node } from 'web-tree-sitter';
import { BaseParseStrategy, type CaptureResult, type ParseContext } from './BaseParseStrategy.js';

export class KotlinParseStrategy extends BaseParseStrategy {
  parseCapture(
    { node, name }: { node: Node; name: string },
    _lines: string[],
    _processedChunks: Set<string>,
    context: ParseContext,
  ): CaptureResult {
    if (name === 'dsl') {
      const lambda = node.namedChildren.find((child) => child?.type === 'annotated_lambda');
      // Keep a call without a trailing lambda whole so a multi-line entry like
      // `implementation(\n  "group:name:1.0"\n)` keeps its arguments.
      return lambda ? context.fileContent.slice(node.startIndex, lambda.startIndex + 1) : node.text;
    }

    // Only expose declarations and comments at file or class scope.
    const declaration = name === 'property' ? node.parent : node;
    if (!declaration) return null;
    for (let scope = declaration.parent; scope; scope = scope.parent) {
      // The grammar can wrap an entire file in ERROR while still parsing its members.
      if (
        ![
          'ERROR',
          'source_file',
          'class_body',
          'enum_class_body',
          'class_declaration',
          'object_declaration',
          'companion_object',
          'enum_entry',
        ].includes(scope.type)
      ) {
        return null;
      }
    }
    if (name === 'property') {
      return {
        content: context.fileContent.slice(declaration.startIndex, node.endIndex),
        startRow: declaration.startPosition.row,
      };
    }
    if (name !== 'declaration') return node.text;

    // Kotlin has no body field. Cut at the body node even for inline expressions.
    const body = node.namedChildren.find(
      (child) => child && ['class_body', 'enum_class_body', 'function_body'].includes(child.type),
    );
    return body ? context.fileContent.slice(node.startIndex, body.startIndex) : node.text;
  }
}
