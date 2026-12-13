import { ZodError } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export function errorMiddleware(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errorCode = err.errorCode || "INTERNAL_ERROR";
  let errors = err.errors || [];

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    errorCode = "VALIDATION_ERROR";
    errors = err.errors.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
    errors = err.errors;
  }

  if (!env.isProduction && statusCode >= 500) {
    console.error("[ServerError]", err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
    errors,
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
}
