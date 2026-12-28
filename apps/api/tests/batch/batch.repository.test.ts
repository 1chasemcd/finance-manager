import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { batches },
    seeds: { seedBatch, seedUser },
  } = await createD1DataHarness();

  return { sut: batches, seedBatch, seedUser };
}

describe("BatchDrizzleRepository.byId", () => {
  it("returns batch with specified id", async () => {
    const { sut, seedBatch } = await setup();
    const batch = await seedBatch();

    expect(await sut.byId(batch.id)).toEqual(batch);
  });

  it("returns undefined when batch is not within request group", async () => {
    const { sut } = await setup();
    const { seedBatch: seedBatchInOtherGroup } = await setup();
    const created = await seedBatchInOtherGroup();

    expect(await sut.byId(created.id)).toBeUndefined();
  });

  it("returns undefined for an unknown id", async () => {
    const { sut } = await setup();
    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("BatchDrizzleRepository.all", () => {
  it("returns empty array when there are no batches", async () => {
    const { sut } = await setup();

    expect(await sut.all()).toEqual([]);
  });

  it("does not include batches from other group", async () => {
    const { sut } = await setup();
    const { seedBatch: seedBatchInOtherGroup } = await setup();
    await seedBatchInOtherGroup();

    expect(await sut.all()).toEqual([]);
  });

  it("returns all batches for given groupId", async () => {
    const { sut, seedBatch } = await setup();
    const b1 = await seedBatch();
    const b2 = await seedBatch();

    expect((await sut.all()).sort()).toEqual([b1, b2].sort());
  });
});

describe("BatchDrizzleRepository.create", () => {
  it("adds batch to db and returns same batch", async () => {
    const { sut, seedUser } = await setup();
    const user = await seedUser();

    const returned = await unwrap(sut.create({ userId: user.id, type: "upload" }));
    const created = await sut.byId(returned.id);

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      counter: returned.counter,
      userId: user.id,
      createdAt: returned.createdAt,
      type: "upload",
    });
    expect(created).toEqual(returned);
  });

  it("increments counter on each creation", async () => {
    const { sut, seedUser } = await setup();
    const user = await seedUser();

    const batch1 = await unwrap(sut.create({ userId: user.id, type: "upload" }));
    const batch2 = await unwrap(sut.create({ userId: user.id, type: "upload" }));

    expect(batch1.counter).toBe(1);
    expect(batch2.counter).toBe(2);
  });

  it("creates a manual batch", async () => {
    const { sut, seedUser } = await setup();
    const user = await seedUser();

    const returned = await unwrap(sut.create({ userId: user.id, type: "manual" }));

    expect(returned.type).toBe("manual");
  });

  it("returns an error when user is in another group", async () => {
    const { sut } = await setup();
    const { seedUser: seedUserInOtherGroup } = await setup();
    const user = await seedUserInOtherGroup();

    const result = await sut.create({ userId: user.id, type: "upload" });

    expect(result.isErr).toBe(true);
  });
});
