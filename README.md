# Finance Dashboard Backend

A backend system for managing financial records with role-based access. Built with Node.js, Express, and MongoDB.

Live API: `https://assessment-fz24.onrender.com`

> Note: Hosted on Render's free tier, so the first request after inactivity might take 20-30 seconds to wake up. Totally normal — subsequent requests are fast.

---

## What this project does

Think of it like an accounting system. There's an Admin who acts like an accountant — they create users, add financial records on their behalf, and manage everything. Then there are Viewers and Analysts who are basically the clients or employees — they log in and can only see their own financial data but can't touch or modify anything.

The interesting design choice here is separating **who owns the data** from **who can modify it**. A transaction has a `user` field (the owner) and a `createdBy` field (who entered it). So an Admin can enter a transaction for Rahul, Rahul sees it in his dashboard, but only the Admin can edit or delete it. This felt like the most natural way to model a real finance system.

---

## Getting started locally

You'll need Node.js and a MongoDB URI (a free Atlas cluster works fine).

```bash
git clone <repo-url>
cd finance-backend
npm install
```

Create a `.env` file in the root:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=pick_any_long_random_string
NODE_ENV=development
```

Then run:

```bash
npm run dev
```

Server starts on `http://localhost:5000`. You should see `MongoDB Connected` and `Server running on port 5000` in the console.

---

## Project structure

Standard MVC layout — nothing unusual:

```
api.js                 → entry point, sets up Express and mounts routes
src/
  config/db.js         → connects to MongoDB
  models/
    User.js            → user schema with role and status fields
    Transaction.js     → transaction schema, tied to a user
  middleware/
    auth.js            → JWT verification + role checking
  controllers/
    authController.js
    transactionController.js
    dashboardController.js
    userController.js
  routes/
    authRoutes.js
    transactionRoutes.js
    dashboardRoutes.js
    userRoutes.js
```

---

## Roles

Three roles, each with different access:

**Admin** — full control. Can create transactions for any user, update or delete them, and manage users (change roles, deactivate accounts, delete users).

**Analyst** — read access only. Can view transactions and the dashboard, but can't create or modify anything.

**Viewer** — same read access as Analyst. Can view their own transactions and dashboard summary. Cannot modify anything.

Role defaults to `Viewer` if you don't specify one during registration.

---

## API endpoints

All protected routes need this header:
```
Authorization: Bearer <your_token>
```

---

### Auth — no token needed

**Register**
```
POST /api/auth/register
```
```json
{
  "name": "Bishal",
  "email": "bishal@example.com",
  "password": "secret123",
  "role": "Viewer"
}
```

**Login**
```
POST /api/auth/login
```
```json
{
  "email": "bishal@example.com",
  "password": "secret123"
}
```

Both return a token and basic user info. Save that token — you'll need it for everything else.

---

### Transactions

**Get your transactions** — all roles, always returns only your own data
```
GET /api/transactions
```

Supports filtering, sorting, and pagination:
```
?type=expense
?category=Food
?amount[gte]=500&amount[lte]=5000
?date[gte]=2024-01-01
?sort=-date
?page=1&limit=10
?select=amount,type,category
```

## Add a transaction — Admin only
```
POST /api/transactions
```
```json
{
  "user": "the_target_users_id",
  "amount": 2000,
  "type": "expense",
  "category": "Food",
  "notes": "Team lunch",
  "date": "2024-03-15"
}
```

The `user` field is the ID of whoever this transaction belongs to. If you leave it out, it defaults to the Admin themselves.

## Get a single transaction
```
GET /api/transactions/:id
```

Returns 403 if you try to fetch someone else's transaction.

## Update a transaction — Admin only
```
PUT /api/transactions/:id

json
{
  "amount": 2500,
  "notes": "Updated after receipt"
}
```

## Delete a transaction — Admin only
```
DELETE /api/transactions/:id
```

---

### Dashboard

**Get summary** — all roles, always scoped to your own data
```
GET /api/dashboard/summary
```

Response:
```json
{
  "summary": {
    "totalIncome": 50000,
    "totalExpenses": 18000,
    "netBalance": 32000,
    "totalTransactions": 24
  },
  "categoryWise": [
    { "_id": "Salary", "total": 50000, "count": 3 },
    { "_id": "Food",   "total": 8000,  "count": 12 }
  ],
  "monthlyTrends": [
    { "_id": { "year": 2024, "month": 3, "type": "income" }, "total": 15000 }
  ],
  "recentActivity": [ ...last 5 transactions... ]
}
```

Monthly trends covers the last 6 months only — no point returning years of data for a dashboard view.

---

### Users — Admin only

```
GET    /api/users          → list all users
GET    /api/users/:id      → single user
PUT    /api/users/:id      → change role or status
DELETE /api/users/:id      → remove user
```

Update example:
```json
{ "role": "Analyst", "status": "inactive" }
```

One rule here: you can't change your own role/status and you can't delete your own account. Prevents accidentally locking yourself out.

---

## Decisions and tradeoffs

**Each user sees only their own dashboard.**
The system is built around personal financial records — like each employee having their own account managed by an accountant. A global view aggregating all users' data would make sense as an admin-level feature, but that wasn't in the spec so I kept it out of scope.

**The `createdBy` field.**
Separating who owns a transaction from who entered it felt worth doing even though it wasn't explicitly required. If an Admin adds a record for Rahul, Rahul is the `user`, the Admin is `createdBy`. Useful if you ever want to audit who entered what.

**Admin can specify a `user` when adding transactions.**
Without this, Admins could only create transactions for themselves, which defeats the purpose of the role system. Letting the Admin pass a target user ID is what makes the accountant/client model actually work.

**Password field is `select: false`.**
This means it never shows up in any response, even if you forget to exclude it in a query. Small thing, but worth doing by default.

**Whitelisted fields on update.**
The update transaction endpoint only accepts `amount`, `type`, `category`, `date`, and `notes`. You can't overwrite the `user` or `createdBy` fields through an update call — that would be a data integrity issue.