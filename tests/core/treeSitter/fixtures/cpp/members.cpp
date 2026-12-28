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
