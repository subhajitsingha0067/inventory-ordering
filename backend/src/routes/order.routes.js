import express from "express";
import { createOrder, getOrderById } from "../controllers/order.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { validateId } from "../middleware/id.middleware.js";
import { orderSchema } from "../validators/order.validator.js";

const router = express.Router();



router.post("/", verifyJWT, validate(orderSchema), createOrder);
router.get("/:id", verifyJWT, validateId, getOrderById);




export default router;
