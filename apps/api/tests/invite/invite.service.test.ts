import { describe, expect, it } from "vitest";
import { InviteService } from "@/invite/invite.service";
import {
  createMockInviteRepository,
  createMockUserRepository,
} from "../test-utils/mock-repositories";
import { unwrap } from "../test-utils/unwrap";
import { createMockClock } from "../test-utils/mock-clock";
import type { User } from "@/user/user.types";

const NOW = Temporal.Instant.from("2026-06-15T12:00:00.000Z");

function setup() {
  const me = {
    id: 1,
    email: "me@example.com",
    firstName: "Me",
    lastName: "Myself",
    subject: "subject-me",
    groupId: 1,
  };
  const other = {
    id: 2,
    email: "other@example.com",
    firstName: "Other",
    lastName: "Person",
    subject: "subject-other",
    groupId: 2,
  };

  const currentUser = {} as User;
  Object.assign(currentUser, me);
  const clock = createMockClock(NOW);
  const users = createMockUserRepository(currentUser, [me, other]);
  const invites = createMockInviteRepository(currentUser, clock.currentTime);
  const sut = new InviteService(users, invites);

  return {
    clock,
    users,
    invites,
    sut,
    me,
    other,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("InviteService.getPendingInvites", () => {
  it("returns only the current user's invites", async () => {
    const { sut, invites, me, other } = setup();
    await unwrap(invites.create(me.email));
    await unwrap(invites.create(other.email));

    const pending = await sut.getPendingInvites();

    expect(pending).toHaveLength(1);
    expect(pending[0]?.emailToInvite).toBe(me.email);
  });
});

describe("InviteService.inviteUserToGroup", () => {
  it("invites an existing user into the current user's group", async () => {
    const { sut, invites, me, other } = setup();

    await sut.inviteUserToGroup(other.email);

    expect(invites.records).toHaveLength(1);
    expect(invites.records[0]).toMatchObject({
      groupId: me.groupId,
      emailToInvite: other.email,
      createdAt: NOW,
    });
  });

  it("does not create a second invite while one is still pending", async () => {
    const { sut, invites, other } = setup();

    await sut.inviteUserToGroup(other.email);
    await sut.inviteUserToGroup(other.email);

    expect(invites.records).toHaveLength(1);
  });
});

describe("InviteService.acceptInviteToGroup", () => {
  it("moves the current user into the inviting group and deletes the invite", async () => {
    const { sut, invites, me, other, setCurrentUser } = setup();
    await sut.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    await unwrap(sut.acceptInviteToGroup(invite.id));

    expect(other.groupId).toBe(me.groupId);
    expect(invites.records).toHaveLength(0);
  });

  it("returns err for an unknown id", async () => {
    const { sut } = setup();

    expect((await sut.acceptInviteToGroup(-1)).isErr).toBe(true);
  });

  it("returns err for an invite addressed to somebody else", async () => {
    const { sut, invites } = setup();
    const invite = await unwrap(invites.create("fake@example.com"));

    expect((await sut.acceptInviteToGroup(invite.id)).isErr).toBe(true);
  });

  it("cannot accept the same invite twice", async () => {
    const { sut, invites, other, setCurrentUser } = setup();
    await sut.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    unwrap(await sut.acceptInviteToGroup(invite.id));
    expect((await sut.acceptInviteToGroup(invite.id)).isErr).toBe(true);
  });
});

describe("InviteService.declineInviteToGroup", () => {
  it("deletes the invite without changing groups", async () => {
    const { sut, invites, me, other, setCurrentUser } = setup();
    await sut.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    unwrap(await sut.declineInviteToGroup(invite.id));

    expect(me.groupId).not.toEqual(other.groupId);
    expect(invites.records).toHaveLength(0);
  });

  it("returns err for an unknown id", async () => {
    const { sut } = setup();

    expect((await sut.declineInviteToGroup(-1)).isErr).toBe(true);
  });
});
