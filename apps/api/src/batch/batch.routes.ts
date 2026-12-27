import router from "@/core/router";

export const batchRoutes = router().get("/", async (c) => {
  const result = await c.var.batchService().all();
  return c.json(result, 200);
});
