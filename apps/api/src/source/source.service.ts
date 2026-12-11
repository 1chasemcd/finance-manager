import type { Conflict, DuplicateName, NotFound, Source } from "./source.types";
import { ok, type Result } from "@finapp/result";
import type { SourceRepository } from "./source.repository";
import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

export class SourceService {
  constructor(private readonly sources: SourceRepository) {}

  all(): Promise<Source[]> {
    return this.sources.all();
  }

  get(id: number): Promise<Source | undefined> {
    return this.sources.byId(id);
  }

  create(request: CreateSourceRequest): Promise<Result<Source, DuplicateName | Conflict>> {
    normalizeProp(request, "fileFormatId");
    return this.sources.create(request);
  }

  async update(
    id: number,
    request: UpdateSourceRequest,
  ): Promise<Result<Source, NotFound | DuplicateName | Conflict>> {
    normalizeProp(request, "fileFormatId");
    const result = await this.sources.update(id, request);
    if (result.isErr) return result;
    return ok({ id, ...request });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const result = await this.sources.delete(id);
    if (result.isErr) return result;
    return ok();
  }
}
