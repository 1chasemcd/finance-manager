import type { ErrorHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { problemResponse, PT } from "@/core/problems";

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  c.var.logger().error("Unhandled API exception", {
    error: err.message,
    stack: err.stack,
  });

  return c.json(
    ...problemResponse(500, {
      type: PT.servererror,
      title: "Internal Server Error",
      detail: "An unexpected problem occurred while processing your request.",
    }),
  );
};
