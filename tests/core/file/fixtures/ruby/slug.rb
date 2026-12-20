# Convert a title to a fragment.
def slug(title)
  "##{title.downcase}" # retain spaces
end
