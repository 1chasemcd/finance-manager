import { groups } from "@/db/schema";
import type { Db } from "@/db/client";
import type { GroupId } from "@/group/group.types";
import { required } from "@/core/helpers";

export interface GlobalGroupRepository {
  create(): Promise<GroupId>;
}

export class GlobalGroupDrizzleRepository implements GlobalGroupRepository {
  constructor(private readonly db: Db) {}

  async create() {
    const [group] = await this.db.insert(groups).values({}).returning();
    return required(group?.id) as GroupId;
  }
}
