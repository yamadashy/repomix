-- Module that exports a single function
local util = require("util")

return function(opts, ...)
  return util.build(opts, ...)
end
