# Inventory and Order Management

A small Express API with a basic React frontend. It uses JavaScript, PostgreSQL, and JWT authentication.

## Run the backend

1. Install Node.js and PostgreSQL.
2. Create a database, for example `inventory_db`.
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_SECRET`.
4. In a terminal, run:

```bash
cd backend
npm install
npm run db:push
npm run dev
```

The API runs at `http://localhost:3000`.

## Run the frontend

In another terminal, run:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The frontend calls the API at `http://localhost:3000`. You can set `VITE_API_URL` in `frontend/.env` to use another API URL.

## API routes

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a user account |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/products` | Public | Get all products |
| GET | `/products/:id` | Public | Get one product |
| POST | `/products` | Signed in | Add a product |
| PATCH | `/products/:id` | Signed in | Update a product |
| DELETE | `/products/:id` | Signed in | Delete a product |
| POST | `/orders` | Signed in | Create an order |
| GET | `/orders/:id` | Order owner | Get order details |

Send the JWT in `Authorization: Bearer <token>`. Registration creates a user. Any signed-in user can add a product, and the API records that user as its seller. Product lists show the seller name. Sellers can update or deactivate only their own products. Deactivated products are hidden from browsing and cannot be ordered; their rows remain for order history. Users can only view their own orders.

Product category is a PostgreSQL enum. The only allowed values are `cloth`, `stationery`, and `food`; the React form offers those three choices.

## Example request bodies

Register: `{"name":"Sam","email":"sam@example.com","password":"secret123"}`

Product: `{"name":"Notebook","price":5,"stock":20,"category":"cloth"}`. The API gets the seller ID from the signed-in user.

Order: `{"productId":"00000000-0000-4000-8000-000000000001","quantity":2}`. Each request creates one order for one product.

## Architecture notes

- `src/routes` maps URL paths to middleware and controller functions.
- `src/controllers` contains the request handling and Drizzle queries.
- `src/models/schema.js` defines users, products, orders, and order items with Drizzle. Product categories use a PostgreSQL enum; foreign keys and checks protect integer prices, stock, and quantities. `npm run db:push` applies the schema to PostgreSQL.
- `src/db` creates a PostgreSQL connection pool and Drizzle client. PostgreSQL fits this project because orders and their items need related records and a transaction for stock changes.
- `src/middleware` handles JWT checks and request validation. The final Express error handler returns consistent JSON errors.
- Passwords are hashed with bcrypt. JWTs carry a user's ID. Signed-in users can manage products, and users can only view their own orders.
- For more users, add pagination and indexes, keep using the connection pool, and run multiple API instances behind a load balancer. A production deployment should also add request limits and monitoring.

## Postman

Import `postman/Inventory-Order-API.postman_collection.json`. Set the collection's `baseUrl` variable to `http://localhost:3000`. After login or registration, copy `data.token` into the `token` variable.
