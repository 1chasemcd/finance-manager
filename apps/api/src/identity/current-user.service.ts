import { invariant } from "@finapp/result";
import type { User } from "@/users/user.types";

export interface CurrentUserService {
  require(): Readonly<User>;
  assign(assignedUser: User): void;
}

export function createCurrentUserService(): CurrentUserService {
  let user: User | undefined = undefined;
  return {
    require() {
      invariant(user, "No authenticated user in current request.");
      return user;
    },
    assign(assignedUser: User) {
      invariant(!user, "User cannot be reassigned.");
      user = Object.freeze(assignedUser);
    },
  };
}
