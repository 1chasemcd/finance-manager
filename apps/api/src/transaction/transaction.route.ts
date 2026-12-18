import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { searchTransactionsSchema } from "@finapp/schema";

export const transactionRoutes = router().query(
  "/",
  appValidator("json", searchTransactionsSchema),
  async (c) => {
    const query = c.req.valid("json");
    const result = await c.var.transactionService().search(query);
    return c.json(result, 200);
  },
);
