import { describe, expect, it } from "vitest";
import { createMockD1 } from "../test-utils/mock-d1";
import { GroupDrizzleRepository } from "@/groups/group.drizzle-repository";
import { createDb } from "@/db/client";

const d1 = createMockD1();
const groups = new GroupDrizzleRepository(createDb(d1));

describe("GroupDrizzleRepository.create", () => {
  it("inserts a group and returns it", async () => {
    const group = await groups.create();

    expect(group.id).toBeGreaterThan(0);
    expect((await d1.prepare("SELECT id FROM groups").all()).results).toEqual([{ id: group.id }]);
  });

  it("assigns a new id to every group", async () => {
    const first = await groups.create();
    const second = await groups.create();

    expect(second.id).not.toBe(first.id);
    expect((await d1.prepare("SELECT id FROM groups ORDER BY id").all()).results).toEqual([
      { id: first.id },
      { id: second.id },
    ]);
  });
});
