import z from "zod";
import { dayjsToString } from ".";

const nullishDayjs = dayjsToString.nullish().transform((d) => d ?? undefined);
const nullishIntArray = z
  .array(z.int())
  .nullish()
  .transform((d) => d ?? undefined);

export const transactionFilterSchema = z.object({
  minDate: nullishDayjs,
  maxDate: nullishDayjs,
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  categoryIds: nullishIntArray,
  sourceIds: nullishIntArray,
  batchIds: nullishIntArray,
  budgetIds: nullishIntArray,
});
