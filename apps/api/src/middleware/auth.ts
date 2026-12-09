import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { invariant } from "@finapp/result";

export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const users = c.var.globalUserService();
  const currentUser = c.var.currentUserService();
  const identityService = c.var.identityService();
  invariant(identityService, "IdentityService must be registered");

  const sub = await identityService.getSubject(c);
  if (sub.isErr) return c.json({ message: "Invalid or missing authentication credentials." }, 401);

  const user = await users.findUser(sub.data);
  if (user) {
    currentUser.assign(user);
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

  const onboarded = await users.onboardUser({
    sub: sub.data,
    email: cfIdentity.data.email,
    name: cfIdentity.data.name,
  });

  if (onboarded.isOk) currentUser.assign(onboarded.data);
  else {
    const alreadyCreated = await users.findUser(sub.data);
    if (alreadyCreated) currentUser.assign(alreadyCreated);
    else return c.json({ message: "A problem occurred while onboarding the requested user." }, 500);
  }

  return next();
};
