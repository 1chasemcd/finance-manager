import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeCategoryPatternSchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";

export const categoryPatternRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.categoryPatternService().all();
    return c.json(all, 200);
  })
  .post("/", appValidator("json", writeCategoryPatternSchema), async (c) => {
    const writeCategoryPatternRequest = c.req.valid("json");
    const result = await c.var.categoryPatternService().create(writeCategoryPatternRequest);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      Err: c.body(null, 409),
    });
  })
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.categoryPatternService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      NotFound: c.body(null, 404),
    });
  });
