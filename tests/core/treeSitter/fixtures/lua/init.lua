local lazy = require("lazy")
require("settings")
require("lspconfig").lua_ls.setup({
  on_attach = function(client)
    print(client)
  end,
})

vim.keymap.set("n", "<leader>f", function()
  require("telescope.builtin").find_files()
end)

lazy.setup({
  "neovim/nvim-lspconfig",
})

if vim.g.use_extra then
  local extra = require("extra")
  extra.run()
end

register(wrap(function(x) print(x) end))

if ready then
  secret()
elseif require("optional") then
  start()
end

register({ secret = 1 }):start(function() hidden() end)
local _, mod = wrap(function() secret() end), require("mod")
local a, b = require("a"), require("b")
