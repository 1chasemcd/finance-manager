import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeCategoryPatternSchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";

const duplicatePatternResponse = problemResponse(409, {
  type: PT.category.duplicatepattern,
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
      DuplicatePatternErr: c.json(...duplicatePatternResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  })
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.categoryPatternService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      Err: c.json(...invalidOperationResponse),
    });
  });
