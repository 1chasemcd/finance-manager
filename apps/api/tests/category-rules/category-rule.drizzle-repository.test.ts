import { describe, expect, it } from "vitest";
import { createRepositoryContainer } from "../test-utils/repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { unwrap } from "../test-utils/unwrap";
import { createMockD1 } from "../test-utils/mock-d1";

const d1 = createMockD1();
const repos = createRepositoryContainer(d1);
const { categoryPatterns } = repos;
const { seedGroup, seedCategory, seedCategoryPattern } = createDataSeeds(repos);

describe("CategoryPatternDrizzleRepository.all", () => {
  it("returns empty array when there are no category rules", async () => {
    const group = await seedGroup();

    expect(await categoryPatterns.all(group.id)).toEqual([]);
  });

  it("does not include category rules from other group", async () => {
    const group = await seedGroup();
    await seedCategoryPattern({ group });
    const otherGroup = await seedGroup();

    expect(await categoryPatterns.all(otherGroup.id)).toEqual([]);
  });

  it("returns all category rules for given groupId", async () => {
    const group = await seedGroup();
    const r1 = await seedCategoryPattern({ group });
    const r2 = await seedCategoryPattern({ group });

    expect((await categoryPatterns.all(group.id)).sort()).toEqual([r1, r2].sort());
  });
});

describe("CategoryPatternDrizzleRepository.create", () => {
  it("adds category rule to db and returns same category rule", async () => {
    const pattern = "Coffee Shop";

    const group = await seedGroup();
    const category = await seedCategory({ group });

    const returned = await unwrap(
      categoryPatterns.create(group.id, { pattern, categoryId: category.id }),
    );
    const [created] = await categoryPatterns.all(group.id);

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      pattern,
      categoryId: category.id,
    });
    expect(created).toEqual(returned);
  });

  it("returns err when category is not within request group", async () => {
    const group = await seedGroup();
    const otherGroup = await seedGroup();
    const category = await seedCategory({ group: otherGroup });

    const result = await categoryPatterns.create(group.id, {
      pattern: "Coffee Shop",
      categoryId: category.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when pattern is duplicate within the group", async () => {
    const group = await seedGroup();
    const existing = await seedCategoryPattern({ group });
    const category = await seedCategory({ group });

    const result = await categoryPatterns.create(group.id, {
      pattern: existing.pattern,
      categoryId: category.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("allows the same pattern in a different group", async () => {
    const group = await seedGroup();
    const existing = await seedCategoryPattern({ group });
    const otherGroup = await seedGroup();
    const category = await seedCategory({ group: otherGroup });

    const result = await categoryPatterns.create(otherGroup.id, {
      pattern: existing.pattern,
      categoryId: category.id,
    });

    expect(result.isOk).toBe(true);
  });
});

describe("CategoryPatternDrizzleRepository.delete", () => {
  it("removes category rule", async () => {
    const group = await seedGroup();
    const rule = await seedCategoryPattern({ group });

    const result = await categoryPatterns.delete(group.id, rule.id);

    expect(result.isOk).toBe(true);
    expect(await categoryPatterns.all(group.id)).toEqual([]);
  });

  it("returns err when category rule does not exist", async () => {
    const group = await seedGroup();

    const result = await categoryPatterns.delete(group.id, -1);

    expect(result.isErr).toBe(true);
  });
});
