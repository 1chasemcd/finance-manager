import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { idSchema, searchTransactionsSchema } from "@finapp/schema";

export const transactionRoutes = router()
  .get("/", appValidator("query", searchTransactionsSchema), async (c) => {
    const query = c.req.valid("query");
    const result = await c.var.transactionService().search(query);
    return c.json(result, 200);
  })
  .get("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const transaction = await c.var.transactionService().get(id);
    if (!transaction) return c.body(null, 404);
    return c.json(transaction, 200);
  });
