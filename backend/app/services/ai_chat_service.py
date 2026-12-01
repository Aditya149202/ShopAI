import json
import logging
import re
from datetime import timezone

import httpx
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order import Order
from app.models.product import Product
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.ai_gateway_client import AIGatewayClient
from app.services.order_service import OrderService
from app.services.prompts import SYSTEM_PROMPT, select_prompt


logger = logging.getLogger(__name__)

FALLBACK_MESSAGE = (
    "I am currently unable to connect to the AI service, but I can still help with "
    "product information, cart guidance and checkout support. Please try again in a moment."
)


class AIChatService:
    def __init__(
        self,
        gateway_client: AIGatewayClient | None = None,
        order_service: OrderService | None = None,
    ) -> None:
        self.gateway_client = gateway_client or AIGatewayClient()
        self.order_service = order_service or OrderService()

    @staticmethod
    def _build_context(
        db: Session,
        user: User,
        product_ids: list[int] | None,
    ) -> str:
        products = db.scalars(select(Product).order_by(Product.Id)).all()
        orders = db.scalars(
            select(Order)
            .where(Order.UserId == user.Id)
            .options(selectinload(Order.items))
            .order_by(Order.OrderDate.desc(), Order.Id.desc())
        ).unique().all()

        product_context = [
            {
                "id": product.Id,
                "name": product.Name,
                "category": product.Category,
                "price": str(product.Price),
                "description": product.Description[:200],
            }
            for product in products
        ]
        order_context = [
            {
                "id": order.Id,
                "status": order.Status,
                "date": order.OrderDate.replace(tzinfo=timezone.utc).isoformat(),
                "total": str(order.TotalAmount),
                "items": [
                    {
                        "product_name": item.ProductName,
                        "quantity": item.Quantity,
                        "price": str(item.Price),
                    }
                    for item in order.items
                ],
            }
            for order in orders
        ]
        return json.dumps(
            {
                "products": product_context,
                "orders": order_context,
                "selected_product_ids": product_ids or [],
            },
            ensure_ascii=True,
        )

    @staticmethod
    def _status_code(error: Exception) -> int | None:
        if isinstance(error, httpx.HTTPStatusError):
            return error.response.status_code
        return None

    @staticmethod
    def _parse_cancellation(reply: str) -> tuple[bool, int | None]:
        candidate = reply.strip()
        fenced = re.fullmatch(
            r"```(?:json)?\s*(.*?)\s*```",
            candidate,
            re.DOTALL | re.IGNORECASE,
        )
        if fenced:
            candidate = fenced.group(1).strip()
        try:
            payload = json.loads(candidate)
        except json.JSONDecodeError:
            return False, None
        if not isinstance(payload, dict) or payload.get("action") != "cancel_order":
            return False, None
        order_id = payload.get("order_id")
        if type(order_id) is not int or order_id <= 0:
            return True, None
        return True, order_id

    def _handle_cancellation(
        self,
        db: Session,
        user: User,
        reply: str,
    ) -> ChatResponse:
        is_cancellation, order_id = self._parse_cancellation(reply)
        if not is_cancellation:
            return ChatResponse(reply=reply)
        if order_id is None:
            return ChatResponse(reply="Which order would you like me to cancel?")

        try:
            self.order_service.cancel_order(db, user, order_id)
        except HTTPException as error:
            return ChatResponse(reply=error.detail)
        return ChatResponse(
            reply=f"Order #{order_id} has been cancelled.",
            action="cancel_order",
            order_id=order_id,
        )

    def chat(self, db: Session, user: User, request: ChatRequest) -> ChatResponse:
        if not self.gateway_client.is_configured:
            logger.warning(
                "AI gateway unavailable error_type=ConfigurationError status_code=none"
            )
            return ChatResponse(reply=FALLBACK_MESSAGE, used_fallback=True)

        context = self._build_context(db, user, request.product_ids)
        prompt = select_prompt(request.mode, request.message)
        system_message = f"{SYSTEM_PROMPT}\n\n{prompt}\n\nProvided context (JSON): {context}"
        messages = [{"role": "system", "content": system_message}]
        messages.extend(
            {"role": item.role, "content": item.content}
            for item in request.history[-6:]
        )
        messages.append({"role": "user", "content": request.message})

        try:
            reply = self.gateway_client.get_chat_completion(messages)
        except (httpx.HTTPError, ValueError, RuntimeError) as error:
            logger.warning(
                "AI gateway unavailable error_type=%s status_code=%s",
                type(error).__name__,
                self._status_code(error) or "none",
            )
            return ChatResponse(reply=FALLBACK_MESSAGE, used_fallback=True)

        return self._handle_cancellation(db, user, reply)
