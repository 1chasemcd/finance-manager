import { describe, expect, it } from "vitest";
import { UserService } from "@/user/user.service";
import { createMockUserRepository } from "../test-utils/mock-repositories";
import type { User } from "@/user/user.types";
import type { GroupId } from "@/group/group.types";

function setup() {
  const currentUser = {} as User;
  const users: User[] = [];
  const userRepo = createMockUserRepository(currentUser, users);
  const sut = new UserService(userRepo);
  let nextId = 0;

  const seedUser = () => {
    const id = nextId++;
    const user = {
      id,
      groupId: 0 as GroupId,
      firstName: "first",
      lastName: "last",
      email: `user-${id.toString()}@example.com`,
      subject: `user-${id.toString()}`,
    };
    users.push(user);
    return user;
  };

  return {
    sut,
    seedUser,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("UserService.all", () => {
  it("returns the users with the matching group", async () => {
    const { sut, seedUser, setCurrentUser } = setup();
    const user = seedUser();
    const teammate = seedUser();

    setCurrentUser(user);
    expect(await sut.all()).toEqual([user, teammate]);
  });
});
