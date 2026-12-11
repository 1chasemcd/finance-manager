import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeCategoryPatternSchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problem, PT } from "@/core/problems";

const duplicatePattern = problem(409, {
  type: PT.category_duplicatepattern,
  title: "Duplicate Pattern",
  detail: "A categorization with this pattern already exists.",
});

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
      DuplicatePattern: c.json(...duplicatePattern),
    });
  })
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    await c.var.categoryPatternService().delete(id);
    return c.body(null, 204);
  });
