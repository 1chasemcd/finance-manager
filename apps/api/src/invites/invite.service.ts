import { err, ok, type Result } from "@finapp/result";
import type { UserRepository } from "@/users/user.repository";
import type { InviteRepository } from "./invite.repository";
import type { Invite } from "./invite.types";

export class InviteService {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
  ) {}

  getPendingInvites(): Promise<Invite[]> {
    return this.invites.byCurrentUser();
  }

  async inviteUserToGroup(emailOfUserToInvite: string): Promise<void> {
    await this.invites.create(emailOfUserToInvite);
  }

  async acceptInviteToGroup(inviteId: number): Promise<Result> {
    const invite = await this.getInviteById(inviteId);
    if (!invite) return err();

    await this.users.changeCurrentUserGroup(invite.groupId);
    await this.invites.delete(invite.id);
    return ok();
  }

  async declineInviteToGroup(inviteId: number): Promise<Result> {
    const invite = await this.getInviteById(inviteId);
    if (!invite) return err();

    await this.invites.delete(invite.id);
    return ok();
  }

  private async getInviteById(inviteId: number) {
    return (await this.getPendingInvites()).find((i) => i.id == inviteId);
  }
}
