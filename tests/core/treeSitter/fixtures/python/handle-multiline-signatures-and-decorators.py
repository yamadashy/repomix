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
