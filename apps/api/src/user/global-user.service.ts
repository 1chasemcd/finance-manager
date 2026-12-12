import type { GlobalUserRepository } from "@/user/global-user.repository";
import type { GlobalGroupRepository } from "../group/global-group.repository";

interface OnboardUserInput {
  email: string;
  name: string | undefined;
  sub: string;
}

export class GlobalUserService {
  constructor(
    private readonly groups: GlobalGroupRepository,
    private readonly users: GlobalUserRepository,
  ) {}

  async findUser(sub: string) {
    return this.users.bySubject(sub);
  }

  async onboardUser(input: OnboardUserInput) {
    const { firstName, lastName } = splitName(input.name);

    const groupId = await this.groups.create();
    return this.users.create({
      email: input.email,
      firstName,
      lastName,
      subject: input.sub,
      groupId,
    });
  }
}

function splitName(name: string | undefined) {
  const trimmed = name?.trim() ?? "";
  const separator = trimmed.indexOf(" ");

  if (separator === -1) return { firstName: trimmed, lastName: "" };

  return {
    firstName: trimmed.slice(0, separator),
    lastName: trimmed.slice(separator + 1).trim(),
  };
}
