import { err, ok, type Result } from "@finapp/result";
import type { CurrentUser } from "@/identity/current-user";
import type { UserRepository } from "@/users/user.repository";
import type { InviteRepository } from "./invite.repository";
import type { Invite } from "./invite.types";

export const INVITE_VALID_DURATION_MS = 24 * 60 * 60 * 1000;

export class InviteService {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly currentUser: CurrentUser,
    private readonly currentTime: () => Date,
  ) {}

  async getPendingInvites(): Promise<Invite[]> {
    await this.invites.deleteExpired(this.getOldestValidInviteDate());

    const user = this.currentUser.require();
    return this.invites.byUser(user.id);
  }

  async inviteUserToGroup(emailOfUserToInvite: string): Promise<void> {
    const groupId = this.currentUser.require().groupId;

    const user = await this.users.byEmail(emailOfUserToInvite);
    if (!user) return; // fail silently if user not found

    await this.invites.create(groupId, user.id);
  }

  async acceptInviteToGroup(inviteId: number): Promise<Result> {
    const invite = await this.getInviteById(inviteId);
    if (invite.isErr) return invite;

    const userId = this.currentUser.require().id;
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

  private getOldestValidInviteDate(): Date {
    return new Date(this.currentTime().getTime() - INVITE_VALID_DURATION_MS);
  }

  private async getInviteById(inviteId: number): Promise<Result<Invite>> {
    const invite = (await this.getPendingInvites()).find((i) => i.id == inviteId);
    if (!invite) return err();
    return ok(invite);
  }
}
