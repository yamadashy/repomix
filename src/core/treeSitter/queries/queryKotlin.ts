// Gradle scripts express their structure through calls. Keep top-level blocks
// and their direct entries (plugins, dependencies), without descending into
// arbitrary lambdas or function implementations.
export const queryKotlin = `
(package_header) @import
(import) @import
[(line_comment) (block_comment)] @comment
[(class_declaration) (object_declaration) (companion_object)
 (enum_entry) (function_declaration) (secondary_constructor) (type_alias)] @declaration
(property_declaration [(variable_declaration) (multi_variable_declaration)] @property)
(source_file (call_expression) @dsl)
(source_file (call_expression (annotated_lambda (lambda_literal
  [(call_expression) (infix_expression)] @dsl))))
; The grammar reads tasks.withType<Test> { ... } as comparisons.
(source_file (binary_expression (lambda_literal)) @dsl)
(source_file (binary_expression (lambda_literal
  [(call_expression) (infix_expression)] @dsl)))
`;
