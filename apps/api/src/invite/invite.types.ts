export interface Invite {
  id: number;
  groupId: number;
  emailToInvite: string;
  createdAt: Temporal.Instant;
}
