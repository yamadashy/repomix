export const queryModuleStatements = `
(import_statement) @definition.import
(program (export_statement declaration: (lexical_declaration "const")) @definition.constant)
(export_statement "*" source: (string)) @definition.import
(export_statement (namespace_export)) @definition.import
(export_statement (export_clause)) @definition.import
(export_statement "default" value: (identifier)) @definition.import
(export_statement "default" value: [(arrow_function) (function_expression) (generator_function)]) @definition.function
`;

export const queryJavascript = `
${queryModuleStatements}

; Only direct top-level calls.
(
  (program
    [
      (lexical_declaration (variable_declarator
        value: (call_expression function: (identifier) @callee)))
      (variable_declaration (variable_declarator
        value: (call_expression function: (identifier) @callee)))
      (expression_statement (call_expression function: (identifier) @callee))
    ] @definition.require)
  (#eq? @callee "require")
)

(comment) @comment

(field_definition) @definition.property

(
  (method_definition
    name: (property_identifier) @name.definition.method) @definition.method
  (#not-eq? @name.definition.method "constructor")
)

[
  (class
    name: (_) @name.definition.class)
  (class_declaration
    name: (_) @name.definition.class)
] @definition.class

[
  (function_declaration
    name: (identifier) @name.definition.function)
  (generator_function
    name: (identifier) @name.definition.function)
  (generator_function_declaration
    name: (identifier) @name.definition.function)
] @definition.function

(lexical_declaration
  (variable_declarator
    name: (identifier) @name.definition.function
    value: [(arrow_function) (function_expression) (generator_function)]) @definition.function)

(variable_declaration
  (variable_declarator
    name: (identifier) @name.definition.function
    value: [(arrow_function) (function_expression) (generator_function)]) @definition.function)

(program
  (expression_statement
    (assignment_expression
      left: (member_expression)
      right: [(function_expression) (generator_function)]) @definition.assignment))

(assignment_expression
  left: [
    (identifier) @name.definition.function
    (member_expression
      property: (property_identifier) @name.definition.function)
  ]
  right: [(arrow_function) (function_declaration)]
) @definition.function

(pair
  key: (property_identifier) @name.definition.function
  value: [(arrow_function) (function_declaration)]) @definition.function
`;
