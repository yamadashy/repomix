#[derive(Debug)]
enum Message<T> {
    End,
    Pair(
        T,
        T,
    ),
    Record {
        #[allow(dead_code)]
        id: u32,
    },
}

mod api {
    pub const LIMIT: usize = 3;
    static TABLE: [u8; 3] = [
        11, 22, 33,
    ];
    extern "C" {
        static mut FLAG: u8;
        fn run();
    }
}

trait Reader {
    type Item: Clone;
    const SIZE: usize;
}

unsafe impl<'a, T>
    crate::Reader for Wrapper<'a, T>
where
    T: Clone,
{
    type Item =
        T;
    const SIZE: usize = 1;
    fn read(&self) {
        const LOCAL: usize = 0;
        static TEMP: u8 = 0;
        enum Local {
            Hidden,
        }
        impl<T> LocalTrait<T> for Local {}
        work();
    }
}

impl<T> Wrapper<T> {
    const TEXT: &str = "start
hidden text";
}
impl std::fmt::Debug for Wrapper<u8> {}
enum Mode {
    Read = 1,
    Write = {
        const INTERNAL: isize = 1;
        INTERNAL + 1
    },
    Both =
        3,
}

unsafe extern "C" {
    static X: i32;
    fn f();
}

unsafe extern "C" {
    static A: i32;
    static B: i32;
    static C: i32;
}

unsafe extern "C" {
    fn only_function();
}
