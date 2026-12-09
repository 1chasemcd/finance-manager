import { container, type Services } from "@/container";
import type { AppEnv } from "@/core/router";
import type { MiddlewareHandler } from "hono";

export const containerMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  return container.run(c.env, (services) => {
    for (const [key, service] of Object.entries(services)) {
      c.set(key as keyof Services, service);
    }
    return next();
  });
};
