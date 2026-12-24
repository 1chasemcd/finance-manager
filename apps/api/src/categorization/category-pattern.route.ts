import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";
import { idSchema } from "@/core/schema";
import z from "zod";

const createCategoryPatternSchema = z.object({
  pattern: z.string().nonempty().max(100),
  categoryId: z.int(),
});

const duplicatePatternResponse = problemResponse(409, {
  type: PT.category.duplicatepattern,
  title: "Duplicate Pattern",
  detail: "This pattern already maps to another category.",
});

export const categoryPatternRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.categoryPatternService().all();
    return c.json(all, 200);
  })
  .post("/", appValidator("json", createCategoryPatternSchema), async (c) => {
    const categoryPattern = c.req.valid("json");
    const result = await c.var.categoryPatternService().create(categoryPattern);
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
