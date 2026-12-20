# Test helper script
Mix.install([:jason])

import ExUnit.CaptureLog

defmodule MyApp.UserTest do
  use ExUnit.Case, async: true
  alias MyApp.Accounts.User

  setup do
    {:ok, user: %User{name: "a"}}
  end

  test "creates a user", %{user: user} do
    assert user.name == "a"
  end

  defp build(attrs) do
    struct(User, attrs)
  end
end
