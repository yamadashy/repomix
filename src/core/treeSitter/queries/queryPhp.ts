export const queryPhp = `
; For repomix
(comment) @comment
(namespace_use_clause) @definition.import
(enum_declaration name: (name) @name) @definition.enum

; Capture the case without its attributes, and keep trait conflict resolutions.
(enum_case "case" @name name: (name) @name)
(enum_case value: (_) @name)
(use_declaration) @name

; Keep modifiers, type and each name, but not initializer continuation lines.
(const_declaration [(final_modifier) (visibility_modifier) "const"] @name)
(const_declaration type: (_) @name)
(const_declaration (const_element . (name) @name))

; tree-sitter-php
(namespace_definition
  name: (namespace_name) @name) @definition.module

(interface_declaration
  name: (name) @name) @definition.interface

(trait_declaration
  name: (name) @name) @definition.interface

(class_declaration
  name: (name) @name) @definition.class

(class_interface_clause [(name) (qualified_name)] @name) @reference.implementation

(property_declaration
  (property_element (variable_name (name) @name))) @definition.field

(function_definition
  name: (name) @name) @definition.function

(method_declaration
  name: (name) @name) @definition.function
`;
