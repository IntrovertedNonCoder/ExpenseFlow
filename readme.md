# ExpenseFlow

**A personal expense tracking app with a Spring Boot REST API backend and a React frontend.**

ExpenseFlow helps users manage their personal finances by tracking income and expenses across multiple currencies, managing categories, setting monthly budgets, and viewing dashboard charts and monthly CSV reports. It provides secure, user-specific access to financial data through a JWT-authenticated REST API, with a clean multi-page web interface for viewing and managing everything.

The project follows a layered architecture using Spring Boot, Spring Data JPA, and Spring Security on the backend, and React with React Router on the frontend.

## Tech Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming language |
| Spring Boot | Application framework |
| Spring Web MVC | REST API development |
| Spring Data JPA | Database operations |
| Spring Security | Application security |
| JWT | Authentication and authorization |
| PostgreSQL | Relational database |
| Maven | Backend dependency and build management |
| SpringDoc OpenAPI | API documentation |
| React 19 | Frontend UI library |
| Vite | Frontend build tool and dev server |
| React Router | Client-side routing |
| Tailwind CSS | Frontend styling |
| Recharts | Charts (pie and line) on the dashboard |

## Features

### Authentication & Security
- User registration and login.
- JWT-based authentication.
- Protected API endpoints.
- User-specific data access.
- Stateless authentication using Spring Security.
- Session persistence — stays logged in after a page refresh.

### Frontend (React)
- Multi-page interface with React Router:
  - **Dashboard** — summary cards, income/expense pie chart, 12-month trend line chart, recent transactions, and a downloadable monthly CSV report. Month/year pickers let you view any period.
  - **Transactions** — full list with global search, filters, pagination, add/edit/delete, bulk delete via checkboxes, CSV export of the filtered view, and a detail page for each transaction.
  - **Categories** — manage categories in a table view.
  - **Budgets** — set and manage monthly budgets, with per-budget progress bars and over-budget / near-limit warnings.
  - **Gmail** — connect a Google account, sync recent transaction emails, and see import counts; manual Sync plus optional scheduled sync.
- Multi-currency: each transaction stores its own currency code (INR by default, also USD, EUR, GBP, JPY, AED, CAD, AUD, SGD), rendered with locale-aware formatting.
- Responsive layout with a sticky navigation bar and logout.
- Loading and empty states.

### Transaction Management (Backend)
- Create, retrieve, update, and delete transactions.
- Support for income and expense transactions.
- Associate transactions with categories.
- Multi-currency support: each transaction keeps a 3-letter currency code, normalized on write.
- Pagination and sorting.
- Filter transactions by type, category, date range, and keyword.

### Category Management (Backend)
- Create and manage transaction categories.
- Separate income and expense categories.
- Prevent unauthorized access to other users' categories.

### Budget Management (Backend)
- Set monthly budgets for expense categories.
- Track spending against budget limits.
- View budget progress with a status (on track, near limit, exceeded) for each budget.
- Manage budgets independently for each user.

### Gmail Integration (Backend and Frontend)
- OAuth 2.0 connection with Google using the `gmail.readonly` scope only.
- OAuth state validation, encrypted refresh-token storage (AES-GCM), and token refresh.
- Sync recent messages matching a Gmail query (`newer_than:7d` by default), parse amount, currency, date, type, and category hints.
- Deduplicate by Gmail message ID, auto-create/reuse per-user categories "Email Import"/"Email Income", and report scanned/added/skipped/duplicate/error counts.
- Disconnect revokes the token and removes stored imports.

### Dashboard Analytics (Backend)
- Financial summary.
- Category-wise expense breakdown.
- Recent transactions.
- Monthly income/expense trend for a full year.
- Monthly CSV report download.

### Validation & Error Handling
- Request validation.
- Centralized exception handling.
- Appropriate HTTP status codes.
- Resource ownership verification.

## Project Structure

```text
expenseflow/
├── frontend/                 # React + Vite frontend
│   └── src/
│       ├── components/       # Reusable UI (Navbar, TransactionForm, etc.)
│       ├── pages/            # Routed pages (Dashboard, Transactions, TransactionDetail, Categories, Budgets, Login, Register)
│       ├── services/         # API client (api.js)
│       └── utils/            # Shared helpers (currency formatting)
└── src/                      # Spring Boot backend
    └── main/java/com/expenseflow/expenseflow/
        ├── config
        ├── controller
        ├── dto
        ├── exception
        ├── model
        ├── repository
        └── service
```

Each layer has a separate responsibility:

- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Handles database operations.
- **Model:** Defines database entities.
- **DTO:** Manages request and response data.
- **Security:** Handles JWT authentication and authorization.
- **Exception:** Provides centralized error handling.

## Frontend Pages / Routes

| Path | Page | Description |
|---|---|---|
| `/login` | Login | Sign in to an existing account |
| `/register` | Register | Create a new account |
| `/dashboard` | Dashboard | Summary cards, charts, and recent transactions |
| `/transactions` | Transactions | Full transaction list with filters, pagination, and bulk actions |
| `/transactions/:id` | Transaction Detail | Details for a single transaction |
| `/categories` | Categories | Manage categories |
| `/budgets` | Budgets | Manage budgets |
| `/gmail` | Gmail | Connect Gmail, sync transaction emails, view import results |

## API Endpoints

All endpoints except authentication require a valid JWT (except where noted).

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/categories` | Retrieve categories |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/{id}` | Update a category |
| DELETE | `/api/categories/{id}` | Delete a category |
| GET | `/api/transactions` | Retrieve transactions (paginated/filtered) |
| POST | `/api/transactions` | Create a transaction |
| GET | `/api/transactions/{id}` | Retrieve a transaction |
| PUT | `/api/transactions/{id}` | Update a transaction |
| DELETE | `/api/transactions/{id}` | Delete a transaction |
| GET | `/api/budgets` | Retrieve budgets |
| POST | `/api/budgets` | Create a budget |
| PUT | `/api/budgets/{id}` | Update a budget |
| DELETE | `/api/budgets/{id}` | Delete a budget |
| GET | `/api/budgets/progress` | Retrieve budget progress |
| GET | `/api/gmail/status` | Check whether Gmail is connected |
| GET | `/api/gmail/connect` | Start Gmail OAuth (returns the Google consent URL) |
| GET | `/api/gmail/callback` | Google OAuth callback (public) |
| POST | `/api/gmail/sync` | Import matching transaction emails |
| DELETE | `/api/gmail/disconnect` | Revoke tokens and remove stored imports |
| GET | `/api/health` | Health check (public) |
| GET | `/api/dashboard/summary` | Dashboard summary (month/year) |
| GET | `/api/dashboard/category-expenses` | Category-wise expenses |
| GET | `/api/dashboard/recent-transactions` | Recent transactions |
| GET | `/api/dashboard/trend` | Monthly income/expense trend (year) |
| GET | `/api/dashboard/report` | Download the monthly CSV report (month/year) |

## Getting Started

### Prerequisites

- Java 21 or later
- Node.js 18 or later and npm
- Maven (or use the included Maven Wrapper)
- PostgreSQL database

### Configuration

The backend reads configuration from environment variables (or a root `.env` file via `spring.config.import`). For local development, create `.env` in the project root:

```env
DB_URL=jdbc:postgresql://your-host:5432/your-database
DB_USERNAME=your-username
DB_PASSWORD=your-password
JWT_SECRET=<base64-secret-at-least-32-bytes>
CORS_ORIGINS=https://your-frontend-url
```

- `CORS_ORIGINS` — the frontend origin(s) allowed to call the API, comma-separated for multiple. Use the origin only: scheme + host + port, with no path and no trailing slash (e.g. `https://app.example.com`, not `https://app.example.com/`). Leave it unset locally to default to `http://localhost:5173`.
- `.env` is local-only and gitignored. On a deployed host, set these in the host's environment/dashboard instead.

The frontend reads `VITE_API_URL` at **build time**. In local development you can leave it blank so the Vite dev proxy (`/api` -> `http://localhost:8080`) is used. For production, set it to the backend base URL **including `/api` and with no trailing slash** (e.g. `https://api.example.com/api`). Because it is baked into the bundle, changing it requires a rebuild/redeploy.

#### Gmail setup (optional)

Gmail import requires a Google OAuth client. In Google Cloud Console:

1. Create/select a project and enable the **Gmail API**.
2. Configure the OAuth consent screen (External is fine for personal use; add your test user if in Testing).
3. Create an **OAuth client ID** of type **Web application**.
4. Add the authorized redirect URI exactly as the backend will receive it:
   `https://your-backend/api/gmail/callback`
   (for local development: `http://localhost:8080/api/gmail/callback`).
5. Set these backend environment variables:

```env
GMAIL_CLIENT_ID=...
GMAIL_CLIENT_SECRET=...
GMAIL_REDIRECT_URI=https://your-backend/api/gmail/callback
FRONTEND_URL=https://your-frontend-url
```

