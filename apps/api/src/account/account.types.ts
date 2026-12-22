import z from "zod";

export const inviteUserSchema = z.object({
  email: z.email(),
});

interface AccountInfoUser {
  firstName: string;
  lastName: string;
  email: string;
}

interface PendingInvite {
  inviteId: number;
  groupMembers: AccountInfoUser[];
  createdAt: Temporal.Instant;
}

export interface AccountInfo {
  me: AccountInfoUser;
  groupMembers: AccountInfoUser[];
  pendingInvite?: PendingInvite;
}
