library routes;
part 'routes.g.dart';

const routes = [
  '/details',
];
final active = true;
final enabled =
    active;
late String current;
(int, int) point = (1, 2);
var visits = 0, retries = 1;

enum Route {
  home('/'),
  details(
    '/details',
  );

  const Route(this.path);
  final String path;

  String label() {
    final local = path;
    return local;
  }
}

extension on Route {
  bool get isHome => this == Route.home;
}

extension type RouteId(int value) {
  int next() => value + 1;
}

abstract class Index {
  external int size;
  int operator [](int i);
}
