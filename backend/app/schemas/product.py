from pydantic import BaseModel


class ProductResponse(BaseModel):
    id: int
    name: str
    category: str
    description: str
    image_url: str | None
    price: float

    model_config = {"from_attributes": True}
