# ExpenseFlow

**A personal expense tracking app with a Spring Boot REST API backend and a React frontend.**

ExpenseFlow helps users manage their personal finances by tracking income, expenses, categories, and monthly budgets. It provides secure, user-specific access to financial data through a JWT-authenticated REST API, with a clean multi-page web interface for viewing and managing everything.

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
  - **Dashboard** — income, expense, balance, and recent transactions.
  - **Transactions** — full list with search, filters, pagination, add/edit/delete.
  - **Categories** — manage categories in a table view.
  - **Budgets** — set and manage monthly budgets.
- Responsive layout with a sticky navigation bar and logout.
- Loading and empty states.

### Transaction Management (Backend)
- Create, retrieve, update, and delete transactions.
- Support for income and expense transactions.
- Associate transactions with categories.
- Pagination and sorting.
- Filter transactions by type, category, date range, and keyword.

### Category Management (Backend)
- Create and manage transaction categories.
- Separate income and expense categories.
- Prevent unauthorized access to other users' categories.

### Budget Management (Backend)
- Set monthly budgets for expense categories.
- Track spending against budget limits.
- View budget progress.
- Manage budgets independently for each user.

### Dashboard Analytics (Backend)
- Financial summary.
- Category-wise expense breakdown.
- Recent transactions.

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
│       ├── pages/            # Routed pages (Dashboard, Transactions, Categories, Budgets, Login, Register)
│       └── services/         # API client (api.js)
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
| `/dashboard` | Dashboard | Summary cards and recent transactions |
| `/transactions` | Transactions | Full transaction list with filters and pagination |
| `/categories` | Categories | Manage categories |
| `/budgets` | Budgets | Manage budgets |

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
| GET | `/api/dashboard/summary` | Dashboard summary (month/year) |
| GET | `/api/dashboard/category-expenses` | Category-wise expenses |
| GET | `/api/dashboard/recent-transactions` | Recent transactions |
| GET | `/api/health` | Health check (public) |

## Getting Started

### Prerequisites

- Java 21 or later
- Node.js 18 or later and npm
- Maven (or use the included Maven Wrapper)
- PostgreSQL database

### Configuration

Create a `.env` file in the project root (the backend reads it via `spring.config.import`):

```env
DB_URL=jdbc:postgresql://your-host:5432/your-database
DB_USERNAME=your-username
DB_PASSWORD=your-password
JWT_SECRET=your-secret-key
CORS_ORIGINS=https://your-frontend-url
```

`CORS_ORIGINS` is the frontend URL(s) allowed to call the API (comma-separate more than one). Leave it unset locally to default to `http://localhost:5173`.

### Deploying the frontend and backend separately

When the frontend and backend run on different hosts, set the backend env `CORS_ORIGINS` to your frontend URL (no trailing slash), and set the frontend env `VITE_API_URL` to your backend URL including `/api` (e.g. `https://your-backend/api`), then rebuild the frontend.

The frontend talks to the backend through the Vite dev proxy (`/api` -> `http://localhost:8080`), so no extra CORS setup is needed during development.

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

## License

This project is developed for educational and portfolio purposes.
