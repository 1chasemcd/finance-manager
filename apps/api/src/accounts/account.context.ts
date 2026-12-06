import { InviteService } from "@/invites/invite.service";
import { AccountService } from "./account.service";
import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "@/core/router";
import type { AuthContext } from "@/middleware/auth";
import { UserDrizzleRepository } from "@/users/user.drizzle-repository";

export interface AccountRouteContext extends AuthContext {
  accountService: AccountService;
  inviteService: InviteService;
}

export function createAccountContext(): MiddlewareHandler<AppEnv<AccountRouteContext>> {
  return (c, next) => {
    const userRepository = new UserDrizzleRepository(c.var.db);
    c.set("inviteService", new InviteService());
    c.set("accountService", new AccountService(userRepository));
    return next();
  };
}
