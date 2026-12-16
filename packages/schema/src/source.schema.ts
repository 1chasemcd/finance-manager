import z from "zod";

export const writeSourceSchema = z.object({
  name: z.string().nonempty().max(100),
  ownerId: z.int(),
  fileFormatId: z.int().nullish(),
  archived: z.boolean().default(false),
});

export type WriteSourceRequest = z.infer<typeof writeSourceSchema>;
