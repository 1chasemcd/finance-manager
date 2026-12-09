import { eq } from "drizzle-orm";
import { groups, users } from "@/db/schema";
import type { Db } from "@/db/client";
import type { CreateUserInput, User } from "./user.types";
import { err, ok, type Result } from "@finapp/result";
import { handleSqliteConstraintError } from "@/db/errors";

export interface GlobalUserRepository {
  bySubject(subject: string): Promise<User | undefined>;
  byGroup(groupId: number): Promise<User[]>;
  create(input: CreateUserInput): Promise<Result<User>>;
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

  async create(input: CreateUserInput): Promise<Result<User>> {
    const [group] = await this.db.insert(groups).values({}).returning();
    if (!group) return err();

    const result = await handleSqliteConstraintError(async () =>
      this.db
        .insert(users)
        .values({ ...input, groupId: group.id })
        .returning(),
    );
    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }
}
