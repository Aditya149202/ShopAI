from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User
from app.schemas.order import (
    OrderItemResponse,
    OrderResponse,
    PlaceOrderRequest,
)


class OrderService:
    accepted_payment_methods = {
        "Cash on Delivery",
        "Credit/Debit Card (demo)",
        "UPI (demo)",
    }

    @staticmethod
    def _to_item_response(item: OrderItem) -> OrderItemResponse:
        return OrderItemResponse(
            id=item.Id,
            product_id=item.ProductId,
            product_name=item.ProductName,
            quantity=item.Quantity,
            price=float(item.Price),
        )

    @classmethod
    def _to_response(cls, order: Order) -> OrderResponse:
        return OrderResponse(
            id=order.Id,
            user_id=order.UserId,
            total_amount=float(order.TotalAmount),
            shipping_address=order.ShippingAddress,
            payment_method=order.PaymentMethod,
            status=order.Status,
            order_date=order.OrderDate,
            items=[cls._to_item_response(item) for item in order.items],
        )

    def place_order(
        self,
        db: Session,
        user: User,
        request: PlaceOrderRequest,
    ) -> OrderResponse:
        shipping_address = request.shipping_address.strip()
        if not shipping_address:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Shipping address is required",
            )
        if request.payment_method not in self.accepted_payment_methods:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment method",
            )

        quantities: dict[int, int] = {}
        for item in request.items:
            quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity

        order_items: list[tuple[Product, int]] = []
        total = Decimal("0")
        for product_id, quantity in quantities.items():
            product = db.get(Product, product_id)
            if product is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Product {product_id} not found",
                )
            unit_price = Decimal(str(product.Price))
            total += unit_price * quantity
            order_items.append((product, quantity))

        order = Order(
            UserId=user.Id,
            TotalAmount=total,
            ShippingAddress=shipping_address,
            PaymentMethod=request.payment_method,
            Status="Pending",
        )
        db.add(order)
        db.flush()

        for product, quantity in order_items:
            db.add(
                OrderItem(
                    OrderId=order.Id,
                    ProductId=product.Id,
                    ProductName=product.Name,
                    Quantity=quantity,
                    Price=product.Price,
                )
            )

        db.commit()
        db.refresh(order)
        db.refresh(order, attribute_names=["items"])
        return self._to_response(order)

    def list_orders(self, db: Session, user: User) -> list[OrderResponse]:
        orders = db.scalars(
            select(Order)
            .where(Order.UserId == user.Id)
            .order_by(Order.OrderDate.desc(), Order.Id.desc())
        ).unique().all()
        return [self._to_response(order) for order in orders]

    def cancel_order(
        self,
        db: Session,
        user: User,
        order_id: int,
    ) -> OrderResponse:
        order = db.get(Order, order_id)
        if order is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        if order.UserId != user.Id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot cancel another user's order",
            )
        if order.Status != "Pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only Pending orders can be cancelled",
            )

        order.Status = "Cancelled"
        db.commit()
        db.refresh(order)
        db.refresh(order, attribute_names=["items"])
        return self._to_response(order)
