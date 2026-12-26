import express from "express";
import { createOrder, getOrderById ,getOrders} from "../controllers/order.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { validateId } from "../middleware/id.middleware.js";
import { orderSchema } from "../validators/order.validator.js";

const router = express.Router();



router.post("/add", verifyJWT, validate(orderSchema), createOrder);
router.get("/get/:id", verifyJWT, validateId, getOrderById);
router.get("/get",verifyJWT,getOrders)



export default router;
