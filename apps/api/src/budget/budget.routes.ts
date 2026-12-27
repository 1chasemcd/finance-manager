import { invalidOperationResponse } from "@/core/invalid-operation";
import { problemResponse, PT } from "@/core/problems";
import router from "@/core/router";
import { idSchema, plainDateSchema } from "@/core/schema";
import { appValidator } from "@/middleware/validator";
import { match } from "@finapp/result";
import z from "zod";

const writeBudgetSchema = z.object({
  name: z.string().nonempty().max(100),
  startDate: plainDateSchema,
  endDate: plainDateSchema,
});

const writeBudgetCategorySchema = z.object({
  categoryId: z.int(),
});

export const budgetAndCategoryIdSchema = z.object({
  budgetId: z.coerce.number().int().positive(),
  categoryId: z.coerce.number().int().positive(),
});

const dateOrderResponse = problemResponse(400, {
  type: PT.budget.dateorder,
  title: "Invalid Date Order",
  detail: "End date must be after start date.",
});

const dateRangeResponse = problemResponse(400, {
  type: PT.budget.daterange,
  title: "Invalid Date Range",
  detail: "Budget period must be 2 years or less.",
});

const budgetInUseResponse = problemResponse(409, {
  type: PT.budget.inuse,
  title: "In Use",
  detail: "This budget is associated with existing transactions and cannot be deleted.",
});

const budgetCategoryInUseResponse = problemResponse(409, {
  type: PT.budget.categoryinuse,
  title: "In Use",
  detail: "This budget category is associated with existing transactions and cannot be deleted.",
});

export const budgetRoutes = router()
  .get("/", async (c) => {
    const result = await c.var.budgetService().all();
    return c.json(result, 200);
  })
  .post("/", appValidator("json", writeBudgetSchema), async (c) => {
    const budget = c.req.valid("json");
    const result = await c.var.budgetService().create(budget);
    return match(result, {
      Ok: c.body(null, 201),
      DateOrderErr: c.json(...dateOrderResponse),
      DateRangeErr: c.json(...dateRangeResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  })
  .get("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.budgetService().byId(id);
    if (!result) return c.json(...invalidOperationResponse);
    return c.json(result, 200);
  })
  .delete("/:id", appValidator("param", idSchema), async (c) => {
    const { id } = c.req.valid("param");
    const result = await c.var.budgetService().delete(id);
    return match(result, {
      Ok: c.body(null, 204),
      InUseErr: c.json(...budgetInUseResponse),
      InvalidOperationErr: c.json(...invalidOperationResponse),
    });
  })
  .post(
    "/:id/category",
    appValidator("param", idSchema),
    appValidator("json", writeBudgetCategorySchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const budgetCategory = c.req.valid("json");
      const result = await c.var.budgetService().addCategory(id, budgetCategory);
      return match(result, {
        Ok: c.body(null, 201),
        Err: c.json(...invalidOperationResponse),
      });
    },
  )
  .delete(
    "/:budgetId/category/:categoryId",
    appValidator("param", budgetAndCategoryIdSchema),
    async (c) => {
      const { budgetId, categoryId } = c.req.valid("param");
      const result = await c.var.budgetService().removeCategory(budgetId, categoryId);
      return match(result, {
        Ok: c.body(null, 204),
        InUseErr: c.json(...budgetCategoryInUseResponse),
        InvalidOperationErr: c.json(...invalidOperationResponse),
      });
    },
  );
