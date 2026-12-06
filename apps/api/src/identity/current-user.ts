import { invariant } from "@finapp/result";
import type { User } from "@/users/user.types";

export interface CurrentUserStore {
  require(): User;
  assign(assignedUser: User): void;
}

export function createCurrentUserStore(): CurrentUserStore {
  let user: User | undefined = undefined;
  return {
    require() {
      invariant(user, "No authenticated user in current request.");
      return user;
    },
    assign(assignedUser: User) {
      invariant(!user, "User cannot be reassigned in current request.");
      user = assignedUser;
    },
  };
}
