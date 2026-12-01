from pydantic import BaseModel


class ProductResponse(BaseModel):
    id: int
    name: str
    category: str
    description: str
    price: float
    image_url: str | None = None
