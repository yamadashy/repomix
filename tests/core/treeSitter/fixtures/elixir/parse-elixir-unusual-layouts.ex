defmodule Foo,
  do: (
    def bar(x) do
      x + 1
    end
  )

defimpl Size,
  for: Map do
  def size(m), do: map_size(m)
end

defp(
  foo(x)
) do
  x + 1
end

defmodule(
  # A module whose name is on its own line
  Bar
) do
  def(
    # A head after a comment
    baz(x)
  ) do
    x
  end
end

defmodule(
  Qux
) do
  @moduledoc false
end

defmodule MyAppWeb.ConditionalRouter do
  use Phoenix.Router

  if Mix.env() == :dev do
    get "/dev", DevController, :index
  else
    get "/prod", ProdController, :index
  end
end

defmodule MyApp.KeywordBodyTest do
  use ExUnit.Case

  test "works",
    do: (
      assert false
    )

  plug Plug.Static,
    at: "/",
    from: :my_app
end

defmodule MyApp.KeywordEdgeCases do
  test "unicode key", café: 1,
    do: (assert false)

  scope "/",
    as: :admin,
    "host": "example.com",
    do: (
      get "/", PageController, :index
    )

  test "tab before do",
	do: (assert false)
end

defmodule MyApp.ColonInNameTest do
  use ExUnit.Case

  test(
    "HTTP: GET
    returns data",
    do: (
      assert false
    )
  )
end

defmodule MyApp.Runner do
  def run do
    scope "/hidden" do
      execute_runtime(:hidden)
    end
  end
end

defmodule MyApp.KeywordFormRunner do
  def run, do: (
    scope "/" do
      execute_runtime(:hidden_kw)
    end
  )

  test "escaped key", "a\"b": 1,
    do: (
      assert false
    )
end

defmodule MyApp.EscapedNewlineKeyTest do
  test "works", "a\
b": 1,
    do: (
      assert false
    )
end

defmodule MyApp.InterpolatedNameTest do
  test "#{": "}", do: (assert false)

  test(
    "first\
#{": status"} result",
    do: (
      assert false
    )
  )
end
