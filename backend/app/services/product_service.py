from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductResponse


class ProductService:
    @staticmethod
    def _to_response(product: Product) -> ProductResponse:
        return ProductResponse(
            id=product.Id,
            name=product.Name,
            category=product.Category,
            description=product.Description,
            image_url=product.ImageUrl,
            price=float(product.Price),
        )

    def list_products(self, db: Session, category: str | None) -> list[ProductResponse]:
        statement = select(Product)
        if category:
            statement = statement.where(Product.Category == category)
        products = db.scalars(statement.order_by(Product.Id)).all()
        return [self._to_response(product) for product in products]

    def get_product(self, db: Session, product_id: int) -> ProductResponse:
        product = db.get(Product, product_id)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found",
            )
        return self._to_response(product)
