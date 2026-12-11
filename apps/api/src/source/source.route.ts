import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { createSourceSchema, idSchema, updateSourceSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { conflict, notFound, problem } from "@/core/problems";
import { PT } from "@/core/problems/problem-types";

const duplicateName = problem(409, {
  type: PT.duplicatesourcename,
  title: "Duplicate Name",
  detail: "A source with this name already exists.",
});

export const sourceRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.sourceService().all();
    return c.json(all, 200);
  })
  .get("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const source = await c.var.sourceService().get(id);
    if (!source) return c.json(...notFound());
    return c.json(source, 200);
  })
  .post("/", appValidator("json", createSourceSchema), async (c) => {
    const createSourceInput = c.req.valid("json");
    const result = await c.var.sourceService().create(createSourceInput);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      DuplicateName: c.json(...duplicateName),
      Conflict: c.json(...conflict()),
    });
  })
  .put(
    "/:id",
    appValidator("param", idSchema),
    appValidator("json", updateSourceSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const updateSourceInput = c.req.valid("json");
      const result = await c.var.sourceService().update(id, updateSourceInput);
      return match(result, {
        Ok: (x) => c.json(x, 200),
        NotFound: c.json(...notFound()),
        DuplicateName: c.json(...duplicateName),
        Conflict: c.json(...conflict()),
      });
    },
  )
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.sourceService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      NotFound: c.json(...notFound()),
      Conflict: c.json(...conflict()),
    });
  });
