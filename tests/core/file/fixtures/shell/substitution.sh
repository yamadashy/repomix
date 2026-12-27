V="$(sed "s/ #.*//" "$f")" # strip
cat <<FIRST <<'SECOND'
# first body
FIRST
# second body
SECOND
echo done # strip
