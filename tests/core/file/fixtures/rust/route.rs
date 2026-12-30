/// Match the root path.
pub fn is_root(path: &str) -> bool {
    /* Also accept /* legacy */ double slash. */
    path == "/" || path == r"//" // alias
}
