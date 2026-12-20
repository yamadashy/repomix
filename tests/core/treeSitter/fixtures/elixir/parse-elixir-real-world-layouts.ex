defmodule MyAppWeb.Router do
  use MyAppWeb, :router

  pipeline :browser do
    plug :accepts, ["html"]
    # Sessions are signed, not encrypted
    plug :fetch_session
  end

  scope "/", MyAppWeb do
    pipe_through :browser

    get "/", PageController, :home
    resources "/users", UserController, only: [:index, :show]
  end
end

defmodule MyApp.Blog.Post do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: true}
  schema "posts" do
    field :title, :string
    field :views, :integer, default: 0 # Counted by a background job
    belongs_to :author, MyApp.Accounts.User
    timestamps()
  end

  @doc false
  def changeset(post, attrs) do
    post
    |> cast(attrs, [:title, :views])
    |> validate_required([:title])
  end
end

defmodule MyApp.Blog.PostTest do
  use MyApp.DataCase, async: true

  describe "changeset/2" do
    test "requires a title" do
      refute MyApp.Blog.Post.changeset(%MyApp.Blog.Post{}, %{}).valid?
    end
  end
end

defmodule MyApp.Macros do
  @doc ~S"""
  Defines a getter for each `name`.

      defgetters [:a, :b]
  """
  defmacro defgetters(names) when is_list(names) do
    for name <- names do
      quote do
        def unquote(name)(), do: unquote(name)
      end
    end
  end

  for verb <- [:get, :post] do
    defmacro unquote(verb)(path, plug, opts \\ []) do
      {path, plug, opts}
    end
  end

  @spec fetch(map(), term()) ::
          {:ok, term()}
          | :error
  def fetch(map, key)
      when is_map(map) and
             is_map_key(map, key) do
    {:ok, Map.fetch!(map, key)}
  end
end

defmodule MyAppWeb.ApiRouter do
  use Phoenix.Router
  import Phoenix.LiveView.Router

  scope "/api", MyAppWeb.Api do
    pipe_through :api

    scope "/v1", V1, as: :v1 do
      get "/status", StatusController, :show
    end

    live_session :default, on_mount: MyAppWeb.Auth do
      live "/dashboard", DashboardLive, :index
    end
  end

  if Application.compile_env(:my_app, :dev_routes) do
    scope "/dev" do
      forward "/mailbox", Plug.Swoosh.MailboxPreview
    end
  end
end

defmodule MyApp.Settings do
  use Ecto.Schema

  embedded_schema do
    field :theme, Ecto.Enum,
      values: [:light, :dark],
      default: :light
  end

  Module.register_attribute(__MODULE__, :fields, accumulate: true)
  defoverridable changeset: 2
end

defmodule MyApp.SettingsTest do
  use ExUnit.Case, async: true

  setup_all do
    start_supervised!(MyApp.Repo)
    :ok
  end

  describe "theme" do
    setup [:create_settings]

    test "defaults to light", %{settings: settings} do
      assert settings.theme == :light
      Enum.each([1, 2], fn x -> send(self(), x) end)
    end
  end
end

defmodule MyApp.VersionGatedTest do
  use ExUnit.Case

  describe "preload" do
    if Version.match?(System.version(), ">= 1.15.0") do
      test "inherits the Logger level" do
        assert true
      end
    end
  end
end
