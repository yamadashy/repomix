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
