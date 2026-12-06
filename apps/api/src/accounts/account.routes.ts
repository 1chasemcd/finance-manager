import router from "@/core/router";
import { zValidator } from "@hono/zod-validator";
import { idSchema, inviteUserSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import type { AccountRouteContext } from "./account.context";

export function createAccountRoutes() {
  return router<AccountRouteContext>()
    .get("/", async (c) => {
      const info = await c.var.accountService.getAccountInfo();
      return c.json(info, 200);
    })
    .post("/invite", zValidator("json", inviteUserSchema), async (c) => {
      const email = c.req.valid("json").email;
      await c.var.inviteService.inviteUserToGroup(email);
      return c.body(null, 204);
    })
    .post("/invite/:id/accept", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const res = await c.var.inviteService.acceptInviteToGroup(id);
      return match(res, {
        Ok: c.body(null, 204),
        Err: c.body(null, 404),
      });
    })
    .post("/invite/:id/decline", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const res = await c.var.inviteService.declineInviteToGroup(id);
      return match(res, {
        Ok: c.body(null, 204),
        Err: c.body(null, 404),
      });
    });
}
