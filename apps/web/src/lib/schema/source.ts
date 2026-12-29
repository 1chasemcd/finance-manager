import z from "zod";

export const sourceTypeOptions = ["import", "manual"] as const;

export const writeSourceSchema = z
  .object({
    name: z.string().nonempty().max(100),
    ownerId: z.int(),
    fileFormatId: z.int().nullable(),
    archived: z.boolean().optional(),
    sourceType: z.enum(sourceTypeOptions),
  })
  .superRefine((data, ctx) => {
    if (data.sourceType === "import" && data.fileFormatId == null)
      ctx.addIssue({ code: "custom", message: "Field is required", path: ["fileFormatId"] });
  })
  .transform(({ sourceType, ...rest }) => rest);

export const writeFileFormatSchema = z.object({
  name: z.string().nonempty().max(100),
  skipRows: z.int().min(0),
  dateIndex: z.int().min(0),
  summaryIndex: z.int().min(0),
  amountIndex: z.int().min(0),
  dateFormat: z.string().nonempty().max(100),
  positiveIsSpending: z.enum(["true", "false"]).transform((x) => x === "true"),
});
