import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { invariant } from "@finapp/result";

export function createAuthMiddleware(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const userService = c.var.services.userService();
    const currentUserStore = c.var.services.currentUserStore();
    const identityService = c.var.services.identityService();
    invariant(identityService, "IdentityService must be registered");

    const sub = await identityService.extractSubjectFromContext(c);
    if (sub.isErr) return c.body(null, 500);

    const user = await userService.bySubject(sub.data);
    if (user) {
      currentUserStore.assign(user);
      return next();
    }

    const cfIdentity = await identityService.retrieveIdentity(c);
    if (cfIdentity.isErr) return c.body(null, 500);
    if (!cfIdentity.data.email) return c.body(null, 500);

    const onboarded = await userService.onboardUser({
      subject: sub.data,
      email: cfIdentity.data.email,
      name: cfIdentity.data.name,
    });

    if (onboarded.isOk) currentUserStore.assign(onboarded.data);
    else {
      const alreadyCreated = await userService.bySubject(sub.data);
      if (alreadyCreated) currentUserStore.assign(alreadyCreated);
      else return c.body(null, 500);
    }

    return next();
  };
}
