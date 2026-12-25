import { z } from "zod";

export const orderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
});
