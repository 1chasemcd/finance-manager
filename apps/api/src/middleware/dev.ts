import type { MiddlewareHandler } from "hono";
import type { RequestContext } from "@/middleware/request-context";
import type { UserService } from "@/users/user.service";
import { invariant } from "@finapp/result";
import type { Logger } from "@/core/logger";

type UserEntries = Record<string, { email: string; name: string }>;

interface DevMiddlewareDeps {
  requestContext: RequestContext;
  userService: UserService;
  logger: Logger;
  users: UserEntries;
}

export function createDevMiddleware({
  requestContext,
  userService,
  logger,
  users,
}: DevMiddlewareDeps): MiddlewareHandler<{ Bindings: Cloudflare.DevEnv }> {
  let setupStatus: "pending" | "done" | "not_done" = "not_done";
  return async (c, next) => {
    if (setupStatus === "not_done") {
      setupStatus = "pending";
      await setupUsers(userService, logger, users);
      setupStatus = "done";
    }

    const user = await userService.getUser(c.env.DEV_USER);
    invariant(user, "DEV_USER not found in db.");

    const context = requestContext();
    invariant(context, "No request context.");
    context.user = user.data;
    return next();
  };
}

async function setupUsers(userService: UserService, logger: Logger, users: UserEntries) {
  const entries = Object.entries(users);
  for (const [subject, identity] of entries)
    try {
      await userService.onboardUser({ subject, ...identity });
    } catch (e) {
      logger.error(e instanceof Error ? e.message : "An error occurred while creating a user.");
    }
}
