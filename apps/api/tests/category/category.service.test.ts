import { describe, expect, it } from "vitest";
import { CategoryService } from "@/category/category.service";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";
import { unwrap } from "../test-utils/unwrap";

function setup() {
  const {
    repos: { categories },
    seeds: { seedCategory },
  } = createInMemoryDataHarness();

  return { sut: new CategoryService(categories), seedCategory, categories };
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

describe("CategoryService.create", () => {
  it("adds category to db and returns same source", async () => {
    const { sut } = setup();
    const name = "Groceries";
    const type = "observed";

    const returned = await unwrap(sut.create({ name, type }));

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({ id: returned.id, name, type });

    const [created] = await sut.all();
    expect(created).toEqual(returned);
  });
});

describe("CategoryService.update", () => {
  it("updates category and returns result", async () => {
    const { sut, seedCategory, categories } = setup();
    const category = await seedCategory();

    const result = await unwrap(
      sut.update(category.id, {
        name: "New name",
      }),
    );

    expect(result).toEqual({
      id: category.id,
      name: "New name",
      type: category.type,
    });

    expect(categories.records[0]?.name).toBe("New name");
  });
});

describe("CategoryService.delete", () => {
  it("removes source", async () => {
    const { sut, seedCategory } = setup();
    const category = await seedCategory();

    const result = await sut.delete(category.id);
    expect(result.isOk).toBe(true);

    const list = await sut.all();
    expect(list).toEqual([]);
  });

  it("returns err when category does not exist", async () => {
    const { sut } = setup();

    const result = await sut.delete(-1);
    expect(result.isErr).toBe(true);
  });
});
