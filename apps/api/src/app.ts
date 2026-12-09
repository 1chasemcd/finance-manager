import router from "@/core/router";
import { accountRoutes } from "@/accounts/account.routes";
import { errorHandler } from "./middleware/error-handler";
import { sourceRoutes } from "./sources/source.routes";
import { userRoutes } from "./users/user.routes";
import { fileFormatRoutes } from "./file-formats/file-format.routes";
import { categoryRoutes } from "./categories/category.routes";
import { categoryRuleRoutes } from "./category-rules/category-rule.routes";
import { transactionRoutes } from "./transactions/transaction.routes";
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
    .route("/categoryrule", categoryRuleRoutes)
    .route("/fileformat", fileFormatRoutes)
    .route("/source", sourceRoutes)
    .route("/transaction", transactionRoutes)
    .route("/user", userRoutes);
}
