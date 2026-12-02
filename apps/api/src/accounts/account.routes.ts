import router from "@/core/router";
import type { AccountService } from "./account.service";
import { zValidator } from "@hono/zod-validator";
import type { InviteService } from "@/invites/invite.service";
import { idSchema, inviteUserSchema } from "@finapp/schema";
import { match } from "@finapp/result";

interface AccountRouteDeps {
  accountService: AccountService;
  inviteService: InviteService;
}

export function createAccountRoutes({ accountService, inviteService }: AccountRouteDeps) {
  return router()
    .get("/", async (c) => {
      const info = await accountService.getAccountInfo();
      return c.json(info, 200);
    })
    .post("/invite", zValidator("json", inviteUserSchema), async (c) => {
      const email = c.req.valid("json").email;
      await inviteService.inviteUserToGroup(email);
      return c.body(null, 204);
    })
    .post("/invite/:id/accept", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const res = await inviteService.acceptInviteToGroup(id);
      return match(res, {
        Ok: c.body(null, 204),
        Err: c.body(null, 404),
      });
    })
    .post("/invite/:id/decline", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const res = await inviteService.declineInviteToGroup(id);
      return match(res, {
        Ok: c.body(null, 204),
        Err: c.body(null, 404),
      });
    });
}
