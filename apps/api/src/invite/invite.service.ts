import { err } from "@finapp/result";
import type { UserRepository } from "@/user/user.repository";
import type { InviteRepository } from "./invite.repository";

export class InviteService {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
  ) {}

  getPendingInvites() {
    return this.invites.byCurrentUser();
  }

  async inviteUserToGroup(emailOfUserToInvite: string) {
    await this.invites.create(emailOfUserToInvite);
  }

  async acceptInviteToGroup(inviteId: number) {
    const invite = await this.getInviteById(inviteId);
    if (!invite) return err();

    const changeResult = await this.users.changeCurrentUserGroup(invite.groupId);
    if (changeResult.isErr) return err();
    return this.invites.delete(invite.id);
  }

  async declineInviteToGroup(inviteId: number) {
    return this.invites.delete(inviteId);
  }

  private async getInviteById(inviteId: number) {
    return (await this.getPendingInvites()).find((i) => i.id == inviteId);
  }
}
