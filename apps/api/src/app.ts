import router from "@/core/router";
import { accountRoutes } from "@/account/account.route";
import { sourceRoutes } from "./source/source.route";
import { userRoutes } from "./user/user.routes";
import { fileFormatRoutes } from "./file-format/file-format.route";
import { categoryRoutes } from "./category/category.route";
import { categoryPatternRoutes } from "./categorization/category-pattern.route";
import { transactionRoutes } from "./transaction/transaction.route";
import { authMiddleware } from "./middleware/auth";
import { containerMiddleware } from "./middleware/container";
import { errorHandler } from "./middleware/error-handler";
import { batchRoutes } from "./batch/batch.routes";
import { budgetRoutes } from "./budget/budget.routes";

export function createApp() {
  return router()
    .use(containerMiddleware)
    .onError(errorHandler)
    .basePath("/api")
    .get("/health", (c) => c.json({ status: "ok" }, 200))
    .use(authMiddleware)
    .route("/account", accountRoutes)
    .route("/batch", batchRoutes)
    .route("/budget", budgetRoutes)
    .route("/category", categoryRoutes)
    .route("/categorypattern", categoryPatternRoutes)
    .route("/fileformat", fileFormatRoutes)
    .route("/source", sourceRoutes)
    .route("/transaction", transactionRoutes)
    .route("/user", userRoutes);
}
