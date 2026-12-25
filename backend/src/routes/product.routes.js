import express from "express";
import { addProduct, deleteProduct, getProductById, getProducts, updateProduct } from "../controllers/product.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validateId } from "../middleware/id.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { productSchema, updateProductSchema } from "../validators/product.validator.js";

const router = express.Router();



router.get("/", getProducts);
router.get("/:id", validateId, getProductById);
router.post("/", verifyJWT, validate(productSchema), addProduct);
router.patch("/:id", verifyJWT, validateId, validate(updateProductSchema), updateProduct);
router.delete("/:id", verifyJWT, validateId, deleteProduct);





export default router;
