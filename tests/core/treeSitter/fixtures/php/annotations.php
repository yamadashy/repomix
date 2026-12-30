<?php
#[Entity]
#[Table(
    name: "cats"
)]
class Cat {
    #[Column] public int $id;
    #[Route("/cats")]
    public function list(#[Query] string $name) {
        #[Local]
        function inner() {}
    }
}
#[Api]
function fetch() {}
class User {
    #[Inject]
    public function __construct(#[Id] public int $id) {}
}
