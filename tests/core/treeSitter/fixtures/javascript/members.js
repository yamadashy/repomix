function make() {
  class Inner {
    #value = 1;
    run = a => b => a + b;
    read = function () { return this.#value; };
  }
}
exports.foo = function (a) { return a; };
A.prototype.bar = function bar() { return 1; };
export const a = 1, b = 2;
