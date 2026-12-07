import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import {
  createRepositoryContainer,
  type RepositoryContainer,
} from "../test-utils/repository-container";
import { createDataSeeds, type Seeds } from "../test-utils/seeds";
import { clearD1, createMockD1 } from "../test-utils/mock-d1";
import type { InviteRepository } from "@/invites/invite.repository";

const HOUR_MS = 60 * 60 * 1000;

let d1: D1Database;
let repos: RepositoryContainer;
let seeds: Seeds;

let invites: InviteRepository;

beforeAll(async () => {
  d1 = await createMockD1();
  repos = createRepositoryContainer(d1);
  seeds = createDataSeeds(repos);

  invites = repos.invites;
});

afterEach(async () => {
  await clearD1(d1);
});

describe("InviteDrizzleRepository.create", () => {
  it("inserts an invite with a id and a creation timestamp", async () => {
    const user = await seeds.seedUser();
    const email = "invitee@example.com";

    unwrap(await invites.create(user.groupId, email));

    const rows = await invites.byEmail(email);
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
    const first = await seeds.seedUser();
    const second = await seeds.seedUser();
    const email = "invitee@example.com";

    unwrap(await invites.create(first.groupId, email));
    unwrap(await invites.create(second.groupId, email));

    expect(await invites.byEmail(email)).toHaveLength(2);
  });
});

describe("InviteDrizzleRepository.byEmail", () => {
  it("returns only that user's invites", async () => {
    const user = await seeds.seedUser();
    const email = "invitee@example.com";
    const otherEmail = "other@example.com";

    unwrap(await invites.create(user.groupId, email));
    unwrap(await invites.create(user.groupId, otherEmail));

    expect(await invites.byEmail(email)).toHaveLength(1);
    expect(await invites.byEmail("additional@example.com")).toEqual([]);
  });
});

describe("InviteDrizzleRepository.delete", () => {
  it("deletes an existing invite", async () => {
    const user = await seeds.seedUser();
    const email = "invitee@example.com";

    unwrap(await invites.create(user.groupId, email));
    const [invite] = await invites.byEmail(email);
    if (invite === undefined) throw new Error("expected an invite");

    unwrap(await invites.delete(invite.id));
    expect(await invites.byEmail(email)).toEqual([]);
  });

  it("returns DeleteError when there is nothing to delete", async () => {
    expect((await invites.delete(1234)).isErr).toBe(true);
  });
});

describe("InviteDrizzleRepository.deleteExpired", () => {
  it("removes invites created before the cutoff", async () => {
    const user = await seeds.seedUser();
    const invitee = "stale@example.com";
    unwrap(await invites.create(user.groupId, invitee));
    const [invite] = await invites.byEmail(invitee);
    if (invite === undefined) throw new Error("expected an invite");

    await invites.deleteExpired(invite.createdAt.add({ seconds: 1 }));

    expect(await invites.byEmail(invitee)).toHaveLength(0);
  });

  it("keeps invites created after the cutoff", async () => {
    const user = await seeds.seedUser();
    const invitee = "stale@example.com";
    unwrap(await invites.create(user.groupId, invitee));
    const [invite] = await invites.byEmail(invitee);
    if (invite === undefined) throw new Error("expected an invite");

    await invites.deleteExpired(invite.createdAt.subtract({ seconds: 1 }));

    expect(await invites.byEmail(invitee)).toHaveLength(1);
  });

  it("keeps invites created after the cutoff", async () => {
    const user = await seeds.seedUser();
    const invitee = "stale@example.com";
    unwrap(await invites.create(user.groupId, invitee));
    const [invite] = await invites.byEmail(invitee);
    if (invite === undefined) throw new Error("expected an invite");

    await invites.deleteExpired(invite.createdAt);

    expect(await invites.byEmail(invitee)).toHaveLength(1);
  });
});
