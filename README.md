# ShopAI

ShopAI is an e-commerce demo with product browsing, a shopping cart, checkout,
order history, and an AI shopping assistant. The backend is FastAPI with
SQLAlchemy and SQL Server; the frontend is an Angular standalone application.

## Prerequisites

- Python 3.11 or newer
- Node.js LTS and npm
- SQL Server, Microsoft ODBC Driver 18 for SQL Server, and an empty database
  named `ShopAI`
- A company AI gateway URL and API key to use live AI responses

## Configure the backend

In PowerShell, from the repository root:

```powershell
cd backend
py -3.11 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend\.env` for your machine. Set `DATABASE_URL` to your SQL Server
instance and the `ShopAI` database, and set the gateway and JWT values listed
in `.env.example`. The JWT secret must be a long random value (at least 32
characters); generate one with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Keep `.env` local. Never put the gateway URL, gateway key, or JWT secret in
frontend files, browser requests, or source control. The committed
`backend\.env.example` contains placeholders only.

## Start the backend

With the virtual environment activated and `backend` as the current directory:

```powershell
uvicorn app.main:app --reload --port 8000
```

The application creates its tables and seeds products during startup. Check
the API at <http://localhost:8000/docs>.

## Start the frontend

Open a second PowerShell window at the repository root:

```powershell
cd frontend\shopai-frontend
npm install
npm start
```

Open <http://localhost:4200>. The frontend API URL is configured in
`frontend\shopai-frontend\src\environments\environment.ts` and defaults to
`http://localhost:8000/api`.

## Build checks

Run these from the repository root to check Python syntax and build the
Angular application:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m compileall app
cd ..\frontend\shopai-frontend
npm run build
```

These are build checks, not end-to-end tests. For the full application
verification, start both servers with SQL Server configured and walk through
[`docs/07-checklist.md`](docs/07-checklist.md). AI responses require valid
gateway configuration; the application provides a fallback when the gateway
is unavailable.

## Project documentation

The phase specifications and implementation details are in [`docs/`](docs/).
Start with [`docs/00-overview.md`](docs/00-overview.md) and
[`docs/phases.md`](docs/phases.md).
