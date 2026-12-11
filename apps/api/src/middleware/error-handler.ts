import type { ErrorHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { serverError } from "@/core/problems";

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  c.var.logger().error("Unhandled API exception", {
    error: err.message,
    stack: err.stack,
  });

  return c.json(...serverError());
};
