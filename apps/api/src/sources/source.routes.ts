import router from "@/core/router";
import { zValidator } from "@hono/zod-validator";
import { createSourceSchema, idSchema, updateSourceSchema } from "@finapp/schema";
import { match } from "@finapp/result";

export function createSourceRoutes() {
  return router()
    .get("/", async (c) => {
      const all = await c.var.sourceService().all();
      return c.json(all, 200);
    })
    .get("/:id", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const source = await c.var.sourceService().get(id);
      if (!source) return c.body(null, 404);
      return c.json(source, 200);
    })
    .post("/", zValidator("json", createSourceSchema), async (c) => {
      const createSourceInput = c.req.valid("json");
      const result = await c.var.sourceService().create(createSourceInput);
      return match(result, {
        Ok: (x) => c.json(x, 201),
        Err: c.body(null, 409),
      });
    })
    .put(
      "/:id",
      zValidator("param", idSchema),
      zValidator("json", updateSourceSchema),
      async (c) => {
        const { id } = c.req.valid("param");
        const updateSourceInput = c.req.valid("json");
        const result = await c.var.sourceService().update(id, updateSourceInput);
        return match(result, {
          Ok: (x) => c.json(x, 200),
          NotFound: c.body(null, 404),
          Conflict: c.body(null, 409),
        });
      },
    )
    .delete("/:id", zValidator("param", idSchema), async (c) => {
      const { id } = c.req.valid("param");
      const result = await c.var.sourceService().delete(id);
      return match(result, {
        Ok: c.body(null, 204),
        NotFound: c.body(null, 404),
        Conflict: c.body(null, 409),
      });
    });
}
