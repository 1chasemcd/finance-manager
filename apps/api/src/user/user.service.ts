import type { UserRepository } from "./user.repository";

export class UserService {
  constructor(private readonly users: UserRepository) {}

  all() {
    return this.users.all();
  }
}
