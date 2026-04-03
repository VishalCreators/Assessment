# Finance Data Processing and Access Control Backend Implementation Plan

Objective: Build a secure and efficient backend for managing financial records with role-based access control (RBAC).

## Technology Stack
- **Node.js & Express**: Backend framework.
- **MongoDB & Mongoose**: Database and ODM.
- **jsonwebtoken (JWT)**: Secure authentication and role passing.
- **bcryptjs**: Password hashing.
- **express-validator**: Input validation.
- **dotenv**: Environment variable management.

## User Roles and Permissions
| Role | Permissions |
| --- | --- |
| **Viewer** | View Dashboard (Summary), View Records (Read-only) |
| **Analyst** | View Dashboard (Summary), View Records, Access Insights |
| **Admin** | Full Management: CRUD Records, Manage Users, Assign Roles |

## Data Models

### User Model
- `name`: String
- `email`: String (Unique)
- `password`: String (Hashed)
- `role`: Enum (Viewer, Analyst, Admin)
- `status`: Enum (Active, Inactive)

### Transaction Model
- `user`: ObjectId (Reference to User)
- `amount`: Number
- `type`: Enum (Income, Expense)
- `category`: String (e.g., Food, Salary, Rent)
- `date`: Date
- `notes`: String

## Proposed Changes

### Configuration
#### [NEW] [db.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/config/db.js)
- MongoDB connection logic using `mongoose`.

### Models
#### [NEW] [User.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/models/User.js)
- Define User schema with role-based defaults.
#### [NEW] [Transaction.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/models/Transaction.js)
- Define Transaction schema for financial entries.

### Middleware
#### [NEW] [auth.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/middleware/auth.js)
- JWT verification middleware.
- `authorizeRoles` middleware to restrict access based on roles.

### Controllers
#### [NEW] [authController.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/controllers/authController.js)
- Login and Register logic.
#### [NEW] [transactionController.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/controllers/transactionController.js)
- CRUD operations for transactions with filtering.
#### [NEW] [dashboardController.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/controllers/dashboardController.js)
- Aggregation logic for dashboard summaries.

### Routes
#### [NEW] [authRoutes.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/routes/authRoutes.js)
- `/auth/register`, `/auth/login`.
#### [NEW] [transactionRoutes.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/routes/transactionRoutes.js)
- CRUD endpoints with RBAC guards.
#### [NEW] [dashboardRoutes.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/src/routes/dashboardRoutes.js)
- `/dashboard/summary`.

### Entry Point
#### [MODIFY] [api.js](file:///c:/Users/ASUS/OneDrive/Desktop/Project/Assessment/api.js)
- Main Express app setup, middleware integration, and route mounting.

## Verification Plan
### Automated Tests
- Manual API testing using `curl` or Postman.
- Verify status codes (200, 201, 401, 403, 404).
- Verify role restrictions (e.g., Viewer cannot DELETE).

### Manual Verification
1. Register an Admin user.
2. Create transactions.
3. Register a Viewer user.
4. Try to delete a transaction with the Viewer token (should fail).
5. Verify dashboard summary JSON response.
