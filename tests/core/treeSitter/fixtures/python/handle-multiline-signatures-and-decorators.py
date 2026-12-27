@app.get(
    "/users",  # decorator comment
    response_model=User,
)
async def multi_line_func(
    user_id: str,  # header comment
    include_meta: bool = False,
) -> dict[str, str]:
    # body comment
    return {"id": user_id}


def after_decorated():
    return 1


def literal_colon(key: str) -> Literal["a:b"]:
    return "a:b"


@wrap(
    enabled=True,
)
def wrapped_single_line():
    pass


@wrap(
    enabled=True,
)
class WrappedClass:
    pass


@dec1
# comment between decorators
@dec2
def decorated_with_comment():
    pass


@dec
def decorated_trailing():  # trailing
    pass


def multiline_trailing(
    x: int,
):  # trailing on closing paren
    return x


@dataclass
class InlinePoint:
    x: int = 0


@dataclass
class InlineSingleLinePoint: x: int = 0  # point


class MultiLineClass(
    BaseA,
    BaseB,
):
    def method(
        self,
        a: int,
        b: int,
    ) -> int:
        return a + b


@app.post(
    "/items",
    response_model=Item,
)
def create(a: int) -> Item:
    return Item()


def pep695[T](x: T) -> T:
    return x


class Box[T]:
    @classmethod
    @cached
    def build[
        U,
    ](cls, value: U) -> Box[U]:
        pass


def spaced(x) :
    def nested(value="):") -> tuple[
        int,
        str,
    ]:
        pass


def inline(
    value,
): x: int = 1


@wrap
def assigned(): a = (
    1 + 2
)


@wrap
def documented(): """hello
world"""  # docs


def f(): """first
end"""; """second
tail"""


def f(): 0,"""a
b"""


def h(x):  # note:
    pass


class C:  # note:
    pass


def e(x="😀"):  # 😀:
    pass
