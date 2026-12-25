import { ApiError } from "../utils/api-error.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return next(new ApiError(400, "Invalid input", result.error.issues));
  req.body = result.data;
  next();
};


// zod validation where each zod schema is passed as validate(orderSchema)