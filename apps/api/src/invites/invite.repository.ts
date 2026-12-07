import type { Result } from "@finapp/result";
import type { Invite } from "./invite.types";

export interface InviteRepository {
  byEmail(email: string): Promise<Invite[]>;
  create(groupId: number, emailToInvite: string): Promise<Result<Invite>>;
  delete(id: number): Promise<Result>;
  deleteExpired(expirationDate: Temporal.Instant): Promise<void>;
}
