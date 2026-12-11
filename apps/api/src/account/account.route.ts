import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { idSchema, inviteUserSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problem, PT } from "@/core/problems";

const unexpected = problem(409, {
  type: PT.invite_error,
  title: "Invite Error",
  detail: "Something went wrong while managing the invite.",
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
      Err: c.json(...unexpected),
    });
  })
  .post("/invite/:id/decline", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const res = await c.var.inviteService().declineInviteToGroup(id);
    return match(res, {
      Ok: c.body(null, 204),
      Err: c.json(...unexpected),
    });
  });