Optional Gmail settings:

```env
GMAIL_SYNC_QUERY=newer_than:7d
GMAIL_MAX_RESULTS=20
GMAIL_AUTO_SYNC=true
GMAIL_AUTO_SYNC_INTERVAL_MS=21600000
```

- The app requests only the `gmail.readonly` scope and stores refresh tokens encrypted with AES-GCM.
- `FRONTEND_URL` is where the OAuth callback redirects after connect/disconnect (e.g. the Vercel frontend origin, no `/api`).
- Gmail import is manual from the `/gmail` page. The optional scheduled sync uses Spring `@Scheduled`; it only runs reliably on a long-running backend (Render/Fly/Railway with the `Dockerfile`), not on Vercel serverless. On Vercel, use **Sync now**.
- If `/api/gmail/connect` returns 503, the Gmail OAuth environment variables are missing or incomplete on the backend.

### Deploying the frontend and backend separately

The frontend is a static SPA; the backend is a long-running Spring Boot API. Deploy them separately and point each at the other.

#### Backend

Build and run the JAR:

```bash
./mvnw clean package -DskipTests
java -jar target/*.jar
```

Or build a container with the included `Dockerfile` (or `Dockerfile.vercel` for Vercel). Set these environment variables on the host:

```env
DB_URL=...
DB_USERNAME=...
DB_PASSWORD=...
JWT_SECRET=...   # Base64, at least 32 bytes
CORS_ORIGINS=https://frontend-example.com   # no trailing slash; comma-separate multiple
```

`GET /api/health` is public and returns JSON; use it to confirm the backend is up. Some free tiers (for example Render free) sleep after inactivity, so the first request can be slow; use an always-on plan or keep at least one instance alive if that matters.

#### Frontend (Vercel example)

In the Vercel project settings:

- Root Directory: `frontend`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

`frontend/vercel.json` adds an SPA rewrite so direct URLs such as `/gmail` serve the app instead of returning a Vercel 404.

Add an environment variable for Production (and Preview if you test previews):

```
VITE_API_URL=https://your-backend/api
```

Include `/api` and do not add a trailing slash. `VITE_API_URL` is baked into the bundle at build time, so changing it requires a new deployment. If it is unset in production, requests fall back to the relative `/api` path, which hits the frontend and returns 404/HTML instead of JSON.

Then set the backend `CORS_ORIGINS` to the frontend origin (no trailing slash), for example `https://expense-flow-zeta-lilac.vercel.app`, and restart/redeploy the backend.

The frontend dev server uses the Vite proxy (`/api` -> `http://localhost:8080`), so local development needs no CORS setup.

### Verify the deployment

- Backend: `curl https://your-backend/api/health` returns JSON such as `{"status":"Running", ...}`.
- Frontend login: the Network request should go to `https://your-backend/api/auth/login` (single slash) and return JSON containing a `token`.

### Run the Application

Clone the repository:

```bash
git clone <repository-url>
cd expenseflow
```

#### 1. Start the backend

```bash
./mvnw spring-boot:run
```

The API server starts at `http://localhost:8080`.

#### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

Open `http://localhost:5173`, register a new account (or log in), and you'll be taken to the Dashboard.

### API Documentation

Interactive API documentation is available through Swagger UI:

`http://localhost:8080/swagger-ui/index.html`

## Scripts

Frontend (`frontend/`):

- `npm run dev` — start the dev server with hot reload.
- `npm run build` — produce a production build in `dist/`.
- `npm run preview` — preview the production build.
- `npm run lint` — run ESLint.

Backend:

- `./mvnw spring-boot:run` — run the application.
- `./mvnw test` — run the test suite.

## Troubleshooting

- **`JSON.parse: unexpected character...` or an HTML/404 response on login:** the frontend is not calling the backend. Check that `VITE_API_URL` is set for the frontend environment, includes `/api`, and has no trailing slash, then redeploy (it is build-time).
- **Request path is `/api//auth/login` (double slash):** `VITE_API_URL` has a trailing slash. Remove it and redeploy.
- **Request goes to the frontend `...vercel.app` host instead of the backend:** `VITE_API_URL` is unset or wrong in the frontend environment.
- **CORS error in the browser console:** the backend `CORS_ORIGINS` must exactly match the frontend origin (scheme + host + port, no path/trailing slash); comma-separate multiple origins.
- **`/api/health` works but `/api/...` returns 404:** verify you are calling the backend host and that the route/context path is correct.

## License

This project is developed for educational and portfolio purposes.
