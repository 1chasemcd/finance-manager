import { container, type Services } from "@/container";
import type { AppEnv } from "@/core/router";
import type { MiddlewareHandler } from "hono";

export function runInContainer(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    return container.run(c.env, (services) => {
      for (const [key, service] of Object.entries(services)) {
        c.set(key as keyof Services, service);
      }
      return next();
    });
  };
}
