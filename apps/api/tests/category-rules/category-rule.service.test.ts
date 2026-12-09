import { describe, expect, it } from "vitest";
import { createMockRepositoryContainer } from "../test-utils/mock-repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { unwrap } from "../test-utils/unwrap";
import { CategoryPatternService } from "@/category-rules/category-rule.service";

const repos = createMockRepositoryContainer();
const { seedGroup, seedUser, seedCategory, seedCategoryPattern } = createDataSeeds(repos);

async function setup() {
  const group = await seedGroup();
  const user = await seedUser({ group });
  const currentUser = user;
  return {
    group,
    user,
    service: new CategoryPatternService(repos.categoryPatterns, currentUser),
  };
}

describe("CategoryPatternService.all", () => {
  it("returns all category rules for given groupId", async () => {
    const { group, service } = await setup();
    const r1 = await seedCategoryPattern({ group });
    const r2 = await seedCategoryPattern({ group });

    const result = await service.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(r1);
    expect(result).toContainEqual(r2);
  });

  it("returns empty array when there are no category rules", async () => {
    const { service } = await setup();

    expect(await service.all()).toEqual([]);
  });

  it("does not include category rules from other group", async () => {
    const { service } = await setup();
    const otherGroup = await seedGroup();
    await seedCategoryPattern({ group: otherGroup });

    expect(await service.all()).toEqual([]);
  });
});

describe("CategoryPatternService.create", () => {
  it("adds category rule to db and returns same category rule", async () => {
    const pattern = "Coffee Shop";

    const { group, service } = await setup();
    const category = await seedCategory({ group });

    const returned = await unwrap(service.create({ pattern, categoryId: category.id }));

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      pattern,
      categoryId: category.id,
    });

    const [created] = await repos.categoryPatterns.all(group.id);
    expect(created).toEqual(returned);
  });
});

describe("CategoryPatternService.delete", () => {
  it("removes category rule", async () => {
    const { group, service } = await setup();
    const rule = await seedCategoryPattern({ group });

    const result = await service.delete(rule.id);
    expect(result.isOk).toBe(true);

    expect(await repos.categoryPatterns.all(group.id)).toEqual([]);
  });

  it("returns NotFound when category rule does not exist", async () => {
    const { service } = await setup();

    const result = await service.delete(-1);
    expect(result.isErr && result.error).toBe("NotFound");
  });
});
