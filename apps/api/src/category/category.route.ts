import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeCategorySchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";

export const categoryRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.categoryService().all();
    return c.json(all, 200);
  })
  .put(
    "/:id",
    appValidator("param", idSchema),
    appValidator("json", writeCategorySchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const writeCategoryRequest = c.req.valid("json");
      const result = await c.var.categoryService().update(id, writeCategoryRequest);
      return match(result, {
        Ok: (x) => c.json(x, 200),
        NotFound: c.body(null, 404),
        Conflict: c.body(null, 409),
      });
    },
  );
