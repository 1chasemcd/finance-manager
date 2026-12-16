import z from "zod";

export const writeFileFormatSchema = z.object({
  name: z.string().nonempty().max(100),
  skipRows: z.int().min(0),
  dateIndex: z.int().min(0),
  summaryIndex: z.int().min(0),
  amountIndex: z.int().min(0),
  dateFormat: z.string().nonempty().max(100),
  positiveIsSpending: z.boolean(),
});

export type WriteFileFormatRequest = z.infer<typeof writeFileFormatSchema>;
