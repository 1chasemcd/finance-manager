import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createRepositoryContainer } from "../test-utils/repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { createFakeD1 } from "../test-utils/d1";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const d1 = await createFakeD1();
const repos = await createRepositoryContainer(d1);
const { seedUser } = createDataSeeds(repos);
const { invites } = repos;

describe("InviteDrizzleRepository.create", () => {
  it("inserts an invite with a id and a creation timestamp", async () => {
    const user = await seedUser();
    const other = await seedUser();

    unwrap(await invites.create(user.groupId, other.id));

    const rows = await invites.byUser(other.id);
    expect(rows).toHaveLength(1);
    const invite = rows[0];
    if (invite === undefined) throw new Error("expected an invite");

    expect(invite.groupId).toBe(user.groupId);
    expect(invite.userId).toBe(other.id);
    expect(invite.createdAt).toBeInstanceOf(Date);
    expect(Math.abs(invite.createdAt.getTime() - Date.now())).toBeLessThan(HOUR_MS);
  });

  it("allows inviting the same user to a different group", async () => {
    const first = await seedUser();
    const second = await seedUser();
    const invitee = await seedUser();

    unwrap(await invites.create(first.groupId, invitee.id));
    unwrap(await invites.create(second.groupId, invitee.id));

    expect(await invites.byUser(invitee.id)).toHaveLength(2);
  });
});

describe("InviteDrizzleRepository.byUser", () => {
  it("returns only that user's invites", async () => {
    const user = await seedUser();
    const invitee = await seedUser();
    const otherInvitee = await seedUser();

    unwrap(await invites.create(user.groupId, invitee.id));
    unwrap(await invites.create(user.groupId, otherInvitee.id));

    expect(await invites.byUser(invitee.id)).toHaveLength(1);
    expect(await invites.byUser(9999)).toEqual([]);
  });
});

describe("InviteDrizzleRepository.delete", () => {
  it("deletes an existing invite", async () => {
    const user = await seedUser();
    const invitee = await seedUser();
    unwrap(await invites.create(user.groupId, invitee.id));
    const [invite] = await invites.byUser(invitee.id);
    if (invite === undefined) throw new Error("expected an invite");

    unwrap(await invites.delete(invite.id));
    expect(await invites.byUser(invitee.id)).toEqual([]);
  });

  it("returns DeleteError when there is nothing to delete", async () => {
    expect((await invites.delete(4242)).isErr).toBe(true);
  });

  it("returns DeleteError when the invite was already deleted", async () => {
    const user = await seedUser();
    const invitee = await seedUser();
    unwrap(await invites.create(user.groupId, invitee.id));
    const [invite] = await invites.byUser(invitee.id);
    if (invite === undefined) throw new Error("expected an invite");

    unwrap(await invites.delete(invite.id));
    expect((await invites.delete(invite.id)).isErr).toBe(true);
  });
});

describe("InviteDrizzleRepository.deleteExpired", () => {
  it("removes invites created before the cutoff", async () => {
    const user = await seedUser();
    const staleInvitee = await seedUser();
    const freshInvitee = await seedUser();
    unwrap(await invites.create(user.groupId, staleInvitee.id));
    unwrap(await invites.create(user.groupId, freshInvitee.id));
    const [stale] = await invites.byUser(staleInvitee.id);
    if (stale === undefined) throw new Error("expected an invite");

    const staleCreatedAt = Math.floor((Date.now() - 2 * DAY_MS) / 1000);
    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(staleCreatedAt, stale.id)
      .run();

    await invites.deleteExpired(new Date(Date.now() - DAY_MS));

    expect(await invites.byUser(staleInvitee.id)).toEqual([]);
    expect(await invites.byUser(freshInvitee.id)).toHaveLength(1);
  });

  it("keeps invites created exactly at the cutoff", async () => {
    const user = await seedUser();
    const invitee = await seedUser();
    unwrap(await invites.create(user.groupId, invitee.id));
    const [invite] = await invites.byUser(invitee.id);
    if (invite === undefined) throw new Error("expected an invite");

    const cutoffSeconds = Math.floor(Date.now() / 1000) - Math.floor(DAY_MS / 1000);
    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(cutoffSeconds, invite.id)
      .run();

    await invites.deleteExpired(new Date(cutoffSeconds * 1000));

    expect(await invites.byUser(invitee.id)).toHaveLength(1);

    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(cutoffSeconds - 1, invite.id)
      .run();
    await invites.deleteExpired(new Date(cutoffSeconds * 1000));

    expect(await invites.byUser(invitee.id)).toEqual([]);
  });
});
