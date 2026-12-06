import { beforeAll, describe, expect, it } from "vitest";
import {
  createRepositoryContainer,
  type RepositoryContainer,
} from "../test-utils/repository-container";
import { createDataSeeds, type Seeds } from "../test-utils/seeds";
import { unwrap } from "../test-utils/unwrap";
import { clearD1, createMockD1 } from "../test-utils/mock-d1";
import type { CategoryRepository } from "@/categories/category.repository";
import { afterEach } from "node:test";

let d1: D1Database;
let repos: RepositoryContainer;
let seeds: Seeds;

let categories: CategoryRepository;

beforeAll(async () => {
  d1 = await createMockD1();
  repos = createRepositoryContainer(d1);
  seeds = createDataSeeds(repos);

  categories = repos.categories;
});

afterEach(async () => {
  await clearD1(d1);
});

describe("CategoryDrizzleRepository.byId", () => {
  it("returns category with specified id", async () => {
    const group = await seeds.seedGroup();
    const category = await seeds.seedCategory({ group });

    expect(await categories.byId(group.id, category.id)).toEqual({
      id: category.id,
      name: category.name,
    });
  });

  it("returns undefined when category is not within request group", async () => {
    const group = await seeds.seedGroup();
    const created = await seeds.seedCategory({ group });
    const otherGroup = await seeds.seedGroup();

    expect(await categories.byId(otherGroup.id, created.id)).toBeUndefined();
  });

  it("returns undefined for an unknown groupId and id", async () => {
    expect(await categories.byId(0, -1)).toBeUndefined();
  });
});

describe("CategoryDrizzleRepository.all", () => {
  it("returns empty array when there are no categories", async () => {
    const group = await seeds.seedGroup();

    expect(await categories.all(group.id)).toEqual([]);
  });

  it("does not include categories from other group", async () => {
    const group = await seeds.seedGroup();
    await seeds.seedCategory({ group });
    const otherGroup = await seeds.seedGroup();

    expect(await categories.all(otherGroup.id)).toEqual([]);
  });

  it("returns all categories for given groupId", async () => {
    const group = await seeds.seedGroup();
    const c1 = await seeds.seedCategory({ group });
    const c2 = await seeds.seedCategory({ group });

    expect((await categories.all(group.id)).sort()).toEqual([c1, c2].sort());
  });
});

describe("CategoryDrizzleRepository.create", () => {
  it("adds category to db and returns same category", async () => {
    const name = "Groceries";

    const group = await seeds.seedGroup();

    const returned = await unwrap(categories.create(group.id, { name }));
    const created = await categories.byId(group.id, returned.id);

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      name,
    });
    expect(created).toEqual(returned);
  });

  it("returns err when name is duplicate within the group", async () => {
    const group = await seeds.seedGroup();
    const existing = await seeds.seedCategory({ group });

    const result = await categories.create(group.id, { name: existing.name });

    expect(result.isErr).toBe(true);
  });

  it("allows the same name in a different group", async () => {
    const group = await seeds.seedGroup();
    const existing = await seeds.seedCategory({ group });
    const otherGroup = await seeds.seedGroup();

    const result = await categories.create(otherGroup.id, { name: existing.name });

    expect(result.isOk).toBe(true);
  });
});

describe("CategoryDrizzleRepository.update", () => {
  it("updates category", async () => {
    const name = "Dining";

    const group = await seeds.seedGroup();
    const category = await seeds.seedCategory({ group });

    const result = await categories.update(group.id, category.id, {
      name,
    });

    expect(result.isOk).toBe(true);

    const updated = await categories.byId(group.id, category.id);

    expect(updated).toEqual({
      id: category.id,
      name,
    });
  });

  it("returns err when name is duplicate", async () => {
    const group = await seeds.seedGroup();
    const existing = await seeds.seedCategory({ group });
    const toUpdate = await seeds.seedCategory({ group });

    const result = await categories.update(group.id, toUpdate.id, {
      name: existing.name,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when category does not exist", async () => {
    const group = await seeds.seedGroup();

    const result = await categories.update(group.id, -1, {
      name: "Missing",
    });

    expect(result.isErr).toBe(true);
  });
});

describe("CategoryDrizzleRepository.delete", () => {
  it("removes category", async () => {
    const group = await seeds.seedGroup();
    const category = await seeds.seedCategory({ group });

    const result = await categories.delete(group.id, category.id);

    expect(result.isOk).toBe(true);
    expect(await categories.all(group.id)).toEqual([]);
  });

  it("returns err when category does not exist", async () => {
    const group = await seeds.seedGroup();

    const result = await categories.delete(group.id, -1);

    expect(result.isErr).toBe(true);
  });

  it("removes assigned category rules", async () => {
    const group = await seeds.seedGroup();
    const category = await seeds.seedCategory({ group });
    await seeds.seedCategoryRule({ group, category });
    await seeds.seedCategoryRule({ group, category });

    expect((await repos.categoryRules.all(group.id)).length).toBe(2);
    const result = await categories.delete(group.id, category.id);

    expect(result.isOk).toBe(true);
    expect((await repos.categoryRules.all(group.id)).length).toBe(0);
  });
});
