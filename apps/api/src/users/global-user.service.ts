import type { GlobalUserRepository } from "@/users/global-user.repository";
import type { User } from "@/users/user.types";
import type { Result } from "@finapp/result";

interface OnboardUserInput {
  email: string;
  name: string | undefined;
  sub: string;
}

export class GlobalUserService {
  constructor(private readonly users: GlobalUserRepository) {}

  async findUser(sub: string): Promise<User | undefined> {
    return this.users.bySubject(sub);
  }

  async onboardUser(input: OnboardUserInput): Promise<Result<User>> {
    const { firstName, lastName } = splitName(input.name);

    return this.users.create({
      email: input.email,
      firstName,
      lastName,
      subject: input.sub,
    });
  }
}

function splitName(name: string | undefined): { firstName: string; lastName: string } {
  const trimmed = name?.trim() ?? "";
  const separator = trimmed.indexOf(" ");

  if (separator === -1) return { firstName: trimmed, lastName: "" };

  return {
    firstName: trimmed.slice(0, separator),
    lastName: trimmed.slice(separator + 1).trim(),
  };
}
