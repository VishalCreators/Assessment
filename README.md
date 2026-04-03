# Finance Data Processing and Access Control Backend

A secure and efficient backend for managing financial records with Role-Based Access Control (RBAC).

## Features
- **User Authentication**: Register and Login with JWT.
- **RBAC (Role-Based Access Control)**:
    - **Viewer**: Read-only access to dashboard and records.
    - **Analyst**: Read access to dashboard and records.
    - **Admin**: Full CRUD access for records and user management.
- **Financial Records**: CRUD operations for income and expense entries.
- **Filtering**: Filter records by date, type, and category.
- **Dashboard**: Summary analytics (Income, Expense, Balance, Category breakdown).
- **Security**: Password hashing with bcrypt, JWT-protected routes.

## Tech Stack
- Node.js & Express
- MongoDB & Mongoose
- JSON Web Token (JWT)
- Bcryptjs

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file in the root directory (already provided in this submission):
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/finance_db
   JWT_SECRET=your_super_secret_jwt_key
   NODE_ENV=development
   ```

3. **Run the Server**:
   ```bash
   node api.js
   ```

## API Documentation

### Authentication
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login and get JWT token.

### Transactions
- `GET /api/transactions`: Get all transactions (Viewer, Analyst, Admin).
- `POST /api/transactions`: Add a transaction (Admin only).
- `GET /api/transactions/:id`: Get single transaction detail.
- `PUT /api/transactions/:id`: Update a transaction (Admin only).
- `DELETE /api/transactions/:id`: Delete a transaction (Admin only).

### Dashboard
- `GET /api/dashboard/summary`: Get financial summary and recent activity.

### User Management (Admin Only)
- `GET /api/users`: List all users.
- `PUT /api/users/:id`: Update user role or status.
- `DELETE /api/users/:id`: Delete a user.

## Assumptions
- Admin role is granted manually or during registration for testing purposes.
- Finance data is stored in MongoDB.
- All responses are in JSON format.
