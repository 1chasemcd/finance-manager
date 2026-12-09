import router from "@/core/router";
import { accountRoutes } from "@/account/account.route";
import { errorHandler } from "./middleware/error-handler";
import { sourceRoutes } from "./source/source.routes";
import { userRoutes } from "./user/user.routes";
import { fileFormatRoutes } from "./file-format/file-format.routes";
import { categoryRoutes } from "./category/category.routes";
import { categoryPatternRoutes } from "./categorization/category-pattern.routes";
import { transactionRoutes } from "./transaction/transaction.routes";
import { authMiddleware } from "./middleware/auth";
import { containerMiddleware } from "./middleware/container";

export function createApp() {
  return router()
    .use(containerMiddleware)
    .onError(errorHandler)
    .basePath("/api")
    .get("/health", (c) => c.json({ status: "ok" }, 200))
    .use(authMiddleware)
    .route("/account", accountRoutes)
    .route("/category", categoryRoutes)
    .route("/categorypattern", categoryPatternRoutes)
    .route("/fileformat", fileFormatRoutes)
    .route("/source", sourceRoutes)
    .route("/transaction", transactionRoutes)
    .route("/user", userRoutes);
}
