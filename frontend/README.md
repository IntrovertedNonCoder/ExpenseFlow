# ExpenseFlow Frontend

The React + Vite client for ExpenseFlow. It uses React Router for multi-page navigation and Tailwind CSS for styling.

## Pages

- `/login` — sign in
- `/register` — create an account
- `/dashboard` — summary and recent transactions
- `/transactions` — full transaction list with search/filters/pagination
- `/categories` — manage categories
- `/budgets` — manage budgets

## API Client

All backend calls live in `src/services/api.js`. Functions take the JWT token as their first argument and attach it as a `Bearer` authorization header.

## Getting Started

From the project root:

```bash
cd frontend
npm install
npm run dev
```

The dev server runs at `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:8080`.

## Build & Preview

```bash
npm run build      # production build into dist/
npm run preview    # preview the production build
npm run lint       # run ESLint
```

## Notes

- Auth tokens are stored in `localStorage` under the key `expenseflow_user` so the session persists across refreshes.
- The backend must be running for the app to work.
- The API base URL is configurable via `VITE_API_URL`. In dev, leave it unset to use the Vite proxy (`/api` -> `http://localhost:8080`). For production, set it to the backend URL including `/api` and with **no trailing slash** (e.g. `https://your-backend/api`), then rebuild/redeploy because it is baked into the bundle. If it is unset in production, calls fall back to the relative `/api` path and hit the frontend instead of the backend. See the root `readme.md` for split-deployment setup.
