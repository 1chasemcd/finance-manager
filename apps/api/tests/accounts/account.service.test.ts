import { describe, expect, it } from "vitest";
import { AccountService } from "@/accounts/account.service";
import { InviteService } from "@/invites/invite.service";
import { createMockClock } from "../test-utils/mock-clock";
import {
  createMockInviteRepository,
  createMockUserRepository,
} from "../test-utils/mock-repositories";
import { unwrap } from "../test-utils/unwrap";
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
const teammate = {
  id: 2,
  email: "teammate@example.com",
  firstName: "Team",
  lastName: "Mate",
  subject: "subject-teammate",
  groupId: 1,
};
const stranger = {
  id: 3,
  email: "stranger@example.com",
  firstName: "Stran",
  lastName: "Ger",
  subject: "subject-stranger",
  groupId: 2,
};

function setup() {
  const currentUser: User = me;

  const clock = createMockClock(NOW);
  const users = createMockUserRepository();
  const invites = createMockInviteRepository(clock.currentTime);
  const inviteService = new InviteService(users, invites, currentUser, clock.currentTime);
  const service = new AccountService(users, inviteService, currentUser);
  users.records.push(me, teammate, stranger);

  return {
    clock,
    users,
    invites,
    service,
    me,
    teammate,
    stranger,
    setCurrentUser: (user: User) => Object.assign(currentUser, user),
  };
}

describe("AccountService.getAccountInfo", () => {
  it("returns the current user and their group members without internal ids", async () => {
    const { service } = setup();

    const info = await service.getAccountInfo();

    expect(info.me).toEqual({
      firstName: "Me",
      lastName: "Myself",
      email: "me@example.com",
    });
    expect(info.groupMembers).toEqual([
      { firstName: "Me", lastName: "Myself", email: "me@example.com" },
      { firstName: "Team", lastName: "Mate", email: "teammate@example.com" },
    ]);
  });

  it("omits pendingInvite when there is nothing pending", async () => {
    const { service } = setup();

    const info = await service.getAccountInfo();

    expect(info).not.toHaveProperty("pendingInvite");
  });

  it("omits pendingInvite when the only invite has expired", async () => {
    const { clock, service, invites, me } = setup();
    await unwrap(invites.create(2, me.email));
    clock.advance({ hours: 25 });

    const info = await service.getAccountInfo();

    expect(info).not.toHaveProperty("pendingInvite");
  });

  it("describes a pending invite with the inviting group's members", async () => {
    const { service, invites, me } = setup();
    const invite = await unwrap(invites.create(2, me.email));

    const info = await service.getAccountInfo();

    expect(info.pendingInvite).toEqual({
      inviteId: invite.id,
      groupMembers: [{ firstName: "Stran", lastName: "Ger", email: "stranger@example.com" }],
      createdAt: invite.createdAt,
    });
  });

  it("reports the oldest pending invite when several exist", async () => {
    const { service, invites, me, clock } = setup();
    const oldest = await unwrap(invites.create(2, me.email));
    clock.advance({ hours: 1 });
    await unwrap(invites.create(1, me.email));

    const info = await service.getAccountInfo();

    expect(info.pendingInvite?.inviteId).toBe(oldest.id);
    expect(info.pendingInvite?.groupMembers).toEqual([
      { firstName: "Stran", lastName: "Ger", email: "stranger@example.com" },
    ]);
  });

  it("ignores invites addressed to other users", async () => {
    const { service, invites, stranger } = setup();
    await unwrap(invites.create(2, stranger.email));

    const info = await service.getAccountInfo();

    expect(info).not.toHaveProperty("pendingInvite");
  });
});
