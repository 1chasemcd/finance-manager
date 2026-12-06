import router from "@/core/router";
import type { UserService } from "./user.service";
import type { User } from "./user.types";

interface UserRouteContext {
  userService: UserService;
}

export function createUserRoutes() {
  return router<UserRouteContext>().get("/", async (c) => {
    const info = await c.var.userService.all();
    return c.json(info.map(mapUser), 200);
  });
}

function mapUser(user: User) {
  const { groupId, subject, ...rest } = user;
  return rest;
}
