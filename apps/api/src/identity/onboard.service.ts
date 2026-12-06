import type { GroupRepository } from "@/groups/group.repository";
import type { UserRepository } from "@/users/user.repository";
import type { User } from "@/users/user.types";
import type { Result } from "@finapp/result";

interface OnboardUserInput {
  email: string;
  name: string | undefined;
  sub: string;
}

export function createUserAuthService(users: UserRepository, groups: GroupRepository) {
  return {
    async findUser(sub: string): Promise<User | undefined> {
      return users.bySubject(sub);
    },
    async onboardUser(input: OnboardUserInput): Promise<Result<User>> {
      const group = await groups.create();
      const { firstName, lastName } = splitName(input.name ?? "");

      return users.create({
        email: input.email,
        firstName,
        lastName,
        subject: input.sub,
        groupId: group.id,
      });
    },
  };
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
