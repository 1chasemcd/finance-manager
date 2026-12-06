import type { ErrorHandler } from "hono";
import type { AppEnv } from "@/core/router";

export function createErrorHandler(): ErrorHandler<AppEnv> {
  return (err, c) => {
    c.var.services.logger().error("Unhandled API exception", {
      error: err.message,
      stack: err.stack,
    });

    return c.json({ error: "Internal server error" }, 500);
  };
}
