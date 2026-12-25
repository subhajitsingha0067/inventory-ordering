import { ApiError } from "../utils/api-error.js";

export const validateId = (req, res, next) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.params.id)) {
    return next(new ApiError(400, "Invalid ID. Expected a UUID"));
  }
  next();
};






// used at all req params queries /:xyz to check whether xyz(productId) is actually uuid
