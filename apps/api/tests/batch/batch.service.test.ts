import { describe, expect, it } from "vitest";
import { BatchService } from "@/batch/batch.service";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";

function setup() {
  const {
    repos: { batches },
    seeds: { seedBatch },
  } = createInMemoryDataHarness();

  return { sut: new BatchService(batches), seedBatch, batches };
}

describe("BatchService.all", () => {
  it("returns all batches for given groupId", async () => {
    const { sut, seedBatch } = setup();
    const b1 = await seedBatch();
    const b2 = await seedBatch();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(b1);
    expect(result).toContainEqual(b2);
  });

  it("returns empty array when there are no batches", async () => {
    const { sut } = setup();

    expect(await sut.all()).toEqual([]);
  });
});
