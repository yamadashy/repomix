// Restrict the new captures to member and top-level declarations. Records
// and enums can also appear in blocks and constructor bodies.
const typeScopes = ['program', 'class_body', 'interface_body', 'enum_body_declarations'];

export const queryJava = `
(line_comment) @comment
(block_comment) @comment

(import_declaration) @definition.import

(package_declaration) @definition.import

(class_declaration
  name: (identifier) @name.definition.class) @definition.class

(method_declaration
  name: (identifier) @name.definition.method) @definition.method

(constructor_declaration
  name: (identifier) @name.definition.method) @definition.method

(field_declaration
  declarator: (variable_declarator
    name: (identifier) @name.definition.field)) @definition.field

(interface_declaration
  name: (identifier) @name.definition.interface) @definition.interface

(type_list
  (type_identifier) @name.reference.implementation) @reference.implementation

(superclass (type_identifier) @name.reference.class) @reference.class

${typeScopes
  .map(
    (scope) => `(${scope} (record_declaration "record" @name.definition.class))
(${scope} (record_declaration body: (class_body
  (compact_constructor_declaration [(modifiers) (identifier)] @name.definition.method))))`,
  )
  .join('\n')}

${[...typeScopes, 'annotation_type_body']
  .map(
    (scope) => `(${scope} (enum_declaration "enum" @name.definition.class))
(${scope} (enum_declaration body: (enum_body [
  (enum_constant name: (_) @name.definition.member)
  (enum_constant !body arguments: (_) @name.definition.member)
])))`,
  )
  .join('\n')}

(annotation_type_declaration "@interface" @name.definition.interface)
(annotation_type_element_declaration) @name.definition.method
`;
