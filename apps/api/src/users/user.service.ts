import { type Result } from "@finapp/result";
import type { UserRepository } from "./user.repository";
import type { User } from "./user.types";
import type { GroupRepository } from "@/groups/group.repository";

interface OnboardUserInput {
  email: string;
  name: string | undefined;
  subject: string;
}

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly groups: GroupRepository,
  ) {}

  bySubject(subject: string): Promise<User | undefined> {
    return this.users.bySubject(subject);
  }

  byGroup(groupId: number): Promise<User[]> {
    return this.users.byGroup(groupId);
  }

  async onboardUser(input: OnboardUserInput): Promise<Result<User>> {
    const group = await this.groups.create();
    const { firstName, lastName } = splitName(input.name ?? "");

    return this.users.create({
      email: input.email,
      firstName,
      lastName,
      subject: input.subject,
      groupId: group.id,
    });
  }
}

function splitName(name: string): { firstName: string; lastName: string } {
  const trimmed = name.trim();
  const separator = trimmed.indexOf(" ");

  if (separator === -1) return { firstName: trimmed, lastName: "" };

  return {
    firstName: trimmed.slice(0, separator),
    lastName: trimmed.slice(separator + 1).trim(),
  };
}
