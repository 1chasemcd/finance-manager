import type { UserRepository } from "./user.repository";
import type { User } from "./user.types";

export class UserService {
  constructor(private readonly users: UserRepository) {}

  all(): Promise<User[]> {
    return this.users.all();
  }
}
