import { createContainer, type ServicesType } from "@finapp/container";
import { createLogger } from "./core/logger";
import { createDb } from "./db/client";
import { createCurrentUserStore } from "./identity/current-user";
import { UserDrizzleRepository } from "./users/user.drizzle-repository";
import type { IdentityService } from "./identity/identity-service";
import { UserService } from "./users/user.service";
import { GroupDrizzleRepository } from "./groups/group.drizzle-repository";

export type Services = ServicesType<typeof container>;
export const container = createContainer<WorkerBindings>()
  .reserve<"identityService", IdentityService>("identityService")
  .add("logger", ({ c }) => createLogger(c.LOG_LEVEL))
  .add("db", ({ c }) => createDb(c.D1))
  .add("currentUserStore", () => createCurrentUserStore())
  .add("currentUser", ({ s }) => s.currentUserStore().require())
  .add("groupRepo", ({ s }) => new GroupDrizzleRepository(s.db()))
  .add("userRepo", ({ s }) => new UserDrizzleRepository(s.db()))
  .add("userService", ({ s }) => new UserService(s.userRepo(), s.groupRepo(), s.currentUser()));
