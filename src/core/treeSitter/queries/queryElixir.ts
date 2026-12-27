// Elixir has no dedicated definition nodes: `defmodule`, `def` and friends are
// all plain calls whose target identifier names the construct. Definitions are
// therefore matched by that identifier, and only the head is captured, so the
// `do ... end` block (or a `do:` keyword on a later line) is left out.

// Definitions and imports that have their own patterns below; the module-body
// declaration rule skips them so a def head is not emitted twice and its body
// (or a later-line "do:") never leaks through the argument list.
const ownPatternTargets =
  '^(def|defp|defmacro|defmacrop|defguard|defguardp|defmodule|defprotocol|defimpl|defdelegate|defstruct|defexception|alias|import|require|use)$';
const moduleTargets = '^(defmodule|defprotocol|defimpl)$';

// DSL blocks whose body declares the module rather than running code: Ecto
// schemas, Phoenix router pipelines and scopes, ExUnit describe.
const dslBlockTargets = '^(schema|embedded_schema|pipeline|scope|live_session|describe)$';

// Embedded in a query string literal, so backslashes are doubled once for
// TypeScript and once for the query parser.
const doKeywordPattern = '(^|[\\\\s,])do:';

// Receiver-less calls directly in a module body are declarations, the same rule
// the Ruby query applies to class bodies (e.g. Ecto "schema", Phoenix "plug",
// ExUnit "test"). The call name and its arguments are kept, a trailing do...end
// block or a "do:" keyword body is not: the argument list is captured whole when
// it has no "do:" (so continuation lines keep their indentation), otherwise
// argument by argument without the "do:" pair (ElixirParseStrategy drops the
// keyword list itself there, as its pairs are captured one by one).
//
// The calls are written as "_" here and in the contexts below: tree-sitter analyzes
// every named parent node when it compiles a query, and with "call" spelled out each
// worker spent ~140 ms on compiling instead of ~25. Only "call" and "access_call"
// (`foo[:key]`) nodes have a "target" field. An access_call has no arguments or
// do_block child, and "!key" excludes it where neither is required.
const declarationCalls = [
  `(_ !key target: (identifier) @name.definition.declaration (#not-match? @name.definition.declaration "${ownPatternTargets}"))`,
  `(_ target: (identifier) @_call (arguments) @name.definition.declaration (#not-match? @_call "${ownPatternTargets}") (#not-match? @name.definition.declaration "${doKeywordPattern}"))`,
  `(_ target: (identifier) @_call (arguments [(_) @name.definition.declaration (keywords (pair key: [(keyword) (quoted_keyword)] @_key) @name.definition.argument)]) (#not-match? @_call "${ownPatternTargets}") (#not-match? @_key "^\\"?do\\"?:"))`,
];

// Calls are declarations directly in a module body or a DSL block at any depth
// (e.g. "field" in "schema", "get" in nested "scope"s, "test" in "describe"), and
// in both branches of an if/unless directly inside either (e.g. dev-only routes,
// version-gated tests). Other blocks such as a test body or "setup do" are executable
// code. DSL blocks are matched wherever they are rather than through nested
// patterns from the module, which keeps the query fast to compile;
// ElixirParseStrategy drops the ones inside function bodies.
// Module and DSL blocks share one pattern per call shape: query compile time grows
// with the number of patterns, so they are not split per context.
const declarationScopeTargets = `^(defmodule|defprotocol|defimpl|${dslBlockTargets.slice(2, -2)})$`;
const declarationContexts = [
  (call: string) =>
    `(_ target: (identifier) @_scope (do_block ${call}) (#match? @_scope "${declarationScopeTargets}"))`,
  (call: string) =>
    `(_ target: (identifier) @_scope (do_block (_ target: (identifier) @_if (do_block [${call} (else_block ${call})]) (#match? @_if "^(if|unless)$"))) (#match? @_scope "${declarationScopeTargets}"))`,
];
const moduleBodyDeclarations = declarationCalls
  .flatMap((call) => declarationContexts.map((context) => context(call)))
  .join('\n\n');

export const queryElixir = `
(comment) @comment

; Module attributes: documentation (@moduledoc, @doc), typespecs (@spec, @type,
; @callback), behaviours and plain module constants. The whole attribute is kept
; so multi-line heredoc docs and typespecs stay intact.
(unary_operator
  operator: "@"
  operand: (call
    target: (identifier))) @name.definition.attribute

; Imports and dependencies
(call
  target: (identifier) @_target
  (#match? @_target "^(alias|import|require|use)$")) @definition.import

; Module, protocol and implementation definitions (e.g. "defmodule MyApp.User do").
; Only the name and a defimpl "for:" target are captured, so a keyword-form
; "do:" body on later lines is left out.
(call
  target: (identifier) @_target
  (arguments
    .
    [
      (_) @name.definition.module
      ((comment)+ . (_) @name.definition.module)
    ])
  (#not-match? @name.definition.module "^#")
  (#match? @_target "^(defmodule|defprotocol|defimpl)$"))

(call
  target: (identifier) @_target
  (arguments
    (keywords
      (pair
        key: (keyword) @_key) @name.definition.module))
  (#eq? @_target "defimpl")
  (#match? @_key "^for:"))

; Function, macro and guard heads, including any "when" guard
; (e.g. "def create(attrs) when is_map(attrs) do"). Comments before the head
; inside "def(...)" are skipped so they are not mistaken for it.
(call
  target: (identifier) @_target
  (arguments
    .
    [
      (_) @name.definition.function
      ((comment)+ . (_) @name.definition.function)
    ])
  (#not-match? @name.definition.function "^#")
  (#match? @_target "^(def|defp|defmacro|defmacrop|defguard|defguardp)$"))

; The keyword itself, for a head written on a later line (e.g. "defp(" then "foo(x)").
; When both start on one row, parseFile keeps the longer head chunk.
(call
  target: (identifier) @name.definition.function
  (arguments)
  (#match? @name.definition.function "^(def|defp|defmacro|defmacrop|defguard|defguardp)$"))

; The module keyword itself, for a name written on a later line (e.g. "defmodule(" then "Foo")
(call
  target: (identifier) @name.definition.module
  (arguments)
  (#match? @name.definition.module "^(defmodule|defprotocol|defimpl)$"))

${moduleBodyDeclarations}

; Bodyless definitions that are kept whole: delegations, struct and exception fields
(call
  target: (identifier) @_target
  (#match? @_target "^(defdelegate|defstruct|defexception)$")) @name.definition.struct
`;
