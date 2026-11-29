# ShopAI: Angular Frontend

Used in Phases 5, 6 and 7.

## Folder structure (frontend/shopai-frontend/src/app/)

- `core/services/`: `auth.service.ts`, `product.service.ts`, `cart.service.ts`, `order.service.ts`, `chat.service.ts`
- `core/interceptors/auth.interceptor.ts`
- `core/guards/auth.guard.ts`
- `core/models/`: `user.model.ts`, `product.model.ts`, `cart-item.model.ts`, `order.model.ts`, `chat.model.ts`
- `shared/components/`: `navbar`, `product-card`, `chatbot` (floating widget), `order-status-badge`
- `features/auth/`: `login`, `register`
- `features/products/`: `home`, `product-list`, `product-detail`
- `features/cart/`: `cart`, `checkout`
- `features/orders/`: `order-list`
- `features/ai/`: `ai-chat`, `recommendations`, `product-comparison`, `prompt-demo`, `how-it-works`
- `app.routes.ts`, `app.config.ts`, `app.component.ts`
- API base URL in `src/environments/environment.ts`

TypeScript models must match the backend Pydantic schemas exactly, including snake_case field names.

## Routes

| Path | Page | Login required |
|---|---|---|
| / | Home (featured products and category shortcuts) | No |
| /login | Login | No |
| /register | Register | No |
| /products | Product list with category filter | No |
| /products/:id | Product details with Add to Cart | No |
| /cart | Cart with quantity update, remove and summary | No |
| /checkout | Shipping form, payment method, place order | Yes |
| /orders | Order history, details, status, cancel | Yes |
| /ai-chat | Full-page AI chat | Yes |
| /recommendations | Describe needs, get AI recommendations | Yes |
| /compare | Pick 2 to 3 products, get AI comparison | Yes |
| /prompt-demo | Static page showing prompt types and sample prompts | No |
| /how-it-works | Static page explaining the frontend, backend, database and AI flow | No |

Use lazy-loaded routes per feature folder.

## Behaviour

- State is kept in Angular services with RxJS BehaviorSubjects: session and token, cart, chat history. The cart and token are mirrored to localStorage so a page refresh does not lose them.
- The navbar shows the logo, links (Products, Orders, AI Assistant), a cart badge that updates when items are added, and Login/Register or the user name with Logout.
- The floating chatbot button sits at the bottom-right of every page and opens a small popup panel. It shows user messages and AI replies, a loading indicator and an error state. If the user is not logged in it asks them to log in first.
- Checkout uses Angular Reactive Forms with validation: full name, address line, city, postal code, phone and payment method. The frontend joins them into one shipping address string, posts the order, clears the cart and shows a success screen with the order id.
- The Orders page shows each order with status badge, date, items and total, plus a Cancel button for Pending orders only. When the chatbot cancels an order, the Orders page shows the new status on next load.
- Handle loading, empty and error states on every page that calls the API.

## Design requirements

- White background and a clean, minimal layout inspired by Amazon and Flipkart.
- Modern product cards with image, name, category, description, price and an Add to Cart button.
- Simple top navbar, simple responsive layout, white card-based forms.
- No dark theme, no heavy animation.
- Plain, readable CSS with shared styles in `styles.css`; no UI framework is required.
