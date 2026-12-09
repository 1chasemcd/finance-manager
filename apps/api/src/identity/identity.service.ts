import { type Result } from "@finapp/result";
import type { Context } from "hono";

interface UserIdentity {
  email?: string;
  name?: string;
}

export interface IdentityService {
  getSubject(c: Context): Promise<Result<string>>;
  retrieveIdentity(c: Context): Promise<Result<UserIdentity>>;
}
