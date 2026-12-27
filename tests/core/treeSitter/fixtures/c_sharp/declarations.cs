using Text =
    System.String;
namespace Example
    .Api;

public record Point(
    int X, int Y);
public record struct Size(
    int Width, int Height);
public delegate void Notify(
    Text message);
public enum Status :
    byte {
    Ready =
        1
}

public struct Value :
    IValue {
    public Value(
        int x) {
        using var stream = Open();
    }
    public static Value operator +(
        Value a, Value b) {
        return a;
    }
    public static implicit operator int(
        Value value) {
        return 0;
    }
    public int this[
        int index] {
        get => index;
    }
    public event Notify
        Changed;
    public event
        Notify
        Updated {
        add { }
        remove { }
    }
}

class Owner {
    public event Notify Sent = message => {
        System.Console.WriteLine(message);
    };

    ~Owner(
    ) {
        Release();
    }
}
