# ShopAI: Database Design (SQL Server)

Used in Phase 1. Also read by Phases 2 and 3 for entity names.

## Approach

- SQLAlchemy 2.x ORM models are the source of truth.
- The database `ShopAI` is created manually once. On startup the application calls `Base.metadata.create_all` to create the tables and then runs the seeding function.
- Seeding runs only when the Products table is empty, so restarts never duplicate data.
- Connection string comes from `DATABASE_URL` (see `06-config-and-run.md`).

## Tables

### Users

| Column | Type | Notes |
|---|---|---|
| Id | INT IDENTITY | Primary key |
| Name | NVARCHAR(100) | Required |
| Email | NVARCHAR(255) | Required, stored in lowercase, unique index |
| PasswordHash | NVARCHAR(255) | bcrypt hash, never returned by the API |
| CreatedAt | DATETIME2 | Defaults to current UTC time |

### Products

| Column | Type | Notes |
|---|---|---|
| Id | INT IDENTITY | Primary key |
| Name | NVARCHAR(150) | Required |
| Category | NVARCHAR(50) | Required, indexed. One product belongs to exactly one category |
| Description | NVARCHAR(1000) | Required |
| Price | DECIMAL(10,2) | Required, greater than 0 |
| ImageUrl | NVARCHAR(500) | Placeholder image URL |

### Orders

| Column | Type | Notes |
|---|---|---|
| Id | INT IDENTITY | Primary key |
| UserId | INT | Foreign key to Users |
| TotalAmount | DECIMAL(10,2) | Calculated on the server |
| ShippingAddress | NVARCHAR(500) | One combined address string |
| PaymentMethod | NVARCHAR(30) | Demo payment method name |
| Status | NVARCHAR(20) | CHECK in (Pending, Confirmed, Cancelled), defaults to Pending |
| OrderDate | DATETIME2 | Defaults to current UTC time |

### OrderItems

| Column | Type | Notes |
|---|---|---|
| Id | INT IDENTITY | Primary key |
| OrderId | INT | Foreign key to Orders, cascade delete |
| ProductId | INT | Foreign key to Products |
| ProductName | NVARCHAR(150) | Copied at order time |
| Quantity | INT | Greater than 0 |
| Price | DECIMAL(10,2) | Unit price copied at order time |

ProductName and Price are copied when the order is placed so order history stays correct if a product changes later.

## Relationships

- One User has many Orders.
- One Order has many OrderItems.
- One Product can appear in many OrderItems.

## Seed data

- At least 14 products, at least 2 in each category: Electronics, Fitness, Bags, Accessories, Home, Fashion, Footwear.
- Realistic names, short descriptions and sensible prices.
- Use stable placeholder image URLs, for example `https://picsum.photos/seed/{product-slug}/400/300`.

## Frontend-only model

`CartItem` is not a table. It exists only on the frontend: product_id, product_name, quantity, unit_price, total_price.
