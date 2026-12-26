# Inventory and Order Management

An Express and PostgreSQL inventory API built with JavaScript and Drizzle. The project also includes a React frontend and a Postman collection.

## Backend setup
keep teh port as 3000 as test cases in postman documentation and frontend api fetches are at :3000
1. Create a PostgreSQL database such as `inventory_db`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Run the following commands from the project root.

```bash
cd backend
npm install
npm run db:push
npm run dev
```

The API defaults to `http://localhost:3000`.

## API routes

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a user |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| POST | `/auth/logout` | Signed in | Return a logout response |(jwt isnt invalidated as of now and has expiry period)
| GET | `/products` | Signed in | Get active products |
| GET | `/products/:id` | Public | Get an active product |
| POST | `/products/add` | Signed in | Add a product |
| PATCH | `/products/update/:id` | Seller | Update an active product |
| DELETE | `/products/delete/:id` | Seller | delete(set active to false ) a product |
| POST | `/orders/add` | Signed in | Order one product |
| GET | `/orders/get` | Signed in | Get the signed-in user's orders |
| GET | `/orders/get/:id` | Order owner | Get order details |

Send the login token in the `Authorization` header as `Bearer <token>`. 
Registration returns the user account. 
Log in afterward to obtain the token.

 
Deletion of a product keeps it in the db table but turns its active status to false so that deleted products can still be showed in already occured orders.



Product categories use the PostgreSQL enum values `cloth`, `stationery`, and `food` for this minimal inventory system.

## Example request bodies

Registration

```json
{"name":"subhz","email":"subhz@google.com","password":"subhz123"}
```

Login

```json
{"email":"subhz@google.com","password":"subhz123"}
```

Add product

```json
{"name":"Notebook","price":5,"stock":20,"category":"stationery"}
```

Update product

```json
{"stock":30}
```

Create order

```json
{"productId":"00000000-0000-4000-8000-000000000001","quantity":2}    product id can be gotten via getproduct by id endpoint or getProcuts 
```

## Postman

Import `postman/Inventory-Order-API.postman_collection.json`. The collection defaults to `http://localhost:3000`.

1. Register for account creation, then run Login. The Login request saves the returned token in the collection.
2. Run Add product to save its ID as `productId`, or set that variable to an existing product ID.
3. Run Create order to save its ID as `orderId`, then use Get order.

Update and deactivate requests require the seller's token.

## Frontend

The React app can be started with the commands below in another terminal.

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:3000`. 




###### Part D- Architecture explanation ######

### Folder and module structure

- `backend/src/routes` mounts and maps endpoints to middleware and controllers.
- `backend/src/controllers` handles request response activity to be showed via endpoints.
- `backend/src/models/schema.js` defines users, products, orders, and order items. The schema includes foreign keys and checks for prices, stock, and quantities.
- `backend/src/db` configures the PostgreSQL pool and Drizzle client.
- `backend/src/middleware` handles authentication and validation. Zod schemas live in `backend/src/validators`.
- Order creation uses a transaction to check stock, create the order and item, and reduce stock.

### Database choice

PostgreSQL is used as the assignment befits a relational db for relationships between users, products, orders, and order items.
Also endpoint lookup is easier with table joins in sql.
Its transactions and row locking allow order creation and stock reduction to happen together. 
Product categories are stored as an enum with three allowed values.

### Error handling

Controllers and middleware use `ApiError` for expected failures such as missing products or insufficient stock. 
each specific error case is handled via this ApiError handler with specific descriptive error messages.
The Express error handler returns a JSON response with the status code, message, and any validation errors. 
zod has been used for input validation .


### Authentication and roles
jwt auth and seller role based access to patch/delete methods are implemented.
Registration and login are implemented, and protected routes use a JWT to identify the signed-in user. Product changes are limited to the seller, and users can view their own orders. If the system later needs administrators, a user role could be stored in the users table and checked by middleware on routes that require that role.

Further rbac can be implemented by making seller and buyer specific roles and admin roles for highest authorized access.



### Handling a larger number of users

As the number of users increases, pagination can be used to retrieve products and orders in smaller batches. Database indexeing and Redis caching can improve query faster. Multiple backend instances can be deployed behind a load balancer to distribute incoming requests. PostgreSQL read replicas can handle some read requests, reducing the load on the primary database. Order creation and stock updates should continue to use the primary database and transactions to maintain accurate inventory levels.Or sharding can be implemented as the server size increases....