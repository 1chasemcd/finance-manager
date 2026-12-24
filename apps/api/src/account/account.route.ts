import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { match } from "@finapp/result";
import { invalidOperationResponse } from "@/core/invalid-operation";
import { idSchema } from "@/core/schema";
import z from "zod";

const inviteUserSchema = z.object({
  email: z.email(),
});

export const accountRoutes = router()
  .get("/", async (c) => {
    const info = await c.var.accountService().getAccountInfo();
    return c.json(info, 200);
  })
  .post("/invite", appValidator("json", inviteUserSchema), async (c) => {
    const email = c.req.valid("json").email;
    await c.var.inviteService().inviteUserToGroup(email);
    return c.body(null, 204);
  })
  .post("/invite/:id/accept", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const res = await c.var.inviteService().acceptInviteToGroup(id);
    return match(res, {
      Ok: c.body(null, 204),
      Err: c.json(...invalidOperationResponse),
    });
  })
  .post("/invite/:id/decline", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const res = await c.var.inviteService().declineInviteToGroup(id);
    return match(res, {
      Ok: c.body(null, 204),
      Err: c.json(...invalidOperationResponse),
    });
  });
