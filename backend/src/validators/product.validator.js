import { z } from "zod";
import { productCategories } from "../models/categories.js";

const categorySchema = z.enum(productCategories);

export const productSchema = z.object({
  name: z.string().trim().min(1).max(150),
  price: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(0),
  category: categorySchema,
});
export const updateProductSchema = productSchema.partial();
