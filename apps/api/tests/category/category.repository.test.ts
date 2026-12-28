import { describe, expect, it } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { categories, categoryPatterns },
    seeds: { seedCategory, seedCategoryPattern },
  } = await createD1DataHarness();

  return { sut: categories, categoryPatterns, seedCategory, seedCategoryPattern };
}

describe("CategoryDrizzleRepository.byId", () => {
  it("returns category with specified id", async () => {
    const { sut, seedCategory } = await setup();
    const category = await seedCategory();

    expect(await sut.byId(category.id)).toEqual({
      id: category.id,
      name: category.name,
      type: category.type,
    });
  });

  it("returns undefined when category is not within request group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    const created = await seedCategoryInOtherGroup();

    expect(await sut.byId(created.id)).toBeUndefined();
  });

  it("returns undefined for an unknown id", async () => {
    const { sut } = await setup();
    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("CategoryDrizzleRepository.all", () => {
  it("returns empty array when there are no categories", async () => {
    const { sut } = await setup();

    expect(await sut.all()).toEqual([]);
  });

  it("does not include categories from other group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    await seedCategoryInOtherGroup();

    expect(await sut.all()).toEqual([]);
  });

  it("returns all categories for given groupId", async () => {
    const { sut, seedCategory } = await setup();
    const c1 = await seedCategory();
    const c2 = await seedCategory();

    expect((await sut.all()).sort()).toEqual([c1, c2].sort());
  });
});

describe("CategoryDrizzleRepository.create", () => {
  it("adds category to db and returns same category", async () => {
    const { sut } = await setup();

    const name = "Groceries";
    const type = "observed";

    const returned = await unwrap(sut.create({ name, type }));
    const created = await sut.byId(returned.id);

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      name,
      type,
    });
    expect(created).toEqual(returned);
  });

  it("returns DuplicateNameErr when name is duplicate within the group", async () => {
    const { sut, seedCategory } = await setup();
    const existing = await seedCategory();

    const result = await unwrapError(sut.create({ name: existing.name, type: "observed" }));

    expect(result).toBe("DuplicateNameErr");
  });

  it("allows the same name in a different group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();

    const existing = await seedCategoryInOtherGroup();

    const result = await sut.create({ name: existing.name, type: "estimate" });
    expect(result.isOk).toBe(true);
  });
});

describe("CategoryDrizzleRepository.update", () => {
  it("updates category", async () => {
    const { sut, seedCategory } = await setup();

    const name = "Dining";

    const category = await seedCategory();

    const result = await sut.update(category.id, {
      name,
    });

    expect(result.isOk).toBe(true);

    const updated = await sut.byId(category.id);

    expect(updated).toEqual({
      id: category.id,
      name,
      type: category.type,
    });
  });

  it("returns DuplicateNameErr when name is duplicate", async () => {
    const { sut, seedCategory } = await setup();
    const existing = await seedCategory();
    const toUpdate = await seedCategory();

    const result = await unwrapError(
      sut.update(toUpdate.id, {
        name: existing.name,
      }),
    );

    expect(result).toBe("DuplicateNameErr");
  });

  it("returns InvalidOperationErr category does not exist", async () => {
    const { sut } = await setup();

    const result = await unwrapError(
      sut.update(-1, {
        name: "Missing",
      }),
    );
    expect(result).toBe("InvalidOperationErr");
  });

  it("returns InvalidOperationErr when category to update is in other group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();

    const category = await seedCategoryInOtherGroup();

    const result = await unwrapError(
      sut.update(category.id, {
        name: "New Name",
      }),
    );
    expect(result).toBe("InvalidOperationErr");
  });
});

describe("CategoryDrizzleRepository.delete", () => {
  it("removes category", async () => {
    const { sut, seedCategory } = await setup();
    const category = await seedCategory();

    const result = await sut.delete(category.id);

    expect(result.isOk).toBe(true);
    expect(await sut.all()).toEqual([]);
  });

  it("removes assigned category patterns", async () => {
    const { sut, categoryPatterns, seedCategory, seedCategoryPattern } = await setup();
    const category = await seedCategory();
    await seedCategoryPattern({ category });
    await seedCategoryPattern({ category });

    expect((await categoryPatterns.all()).length).toBe(2);
    const result = await sut.delete(category.id);

    expect(result.isOk).toBe(true);
    expect((await categoryPatterns.all()).length).toBe(0);
  });

  it("return InvalidOperationErr category does not exist", async () => {
    const { sut } = await setup();
    const result = await unwrapError(sut.delete(-1));
    expect(result).toBe("InvalidOperationErr");
  });

  it("throws when category to delete is in other group", async () => {
    const { sut } = await setup();
    const { seedCategory: seedCategoryInOtherGroup } = await setup();
    const category = await seedCategoryInOtherGroup();

    const result = await unwrapError(sut.delete(category.id));
    expect(result).toBe("InvalidOperationErr");
  });
});
