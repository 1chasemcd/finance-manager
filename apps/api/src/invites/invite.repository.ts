import { err, ok, type Result } from "@finapp/result";
import type { Invite } from "./invite.types";
import type { Db } from "@/db/client";
import { invites } from "@/db/schema";
import { and, eq, lt } from "drizzle-orm";
import type { User } from "@/users/user.types";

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

  async byCurrentUser(): Promise<Invite[]> {
    return await this.db
      .select()
      .from(invites)
      .where(eq(invites.emailToInvite, this.currentUser.email));
  }
  async delete(id: number): Promise<Result> {
    const res = await this.db
      .delete(invites)
      .where(and(eq(invites.emailToInvite, this.currentUser.email), eq(invites.id, id)));
    if (res.meta.changes === 0) return err();
    return ok();
  }

  async deleteExpired(expirationDate: Temporal.Instant): Promise<void> {
    await this.db.delete(invites).where(lt(invites.createdAt, expirationDate));
  }

  async create(emailToInvite: string): Promise<Result<Invite>> {
    const [newRow] = await this.db
      .insert(invites)
      .values({ groupId: this.currentUser.groupId, emailToInvite })
      .returning();
    if (!newRow) return err();
    return ok(newRow);
  }
}
