from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.product import ProductResponse
from app.services.product_service import ProductService


router = APIRouter(prefix="/api/products", tags=["products"])
product_service = ProductService()


@router.get("", response_model=list[ProductResponse])
def list_products(
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ProductResponse]:
    return product_service.list_products(db, category)


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> ProductResponse:
    return product_service.get_product(db, product_id)
