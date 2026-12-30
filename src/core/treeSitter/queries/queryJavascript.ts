export const functionExpressions = '[(arrow_function) (function_expression) (generator_function)]';

export const queryModuleStatements = `
(import_statement) @definition.import
(program (export_statement declaration: (lexical_declaration "const")) @definition.constant)
(export_statement "*" source: (string)) @definition.import
(export_statement (namespace_export)) @definition.import
(export_statement (export_clause)) @definition.import
(export_statement "default" value: (identifier)) @definition.import
(export_statement "default" value: ${functionExpressions}) @definition.assignment
(export_statement "default" value: (class !name) @definition.class)
`;

const queryRequire = `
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
`;

const queryJavascriptBase = `
${queryModuleStatements}
${queryRequire}

(comment) @comment

(field_definition) @definition.property
(class !name body: (class_body . (_))) @definition.class

(method_definition
  name: (property_identifier) @name.definition.method) @definition.method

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

(variable_declarator
  name: (identifier)
  value: ${functionExpressions}) @definition.function
`;

const queryAssignments = `
(program
  (expression_statement
    (assignment_expression
      left: [(member_expression) (subscript_expression index: (string))]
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

export const queryJavascript = queryJavascriptBase + queryAssignments;

export const queryFlowExtras = `
${queryRequire}
${queryAssignments}
; TSX can leave intact exported aliases inside an error after unsupported Flow syntax.
(ERROR "export" . "type" . (identifier) @name.definition.type . "=")
(generator_function_declaration) @definition.function
(generator_function name: (identifier)) @definition.function
(object_assignment_pattern right: (arrow_function)) @definition.assignment
`;
