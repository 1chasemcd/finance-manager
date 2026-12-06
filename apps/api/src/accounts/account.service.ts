import type { UserRepository } from "@/users/user.repository";
import type { AccountInfo } from "./account.types";
import type { User } from "@/users/user.types";
import type { InviteService } from "@/invites/invite.service";

export class AccountService {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteService,
    private readonly currentUser: User,
  ) {}

  async getAccountInfo(): Promise<AccountInfo> {
    const members = (await this.users.byGroup(this.currentUser.groupId)).map((m) => mapUser(m));

    const res: AccountInfo = {
      me: mapUser(this.currentUser),
      groupMembers: members,
    };

    const invites = await this.invites.getPendingInvites();

    if (invites.length == 0) return res;

    const oldest = invites.reduce((oldest, current) =>
      Temporal.Instant.compare(current.createdAt, oldest.createdAt) < 0 ? current : oldest,
    );

    const inviteMembers = (await this.users.byGroup(oldest.groupId)).map((m) => mapUser(m));

    res.pendingInvite = {
      inviteId: oldest.id,
      groupMembers: inviteMembers,
      createdAt: oldest.createdAt,
    };

    return res;
  }
}

function mapUser(user: User) {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  };
}
