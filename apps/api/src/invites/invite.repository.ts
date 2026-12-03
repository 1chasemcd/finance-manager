import type { Result } from "@finapp/result";
import type { Invite } from "./invite.types";

export interface InviteRepository {
  byUser(userId: number): Promise<Invite[]>;
  create(groupId: number, userId: number): Promise<Result<Invite>>;
  delete(id: number): Promise<Result>;
  deleteExpired(expirationDate: Temporal.Instant): Promise<void>;
}
