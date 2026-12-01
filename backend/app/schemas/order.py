from datetime import datetime

from pydantic import BaseModel, Field


class OrderItemRequest(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class PlaceOrderRequest(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)
    shipping_address: str = Field(min_length=1, max_length=500)
    payment_method: str = Field(min_length=1, max_length=30)


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    price: float

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    shipping_address: str
    payment_method: str
    status: str
    order_date: datetime
    items: list[OrderItemResponse]

    model_config = {"from_attributes": True}
