import { err, ok, type Result } from "@finapp/result";
import type { Invite } from "./invite.types";
import type { InviteRepository } from "./invite.repository";
import type { Db } from "@/db/client";
import { invites } from "@/db/schema";
import { eq, lt } from "drizzle-orm";

export class InviteDrizzleRepository implements InviteRepository {
  constructor(private readonly db: Db) {}

  async create(groupId: number, emailToInvite: string): Promise<Result<Invite>> {
    const [newRow] = await this.db.insert(invites).values({ groupId, emailToInvite }).returning();
    if (!newRow) return err();
    return ok(newRow);
  }
  async byEmail(email: string): Promise<Invite[]> {
    return await this.db.select().from(invites).where(eq(invites.emailToInvite, email));
  }
  async delete(id: number): Promise<Result> {
    const res = await this.db.delete(invites).where(eq(invites.id, id));
    if (res.meta.changes === 0) return err();
    return ok();
  }
  async deleteExpired(expirationDate: Temporal.Instant): Promise<void> {
    await this.db.delete(invites).where(lt(invites.createdAt, expirationDate));
  }
}
