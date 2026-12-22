import z from "zod";

export const writeSourceSchema = z.object({
  name: z.string().nonempty().max(100),
  ownerId: z.int(),
  fileFormatId: z.int().nullable(),
  archived: z.boolean().optional().default(false),
});

export type SourceToWrite = z.infer<typeof writeSourceSchema>;

export interface Source {
  id: number;
  name: string;
  archived: boolean;
  ownerId: number;
  fileFormatId: number | null;
}

export type DuplicateNameErr = "DuplicateNameErr";
export type InUseErr = "InUseErr";
