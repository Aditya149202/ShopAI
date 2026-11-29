from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.product import Product


SEED_PRODUCTS = [
    ("Wireless Headphones", "Electronics", "Comfortable over-ear headphones with clear wireless sound.", "79.99"),
    ("Smart Watch", "Electronics", "A fitness-focused smartwatch with notifications and activity tracking.", "129.99"),
    ("Bluetooth Speaker", "Electronics", "Portable speaker with balanced sound and rechargeable battery.", "49.99"),
    ("Yoga Mat", "Fitness", "Cushioned non-slip mat for yoga, stretching and daily workouts.", "34.99"),
    ("Resistance Bands", "Fitness", "Set of durable bands for strength and mobility training.", "24.99"),
    ("Water Bottle", "Fitness", "Insulated reusable bottle that keeps drinks cold.", "19.99"),
    ("Everyday Backpack", "Bags", "Lightweight backpack with padded compartments and room for essentials.", "59.99"),
    ("Travel Duffel", "Bags", "Spacious duffel bag with a durable base and comfortable straps.", "44.99"),
    ("Canvas Tote", "Bags", "Reusable canvas tote with reinforced handles and an inner pocket.", "29.99"),
    ("Classic Sunglasses", "Accessories", "Timeless sunglasses with UV protection and a lightweight frame.", "39.99"),
    ("Leather Wallet", "Accessories", "Slim leather wallet with organized card and cash slots.", "35.99"),
    ("Minimal Watch", "Accessories", "Clean everyday watch with a simple dial and adjustable strap.", "69.99"),
    ("Desk Lamp", "Home", "Adjustable desk lamp with warm LED light and compact base.", "42.99"),
    ("Ceramic Mug Set", "Home", "Set of two glazed ceramic mugs for coffee or tea.", "27.99"),
    ("Table Plant Pot", "Home", "Modern small planter for desks, shelves and windowsills.", "22.99"),
    ("Cotton T-Shirt", "Fashion", "Soft breathable cotton T-shirt for everyday wear.", "18.99"),
    ("Lightweight Jacket", "Fashion", "Versatile casual jacket with a comfortable regular fit.", "64.99"),
    ("Classic Denim Jeans", "Fashion", "Straight-leg denim jeans with durable stitching.", "54.99"),
    ("Running Shoes", "Footwear", "Lightweight running shoes with cushioned support.", "89.99"),
    ("Casual Sneakers", "Footwear", "Comfortable everyday sneakers with a flexible sole.", "74.99"),
    ("Slip-On Sandals", "Footwear", "Easy-wear sandals with a padded footbed.", "31.99"),
]


def seed_products(db: Session) -> None:
    existing_product = db.scalar(select(Product).limit(1))
    if existing_product is not None:
        return

    for name, category, description, price in SEED_PRODUCTS:
        slug = name.lower().replace(" ", "-")
        db.add(
            Product(
                Name=name,
                Category=category,
                Description=description,
                Price=price,
                ImageUrl=f"https://picsum.photos/seed/{slug}/400/300",
            )
        )

    db.commit()
