export const queryRust = `
(line_comment) @comment
(block_comment) @comment

(source_file (use_declaration) @definition.import.use)
(declaration_list (use_declaration) @definition.import.use)

; Preserve the simple local uses already included in function bodies.
(block (use_declaration [(scoped_identifier) (identifier)]) @definition.import)

(extern_crate_declaration
  (identifier) @name.reference.module) @definition.import

; ADT definitions

(struct_item
    name: (type_identifier) @name.definition.class) @definition.class

(enum_item
    name: (type_identifier) @name.definition.class) @definition.class

(union_item
    name: (type_identifier) @name.definition.class) @definition.class

; struct and union fields (named fields only, including pub fields)
; The whole declaration is the name capture so multi-line field types are kept
(field_declaration_list
    (field_declaration) @name.definition.field)

; type aliases

(type_item
    name: (type_identifier) @name.definition.class) @definition.class

; method definitions

(declaration_list
    (function_item
        name: (identifier) @name.definition.method)) @definition.method

; function signatures without a body (e.g. trait methods)

(function_signature_item) @name.definition.method

; function definitions

(function_item
    name: (identifier) @name.definition.function) @definition.function

; trait definitions
(trait_item
    name: (type_identifier) @name.definition.interface) @definition.interface

; module definitions
(mod_item
    name: (identifier) @name.definition.module) @definition.module

; macro definitions

(macro_definition
    name: (identifier) @name.definition.macro) @definition.macro

; Start at the keyword so header expansion includes generic parameters and where clauses.
(impl_item . ["unsafe" "impl"] @name.nonlocal)
(foreign_mod_item (extern_modifier) @name.nonlocal)

; The bundled grammar recovers a top-level unsafe extern as a header error
; followed by a block. Only uninitialized statics in that block are foreign.
(source_file
  (ERROR "unsafe" @name (extern_modifier) @name)
  .
  (expression_statement (block (static_item !value)? @name)))

; Named fields are already captured above. Skip standalone field attributes.
(enum_variant name: (identifier) @name.nonlocal)
(enum_variant value: (_) @name.nonlocal)
(enum_variant body: (field_declaration_list ["{" "}"] @name.nonlocal))
(enum_variant body: (ordered_field_declaration_list ["(" ")"] @name.nonlocal))
(enum_variant body: (ordered_field_declaration_list type: (_) @name.nonlocal))

(associated_type) @name.nonlocal
(trait_item body: (declaration_list (type_item) @name.nonlocal))
(impl_item body: (declaration_list (type_item) @name.nonlocal))

; Keep the declaration through the type, without multi-line initializers.
(const_item [(visibility_modifier) "const"] @name.nonlocal)
(const_item name: (identifier) @name.nonlocal type: (_) @name.nonlocal)
(static_item [(visibility_modifier) "static" (mutable_specifier)] @name.nonlocal)
(static_item name: (identifier) @name.nonlocal type: (_) @name.nonlocal)

; Preserve simple implementations already shown inside blocks.
(impl_item
    trait: (type_identifier) @name.reference.implementation) @reference.implementation

(impl_item
    type: (type_identifier) @name.reference.implementation
    !trait) @reference.implementation
`;
