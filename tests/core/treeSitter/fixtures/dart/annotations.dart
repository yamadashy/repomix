@immutable
@Tag(
  'cats'
)
class Cat {
  @key final int id;
  @override
  String toString() {
    @local
    void inner() {}
    return 'cat';
  }
}
@visibleForTesting
void run() {}
@top
final String label = 'cat';
@model
extension type Id(int id) {
  @member
  int get value => id;
}
