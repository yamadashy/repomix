// A local assignment has an extra variable_declaration wrapper.
const tableAssignment = `(assignment_statement (expression_list . (table_constructor "{" @table)))`;

// Functions defined as named fields of a module table (`M = { run = function(x) ... end }`).
const tableFunctions = `(expression_list (table_constructor
  (field name: (_) value: (function_definition parameters: (parameters) @field))))`;

export const queryLua = `
(chunk (comment) @comment)
(function_declaration parameters: (parameters) @signature)
(assignment_statement (expression_list . (function_definition parameters: (parameters) @signature)))
; Keep a single binding with the function first, so earlier arguments cannot copy whole tables or callbacks.
(assignment_statement (variable_list . name: (_) . (attribute)? .)
  (expression_list . (function_call arguments: (arguments "(" . (comment)* .
    (function_definition parameters: (parameters) @wrapped))) .))
(chunk (function_call) @call)
((function_call name: (identifier) @require)
 (#eq? @require "require"))

; Module tables, including a table or function returned directly.
(chunk ${tableAssignment})
(chunk (variable_declaration ${tableAssignment}))
(chunk (assignment_statement ${tableFunctions}))
(chunk (variable_declaration (assignment_statement ${tableFunctions})))
(chunk (return_statement ${tableFunctions}))
(chunk (return_statement (expression_list . (function_definition parameters: (parameters) @signature))))

; Neovim plugin specs often return an array of strings or tables with a
; positional plugin name. Keep those names without expanding configuration.
(chunk (return_statement (expression_list (table_constructor "{" @table))))
(chunk (return_statement (expression_list (table_constructor
  (field !name value: [(string) @plugin
    (table_constructor . (field !name value: (string) @plugin))])))))
`;
