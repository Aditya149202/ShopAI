from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Product
from app.schemas.product import ProductResponse


def to_product_response(product: Product) -> ProductResponse:
    return ProductResponse(
        id=product.Id,
        name=product.Name,
        category=product.Category,
        description=product.Description,
        price=float(product.Price),
        image_url=product.ImageUrl,
    )


def list_products(db: Session, category: str | None = None) -> list[ProductResponse]:
    query = select(Product).order_by(Product.Id)
    if category and category.strip():
        query = query.where(func.lower(Product.Category) == category.strip().lower())
    return [to_product_response(product) for product in db.scalars(query)]


def get_product(db: Session, product_id: int) -> ProductResponse:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return to_product_response(product)
