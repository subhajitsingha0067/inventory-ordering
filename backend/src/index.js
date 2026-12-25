import cors from "cors";
import express from "express";
import "dotenv/config";
import "./db/index.js";
import AuthRouter from "./routes/auth.routes.js";
import ProductRouter from "./routes/product.routes.js";
import OrderRouter from "./routes/order.routes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.get("/", (req, res) => res.json({ message: "Inventory and Order API is running" }));
app.use("/auth", AuthRouter);
app.use("/products", ProductRouter);
app.use("/orders", OrderRouter);

app.use((err, req, res, next) => {
  const databaseErrors = {
    "22P02": [400, "Invalid value"],
    "23503": [400, "The selected category or product does not exist"],
    "23514": [400, "Value does not meet a database requirement"],
  };
  const [databaseStatus, databaseMessage] = databaseErrors[err.code] || [];
  const statusCode = err.statusCode || databaseStatus || 500;
  return res.status(statusCode).json({
    statusCode,
    message: databaseMessage || err.message || "Internal Server Error",
    success: false,
    errors: err.errors || [],
  });
});

app.listen(port, () => console.log(`server running at http://localhost:${port}`));
