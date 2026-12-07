import router from "@/core/router";
import { createAccountRoutes } from "@/accounts/account.routes";
import { createErrorHandler } from "./middleware/error-handler";
import { createSourceRoutes } from "./sources/source.routes";
import { createUserRoutes } from "./users/user.routes";
import { createFileFormatRoutes } from "./file-formats/file-format.routes";
import { createCategoryRoutes } from "./categories/category.routes";
import { createCategoryRuleRoutes } from "./category-rules/category-rule.routes";
import { createTransactionRoutes } from "./transactions/transaction.routes";
import { createAuthMiddleware } from "./middleware/auth";
import { runInContainer } from "./middleware/run-container";

export function createApp() {
  return router()
    .use(runInContainer())
    .onError(createErrorHandler())
    .basePath("/api")
    .get("/health", (c) => c.json({ status: "ok" }, 200))
    .use(createAuthMiddleware())
    .route("/account", createAccountRoutes())
    .route("/category", createCategoryRoutes())
    .route("/categoryrule", createCategoryRuleRoutes())
    .route("/fileformat", createFileFormatRoutes())
    .route("/source", createSourceRoutes())
    .route("/transaction", createTransactionRoutes())
    .route("/user", createUserRoutes());
}
