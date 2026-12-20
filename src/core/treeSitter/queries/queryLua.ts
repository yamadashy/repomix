// A local assignment has an extra variable_declaration wrapper.
const assignment = `(assignment_statement (expression_list .
  [(function_definition parameters: (parameters) @signature)
   (table_constructor "{" @table)]))`;

// Functions defined as named fields of a module table (`M = { run = function(x) ... end }`).
const tableFunctions = `(expression_list (table_constructor
  (field name: (_) value: (function_definition parameters: (parameters) @field))))`;

export const queryLua = `
(chunk (comment) @comment)
(chunk (function_declaration parameters: (parameters) @signature))
(chunk ${assignment})
(chunk (variable_declaration ${assignment}))
(chunk (function_call) @call)
((function_call name: (identifier) @require)
 (#eq? @require "require"))

; Module tables, including a table or function returned directly.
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
