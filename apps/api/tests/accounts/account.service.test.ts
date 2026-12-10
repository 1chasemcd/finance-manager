import { describe, expect, it } from "vitest";
import { AccountService } from "@/account/account.service";
import { InviteService } from "@/invite/invite.service";
import { createMockClock } from "../test-utils/mock-clock";
import {
  createMockGlobalUserRepository,
  createMockInviteRepository,
  createMockUserRepository,
} from "../test-utils/mock-repositories";
import { unwrap } from "../test-utils/unwrap";
import type { User } from "@/user/user.types";

const NOW = Temporal.Instant.from("2026-06-15T12:00:00.000Z");

function makeUser(id: number, groupId: number, name: string): User {
  const [firstName = "First", lastName = "Last"] = name.split(" ");
  const email = `${firstName.toLowerCase()}${lastName.toLowerCase()}@example.com`;
  const subject = `sub-${firstName.toLowerCase()}${lastName.toLowerCase()}}`;

  return { id, groupId, firstName, lastName, email, subject };
}

function setup() {
  const me = makeUser(1, 1, "Me Myself");
  const teammate = makeUser(2, 1, "Team Mate");
  const stranger = makeUser(3, 2, "Stran Ger");
  const users: User[] = [me, teammate, stranger];

  const currentUser = {} as User;
  Object.assign(currentUser, me);

  const clock = createMockClock(NOW);

  const globalUserRepo = createMockGlobalUserRepository(users);
  const userRepo = createMockUserRepository(currentUser, users);
  const invites = createMockInviteRepository(currentUser, clock.currentTime);
  const inviteService = new InviteService(userRepo, invites);
  const service = new AccountService(globalUserRepo, userRepo, inviteService, currentUser);

  return {
    clock,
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
      email: "memyself@example.com",
    });
    expect(info.groupMembers).toEqual([
      { firstName: "Me", lastName: "Myself", email: "memyself@example.com" },
      { firstName: "Team", lastName: "Mate", email: "teammate@example.com" },
    ]);
  });

  it("omits pendingInvite when there is nothing pending", async () => {
    const { service } = setup();

    const info = await service.getAccountInfo();

    expect(info).not.toHaveProperty("pendingInvite");
  });

  it("describes a pending invite with the inviting group's members", async () => {
    const { service, invites, me, stranger, setCurrentUser } = setup();

    setCurrentUser(stranger);
    const invite = await unwrap(invites.create(me.email));

    setCurrentUser(me);
    const info = await service.getAccountInfo();

    expect(info.pendingInvite).toEqual({
      inviteId: invite.id,
      groupMembers: [{ firstName: "Stran", lastName: "Ger", email: "stranger@example.com" }],
      createdAt: invite.createdAt,
    });
  });

  it("reports the oldest pending invite when several exist", async () => {
    const { service, invites, me, teammate, stranger, clock, setCurrentUser } = setup();

    setCurrentUser(stranger);
    await unwrap(invites.create(me.email));

    clock.advance({ hours: -1 });
    setCurrentUser(teammate);
    const oldest = await unwrap(invites.create(me.email));

    setCurrentUser(me);
    const info = await service.getAccountInfo();

    expect(info.pendingInvite?.inviteId).toBe(oldest.id);
  });

  it("ignores invites addressed to other users", async () => {
    const { service, invites, me, teammate, stranger, setCurrentUser } = setup();

    setCurrentUser(stranger);
    await unwrap(invites.create(teammate.email));

    setCurrentUser(me);
    const info = await service.getAccountInfo();

    expect(info).not.toHaveProperty("pendingInvite");
  });
});
