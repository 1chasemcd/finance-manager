import { describe, expect, it } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { categoryPatterns, categories },
    seeds: { seedCategory, seedCategoryPattern },
  } = await createD1DataHarness();

  return { sut: categoryPatterns, categories, seedCategory, seedCategoryPattern };
}
describe("CategoryPatternDrizzleRepository.all", () => {
  it("returns empty array when there are no category patterns", async () => {
    const { sut } = await setup();
    expect(await sut.all()).toEqual([]);
  });

  it("does not include category patterns from other group", async () => {
    const { sut } = await setup();
    const { seedCategoryPattern: seedCategoryPatternInOtherGroup } = await setup();
    await seedCategoryPatternInOtherGroup();

    expect(await sut.all()).toEqual([]);
  });

  it("returns all category patterns for given groupId", async () => {
    const { sut, seedCategoryPattern } = await setup();
    const r1 = await seedCategoryPattern();
    const r2 = await seedCategoryPattern();

    expect((await sut.all()).sort()).toEqual([r1, r2].sort());
  });
});

describe("CategoryPatternDrizzleRepository.create", () => {
  it("adds category pattern to db and returns same category pattern", async () => {
    const { sut, seedCategory } = await setup();
    const pattern = "Coffee Shop";

    const category = await seedCategory();

    const returned = await unwrap(sut.create({ pattern, categoryId: category.id }));
    const [created] = await sut.all();

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      pattern,
      categoryId: category.id,
    });
    expect(created).toEqual(returned);
  });

  it("returns InvalidOperationErr when category is not within request group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    const category = await seedCategoryInOtherGroup();

    const result = await unwrapError(
      sut.create({
        pattern: "Coffee Shop",
        categoryId: category.id,
      }),
    );

    expect(result).toBe("InvalidOperationErr");
  });

  it("returns DuplicatePatternErr when pattern is duplicate within the group", async () => {
    const { sut, seedCategory, seedCategoryPattern } = await setup();
    const existing = await seedCategoryPattern();
    const category = await seedCategory();

    const result = await unwrapError(
      sut.create({
        pattern: existing.pattern,
        categoryId: category.id,
      }),
    );

    expect(result).toBe("DuplicatePatternErr");
  });

  it("allows the same pattern in a different group", async () => {
    const { sut, seedCategory } = await setup();
    const { seedCategoryPattern: seedCategoryPatternInOtherGroup } = await setup();
    const existing = await seedCategoryPatternInOtherGroup();
    const category = await seedCategory();

    const result = await sut.create({
      pattern: existing.pattern,
      categoryId: category.id,
    });

    expect(result.isOk).toBe(true);
  });
});

describe("CategoryPatternDrizzleRepository.delete", () => {
  it("removes category pattern", async () => {
    const { sut, seedCategoryPattern } = await setup();
    const pattern = await seedCategoryPattern();

    await sut.delete(pattern.id);
    expect(await sut.all()).toEqual([]);
  });

  it("returns err when category pattern does not exist", async () => {
    const { sut } = await setup();
    const result = await sut.delete(-1);
    expect(result.isErr).toBe(true);
  });
});
