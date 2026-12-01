# ShopAI: Build Phases

Build one phase at a time. Finish a phase, tell me how to test it, then stop and wait. Run the done-when check and commit before starting the next phase.

Always attach `00-overview.md`. The files to attach for each phase are listed below.

## Phase 1: Backend foundation
- **Attach:** `01-database.md`, `02-backend-api.md`, `06-config-and-run.md`
- **Build:** backend folder structure, requirements.txt, .env.example, config.py (reading every variable listed in `06-config-and-run.md`), database.py, SQLAlchemy models for all four tables, startup table creation, product seeding, main.py with CORS and error handlers.
- **Do not build:** routers, services or schemas.
- **Done when:** the server starts, tables appear in SQL Server, 14 or more products are seeded, and /docs opens.

## Phase 2: Auth and products
- **Attach:** `02-backend-api.md`, `03-auth.md`
- **Build:** auth schemas, service and router (register, login, `GET /api/auth/me`), `get_current_user`, product schemas, service and router (list, category filter, by id).
- **Done when:** register, login, products and product by id work in Swagger; `/api/auth/me` returns the user with a valid token and 401 without a token or with a tampered one.

## Phase 3: Orders
- **Attach:** `02-backend-api.md`
- **Build:** order schemas, service and router (place, list, cancel) with all business rules and status codes.
- **Done when:** an order is placed with a server-side total, listed and cancelled; error cases return 400, 403 and 404 correctly.

## Phase 4: AI backend
- **Attach:** `02-backend-api.md`, `04-ai.md`
- **Build:** ai_gateway_client, prompts.py, ai_chat_service (context building, prompt selection, cancellation JSON handling, fallback), chat schemas and router.
- **Done when:** chat returns AI replies with a valid key and the fallback message without one; chat cancellation cancels only valid Pending orders owned by the user.

## Phase 5: Angular foundation
- **Attach:** `05-frontend.md`, `03-auth.md`, `02-backend-api.md`
- **Build:** Angular project, environment, models (matching backend schemas), core services, interceptor, guard, routes, navbar, login and register, home, product list, product detail, product card.
- **Done when:** you can register, log in, browse and view products from the real backend.

## Phase 6: Cart, checkout, orders
- **Attach:** `05-frontend.md`, `02-backend-api.md`
- **Build:** cart service with navbar badge and localStorage, cart page, checkout form, success state, orders page with cancel.
- **Done when:** a full purchase and cancellation works and matches the database.

## Phase 7: AI frontend
- **Attach:** `05-frontend.md`, `04-ai.md`
- **Build:** chat service, floating chatbot widget, AI chat page, recommendations, comparison, prompt demo, how it works.
- **Done when:** chat works on every page; recommendations, comparison and chat cancellation work end to end.

## Phase 8: Polish and verification
- **Attach:** `07-checklist.md`
- **Build:** loading, empty and error states, responsive CSS, a README with run steps. Walk through `07-checklist.md`, list every failing item, then fix them one at a time.
- **Done when:** all checklist items pass.

## Prompt template

Use this shape for every phase:

> Phase {N-1} is done and in the repo. Read the existing code first and reuse its names. Build Phase {N} only, following {attached files}. Do not change files outside what this phase needs. First list the files you will create or change and wait for my OK. When done, tell me the exact commands to test.
