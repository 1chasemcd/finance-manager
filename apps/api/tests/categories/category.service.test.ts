import { describe, expect, it } from "vitest";
import { createFakeRepositoryContainer } from "../test-utils/repository-container";
import { createDataSeeds } from "../test-utils/seeds";
import { CategoryService } from "@/categories/category.service";
import { CurrentUser } from "@/identity/current-user";

const repos = createFakeRepositoryContainer();
const { seedGroup, seedUser, seedCategory } = createDataSeeds(repos);

async function setup() {
  const group = await seedGroup();
  const user = await seedUser({ group });
  const currentUser = new CurrentUser(() => ({ user }));
  return {
    group,
    user,
    service: new CategoryService(repos.categories, currentUser),
  };
}

describe("CategoryService.all", () => {
  it("returns all categories for given groupId", async () => {
    const { group, service } = await setup();
    const c1 = await seedCategory({ group });
    const c2 = await seedCategory({ group });

    const result = await service.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(c1);
    expect(result).toContainEqual(c2);
  });

  it("returns empty array when there are no categories", async () => {
    const { service } = await setup();

    expect(await service.all()).toEqual([]);
  });

  it("does not include categories from other group", async () => {
    const { service } = await setup();
    const otherGroup = await seedGroup();
    await seedCategory({ group: otherGroup });

    expect(await service.all()).toEqual([]);
  });
});
