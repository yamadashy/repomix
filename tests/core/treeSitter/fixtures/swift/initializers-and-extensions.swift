enum Choice {
    case first
    init(index: Int) {
        self = .first
    }
    init?(
        raw: String
    ) {
        self = .first
    }
}

extension [String] {
    func joinedText() -> String {
        return joined()
    }
}
extension [String: Int] {}
extension String? {}

final class Protected {
    #if os(Linux)
    private let lock = Lock()
    #else
    #error("Unsupported platform")
    #endif
    init(_ value: Int) {}
}
