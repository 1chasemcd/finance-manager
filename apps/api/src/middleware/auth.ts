import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { problem, PT } from "@/core/problems";
import { required } from "@/core/helpers";

const invalidCredentials = problem(401, {
  type: PT.auth_invalidcredentials,
  title: "Invalid Credentials",
  detail: "Invalid or missing authentication credentials.",
});

const idpProblem = problem(502, {
  type: PT.auth_idpproblem,
  title: "Identity Provider Problem",
  detail: "A problem occurred during a request to the Identity Provider.",
});

const missingEmail = problem(409, {
  type: PT.auth_missingemail,
  title: "Missing Email",
  detail: "The Identity Provider failed to provide an email for the requested user.",
});

export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const users = c.var.globalUserService();
  const currentUser = c.var.currentUserService();
  const identityService = required(c.var.identityService());

  const sub = await identityService.getSubject(c);
  if (sub.isErr) return c.json(...invalidCredentials);

  const user = await users.findUser(sub.data);
  if (user) {
    currentUser.assign(user);
    return next();
  }

  const cfIdentity = await identityService.retrieveIdentity(c);

  if (cfIdentity.isErr) return c.json(...idpProblem);
  if (!cfIdentity.data.email) return c.json(...missingEmail);

  const onboarded = await users.onboardUser({
    sub: sub.data,
    email: cfIdentity.data.email,
    name: cfIdentity.data.name,
  });

  if (onboarded.isOk) currentUser.assign(onboarded.data);
  else {
    const alreadyCreated = required(await users.findUser(sub.data));
    currentUser.assign(alreadyCreated);
  }

  return next();
};
