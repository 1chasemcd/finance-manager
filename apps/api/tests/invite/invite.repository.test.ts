import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createMockD1 } from "../test-utils/mock-d1";
import { InviteDrizzleRepository } from "@/invite/invite.repository";
import { createDb } from "@/db/client";
import { GlobalUserDrizzleRepository } from "@/user/global-user.repository";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";
import type { User } from "@/user/user.types";
import { required } from "@/core/helpers";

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
  const currentUser = {} as User;

  const sut = new InviteDrizzleRepository(db, currentUser);
  return {
    sut,
    seedUser,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("InviteDrizzleRepository.create", () => {
  it("inserts an invite with a id and a creation timestamp", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const me = await seedUser("me@example.com");
    const invitee = await seedUser("invitee@example.com");

    setCurrentUser(me);
    unwrap(await sut.create(invitee.email));

    setCurrentUser(invitee);
    const rows = await sut.byCurrentUser();
    expect(rows).toHaveLength(1);
    const invite = required(rows[0]);

    expect(invite.groupId).toBe(me.groupId);
    expect(invite.emailToInvite).toBe(invitee.email);
    expect(invite.createdAt).toBeInstanceOf(Temporal.Instant);
    expect(invite.createdAt.until(Temporal.Now.instant()).total("millisecond")).toBeLessThan(
      HOUR_MS,
    );
  });

  it("allows inviting the same user to a different group", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const me = await seedUser("me@example.com");
    const invitee = await seedUser("invitee@example.com");
    const other = await seedUser("other@example.com");

    setCurrentUser(me);
    unwrap(await sut.create(invitee.email));

    setCurrentUser(other);
    unwrap(await sut.create(invitee.email));

    setCurrentUser(invitee);
    expect(await sut.byCurrentUser()).toHaveLength(2);
  });
});

describe("InviteDrizzleRepository.byCurrentUser", () => {
  it("returns only that user's invites", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();

    const me = await seedUser("me@example.com");
    const invitee1 = await seedUser("invitee1@example.com");
    const invitee2 = await seedUser("invitee2@example.com");

    setCurrentUser(me);
    unwrap(await sut.create(invitee1.email));
    unwrap(await sut.create(invitee2.email));

    setCurrentUser(invitee1);
    expect(await sut.byCurrentUser()).toHaveLength(1);
  });
});

describe("InviteDrizzleRepository.delete", () => {
  it("deletes an existing invite", async () => {
    const { sut, seedUser, setCurrentUser } = await setup();
    const me = await seedUser("me@example.com");
    const invitee = await seedUser("invitee@example.com");

    setCurrentUser(me);
    unwrap(await sut.create(invitee.email));

    setCurrentUser(invitee);
    const rows = await sut.byCurrentUser();
    const invite = required(rows[0]);

    unwrap(await sut.delete(invite.id));
    expect(await sut.byCurrentUser()).toEqual([]);
  });

  it("returns err when there is nothing to delete", async () => {
    const { sut, setCurrentUser, seedUser } = await setup();
    const me = await seedUser("me@example.com");

    setCurrentUser(me);
    expect((await sut.delete(1234)).isErr).toBe(true);
  });
});
