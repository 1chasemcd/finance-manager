import { err, ok, type Result } from "@finapp/result";
import type { UserRepository } from "@/users/user.repository";
import type { InviteRepository } from "./invite.repository";
import type { Invite } from "./invite.types";
import type { User } from "@/users/user.types";

export const INVITE_VALID_DURATION = Temporal.Duration.from({ hours: 24 });

export class InviteService {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly currentUser: Readonly<User>,
    private readonly currentTime: () => Temporal.Instant,
  ) {}

  async getPendingInvites(): Promise<Invite[]> {
    // TODO this should eventually happen once in a daily job
    await this.invites.deleteExpired(this.getOldestValidInviteDate());
    return await this.invites.byEmail(this.currentUser.email);
  }

  async inviteUserToGroup(emailOfUserToInvite: string): Promise<void> {
    const { groupId } = this.currentUser;
    await this.invites.create(groupId, emailOfUserToInvite);
  }

  async acceptInviteToGroup(inviteId: number): Promise<Result> {
    const invite = await this.getInviteById(inviteId);
    if (invite.isErr) return invite;

    const userId = this.currentUser.id;
    await this.users.update(userId, { groupId: invite.data.groupId });
    await this.invites.delete(invite.data.id);
    return ok();
  }

  async declineInviteToGroup(inviteId: number): Promise<Result> {
    const invite = await this.getInviteById(inviteId);
    if (invite.isErr) return invite;

    await this.invites.delete(invite.data.id);
    return ok();
  }

  private getOldestValidInviteDate(): Temporal.Instant {
    return this.currentTime().subtract(INVITE_VALID_DURATION);
  }

  private async getInviteById(inviteId: number): Promise<Result<Invite>> {
    const invite = (await this.getPendingInvites()).find((i) => i.id == inviteId);
    if (!invite) return err();
    return ok(invite);
  }
}
