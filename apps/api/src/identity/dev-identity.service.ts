import { err, ok } from "@finapp/result";
import type { Context } from "hono";
import type { IdentityService } from "./identity-service";

interface DevIdentityBindings {
  DEV_USER?: string;
}

type UserEntries = Record<string, { email: string; name: string }>;

export class DevIdentityService implements IdentityService {
  constructor(private readonly users: UserEntries) {}

  extractSubjectFromContext(c: Context<{ Bindings: DevIdentityBindings }>) {
    return Promise.resolve(c.env.DEV_USER ? ok(c.env.DEV_USER) : err());
  }

  retrieveIdentity(c: Context<{ Bindings: DevIdentityBindings }>) {
    if (!c.env.DEV_USER) return Promise.resolve(err());
    const identity = this.users[c.env.DEV_USER];
    if (!identity) return Promise.resolve(err());
    return Promise.resolve(ok(identity));
  }
}
