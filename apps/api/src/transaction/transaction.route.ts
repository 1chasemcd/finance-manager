import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { queryTransactionsSchema } from "./transaction.types";

export const transactionRoutes = router().query(
  "/",
  appValidator("json", queryTransactionsSchema),
  async (c) => {
    const query = c.req.valid("json");
    const result = await c.var.transactionService().query(query);
    return c.json(result, 200);
  },
);
