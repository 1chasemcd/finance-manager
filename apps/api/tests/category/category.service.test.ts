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
    });

    expect(categories.records[0]?.name).toBe("New name");
  });
});
