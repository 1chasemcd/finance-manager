import router from "@/core/router";
import { zValidator } from "@hono/zod-validator";
import { writeCategoryRuleSchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";

export function createCategoryRuleRoutes() {
  return router()
    .get("/", async (c) => {
      const all = await c.var.categoryRuleService().all();
      return c.json(all, 200);
    })
    .post("/", zValidator("json", writeCategoryRuleSchema), async (c) => {
      const writeCategoryRuleRequest = c.req.valid("json");
      const result = await c.var.categoryRuleService().create(writeCategoryRuleRequest);
      return match(result, {
        Ok: (x) => c.json(x, 201),
        Err: c.body(null, 409),
      });
    })
    .delete("/:id", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const result = await c.var.categoryRuleService().delete(id);
      return match(result, {
        Ok: c.body(null, 204),
        NotFound: c.body(null, 404),
      });
    });
}
