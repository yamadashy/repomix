export const querySolidity = `
;; Comments
(comment) @comment

;; Contract declarations
(contract_declaration
  name: (identifier) @name.definition.class) @definition.class

;; Interface declarations
(interface_declaration
  name: (identifier) @name.definition.interface) @definition.interface

;; Function declarations
(function_definition
  name: (identifier) @name.definition.function) @definition.function

;; Import statements
(import_directive) @definition.import

; Event definitions
(event_definition
  name: (identifier) @name.definition.event) @definition.event

; Modifier definitions
(modifier_definition
  name: (identifier) @name.definition.modifier) @definition.modifier

(pragma_directive) @definition.import
(using_directive) @definition.import.using
(user_defined_type_definition) @name.definition.type
(library_declaration "library" @name.definition.class)
(struct_declaration "struct" @name.definition.type)
(enum_declaration "enum" @name.definition.type)
(enum_value) @name.definition.member
(error_declaration) @name.definition.error
(struct_member) @name.definition.field

; Keep every token up to the name, but not subsequent lines of the initializer.
(state_variable_declaration
  [(type_name) (visibility) "constant" (immutable) (override_specifier) (state_location) (identifier)] @name.definition.state)

(constructor_definition "constructor" @name.definition.method)
(fallback_receive_definition ["fallback" "receive"] @name.definition.method)
`;
