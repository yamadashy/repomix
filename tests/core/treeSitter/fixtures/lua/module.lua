-- Module API
local util = require "util"
local Path = require("plenary.path").Path
local pick = require("picker")[choose({ secret = 1 })]
local M = {
  secret = 42,
  run = function(opts)
    return opts
  end,
}
M.options = { enabled = true }

function global(x) return x end
local function helper(
  a, b
)
  local hidden = {}
  return a + b
end

M.foo = function(x, ...)
  return helper(x, ...)
end

function M:method(arg)
  self.value = arg
end

return M
