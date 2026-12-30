record Point(
    int x, int y) {
  public
  Point {
    if (x < 0) throw new IllegalArgumentException();
  }
}

enum Color
    implements Printable {
  RED(
      1) {
    public void print() {
      System.out.println("red");
    }
  };
  Color(int code) {
    record Local(int n) {}
    enum Hidden { VALUE }
  }
}

@interface
Label {
  String value()
      default "example";
}
