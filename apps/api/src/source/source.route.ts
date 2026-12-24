import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";
import { idSchema } from "@/core/schema";
import z from "zod";

const writeSourceSchema = z.object({
  name: z.string().nonempty().max(100),
  ownerId: z.int(),
  fileFormatId: z.int().nullable(),
  archived: z.boolean().optional().default(false),
});

const duplicateNameResponse = problemResponse(409, {
  type: PT.source.duplicatename,
  title: "Duplicate Name",
  detail: "A source with this name already exists.",
});

const inUseResponse = problemResponse(409, {
  type: PT.source.inuse,
  title: "In Use",
  detail: "This source is associated with existing transactions and cannot be deleted.",
});

export const sourceRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.sourceService().all();
    return c.json(all, 200);
  })
  .post("/", appValidator("json", writeSourceSchema), async (c) => {
    const source = c.req.valid("json");
    const result = await c.var.sourceService().create(source);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      DuplicateNameErr: c.json(...duplicateNameResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  })
  .put(
    "/:id",
    appValidator("param", idSchema),
    appValidator("json", writeSourceSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const source = c.req.valid("json");
      const result = await c.var.sourceService().update(id, source);
      return match(result, {
        Ok: (x) => c.json(x, 200),
        DuplicateNameErr: c.json(...duplicateNameResponse),
        InvalidOperationErr: c.json(...invalidOperationResponse),
      });
    },
  )
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.sourceService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      InUseErr: c.json(...inUseResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  });
