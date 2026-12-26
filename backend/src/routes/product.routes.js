import express from "express";
import { addProduct, deleteProduct, getProductById, getProducts, updateProduct } from "../controllers/product.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validateId } from "../middleware/id.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { productSchema, updateProductSchema } from "../validators/product.validator.js";

const router = express.Router();



router.get("/",verifyJWT, getProducts);
router.get("/:id", validateId, getProductById);
router.post("/add", verifyJWT, validate(productSchema), addProduct);
router.patch("/update/:id", verifyJWT, validateId, validate(updateProductSchema), updateProduct);
router.delete("/delete/:id", verifyJWT, validateId, deleteProduct);





export default router;
