import type { Source } from "./source.types";
import { err, ok, type Result } from "@finapp/result";
import type { SourceRepository } from "./source.repository";
import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class SourceService {
  constructor(private readonly sources: SourceRepository) {}

  all(): Promise<Source[]> {
    return this.sources.all();
  }

  get(id: number): Promise<Source | undefined> {
    return this.sources.byId(id);
  }

  create(request: CreateSourceRequest): Promise<Result<Source>> {
    normalizeProp(request, "fileFormatId");
    return this.sources.create(request);
  }

  async update(
    id: number,
    request: UpdateSourceRequest,
  ): Promise<Result<Source, NotFound | Conflict>> {
    normalizeProp(request, "fileFormatId");

    const existing = await this.sources.byId(id);
    if (!existing) return err("NotFound");

    const result = await this.sources.update(id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const existing = await this.sources.byId(id);
    if (!existing) return err("NotFound");

    const result = await this.sources.delete(id);
    if (result.isErr) return err("Conflict");

    return ok();
  }
}
