import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";
import { CategoryPatternService } from "@/categorization/category-pattern.service";

function setup() {
  const {
    repos: { categoryPatterns },
    seeds: { seedCategoryPattern, seedCategory },
  } = createInMemoryDataHarness();

  return {
    sut: new CategoryPatternService(categoryPatterns),
    seedCategoryPattern,
    seedCategory,
  };
}

describe("CategoryPatternService.all", () => {
  it("returns all category patterns for given groupId", async () => {
    const { sut, seedCategoryPattern } = setup();
    const r1 = await seedCategoryPattern();
    const r2 = await seedCategoryPattern();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(r1);
    expect(result).toContainEqual(r2);
  });

  it("returns empty array when there are no category patterns", async () => {
    const { sut } = setup();
    expect(await sut.all()).toEqual([]);
  });
});

describe("CategoryPatternService.create", () => {
  it("adds category pattern to db and returns same category pattern", async () => {
    const { sut, seedCategory } = setup();

    const pattern = "Coffee Shop";
    const category = await seedCategory();

    const returned = await unwrap(sut.create({ pattern, categoryId: category.id }));

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      pattern,
      categoryId: category.id,
    });

    const [created] = await sut.all();
    expect(created).toEqual(returned);
  });
});

describe("CategoryPatternService.delete", () => {
  it("removes category pattern", async () => {
    const { sut, seedCategoryPattern } = setup();
    const pattern = await seedCategoryPattern();
    expect(await sut.all()).toHaveLength(1);

    const result = await sut.delete(pattern.id);
    expect(result.isOk).toBe(true);

    expect(await sut.all()).toHaveLength(0);
  });

  it("returns NotFound when category pattern does not exist", async () => {
    const { sut } = setup();

    const result = await sut.delete(-1);
    expect(result.isErr && result.error).toBe("NotFound");
  });
});
