import { err, ok, type Result } from "@finapp/result";
import type { User } from "./user.types";
import type { Db } from "@/db/client";
import { users } from "@/db/schema";
import { handleSqliteConstraintError } from "@/db/errors";
import { eq } from "drizzle-orm";

export interface UserRepository {
  all(): Promise<User[]>;
  changeCurrentUserGroup(groupId: number): Promise<Result>;
}

export class UserDrizzleRepository implements UserRepository {
  constructor(
    private readonly db: Db,
    private readonly currentUser: Readonly<User>,
  ) {}

  all(): Promise<User[]> {
    return this.db.select().from(users).where(eq(users.groupId, this.currentUser.groupId));
  }

  async changeCurrentUserGroup(groupId: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db.update(users).set({ groupId }).where(eq(users.id, this.currentUser.id)),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
