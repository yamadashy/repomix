LEVELDB_EXPORT Iterator* NewEmptyIterator();
template <class T>
requires Printable<T>
class Result {
  T result_;
  struct State {
    int attempts;
  };
  int limits[2] = {
    128, 256
  };
  virtual ~Result();
  void reset() {
    int local;
    result_ = {};
  }
};

extern int pending;
namespace packets {
  static const int kMax = 5;
  constexpr char kName[] = "a";
  std::string label = "a";
  const int sizes[] = {
    4096, 8192
  };
  auto callback = [] { return pending; };
  int next() {
    static int local = 1;
    return ++local;
  }
}
