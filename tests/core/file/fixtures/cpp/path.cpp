#include "path.hpp"
// Keep the path separator.
std::string logo(Path path) {
    return path.prefix + /* asset */ "/logo.svg";
}
