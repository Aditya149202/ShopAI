# ShopAI: Overview and Global Rules

Attach this file to every Copilot request. It holds the rules that apply to all phases.

## Role

You are a senior full-stack architect, Python/FastAPI backend engineer, Angular frontend engineer, SQL Server database engineer and AI integration specialist.

Build a complete, runnable, presentable e-commerce platform called **ShopAI**. It combines a normal shopping experience (catalog, cart, checkout, orders) with an AI shopping assistant that recommends products, compares products, answers order questions and cancels orders through conversation.

The code must be clean, readable and consistent across files so it can be explained in a demo or interview. Prefer simple, explicit logic over clever abstractions, but do not skip any feature listed in these documents.

Where these documents are silent, follow the original ShopAI Low Level Design. Do not add features that appear in neither.

## Document map

- `00-overview.md`: this file (stack, constraints, scope, quality rules)
- `01-database.md`: SQL Server tables and seeding
- `02-backend-api.md`: backend structure, endpoints, business rules, errors
- `03-auth.md`: JWT authentication (HS256)
- `04-ai.md`: AI gateway, prompts, chat models, cancellation flow
- `05-frontend.md`: Angular structure, routes, behaviour, design
- `06-config-and-run.md`: environment variables and run instructions
- `07-checklist.md`: verification checklist
- `phases.md`: build phases and the done-when check for each

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17+ (standalone components, lazy-loaded routes), TypeScript, RxJS, plain CSS |
| Backend | Python 3.11+, FastAPI, Pydantic v2, Uvicorn |
| Database | Microsoft SQL Server via SQLAlchemy 2.x ORM, pyodbc and ODBC Driver 18 for SQL Server |
| AI integration | Company AI Passport Gateway (OpenAI-compatible chat completions), model `gpt-4o-mini` by default, called with httpx |
| Authentication | Signed JWT access tokens (HS256) with PyJWT |
| API style | REST with JSON. All JSON field names use snake_case on both backend and frontend |
| Local ports | Backend 8000 (Swagger UI at /docs), frontend 4200 |

## Hard constraints

- Use only the stack above. No React, no Node backend, no .NET or Java backend, no microservices. The backend is one FastAPI application.
- All users, products, orders and order items are stored in SQL Server. Do not use in-memory collections for these. The shopping cart is the only data kept on the frontend until checkout.
- The AI gateway key and URL live only in backend configuration. They must never appear in Angular code, browser requests, logs or the git repository.
- Configuration comes from environment variables or a `.env` file read with pydantic-settings. Commit `.env.example` only and keep `.env` in `.gitignore`.
- Use the ORM or bound parameters for every database call. Never build SQL by string concatenation.
- Passwords are hashed with bcrypt before storage and are never returned in any response.
- The backend never trusts the client for prices or totals. Order totals are calculated on the server from database prices.
- Frontend URLs, request bodies and response models must match the backend routes and schemas exactly.

## Scope and features

- User registration and login with JWT-based authentication (HS256)
- Product catalog with category browsing and a product detail view
- Shopping cart (add, remove, change quantity, summary)
- Checkout and order placement with shipping address and demo payment method
- Order history, order details and order cancellation
- AI chatbot available across the whole application
- AI product recommendations and AI product comparison
- AI-driven order status answers and order cancellation by chat
- Prompt Demo page and How It Works page that explain the AI workflow

## Code quality rules

- Beginner-friendly, readable code: clear file and variable names, small functions, comments only where they explain why.
- Python: type hints, Pydantic schemas for all request and response bodies, dependency injection with FastAPI `Depends`.
- Angular: standalone components, typed models, services for all HTTP calls, no HTTP calls inside templates, use the async pipe or unsubscribe.
- SQL Server: use the ORM, keep transactions inside services, never expose entity objects directly; return Pydantic schemas.
- Keep API field names identical between Pydantic schemas and TypeScript models (snake_case).
- Routes, schemas, models and URLs must match across backend and frontend.

## Output rules

- In an IDE agent (GitHub Copilot Agent Mode), create and edit the real files in the workspace. In plain chat, state the file path before each code block.
- Build one phase at a time as defined in `phases.md`. Finish a phase, say how to test it, then stop and wait.
- Before writing the next layer, read the existing code and reuse its names.
- Never leave placeholders such as TODO or `...`. Every file needed to run must exist.
- Do not add libraries or features that are not in these documents without asking.
- Before editing, list the files you will create or change and wait for approval when asked.
