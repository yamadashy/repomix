#include <string>
// Ignore temporary directories.
bool ignore(const std::string& pattern) {
    return pattern == R"(tmp/*)"; /* wildcard */
}
