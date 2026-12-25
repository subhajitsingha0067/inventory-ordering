import jwt from "jsonwebtoken";
import { ApiError } from "../utils/api-error.js";

export const verifyJWT = (req, res, next) => {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : null;
  if (!token) return next(new ApiError(401, "Authentication required"));

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);  // this returns the payload ie id and email so can be further used as req.user.id or req.user.email
    next();

  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};
