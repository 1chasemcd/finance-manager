import { describe, expect, it } from "vitest";
import { createCurrentUserService } from "@/identity/current-user.service";
import type { User } from "@/user/user.types";

function makeUser(): User {
  return {
    id: 1,
    groupId: 1,
    firstName: "Jane",
    lastName: "Doe",
    email: "jane@example.com",
    subject: "sub-1",
  };
}

describe("createCurrentUserService.require", () => {
  it("throws when no user has been assigned", () => {
    const sut = createCurrentUserService();

    expect(() => sut.require()).toThrow("No authenticated user in current request.");
  });

  it("returns the assigned user", () => {
    const sut = createCurrentUserService();
    const user = makeUser();

    sut.assign(user);

    expect(sut.require()).toEqual(user);
  });
});

describe("createCurrentUserService.assign", () => {
  it("freezes the assigned user", () => {
    const sut = createCurrentUserService();
    const user = makeUser();

    sut.assign(user);

    expect(Object.isFrozen(sut.require())).toBe(true);
  });

  it("throws when a user has already been assigned", () => {
    const sut = createCurrentUserService();

    sut.assign(makeUser());

    expect(() => {
      sut.assign(makeUser());
    }).toThrow("User cannot be reassigned.");
  });

  it("leaves the original user assigned after a failed reassignment", () => {
    const sut = createCurrentUserService();
    const user = makeUser();
    sut.assign(user);

    expect(() => {
      sut.assign({ ...makeUser(), id: 2 });
    }).toThrow();
    expect(sut.require()).toEqual(user);
  });
});
