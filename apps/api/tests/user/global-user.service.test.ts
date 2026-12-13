import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { GlobalUserService } from "@/user/global-user.service";
import {
  createMockGlobalUserRepository,
  createMockGroupRepository,
} from "../test-utils/mock-repositories";

function setup() {
  const groups = createMockGroupRepository();
  const users = createMockGlobalUserRepository();
  const sut = new GlobalUserService(groups, users);
  let nextId = 0;
  const seedUser = async () =>
    unwrap(
      users.create({
        groupId: await groups.create(),
        firstName: "first",
        lastName: "last",
        email: `user-${(nextId++).toString()}@example.com`,
        subject: `user-${(nextId++).toString()}`,
      }),
    );

  return {
    sut,
    users,
    seedUser,
  };
}

describe("GlobalUserService.findUser", () => {
  it("returns the user with that subject", async () => {
    const { sut, seedUser } = setup();
    const created = await seedUser();

    expect(await sut.findUser(created.subject)).toEqual(created);
  });

  it("returns undefined for an unknown subject", async () => {
    const { sut } = setup();

    expect(await sut.findUser("missing")).toBeUndefined();
  });
});

describe("GlobalUserService.onboardUser", () => {
  it("creates user record", async () => {
    const email = "test@example.com";
    const name = "Test User";
    const sub = "sub-123";

    const { sut } = setup();
    const result = await unwrap(sut.onboardUser({ email, name, sub }));

    expect(result).toEqual({
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      subject: "sub-123",
      groupId: 0,
      id: 0,
    });
  });

  it("sets first name when only one name part provided", async () => {
    const email = "test@example.com";
    const name = "Firstname";
    const sub = "sub-123";

    const { sut } = setup();
    const result = await unwrap(sut.onboardUser({ email, name, sub }));

    expect(result.firstName).toBe("Firstname");
    expect(result.lastName).toBe("");
  });

  it("leaves name blank when undefined", async () => {
    const email = "test@example.com";
    const name = undefined;
    const sub = "sub-123";

    const { sut } = setup();
    const result = await unwrap(sut.onboardUser({ email, name, sub }));

    expect(result.firstName).toBe("");
    expect(result.lastName).toBe("");
  });
});
