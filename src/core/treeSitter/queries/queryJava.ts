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

(record_declaration "record" @name.definition.class)
(compact_constructor_declaration (modifiers ["public" "protected" "private"] @name.definition.method))
(compact_constructor_declaration (identifier) @name.definition.method)

(enum_declaration "enum" @name.definition.class)
(enum_constant name: (_) @name.definition.member)
(enum_constant !body arguments: (_) @name.definition.member)

(annotation_type_declaration "@interface" @name.definition.interface)
(annotation_type_element_declaration) @name.annotated
`;
