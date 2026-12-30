<?php
const LIMIT = 12;
enum Status {
    case Active;
}
enum Code: string {
    #[Label('ok')]
    case Success = 'ok';
    public const DEFAULT_CODE = self::Success;
}
interface Options {
    const FLAG = true;
}
trait Defaults {
    protected const VALUE = 42;
}
class Client {
    use Defaults;
    use First, Second {
        First::run insteadof Second;
        Second::run as backup;
    }
    #[Label('table')]
    final public const array TABLE = [
        'secret' => 42,
    ];
    private const A = 1,
        B = 2;
    public function run() {
        echo 'hidden';
    }
}
