defmodule Example do
  def pattern, do: ~r/foo # bar/ # strip
  def text, do: ~S|# keep| # strip
end
