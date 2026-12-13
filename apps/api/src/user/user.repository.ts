import { err, match, ok, type Result } from "@finapp/result";
import type { User } from "./user.types";
import type { Db } from "@/db/client";
import { users } from "@/db/schema";
import { handleSqliteConstraintError } from "@/db/errors";
import { eq } from "drizzle-orm";
import { never } from "@/core/helpers";

export interface UserRepository {
  all(): Promise<User[]>;
  changeCurrentUserGroup(groupId: number): Promise<Result>;
}

export class UserDrizzleRepository implements UserRepository {
  constructor(
    private readonly db: Db,
    private readonly currentUser: Readonly<User>,
  ) {}

  all() {
    return this.db.select().from(users).where(eq(users.groupId, this.currentUser.groupId));
  }

  async changeCurrentUserGroup(groupId: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db.update(users).set({ groupId }).where(eq(users.id, this.currentUser.id)),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : err()),
      ForeignKeyErr: () => err(),
      Default: never,
    });
  }
}
