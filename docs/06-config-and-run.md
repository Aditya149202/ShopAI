# ShopAI: Configuration and Run Instructions

## Environment variables

Create `backend/.env.example` with these variables and read them in `app/config.py`. The real `.env` is never committed.

| Variable | Example value | Purpose |
|---|---|---|
| DATABASE_URL | `mssql+pyodbc://@LAPTOP-824R819N/ShopAI?driver=ODBC+Driver+17+for+SQL+Server&trusted_connection=yes` | SQL Server connection string. For Windows authentication use Trusted_Connection=yes and omit user and password. |
| AI_GATEWAY_BASE_URL | `https://openai.gwnerative.engine.{my_company_name}/{version}.com` (version v1) | Company AI gateway base URL. Confirm the exact value with your gateway documentation. |
| AI_GATEWAY_API_KEY | `{your gateway key}` | Gateway credential. Backend only. |
| AI_MODEL | `gpt-4o-mini` | Model name sent to the gateway. |
| AI_TIMEOUT_SECONDS | `20` | Timeout for gateway calls. |
| JWT_SECRET_KEY | `{long random string, at least 32 characters}` | Secret used to sign and verify JWTs (HS256). Backend only. |
| JWT_ALGORITHM | `HS256` | Signing algorithm. Keep as HS256. |
| JWT_EXPIRE_MINUTES | `60` | Access token lifetime in minutes. |
| CORS_ORIGINS | `http://localhost:4200` | Allowed frontend origins, comma separated. |

Frontend: `src/environments/environment.ts` contains only `apiUrl: 'http://localhost:8000/api'`. No secrets belong in the frontend.

## Prerequisites

- Python 3.11 or newer, Node.js (current LTS) and Angular CLI (`npm install -g @angular/cli`)
- SQL Server reachable from your machine, and Microsoft ODBC Driver 18 for SQL Server installed
- An empty database named `ShopAI` created manually (for example with SQL Server Management Studio)

## Backend

1. Go to the `backend` folder and create and activate a virtual environment.
2. Install packages: fastapi, uvicorn[standard], sqlalchemy, pyodbc, pydantic, pydantic-settings, email-validator, httpx, bcrypt, PyJWT (listed in `requirements.txt`) with `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env` and fill in the values. Generate the JWT secret with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
4. Start the server with `uvicorn app.main:app --reload --port 8000`. Tables are created and products seeded on first start.
5. Open `http://localhost:8000/docs` to see Swagger.

## Frontend

1. Create the project with `ng new shopai-frontend --routing --style=css`, then `ng generate environments`.
2. Install dependencies with `npm install` and start with `ng serve`.
3. Open `http://localhost:4200`.
