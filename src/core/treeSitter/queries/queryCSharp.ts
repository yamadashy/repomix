export const queryCSharp = `
(comment) @comment

(class_declaration
  name: (identifier) @name.definition.class
) @definition.class

; Note: The 'bases:' field specifier was removed in tree-sitter-c_sharp 0.25+
; The base_list node now directly contains base types without a named field
(class_declaration
  (base_list (_) @name.reference.class)
) @reference.class

(interface_declaration
  name: (identifier) @name.definition.interface
) @definition.interface

; Captures base interfaces implemented by an interface
(interface_declaration
  (base_list (_) @name.reference.interface)
) @reference.interface

(method_declaration
  name: (identifier) @name.definition.method
) @definition.method

(type_parameter_constraints_clause
  (identifier) @name.reference.class
) @reference.class

(type_parameter_constraint
  type: (identifier) @name.reference.class
) @reference.class

(property_declaration
  name: (identifier) @name.definition.property
) @definition.property

; Only field declarations: local variables live inside method bodies
(field_declaration
  (variable_declaration
    (variable_declarator
      .
      (identifier) @name.definition.field))
) @definition.field

(namespace_declaration
  name: (identifier) @name.definition.module
) @definition.module

(using_directive) @definition.import.using
(file_scoped_namespace_declaration) @name.definition.module

(struct_declaration "struct" @name.definition.class)
(enum_declaration "enum" @name.definition.type)
(enum_member_declaration) @name.definition.member
(delegate_declaration) @name.definition.type

; Positional records without a body have no parameters field.
(record_declaration "record" @name.definition.class body: (_))
(record_declaration !body) @name.definition.class

(constructor_declaration name: (_) @name.definition.method)
(destructor_declaration "~" @name.definition.method)
(operator_declaration "operator" @name.definition.method)
(conversion_operator_declaration "operator" @name.definition.method)
(indexer_declaration "this" @name.definition.property)

(event_field_declaration
  "event" @name.definition.event
  (variable_declaration
    type: (_) @name.definition.event
    (variable_declarator name: (identifier) @name.definition.event)))

(event_declaration
  "event" @name.definition.event
  type: (_) @name.definition.event
  name: (_) @name.definition.event)
`;
