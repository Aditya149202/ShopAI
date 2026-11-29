from sqlalchemy import CheckConstraint, Column, Index, Integer, Numeric, String

from app.database import Base


class Product(Base):
    __tablename__ = "Products"

    Id = Column("Id", Integer, primary_key=True, autoincrement=True)
    Name = Column("Name", String(150), nullable=False)
    Category = Column("Category", String(50), nullable=False)
    Description = Column("Description", String(1000), nullable=False)
    Price = Column("Price", Numeric(10, 2), nullable=False)
    ImageUrl = Column("ImageUrl", String(500), nullable=True)

    __table_args__ = (
        Index("ix_products_category", "Category"),
        CheckConstraint("Price > 0", name="ck_products_price"),
    )
