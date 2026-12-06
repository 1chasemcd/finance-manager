import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createRepositoryContainer } from "../test-utils/repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { createMockD1 } from "../test-utils/mock-d1";

const HOUR_MS = 60 * 60 * 1000;

const d1 = await createMockD1();
const repos = createRepositoryContainer(d1);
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
    expect(invite.createdAt).toBeInstanceOf(Temporal.Instant);
    expect(
      Math.abs(invite.createdAt.since(Temporal.Now.instant()).total("millisecond")),
    ).toBeLessThan(HOUR_MS);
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

    const staleCreatedAt = Temporal.Now.instant().subtract({ days: 2 }).epochMilliseconds;
    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(staleCreatedAt, stale.id)
      .run();

    await invites.deleteExpired(Temporal.Now.instant().subtract({ days: 1 }));

    expect(await invites.byUser(staleInvitee.id)).toEqual([]);
    expect(await invites.byUser(freshInvitee.id)).toHaveLength(1);
  });

  it("keeps invites created exactly at the cutoff", async () => {
    const user = await seedUser();
    const invitee = await seedUser();
    unwrap(await invites.create(user.groupId, invitee.id));
    const [invite] = await invites.byUser(invitee.id);
    if (invite === undefined) throw new Error("expected an invite");

    const cutoff = Temporal.Now.instant().subtract({ days: 1 });
    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(cutoff.epochMilliseconds, invite.id)
      .run();

    await invites.deleteExpired(cutoff);

    expect(await invites.byUser(invitee.id)).toHaveLength(1);

    await d1
      .prepare("UPDATE invites SET created_at = ? WHERE id = ?")
      .bind(cutoff.epochMilliseconds - 1, invite.id)
      .run();
    await invites.deleteExpired(cutoff);

    expect(await invites.byUser(invitee.id)).toEqual([]);
  });
});
