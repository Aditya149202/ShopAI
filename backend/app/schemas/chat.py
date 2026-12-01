from typing import Literal

from pydantic import BaseModel, Field


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    mode: Literal["general", "recommend", "compare"] = "general"
    product_ids: list[int] | None = None
    history: list[ChatHistoryMessage] = Field(default_factory=list, max_length=6)


class ChatResponse(BaseModel):
    reply: str
    action: Literal["cancel_order"] | None = None
    order_id: int | None = None
    used_fallback: bool = False
