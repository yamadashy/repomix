export const queryPython = `
(comment) @comment

(expression_statement
  (string) @comment) @docstring

[
  (import_statement)
  (import_from_statement)
  (future_import_statement)
] @definition.import

(class_definition
  name: (identifier) @name.definition.class) @definition.class

(function_definition
  name: (identifier) @name.definition.function) @definition.function

(assignment
  left: (identifier) @name.definition.type_alias) @definition.type_alias
`;
