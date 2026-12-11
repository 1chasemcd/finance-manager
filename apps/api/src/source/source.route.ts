import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { createSourceSchema, idSchema, updateSourceSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problem, PT } from "@/core/problems";
import { never } from "@/core/helpers";

const duplicateName = problem(409, {
  type: PT.source_duplicatename,
  title: "Duplicate Name",
  detail: "A source with this name already exists.",
});

const inUse = problem(409, {
  type: PT.source_inuse,
  title: "In Use",
  detail: "This source is associated with existing transactions and cannot be deleted.",
});

export const sourceRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.sourceService().all();
    return c.json(all, 200);
  })
  .get("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const source = (await c.var.sourceService().get(id)) ?? never();
    return c.json(source, 200);
  })
  .post("/", appValidator("json", createSourceSchema), async (c) => {
    const createSourceInput = c.req.valid("json");
    const result = await c.var.sourceService().create(createSourceInput);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      DuplicateName: c.json(...duplicateName),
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
        DuplicateName: c.json(...duplicateName),
      });
    },
  )
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.sourceService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      InUse: c.json(...inUse),
    });
  });
