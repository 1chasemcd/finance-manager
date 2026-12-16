import { ok } from "@finapp/result";
import type { SourceRepository } from "./source.repository";
import type { WriteSourceRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

export class SourceService {
  constructor(private readonly sources: SourceRepository) {}

  all() {
    return this.sources.all();
  }

  get(id: number) {
    return this.sources.byId(id);
  }

  create(request: WriteSourceRequest) {
    normalizeProp(request, "fileFormatId");
    return this.sources.create(request);
  }

  async update(id: number, request: WriteSourceRequest) {
    normalizeProp(request, "fileFormatId");
    const result = await this.sources.update(id, request);
    if (result.isErr) return result;
    return ok({ id, ...request });
  }

  delete(id: number) {
    return this.sources.delete(id);
  }
}
