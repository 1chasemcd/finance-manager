import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import { problemResponse, PT } from "@/core/problems";
import { required } from "@/core/helpers";

const invalidCredentials = problemResponse(401, {
  type: PT.auth.invalidcredentials,
  title: "Invalid Credentials",
  detail: "Invalid or missing authentication credentials.",
});

const idpProblem = problemResponse(502, {
  type: PT.auth.idp,
  title: "Identity Provider Error",
  detail: "A problem occurred during a request to the Identity Provider.",
});

const missingEmail = problemResponse(409, {
  type: PT.auth.missingemail,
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
