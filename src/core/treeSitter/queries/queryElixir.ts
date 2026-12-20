// Elixir has no dedicated definition nodes: `defmodule`, `def` and friends are
// all plain calls whose target identifier names the construct. Definitions are
// therefore matched by that identifier, and only the head is captured, so the
// `do ... end` block (or a `do:` keyword on a later line) is left out.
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

; Module, protocol and implementation definitions (e.g. "defmodule MyApp.User do")
(call
  target: (identifier) @_target
  (arguments) @name.definition.module
  (#match? @_target "^(defmodule|defprotocol|defimpl)$"))

; Function, macro and guard heads, including any "when" guard
; (e.g. "def create(attrs) when is_map(attrs) do")
(call
  target: (identifier) @_target
  (arguments
    .
    (_) @name.definition.function)
  (#match? @_target "^(def|defp|defmacro|defmacrop|defguard|defguardp)$"))

; Bodyless definitions that are kept whole: delegations, struct and exception fields
(call
  target: (identifier) @_target
  (#match? @_target "^(defdelegate|defstruct|defexception)$")) @name.definition.struct
`;
