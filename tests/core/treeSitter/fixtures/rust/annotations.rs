#![no_std]
#[derive(Debug)]
#[cfg(
    unix
)]
pub struct Cat {
    #[serde(rename = "id")]
    key: usize,
}
#[test] fn run() {
    #[local]
    fn inner() {}
}
impl Cat {
    #[inline]
    fn key(&self) -> usize { self.key }
}
#[api]
trait Service {
    #[must_use]
    fn read(&self) -> usize;
}
fn local_enum() {
    enum Role {
        #[serde(rename = "owner")]
        Owner { id: u32 },
        #[hidden]
        Hidden,
    }
}
struct Pair(
    #[cfg(unix)]
    pub i32, // visible field
    #[cfg(windows)]
    /* note
     */ i32,
);
