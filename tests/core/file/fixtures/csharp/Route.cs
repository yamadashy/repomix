/// Public route for the guide.
public static class Route {
    public const string Base = @"https://example.org"; // public host
    public static string Guide(int id) => $"{Base}/guide/{id}";
}
