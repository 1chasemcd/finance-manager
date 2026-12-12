import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeCategorySchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";

const duplicateNameResponse = problemResponse(409, {
  type: PT.category.duplicatename,
  title: "Duplicate Name",
  detail: "A category with this name already exists.",
});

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
        InvalidOperationErr: c.json(...invalidOperationResponse),
        DuplicateNameErr: c.json(...duplicateNameResponse),
      });
    },
  );
