import { eq } from "drizzle-orm";
import { users } from "@/db/schema";
import type { Db } from "@/db/client";
import type { UserToCreate, User } from "./user.types";
import { err, match, ok, type Result } from "@finapp/result";
import { handleSqliteConstraintError } from "@/db/errors";
import { never, required } from "@/core/helpers";

export interface GlobalUserRepository {
  bySubject(subject: string): Promise<User | undefined>;
  byGroup(groupId: number): Promise<User[]>;
  create(user: UserToCreate): Promise<Result<User>>;
}

export class GlobalUserDrizzleRepository implements GlobalUserRepository {
  constructor(private readonly db: Db) {}
  async bySubject(subject: string): Promise<User | undefined> {
    const [row] = await this.db.select().from(users).where(eq(users.subject, subject)).limit(1);
    return row;
  }

  byGroup(groupId: number) {
    return this.db.select().from(users).where(eq(users.groupId, groupId));
  }

  async create(user: UserToCreate): Promise<Result<User>> {
    const result = await handleSqliteConstraintError(() =>
      this.db.insert(users).values(user).returning(),
    );
    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueErr: () => err(),
      Default: never,
    });
  }
}
