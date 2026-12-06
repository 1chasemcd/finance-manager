import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { invariant } from "@finapp/result";

export function createAuthMiddleware(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const userService = c.var.userService();
    const currentUserStore = c.var.currentUserStore();
    const identityService = c.var.identityService();
    invariant(identityService, "IdentityService must be registered");

    const sub = await identityService.extractSubjectFromContext(c);
    if (sub.isErr)
      return c.json({ message: "Invalid or missing authentication credentials." }, 401);

    const user = await userService.bySubject(sub.data);
    if (user) {
      currentUserStore.assign(user);
      return next();
    }

    const cfIdentity = await identityService.retrieveIdentity(c);
    if (cfIdentity.isErr)
      return c.json(
        { message: "A problem occurred during a request to the Identity Provider." },
        502,
      );
    if (!cfIdentity.data.email)
      return c.json(
        { message: "The Identity Provider failed to provide an email for the requested user." },
        409,
      );

    const onboarded = await userService.onboardUser({
      subject: sub.data,
      email: cfIdentity.data.email,
      name: cfIdentity.data.name,
    });

    if (onboarded.isOk) currentUserStore.assign(onboarded.data);
    else {
      const alreadyCreated = await userService.bySubject(sub.data);
      if (alreadyCreated) currentUserStore.assign(alreadyCreated);
      else
        return c.json({ message: "A problem occurred while onboarding the requested user." }, 500);
    }

    return next();
  };
}
