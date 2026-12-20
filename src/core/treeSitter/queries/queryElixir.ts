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
// schemas, Phoenix router pipelines and scopes, ExUnit describe, and module-level
// if/unless around conditional definitions (e.g. dev-only routes).
const structuralBlockPattern = '^(schema|embedded_schema|pipeline|scope|live_session|describe|if|unless)$';
// Nested structural blocks followed (e.g. scope > live_session > live)
const maxStructuralDepth = 3;

// Receiver-less calls directly in a module body are declarations, the same rule
// the Ruby query applies to class bodies (e.g. Ecto "schema", Phoenix "plug",
// ExUnit "test"). The call name and its arguments are kept, a trailing do...end
// block or a "do:" keyword body is not. Inside a structural block (and its
// "else" branch) the calls are declarations too (e.g. "field" in "schema", "get"
// in "scope", "test" in "describe"); other blocks such as a test body or
// "setup do" are executable code.
// Arguments are captured one by one so a "do:" body is skipped
const keywordArgPattern = '^[a-zA-Z_][a-zA-Z0-9_?!]*:';
const declarationCalls = [
  `(call target: (identifier) @name.definition.declaration (#not-match? @name.definition.declaration "${ownPatternTargets}"))`,
  `(call target: (identifier) @_call (arguments (_) @name.definition.declaration) (#not-match? @_call "${ownPatternTargets}") (#not-match? @name.definition.declaration "${keywordArgPattern}"))`,
  `(call target: (identifier) @_call (arguments (keywords (pair key: (keyword) @_key) @name.definition.declaration)) (#not-match? @_call "${ownPatternTargets}") (#not-match? @_key "^do:"))`,
  // The whole argument list when it has no "do:", so continuation lines keep their indentation
  `(call target: (identifier) @_call (arguments) @name.definition.declaration (#not-match? @_call "${ownPatternTargets}") (#not-match? @name.definition.declaration "(^|[ ,\\n])do:"))`,
];
const wrapInStructuralBlocks = (call: string, depth: number): string => {
  if (depth === 0) {
    return call;
  }
  const inner = wrapInStructuralBlocks(call, depth - 1);
  return `(call target: (identifier) @_block${depth} (do_block [${inner} (else_block ${inner})]) (#match? @_block${depth} "${structuralBlockPattern}"))`;
};
const moduleBodyDeclarations = declarationCalls
  .flatMap((call) =>
    Array.from(
      { length: maxStructuralDepth + 1 },
      (_, depth) =>
        `(call target: (identifier) @_module (do_block ${wrapInStructuralBlocks(call, depth)}) (#match? @_module "${moduleTargets}"))`,
    ),
  )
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
