import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createMockD1 } from "../test-utils/mock-d1";
import { InviteDrizzleRepository } from "@/invite/invite.repository";
import { createDb } from "@/db/client";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";
import type { User } from "@/user/user.types";

const HOUR_MS = 60 * 60 * 1000;

async function setup() {
  const d1 = await createMockD1();
  const db = createDb(d1);
  const groups = new GlobalGroupDrizzleRepository(db);
  const users = new GlobalUserDrizzleRepository(db);
  let nextId = 0;
  const seedUser = async (email: string) =>
    unwrap(
      users.create({
        groupId: await groups.create(),
        firstName: "first",
        lastName: "last",
        email,
        subject: `user-${(nextId++).toString()}`,
      }),
    );
  const user = await seedUser("user@example.com");
  const currentUser = {} as User;
  Object.assign(currentUser, user);

  const sut = new InviteDrizzleRepository(db, currentUser);
  return {
    sut,
    user,
    seedUser,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("InviteDrizzleRepository.create", () => {
  it("inserts an invite with a id and a creation timestamp", async () => {
    const { sut, user, seedUser, setCurrentUser } = await setup();
    const email = "invitee@example.com";
    const invitee = await seedUser(email);

    unwrap(await sut.create(email));

    setCurrentUser(invitee);
    const rows = await sut.byCurrentUser();
    expect(rows).toHaveLength(1);
    const invite = rows[0];
    if (invite === undefined) throw new Error("expected an invite");

    expect(invite.groupId).toBe(user.groupId);
    expect(invite.emailToInvite).toBe(email);
    expect(invite.createdAt).toBeInstanceOf(Temporal.Instant);
    expect(
      Math.abs(invite.createdAt.since(Temporal.Now.instant()).total("millisecond")),
    ).toBeLessThan(HOUR_MS);
  });

  it("allows inviting the same user to a different group", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const invitee = await seedUser("invitee@example.com");
    const other = await seedUser("other@example.com");

    unwrap(await sut.create(invitee.email));

    setCurrentUser(other);
    unwrap(await sut.create(invitee.email));

    setCurrentUser(invitee);
    expect(await sut.byCurrentUser()).toHaveLength(2);
  });
});

describe("InviteDrizzleRepository.byEmail", () => {
  it("returns only that user's invites", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();

    const invitee1 = await seedUser("invitee1@example.com");
    const invitee2 = await seedUser("invitee2@example.com");

    unwrap(await sut.create(invitee1.email));
    unwrap(await sut.create(invitee2.email));

    setCurrentUser(invitee1);
    expect(await sut.byCurrentUser()).toHaveLength(1);
  });
});

describe("InviteDrizzleRepository.delete", () => {
  it("deletes an existing invite", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const user = await seedUser("invitee@example.com");

    unwrap(await sut.create(user.email));
    setCurrentUser(user);
    const [invite] = await sut.byCurrentUser();
    if (invite === undefined) throw new Error("expected an invite");

    unwrap(await sut.delete(invite.id));
    expect(await sut.byCurrentUser()).toEqual([]);
  });

  it("returns DeleteError when there is nothing to delete", async () => {
    const { sut } = await setup();

    expect((await sut.delete(1234)).isErr).toBe(true);
  });
});
