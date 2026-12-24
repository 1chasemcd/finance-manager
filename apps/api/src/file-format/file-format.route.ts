import router from "@/core/router";
import { appValidator } from "@/middleware/validator";
import { match } from "@finapp/result";
import { problemResponse, PT } from "@/core/problems";
import { invalidOperationResponse } from "@/core/invalid-operation";
import { idSchema } from "@/core/schema";
import z from "zod";

const writeFileFormatSchema = z.object({
  name: z.string().nonempty().max(100),
  skipRows: z.int().min(0),
  dateIndex: z.int().min(0),
  summaryIndex: z.int().min(0),
  amountIndex: z.int().min(0),
  dateFormat: z.string().nonempty().max(100),
  positiveIsSpending: z.boolean(),
});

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
    const fileFormat = c.req.valid("json");
    const result = await c.var.fileFormatService().create(fileFormat);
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
      const fileFormat = c.req.valid("json");
      const result = await c.var.fileFormatService().update(id, fileFormat);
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
