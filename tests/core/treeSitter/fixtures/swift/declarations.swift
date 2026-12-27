import Foundation

extension Array
    where Element: Equatable {
    typealias Pair =
        (Element, Element)
    func check() {
        typealias Local = Int
    }
}

protocol Container {
    associatedtype Item:
        Equatable
}

enum Choice {
    case pair(
        Int, Int)
}

infix operator +++:
    AdditionPrecedence

func +++(
    lhs: Int, rhs: Int) -> Int {
    return lhs + rhs
}

struct Key: Equatable {
    static func ==(
        lhs: Key, rhs: Key) -> Bool {
        return true
    }
}
