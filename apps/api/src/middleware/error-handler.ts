import type { ErrorHandler } from "hono";
import type { AppEnv } from "@/core/router";

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  c.var.logger().error("Unhandled API exception", {
    error: err.message,
    stack: err.stack,
  });

  return c.json({ error: "Internal server error" }, 500);
};
