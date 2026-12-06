import router from "@/core/router";
import type { User } from "./user.types";

export function createUserRoutes() {
  return router().get("/", async (c) => {
    const { groupId } = c.var.user();
    const info = await c.var.userService().byGroup(groupId);
    return c.json(info.map(mapUser), 200);
  });
}

function mapUser(user: User) {
  const { groupId, subject, ...rest } = user;
  return rest;
}
