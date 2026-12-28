export const queryCVariables = `
; Capture the declarator inside an initializer so a multi-line value stays out.
(declaration declarator: [
  (identifier)
  (pointer_declarator)
  (array_declarator)
  (parenthesized_declarator)
  (function_declarator declarator: (parenthesized_declarator))
] @name.definition.variable)
(init_declarator declarator: (_) @name.definition.variable)
`;

export const queryC = `
(comment) @comment

(field_declaration declarator: (_) @name.definition.field)
(field_declaration type: [
  (struct_specifier !name "struct" @name.definition.aggregate)
  (union_specifier !name "union" @name.definition.aggregate)
])

${queryCVariables}

(struct_specifier name: (type_identifier) @name.definition.class body:(_)) @definition.class

(union_specifier name: (type_identifier) @name.definition.class body:(_)) @definition.class

(function_declarator declarator: (identifier) @name.definition.function) @definition.function

(type_definition declarator: (type_identifier) @name.definition.type) @definition.type

(enum_specifier name: (type_identifier) @name.definition.type) @definition.type
(enumerator) @name.definition.enumerator

(type_definition "typedef" @name.definition.type) @definition.type

(preproc_include) @definition.import

(preproc_def name: (identifier) @name.definition.macro) @definition.macro

(preproc_function_def name: (identifier) @name.definition.macro) @definition.macro
`;
