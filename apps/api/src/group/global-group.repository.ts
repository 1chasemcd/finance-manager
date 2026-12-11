import { groups } from "@/db/schema";
import type { Db } from "@/db/client";
import { invariant } from "@finapp/result";
import type { GroupId } from "@/group/group.types";

export interface GlobalGroupRepository {
  create(): Promise<GroupId>;
}

export class GlobalGroupDrizzleRepository implements GlobalGroupRepository {
  constructor(private readonly db: Db) {}

  async create() {
    const [group] = await this.db.insert(groups).values({}).returning();
    invariant(group, "Expected group to be created");
    return group.id as GroupId;
  }
}
