import router from "@/core/router";
import { zValidator } from "@hono/zod-validator";
import { idSchema, searchTransactionsSchema } from "@finapp/schema";

export function createTransactionRoutes() {
  return router()
    .get("/", zValidator("query", searchTransactionsSchema), async (c) => {
      const query = c.req.valid("query");
      const result = await c.var.transactionService().search(query);
      return c.json(result, 200);
    })
    .get("/:id", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const transaction = await c.var.transactionService().get(id);
      if (!transaction) return c.body(null, 404);
      return c.json(transaction, 200);
    });
}
