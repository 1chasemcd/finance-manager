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

const inUseResponse = problemResponse(409, {
  type: PT.source.inuse,
  title: "In Use",
  detail: "This category is associated with an existing budget and cannot be deleted.",
});

export const categoryRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.categoryService().all();
    return c.json(all, 200);
  })
  .post("/", appValidator("json", writeCategorySchema), async (c) => {
    const writeCategoryRequest = c.req.valid("json");
    const result = await c.var.categoryService().create(writeCategoryRequest);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      DuplicateNameErr: c.json(...duplicateNameResponse),
    });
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
  )
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.categoryService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      InUseErr: c.json(...inUseResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  });
