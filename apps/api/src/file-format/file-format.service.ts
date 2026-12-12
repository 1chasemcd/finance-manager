import type { FileFormat } from "./file-format.types";
import { ok } from "@finapp/result";
import type { FileFormatRepository } from "./file-format.repository";
import type { WriteFileFormatRequest } from "@finapp/schema";
import { normalizeProp } from "@/core/helpers";

export class FileFormatService {
  constructor(private readonly fileFormats: FileFormatRepository) {}

  all(): Promise<FileFormat[]> {
    return this.fileFormats.all();
  }

  create(request: WriteFileFormatRequest) {
    normalize(request);
    return this.fileFormats.create(request);
  }

  async update(id: number, request: WriteFileFormatRequest) {
    normalize(request);
    const result = await this.fileFormats.update(id, request);
    if (result.isErr) return result;

    return ok({ id, ...request });
  }

  delete(id: number) {
    return this.fileFormats.delete(id);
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
