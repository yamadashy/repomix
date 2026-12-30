import { queryCVariables } from './queryC.js';

// These declarations also occur inside function bodies. Match them only
// at file, namespace or class scope, including a surrounding #if or #ifdef.
const declarations = `[
  (using_declaration) @definition.import.using
  (alias_declaration) @name.definition.type
]`;

export const queryCpp = `
(comment) @comment

${queryCVariables}
; The prototype can continue past its parameters with noexcept or a trailing return type.
(declaration declarator: [(reference_declarator) (qualified_identifier) (function_declarator)] @name.definition.variable)

; Export macros can leave a pointer result with a type_identifier as the function name.
(function_declarator declarator: (type_identifier) @name.definition.export)
; Lambda constraints live on abstract declarators, including inside function bodies.
(template_declaration (requires_clause) @name.definition.constraint)
(function_declarator (requires_clause) @name.definition.constraint)

; A nested definition or specialization can have a qualified or template name.
(struct_specifier name: (_) @name.definition.class body:(_)) @definition.class

(union_specifier name: (_) @name.definition.class body:(_)) @definition.class

(function_declarator declarator: (identifier) @name.definition.function) @definition.function

(function_declarator declarator: (field_identifier) @name.definition.function) @definition.function

; A qualified declarator may nest several scopes before the operator or destructor.
(function_declarator declarator: (qualified_identifier) @name.definition.method) @definition.method
(function_declarator declarator: [(destructor_name) (operator_name)] @name.definition.method)
(operator_cast) @name.definition.method

(type_definition declarator: (type_identifier) @name.definition.type) @definition.type

(enum_specifier name: (type_identifier) @name.definition.type) @definition.type
(enum_specifier name: (qualified_identifier) @name.definition.type body:(_))
(enumerator) @name.definition.member

(class_specifier name: (type_identifier) @name.definition.class) @definition.class
(class_specifier name: [(qualified_identifier) (template_type)] @name.definition.class body:(_))

(type_definition "typedef" @name.definition.type) @definition.type

(preproc_include) @definition.import

(preproc_def name: (identifier) @name.definition.macro) @definition.macro

(preproc_function_def name: (identifier) @name.definition.macro) @definition.macro

(namespace_definition "namespace" @name.definition.module)
(template_declaration "template" @name.definition.template parameters: (_) @name.definition.template)
(concept_definition) @name.definition.type
(template_declaration (alias_declaration) @name.definition.type)

${['translation_unit', 'declaration_list', 'field_declaration_list']
  .map(
    (scope) => `(${scope} ${declarations})
(${scope} (preproc_if ${declarations}))
(${scope} (preproc_ifdef ${declarations}))`,
  )
  .join('\n')}

; Conditional branches can be nested arbitrarily. Check their scope in CParseStrategy.
${['preproc_if', 'preproc_ifdef', 'preproc_elif', 'preproc_elifdef', 'preproc_else']
  .map((branch) => `(${branch} [(using_declaration) (alias_declaration)] @name.definition.using)`)
  .join('\n')}
`;
