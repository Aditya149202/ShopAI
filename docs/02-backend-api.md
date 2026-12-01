# ShopAI: Backend Structure, API and Business Rules

Used in Phases 1 to 4. Authentication details are in `03-auth.md`, AI details in `04-ai.md`.

## Folder structure (backend/)

- `app/main.py`: creates the FastAPI app, CORS, exception handlers, includes routers, runs table creation and seeding at startup
- `app/config.py`: pydantic-settings class that reads all environment variables
- `app/database.py`: SQLAlchemy engine, session factory, `get_db` dependency
- `app/dependencies.py`: `get_current_user` dependency that validates the Authorization header
- `app/seed_data.py`: seed products and the seeding function
- `app/models/`: SQLAlchemy entities: `user.py`, `product.py`, `order.py` (Order and OrderItem)
- `app/schemas/`: Pydantic request and response models: `auth.py`, `product.py`, `order.py`, `chat.py`
- `app/routers/`: `auth_router.py`, `product_router.py`, `order_router.py`, `chat_router.py`
- `app/services/`: `auth_service.py`, `product_service.py`, `order_service.py`, `ai_chat_service.py`, `ai_gateway_client.py`, `prompts.py`
- `requirements.txt` and `.env.example` at the backend root

## Service responsibilities

- **Authentication Service:** register users, validate credentials, create the JWT, extract the user from a token
- **Product Service:** list all products, list by category, get one product
- **Order Service:** create orders, list a user's orders, cancel orders, update status
- **AI Chat Service:** build context, choose the prompt, call the gateway, interpret the reply, run validated cancellations, return the fallback on failure
- **AI Gateway Client:** the only class that makes HTTP calls to the AI gateway
- Routers stay thin: they validate input, call a service and return the response. Business rules live in services.

## API endpoints

| Method | Path | Auth | Purpose | Code |
|---|---|---|---|---|
| POST | /api/auth/register | No | Register a new user (name, email, password) | 201 |
| POST | /api/auth/login | No | Validate credentials, return token and user details | 200 |
| GET | /api/auth/me | Yes | Return the logged-in user's details (used to test tokens and restore the session after a page refresh) | 200 |
| GET | /api/products | No | List all products; optional `category` query parameter | 200 |
| GET | /api/products/{id} | No | Get one product for the detail page | 200 |
| POST | /api/order | Yes | Place an order from cart items, shipping address and payment method | 201 |
| GET | /api/order | Yes | List the logged-in user's orders with items | 200 |
| PATCH | /api/order/{id}/cancel | Yes | Cancel a Pending order that belongs to the user | 200 |
| POST | /api/chat | Yes | Send a chat message to the AI assistant | 200 |

`GET /api/products/{id}` is added because the product detail page needs it; the original LLD lists the page but only one products endpoint.

## Business rules

- **Placing an order:** validate each product id and quantity, load prices from the database, calculate the total, create the Order with status Pending and its OrderItems in one transaction, return the order.
- **Order request body:** `items` (list of `product_id` and `quantity`, quantity 1 to 100, repeated products are merged), `shipping_address` (text) and `payment_method` (exactly one of: Cash on Delivery, Credit/Debit Card (demo), UPI (demo)). Prices and totals are never accepted from the client.
- **Order response:** `id`, `total_amount`, `shipping_address`, `payment_method`, `status`, `order_date` (UTC with a trailing Z) and `items` (`id`, `product_id`, `product_name`, `quantity`, `price`). An unknown product id returns 400.
- **Cancelling an order:** allowed only when the order belongs to the user and its status is Pending. Cancelled or Confirmed orders return 400. An order owned by another user returns 403. A missing order returns 404.
- **Registering:** reject a duplicate email with 400. Validate name, email format and a minimum password length of 8.
- **Payment methods accepted:** Cash on Delivery, Credit/Debit Card (demo), UPI (demo). No real payment processing.

## Status codes and errors

- Use 200, 201, 400, 401, 403, 404 and 500 consistently.
- Convert FastAPI validation errors to 400.
- Every error response has the same shape: `{"detail": "human readable message"}`.
- A global handler converts unexpected exceptions to a 500 response without exposing stack traces.

## CORS and Swagger

- CORS allows the origins in `CORS_ORIGINS` (default `http://localhost:4200`).
- Swagger UI is available at `/docs`.
