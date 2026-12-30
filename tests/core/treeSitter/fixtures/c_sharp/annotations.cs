[assembly: Visible]
[Api] [Route("cats")]
[Roles(
    "admin"
)]
class Cats {
    [Fact] public void Run() {
        [Local]
        void Nested() {}
    }
    [Key]
    public int Id { get; set; }
}
[Data]
record Cat(
    [property: Key] int Id);
enum State {
    [Value(
        "ok"
    )]
    Ready
}
