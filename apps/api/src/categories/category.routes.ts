import router from "@/core/router";
import { zValidator } from "@hono/zod-validator";
import { writeCategorySchema, idSchema } from "@finapp/schema";
import type { CategoryService } from "./category.service";
import { match } from "@finapp/result";

interface CategoryRouteDeps {
  categoryService: CategoryService;
}

export function createCategoryRoutes({ categoryService }: CategoryRouteDeps) {
  return router()
    .get("/", async (c) => {
      const all = await categoryService.all();
      return c.json(all, 200);
    })
    .put(
      "/:id",
      zValidator("param", idSchema),
      zValidator("json", writeCategorySchema),
      async (c) => {
        const { id } = c.req.valid("param");
        const writeCategoryRequest = c.req.valid("json");
        const result = await categoryService.update(id, writeCategoryRequest);
        return match(result, {
          Ok: (x) => c.json(x, 200),
          NotFound: c.body(null, 404),
          Conflict: c.body(null, 409),
        });
      },
    );
}
