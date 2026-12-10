import { describe, expect, it } from "vitest";
import { INVITE_VALID_DURATION, InviteService } from "@/invites/invite.service";
import {
  createMockInviteRepository,
  createMockUserRepository,
} from "../test-utils/mock-repositories";
import { unwrap } from "../test-utils/unwrap";
import { createMockClock } from "../test-utils/mock-clock";
import type { User } from "@/users/user.types";

const NOW = Temporal.Instant.from("2026-06-15T12:00:00.000Z");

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

function setup() {
  const clock = createMockClock(NOW);
  const users = createMockUserRepository();
  const invites = createMockInviteRepository(clock.currentTime);
  const currentUser = me;
  const service = new InviteService(users, invites, currentUser, clock.currentTime);
  users.records.push(me, other);

  return {
    clock,
    users,
    invites,
    service,
    me,
    other,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("InviteService.getPendingInvites", () => {
  it("returns only the current user's invites", async () => {
    const { service, invites, me, other } = setup();
    await unwrap(invites.create(2, me.email));
    await unwrap(invites.create(1, other.email));

    const pending = await service.getPendingInvites();

    expect(pending).toHaveLength(1);
    expect(pending[0]?.emailToInvite).toBe(me.email);
  });

  it("keeps invites issued within the validity window", async () => {
    const { service, invites, clock, me } = setup();
    await unwrap(invites.create(2, me.email));
    clock.advance(INVITE_VALID_DURATION.subtract({ hours: 1 }));

    expect(await service.getPendingInvites()).toHaveLength(1);
  });

  it("keeps an invite issued exactly at the window boundary", async () => {
    const { service, invites, clock, me } = setup();
    await unwrap(invites.create(2, me.email));
    clock.advance(INVITE_VALID_DURATION);

    expect(await service.getPendingInvites()).toHaveLength(1);
  });

  it("drops invites older than the validity window", async () => {
    const { service, invites, clock, me } = setup();
    await unwrap(invites.create(2, me.email));
    clock.advance(INVITE_VALID_DURATION.add({ milliseconds: 1 }));

    expect(await service.getPendingInvites()).toHaveLength(0);
  });
});

describe("InviteService.inviteUserToGroup", () => {
  it("invites an existing user into the current user's group", async () => {
    const { service, invites, me, other } = setup();

    await service.inviteUserToGroup(other.email);

    expect(invites.records).toHaveLength(1);
    expect(invites.records[0]).toMatchObject({
      groupId: me.groupId,
      emailToInvite: other.email,
      createdAt: NOW,
    });
  });

  it("does not create a second invite while one is still pending", async () => {
    const { service, invites, other } = setup();

    await service.inviteUserToGroup(other.email);
    await service.inviteUserToGroup(other.email);

    expect(invites.records).toHaveLength(1);
  });

  it("issues a fresh invite after the previous one expired", async () => {
    const { service, invites, clock, other } = setup();
    await service.inviteUserToGroup(other.email);
    const expiredId = invites.records[0]?.id;

    clock.advance(INVITE_VALID_DURATION.add({ hours: 1 }));
    await service.getPendingInvites();
    await service.inviteUserToGroup(other.email);

    expect(invites.records).toHaveLength(1);
    expect(invites.records[0]?.id).not.toBe(expiredId);
    expect(invites.records[0]?.createdAt).toEqual(NOW.add({ hours: 25 }));
  });
});

describe("InviteService.acceptInviteToGroup", () => {
  it("moves the current user into the inviting group and deletes the invite", async () => {
    const { service, invites, me, other, users, setCurrentUser } = setup();
    await service.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    await unwrap(service.acceptInviteToGroup(invite.id));

    expect((await users.byEmail(other.email))?.groupId).toBe(me.groupId);
    expect(invites.records).toHaveLength(0);
  });

  it("returns err for an unknown id", async () => {
    const { service } = setup();

    expect((await service.acceptInviteToGroup(-1)).isErr).toBe(true);
  });

  it("returns err for an invite addressed to somebody else", async () => {
    const { service, invites } = setup();
    const invite = await unwrap(invites.create(2, "fake@example.com"));

    expect((await service.acceptInviteToGroup(invite.id)).isErr).toBe(true);
  });

  it("returns err once the invite has expired", async () => {
    const { service, invites, clock, other, users, setCurrentUser } = setup();
    await service.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");
    clock.advance(INVITE_VALID_DURATION.add({ hours: 1 }));

    setCurrentUser(other);
    expect((await service.acceptInviteToGroup(invite.id)).isErr).toBe(true);
    expect((await users.byEmail(other.email))?.groupId).toBe(2);
  });

  it("cannot accept the same invite twice", async () => {
    const { service, invites, other, setCurrentUser } = setup();
    await service.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    unwrap(await service.acceptInviteToGroup(invite.id));
    expect((await service.acceptInviteToGroup(invite.id)).isErr).toBe(true);
  });
});

describe("InviteService.declineInviteToGroup", () => {
  it("deletes the invite without changing groups", async () => {
    const { service, invites, other, users, setCurrentUser } = setup();
    await service.inviteUserToGroup(other.email);
    const invite = invites.records[0];
    if (invite === undefined) throw new Error("expected an invite");

    setCurrentUser(other);
    unwrap(await service.declineInviteToGroup(invite.id));

    expect(invites.records).toHaveLength(0);
    expect((await users.byEmail(other.email))?.groupId).toBe(2);
  });

  it("returns err for an unknown id", async () => {
    const { service } = setup();

    expect((await service.declineInviteToGroup(-1)).isErr).toBe(true);
  });
});
