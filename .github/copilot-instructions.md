# ShopAI Copilot Instructions

- Project: ShopAI, an AI e-commerce app. Backend is FastAPI (Python 3.11) with SQLAlchemy and SQL Server. Frontend is Angular 17+ with standalone components and plain CSS. The files in `docs/` are the source of truth.
- Do not introduce other frameworks, languages or services. No microservices.
- JSON field names are snake_case everywhere. Keep Pydantic schemas and TypeScript models identical.
- Routers stay thin; business logic goes in services; AI HTTP calls only in `ai_gateway_client.py`.
- Never put secrets in code or in the frontend. Read configuration from environment variables through `config.py`.
- Use the ORM only. Never concatenate SQL strings. Never return entity objects or password hashes from the API.
- Calculate order totals on the server. Validate ownership before reading or cancelling orders.
- Authentication uses JWT with HS256 via PyJWT. Always enforce expiry and the algorithm when decoding. The JWT secret is read from environment variables only.
- Never trust AI output: validate any action the model returns before running it.
- Write simple, readable, typed code with comments only where they explain why. No TODO placeholders.
- Work one phase at a time as defined in `docs/phases.md` and stop after each phase.
