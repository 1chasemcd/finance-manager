import { err, match, ok, type Result } from "@finapp/result";
import type { Invite } from "./invite.types";
import type { Db } from "@/db/client";
import { invites } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import type { User } from "@/user/user.types";
import { handleSqliteConstraintError } from "@/db/errors";
import { never, required } from "@/core/helpers";

export interface InviteRepository {
  byCurrentUser(): Promise<Invite[]>;
  create(emailToInvite: string): Promise<Result<Invite>>;
  delete(id: number): Promise<Result>;
}

export class InviteDrizzleRepository implements InviteRepository {
  constructor(
    private readonly db: Db,
    private readonly currentUser: Readonly<User>,
  ) {}

  async byCurrentUser() {
    return await this.db
      .select()
      .from(invites)
      .where(eq(invites.emailToInvite, this.currentUser.email));
  }

  async delete(id: number) {
    const response = await this.db
      .delete(invites)
      .where(and(eq(invites.emailToInvite, this.currentUser.email), eq(invites.id, id)));
    if (response.meta.changes === 0) return err();
    return ok();
  }

  async create(emailToInvite: string) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(invites)
        .values({ groupId: this.currentUser.groupId, emailToInvite })
        .returning(),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueError: () => err(),
      Default: never,
    });
  }
}
