defmodule MyApp.Accounts.User do
  @moduledoc """
  A user of the application.

  Users own posts and can be created with `create/2`.
  """

  use Ecto.Schema
  import Ecto.Changeset
  alias MyApp.{Repo, Post}
  require Logger

  @behaviour MyApp.Owner
  @timeout 5_000

  @type t :: %__MODULE__{
          name: String.t(),
          age: non_neg_integer()
        }

  defstruct [:name, age: 0]

  # Creates a user and logs the result
  @doc "Creates a user from the given attributes."
  @spec create(map(), keyword()) :: {:ok, t()} | {:error, term()}
  def create(attrs, opts \\ []) when is_map(attrs) do
    Logger.info("creating user")
    result = Repo.insert(attrs, opts)
    Enum.each([1, 2], fn x -> IO.puts(x) end)
    result
  end

  def adult?(%__MODULE__{age: age}), do: age >= 18

  defp normalize(
         name,
         opts
       ) do
    name
    |> String.trim()
    |> maybe_downcase(opts)
  end

  defp maybe_downcase(name, opts) do
    if Keyword.get(opts, :downcase, false), do: String.downcase(name), else: name
  end

  defmacro with_user(user, do: block) do
    quote do
      var!(user) = unquote(user)
      unquote(block)
    end
  end

  defguard is_adult(age) when is_integer(age) and age >= 18

  defdelegate count(list), to: Enum
end
