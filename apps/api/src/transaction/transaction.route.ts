import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { plainDateSchema } from "@/core/schema";
import z from "zod";

export const queryTransactionsSchema = z.object({
  pagination: z.object({
    page: z.int().min(0),
    pageSize: z.int().min(1).max(100),
  }),
  filter: z
    .object({
      minDate: plainDateSchema.optional(),
      maxDate: plainDateSchema.optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
      categoryIds: z.array(z.int()).optional(),
      batchIds: z.array(z.int()).optional(),
      budgetIds: z.array(z.int()).optional(),
      sourceIds: z.array(z.int()).optional(),
    })
    .optional(),
});

export const transactionRoutes = router().query(
  "/",
  appValidator("json", queryTransactionsSchema),
  async (c) => {
    const query = c.req.valid("json");
    const result = await c.var.transactionService().query(query);
    return c.json(result, 200);
  },
);
