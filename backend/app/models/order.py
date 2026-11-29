from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
)
from sqlalchemy.orm import relationship

from app.database import Base


class Order(Base):
    __tablename__ = "Orders"

    Id = Column("Id", Integer, primary_key=True, autoincrement=True)
    UserId = Column("UserId", ForeignKey("Users.Id"), nullable=False)
    TotalAmount = Column("TotalAmount", Numeric(10, 2), nullable=False)
    ShippingAddress = Column("ShippingAddress", String(500), nullable=False)
    PaymentMethod = Column("PaymentMethod", String(30), nullable=False)
    Status = Column("Status", String(20), nullable=False, default="Pending")
    OrderDate = Column(
        "OrderDate",
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
    )

    user = relationship("User", back_populates="orders")
    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    __table_args__ = (
        CheckConstraint("Status IN ('Pending', 'Confirmed', 'Cancelled')", name="ck_orders_status"),
    )


class OrderItem(Base):
    __tablename__ = "OrderItems"

    Id = Column("Id", Integer, primary_key=True, autoincrement=True)
    OrderId = Column(
        "OrderId",
        ForeignKey("Orders.Id", ondelete="CASCADE"),
        nullable=False,
    )
    ProductId = Column("ProductId", ForeignKey("Products.Id"), nullable=False)
    ProductName = Column("ProductName", String(150), nullable=False)
    Quantity = Column("Quantity", Integer, nullable=False)
    Price = Column("Price", Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")

    __table_args__ = (
        CheckConstraint("Quantity > 0", name="ck_order_items_quantity"),
        CheckConstraint("Price > 0", name="ck_order_items_price"),
    )
