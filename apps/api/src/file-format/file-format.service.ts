import type { FileFormat } from "./file-format.types";
import { err, ok, type Result } from "@finapp/result";
import type { FileFormatRepository } from "./file-format.repository";
import type { WriteFileFormatRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class FileFormatService {
  constructor(private readonly fileFormats: FileFormatRepository) {}

  all(): Promise<FileFormat[]> {
    return this.fileFormats.all();
  }

  create(request: WriteFileFormatRequest): Promise<Result<FileFormat>> {
    normalize(request);
    return this.fileFormats.create(request);
  }

  async update(
    id: number,
    request: WriteFileFormatRequest,
  ): Promise<Result<FileFormat, NotFound | Conflict>> {
    normalize(request);

    const toUpdate = await this.fileFormats.byId(id);
    if (!toUpdate) return err("NotFound");

    const result = await this.fileFormats.update(id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const toDelete = await this.fileFormats.byId(id);
    if (!toDelete) return err("NotFound");

    const result = await this.fileFormats.delete(id);
    if (result.isErr) return err("Conflict");
    return result;
  }
}

function normalize(request: {
  dateFormat?: string | null | undefined;
  rowPattern?: string | null | undefined;
}): asserts request is {
  dateFormat: string | null;
  rowPattern: string | null;
} {
  normalizeProp(request, "dateFormat");
  normalizeProp(request, "rowPattern");
}
