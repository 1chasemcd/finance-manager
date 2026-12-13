import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createMockD1 } from "../test-utils/mock-d1";
import { createDb } from "@/db/client";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";
import { UserDrizzleRepository } from "@/user/user.repository";
import type { User } from "@/user/user.types";

async function setup() {
  const currentUser: User = {} as User;
  const d1 = await createMockD1();
  const db = createDb(d1);
  const groups = new GlobalGroupDrizzleRepository(db);
  const globalUsers = new GlobalUserDrizzleRepository(db);
  const sut = new UserDrizzleRepository(db, currentUser);

  let nextId = 0;
  const seedUser = async (groupId?: number) =>
    unwrap(
      globalUsers.create({
        groupId: groupId ?? (await groups.create()),
        firstName: "first",
        lastName: "last",
        email: `user-${(nextId++).toString()}@example.com`,
        subject: `user-${(nextId++).toString()}`,
      }),
    );

  return {
    sut,
    seedUser,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("UserDrizzleRepository.all", () => {
  it("returns all users in the current group", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const user = await seedUser();
    const teammate = await seedUser(user.groupId);
    await seedUser();

    setCurrentUser(user);
    expect(await sut.all()).toEqual([user, teammate]);
  });
});

describe("UserDrizzleRepository.changeCurrentUserGroup", () => {
  it("moves user to new group", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const user = await seedUser();
    const other = await seedUser();

    setCurrentUser(user);
    expect(await sut.all()).toHaveLength(1);

    setCurrentUser(other);
    await unwrap(sut.changeCurrentUserGroup(user.groupId));

    setCurrentUser(user);
    expect(await sut.all()).toHaveLength(2);
  });

  it("returns err when group does not exist", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const user = await seedUser();

    setCurrentUser(user);
    const result = await sut.changeCurrentUserGroup(-1);
    expect(result.isErr).toBe(true);
  });
});
