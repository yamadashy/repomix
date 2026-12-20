defprotocol MyApp.Sizeable do
  @doc "Returns the size of the data."
  @spec size(t()) :: non_neg_integer()
  def size(data)
end

defimpl MyApp.Sizeable, for: Map do
  def size(map), do: map_size(map)
end

defmodule MyApp.NotFoundError do
  defexception message: "not found", id: nil

  @impl true
  def message(%{id: id}) do
    "not found: #{inspect(id)}"
  end
end

defmodule MyApp.Server do
  use GenServer

  @callback handle(term()) :: :ok | {:error, term()}

  def start_link(opts \\ []) do
    GenServer.start_link(__MODULE__, opts, name: __MODULE__)
  end

  @impl GenServer
  def init(state), do: {:ok, state}

  @impl GenServer
  def handle_call(:get, _from, state) do
    {:reply, state, state}
  end

  def handle_call({:put, value}, _from, _state) do
    {:reply, :ok, value}
  end

  defmodule Nested do
    @moduledoc false
    defstruct id: nil,
              name: nil
  end
end
