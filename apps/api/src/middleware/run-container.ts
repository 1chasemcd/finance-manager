import { container } from "@/container";
import type { AppEnv } from "@/core/router";
import type { MiddlewareHandler } from "hono";

export function runInContainer(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    return container.run(c.env, (services) => {
      c.set("services", services);
      return next();
    });
  };
}
