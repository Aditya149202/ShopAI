from datetime import timezone
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.models import Order, OrderItem, Product, User
from app.schemas.order import OrderCreate, OrderItemResponse, OrderResponse

STATUS_PENDING = "Pending"
STATUS_CANCELLED = "Cancelled"
MAX_QUANTITY_PER_PRODUCT = 100


def to_order_response(order: Order) -> OrderResponse:
    items = sorted(order.items, key=lambda item: item.Id)
    return OrderResponse(
        id=order.Id,
        total_amount=float(order.TotalAmount),
        shipping_address=order.ShippingAddress,
        payment_method=order.PaymentMethod,
        status=order.Status,
        # The database stores UTC without a timezone. Mark it as UTC so the
        # browser converts it to the user's local time correctly.
        order_date=order.OrderDate.replace(tzinfo=timezone.utc),
        items=[
            OrderItemResponse(
                id=item.Id,
                product_id=item.ProductId,
                product_name=item.ProductName,
                quantity=item.Quantity,
                price=float(item.Price),
            )
            for item in items
        ],
    )


def place_order(db: Session, user: User, data: OrderCreate) -> OrderResponse:
    # Merge repeated products so each product appears once.
    quantities: dict[int, int] = {}
    for item in data.items:
        quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity
    if any(quantity > MAX_QUANTITY_PER_PRODUCT for quantity in quantities.values()):
        raise HTTPException(
            status_code=400,
            detail=f"Quantity for a product cannot exceed {MAX_QUANTITY_PER_PRODUCT}",
        )

    products = {
        product.Id: product
        for product in db.scalars(select(Product).where(Product.Id.in_(quantities.keys())))
    }
    missing = sorted(set(quantities) - set(products))
    if missing:
        ids = ", ".join(str(product_id) for product_id in missing)
        raise HTTPException(status_code=400, detail=f"Product not found: {ids}")

    # Prices always come from the database, never from the client.
    order = Order(
        UserId=user.Id,
        ShippingAddress=data.shipping_address,
        PaymentMethod=data.payment_method,
        Status=STATUS_PENDING,
    )
    total = Decimal("0.00")
    for product_id, quantity in quantities.items():
        product = products[product_id]
        total += product.Price * quantity
        order.items.append(
            OrderItem(
                ProductId=product.Id,
                ProductName=product.Name,
                Quantity=quantity,
                Price=product.Price,
            )
        )
    order.TotalAmount = total.quantize(Decimal("0.01"))

    # One transaction: the order and all its items are saved together or not at all.
    db.add(order)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise
    db.refresh(order)
    return to_order_response(order)


def list_orders(db: Session, user: User) -> list[OrderResponse]:
    query = (
        select(Order)
        .where(Order.UserId == user.Id)
        .options(selectinload(Order.items))
        .order_by(Order.OrderDate.desc(), Order.Id.desc())
    )
    return [to_order_response(order) for order in db.scalars(query)]


def update_status(db: Session, order: Order, new_status: str) -> None:
    order.Status = new_status
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise
    db.refresh(order)


def cancel_order(db: Session, user: User, order_id: int) -> OrderResponse:
    """Cancel a Pending order owned by the user. Also used by the AI chat in Phase 4."""
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.UserId != user.Id:
        raise HTTPException(status_code=403, detail="You do not have access to this order")
    if order.Status != STATUS_PENDING:
        raise HTTPException(
            status_code=400,
            detail=f"Only Pending orders can be cancelled (this order is {order.Status})",
        )

    update_status(db, order, STATUS_CANCELLED)
    return to_order_response(order)
