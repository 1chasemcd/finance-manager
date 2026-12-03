import type { Source } from "./source.types";
import type { CurrentUser } from "@/identity/current-user";
import { err, ok, type Result } from "@finapp/result";
import type { SourceRepository } from "./source.repository";
import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class SourceService {
  constructor(
    private readonly sources: SourceRepository,
    private readonly currentUser: CurrentUser,
  ) {}

  all(): Promise<Source[]> {
    const { groupId } = this.currentUser.require();
    return this.sources.all(groupId);
  }

  get(id: number): Promise<Source | undefined> {
    const { groupId } = this.currentUser.require();
    return this.sources.byId(groupId, id);
  }

  create(request: CreateSourceRequest): Promise<Result<Source>> {
    normalizeProp(request, "fileFormatId");

    const { groupId } = this.currentUser.require();
    return this.sources.create(groupId, request);
  }

  async update(
    id: number,
    request: UpdateSourceRequest,
  ): Promise<Result<Source, NotFound | Conflict>> {
    normalizeProp(request, "fileFormatId");

    const { groupId } = this.currentUser.require();

    const existing = await this.sources.byId(groupId, id);
    if (!existing) return err("NotFound");

    const result = await this.sources.update(groupId, id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const { groupId } = this.currentUser.require();

    const existing = await this.sources.byId(groupId, id);
    if (!existing) return err("NotFound");

    const result = await this.sources.delete(groupId, id);
    if (result.isErr) return err("Conflict");

    return ok();
  }
}
