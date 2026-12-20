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
