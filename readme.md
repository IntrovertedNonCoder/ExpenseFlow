# ExpenseFlow

**A personal expense tracking REST API built with Java and Spring Boot.**

ExpenseFlow is a backend application that helps users manage their personal finances by tracking income, expenses, categories, and monthly budgets. It provides secure, user-specific access to financial data along with dashboard analytics and transaction filtering.

The project follows a layered architecture using Spring Boot, Spring Data JPA, and Spring Security.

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
| Maven | Dependency and build management |
| SpringDoc OpenAPI | API documentation |

## Features

### Authentication & Security
- User registration and login.
- JWT-based authentication.
- Protected API endpoints.
- User-specific data access.
- Stateless authentication using Spring Security.

### Transaction Management
- Create, retrieve, update, and delete transactions.
- Support for income and expense transactions.
- Associate transactions with categories.
- Pagination and sorting.
- Filter transactions by type, category, date range, and keyword.

### Category Management
- Create and manage transaction categories.
- Separate income and expense categories.
- Prevent unauthorized access to other users' categories.

### Budget Management
- Set monthly budgets for expense categories.
- Track spending against budget limits.
- View budget progress.
- Manage budgets independently for each user.

### Dashboard Analytics
- Financial summary.
- Category-wise expense breakdown.
- Recent transactions.

### Validation & Error Handling
- Request validation.
- Centralized exception handling.
- Appropriate HTTP status codes.
- Resource ownership verification.

## Project Architecture

The application follows a layered architecture:

```text
Client
  |
  v
Controller Layer
  |
  v
Service Layer
  |
  v
Repository Layer
  |
  v
PostgreSQL Database
```

**Package organization:**

```text
com.expenseflow.expenseflow
├── config
├── controller
├── dto
├── exception
├── model
├── repository
├── security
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

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/categories` | Retrieve categories |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/{id}` | Update a category |
| DELETE | `/api/categories/{id}` | Delete a category |
| GET | `/api/transactions` | Retrieve transactions |
| POST | `/api/transactions` | Create a transaction |
| GET | `/api/transactions/{id}` | Retrieve a transaction |
| PUT | `/api/transactions/{id}` | Update a transaction |
| DELETE | `/api/transactions/{id}` | Delete a transaction |
| GET | `/api/budgets` | Retrieve budgets |
| POST | `/api/budgets` | Create a budget |
| GET | `/api/budgets/progress` | Retrieve budget progress |
| GET | `/api/dashboard/summary` | Dashboard summary |
| GET | `/api/dashboard/category-expenses` | Category-wise expenses |
| GET | `/api/dashboard/recent-transactions` | Recent transactions |

All endpoints except authentication and explicitly public endpoints require a valid JWT.

## Getting Started

### Prerequisites

- Java 21 or later
- Maven (or use the included Maven Wrapper)
- PostgreSQL database

### Configuration

Create a `.env` file in the project root:

```env
DB_URL=jdbc:postgresql://your-host:5432/your-database
DB_USERNAME=your-username
DB_PASSWORD=your-password
JWT_SECRET=your-secret-key
```

### Run the Application

Clone the repository:

```bash
git clone <repository-url>
cd expenseflow
```

Run the backend:

```bash
./mvnw spring-boot:run
```

The API server starts at:

`http://localhost:8080`

## API Documentation

Interactive API documentation is available through Swagger UI:

`http://localhost:8080/swagger-ui/index.html`

## License

This project is developed for educational and portfolio purposes.