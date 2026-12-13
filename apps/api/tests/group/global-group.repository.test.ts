import { describe, expect, it } from "vitest";
import { createMockD1 } from "../test-utils/mock-d1";
import { createDb } from "@/db/client";
import { GlobalGroupDrizzleRepository } from "@/group/global-group.repository";

async function setup() {
  const d1 = await createMockD1();
  const db = createDb(d1);

  const sut = new GlobalGroupDrizzleRepository(db);
  return {
    sut,
    d1,
  };
}
describe("GlobalGroupDrizzleRepository.create", () => {
  it("inserts a group and returns it", async () => {
    const { sut, d1 } = await setup();
    const group = await sut.create();

    expect(group).toBeGreaterThan(0);
    expect((await d1.prepare("SELECT id FROM groups").all()).results).toEqual([{ id: group }]);
  });

  it("assigns a new id to every group", async () => {
    const { sut, d1 } = await setup();

    const first = await sut.create();
    const second = await sut.create();

    expect(second).not.toBe(first);
    expect((await d1.prepare("SELECT id FROM groups ORDER BY id").all()).results).toEqual([
      { id: first },
      { id: second },
    ]);
  });
});
