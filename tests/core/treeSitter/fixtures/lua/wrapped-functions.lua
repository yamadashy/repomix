M.x = wrap(function(opts)
  return opts
end)

local run = tools.wrap(
  -- Handler
  function(
    input, ...
  )
    local function hidden() end
    return input
  end
)

do
  M.z = function(a) return a end -- public
  local function inner(b) return b end
end

if enabled then
  function M:open(path) return path end
elseif fallback then
  local read = function() return 1 end
else
  M.open = wrap(function(path) return path end)
end

local value = (function() return 2 end)()
M.config = setup({ secret = true }, function(opts) return opts end)
M.task = setup({ secret = true }):wrap(function(opts) return opts end)
do
  M[function() return 1 end] = function(x) return x end
end
vim.schedule(function()
  do
    local function hidden() end
  end
end)

local runOnce <const> = wrap(function() return 1 end);
local A = {}; A.run = wrap(function(opts) return opts end)
M.start = wrap(function(opts) return opts end); local B = {}
local C = {} do function C.open(path) return path end end
if enabled then local run = wrap(function(x) end); local s = require("s") end

if require("m") then function M.f(x) return x end end
if disabled then
  cancel()
elseif require("alt") then M.run = wrap(function(y) return y end) end

if require("other") then
  function M.other(x) return x end
end

if check(function() return require("hidden") end) then function M.visible(x) return x end end
if require("first")
  and ready then function M.ready(x) return x end end
