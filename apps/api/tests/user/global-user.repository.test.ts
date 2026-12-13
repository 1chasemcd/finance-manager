import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createMockD1 } from "../test-utils/mock-d1";
import { createDb } from "@/db/client";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";

async function setup() {
  const d1 = await createMockD1();
  const db = createDb(d1);
  const groups = new GlobalGroupDrizzleRepository(db);
  const sut = new GlobalUserDrizzleRepository(db);
  let nextId = 0;
  const seedUser = async () =>
    unwrap(
      sut.create({
        groupId: await groups.create(),
        firstName: "first",
        lastName: "last",
        email: `user-${(nextId++).toString()}@example.com`,
        subject: `user-${(nextId++).toString()}`,
      }),
    );

  return {
    sut,
    groups,
    seedUser,
  };
}

describe("GlobalUserDrizzleRepository.bySubject", () => {
  it("returns the user with that subject", async () => {
    const { sut, seedUser } = await setup();
    const created = await seedUser();

    expect(await sut.bySubject(created.subject)).toEqual(created);
  });

  it("returns undefined for an unknown subject", async () => {
    const { sut } = await setup();

    expect(await sut.bySubject("missing")).toBeUndefined();
  });
});

describe("GlobalUserDrizzleRepository.byGroup", () => {
  it("returns only the members of the group", async () => {
    const { sut, seedUser } = await setup();

    const first = await seedUser();
    const second = await seedUser();
    expect(second.groupId).not.toBe(first.groupId);

    const members = await sut.byGroup(first.groupId);

    expect(members).toHaveLength(1);
    expect(members[0]?.subject).toBe(first.subject);
  });

  it("returns an empty list for an unknown group", async () => {
    const { sut } = await setup();
    expect(await sut.byGroup(999)).toEqual([]);
  });
});

describe("GlobalUserDrizzleRepository.create", () => {
  it("persists the new user", async () => {
    const { sut, groups } = await setup();

    const groupId = await groups.create();
    const created = unwrap(
      await sut.create({
        email: "jane@example.com",
        firstName: "Jane",
        lastName: "Doe",
        subject: "subject-1",
        groupId,
      }),
    );

    expect(created.id).toBeGreaterThan(0);
    expect(await sut.bySubject("subject-1")).toEqual(created);
  });

  it("returns err when the email is already taken", async () => {
    const { sut, groups } = await setup();

    const groupId = await groups.create();
    unwrap(
      await sut.create({
        email: "jane@example.com",
        firstName: "Jane",
        lastName: "Doe",
        subject: "subject-1",
        groupId,
      }),
    );

    expect(
      (
        await sut.create({
          email: "jane@example.com",
          firstName: "Other",
          lastName: "Person",
          subject: "subject-2",
          groupId,
        })
      ).isErr,
    ).toBe(true);
  });

  it("returns err when the subject is already taken", async () => {
    const { sut, groups } = await setup();

    const groupId = await groups.create();
    unwrap(
      await sut.create({
        email: "jane@example.com",
        firstName: "Jane",
        lastName: "Doe",
        subject: "subject-1",
        groupId,
      }),
    );

    expect(
      (
        await sut.create({
          email: "other@example.com",
          firstName: "Other",
          lastName: "Person",
          subject: "subject-1",
          groupId,
        })
      ).isErr,
    ).toBe(true);
  });
});
