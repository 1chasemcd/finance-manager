import { describe, expect, it } from "vitest";
import { CategoryService } from "@/category/category.service";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";

function setup() {
  const {
    repos: { categories },
    seeds: { seedCategory },
  } = createInMemoryDataHarness();

  return {
    sut: new CategoryService(categories),
    seedCategory,
  };
}

describe("CategoryService.all", () => {
  it("returns all categories for given groupId", async () => {
    const { sut, seedCategory } = setup();
    const c1 = await seedCategory();
    const c2 = await seedCategory();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(c1);
    expect(result).toContainEqual(c2);
  });

  it("returns empty array when there are no categories", async () => {
    const { sut } = setup();

    expect(await sut.all()).toEqual([]);
  });
});
