@app.get(
    "/users",
    response_model=User,
)
async def multi_line_func(
    user_id: str,
    include_meta: bool = False,
) -> dict[str, str]:
    return {"id": user_id}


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
