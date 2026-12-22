import z from "zod";

export const writeCategorySchema = z.object({
  name: z.string().nonempty().max(100),
});

export type CategoryToWrite = z.infer<typeof writeCategorySchema>;

export interface Category {
  id: number;
  name: string;
}

export type DuplicateNameErr = "DuplicateNameErr";
export type InUseErr = "InUseErr";
