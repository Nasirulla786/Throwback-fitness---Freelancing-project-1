import { ApiError } from "../utils/ApiError.js";

export function validateRequest(schemas = {}) {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (error) {
      if (error.name === "ZodError") {
        return next(error);
      }
      return next(new ApiError(400, "Invalid request payload", [], "VALIDATION_ERROR"));
    }
  };
}
