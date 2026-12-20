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

; Bodyless definitions that are kept whole: delegations, struct and exception fields
(call
  target: (identifier) @_target
  (#match? @_target "^(defdelegate|defstruct|defexception)$")) @name.definition.struct
`;
