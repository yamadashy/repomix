enum Mode {
  read, write;
  static const defaultMode = Mode.read;
}

extension Labels on Mode {
  static final labels =
      Mode.values.map((value) => value.name).toList();
}
