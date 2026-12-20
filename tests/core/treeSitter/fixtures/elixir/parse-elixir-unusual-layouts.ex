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
