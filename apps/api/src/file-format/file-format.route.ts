import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { writeFileFormatSchema, idSchema } from "@finapp/schema";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";

const duplicateNameResponse = problemResponse(409, {
  type: PT.fileformat.duplicatename,
  title: "Duplicate Name",
  detail: "A file format with this name already exists.",
});

export const fileFormatRoutes = router()
  .get("/", async (c) => {
    const all = await c.var.fileFormatService().all();
    return c.json(all, 200);
  })
  .post("/", appValidator("json", writeFileFormatSchema), async (c) => {
    const writeFileFormatRequest = c.req.valid("json");
    const result = await c.var.fileFormatService().create(writeFileFormatRequest);
    return match(result, {
      Ok: (x) => c.json(x, 201),
      DuplicateNameErr: c.json(...duplicateNameResponse),
    });
  })
  .put(
    "/:id",
    appValidator("param", idSchema),
    appValidator("json", writeFileFormatSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const writeFileFormatRequest = c.req.valid("json");
      const result = await c.var.fileFormatService().update(id, writeFileFormatRequest);
      return match(result, {
        Ok: (x) => c.json(x, 200),
        DuplicateNameErr: c.json(...duplicateNameResponse),
        InvalidOperationErr: c.json(...invalidOperationResponse),
      });
    },
  )
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.fileFormatService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      Err: c.json(...invalidOperationResponse),
    });
  });
