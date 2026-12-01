from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

# Must match the demo payment methods offered on the checkout page.
PaymentMethod = Literal["Cash on Delivery", "Credit/Debit Card (demo)", "UPI (demo)"]


class OrderItemCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=100)


class OrderCreate(BaseModel):
    items: list[OrderItemCreate] = Field(min_length=1, max_length=50)
    shipping_address: str = Field(min_length=1, max_length=500)
    payment_method: PaymentMethod

    @field_validator("shipping_address")
    @classmethod
    def address_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Shipping address is required")
        return value


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    price: float  # unit price at the time the order was placed


class OrderResponse(BaseModel):
    id: int
    total_amount: float
    shipping_address: str
    payment_method: str
    status: str
    order_date: datetime  # always UTC, serialized with a trailing Z
    items: list[OrderItemResponse]
