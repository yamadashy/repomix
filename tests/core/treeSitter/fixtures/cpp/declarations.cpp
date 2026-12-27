namespace
example::api {
enum Mode {
    Fast =
        1
};
using namespace
    std;
template <
    typename T>
concept Number =
    sizeof(T) > 0;

template <Number T>
struct Box {
    using Value =
        T;
    ~Box(
    ) {
        release();
    }
    bool operator==(
        const Box& other) const {
        enum LocalMode {
            Strict,
            Loose
        };
        using Local = int;
        using std::swap;
        return false;
    }
    operator bool(
    ) const {
        return true;
    }
};
}

struct Flags {
    enum class Flag {
        Enabled,
        Disabled
    };
#ifdef WIDE
    using Bits = unsigned long;
#endif
};
