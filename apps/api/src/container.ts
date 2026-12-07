import { createContainer, type ServicesType } from "@finapp/container";
import { createLogger } from "./core/logger";
import { createDb } from "./db/client";
import { createCurrentUserStore } from "./identity/current-user";
import { UserDrizzleRepository } from "./users/user.drizzle-repository";
import type { IdentityService } from "./identity/identity-service";
import { UserService } from "./users/user.service";
import { GroupDrizzleRepository } from "./groups/group.drizzle-repository";
import { AccountService } from "./accounts/account.service";
import { InviteDrizzleRepository } from "./invites/invite.drizzle-repository";
import { InviteService } from "./invites/invite.service";
import { BatchDrizzleRepository } from "./batches/batch.drizzle-repository";
import { CategoryDrizzleRepository } from "./categories/category.drizzle-repository";
import { CategoryRuleDrizzleRepository } from "./category-rules/category-rule.drizzle-repository";
import { FileFormatDrizzleRepository } from "./file-formats/file-format.drizzle-repository";
import { SourceDrizzleRepository } from "./sources/source.drizzle-repository";
import { TransactionDrizzleRepository } from "./transactions/transaction.drizzle-repository";
import { CategoryService } from "./categories/category.service";
import { CategoryRuleService } from "./category-rules/category-rule.service";
import { FileFormatService } from "./file-formats/file-format.service";
import { SourceService } from "./sources/source.service";
import { TransactionService } from "./transactions/transaction.service";
import { BudgetDrizzleRepository } from "./budgets/budget.drizzle-repository";
import { BudgetCategoryDrizzleRepository } from "./budgets/budget-category.repository";

export type Services = ServicesType<typeof container>;
export const container = createContainer<WorkerBindings>()
  .reserve<"identityService", IdentityService>("identityService")

  .add("time", () => Temporal.Now.instant)
  .add("logger", ({ c }) => createLogger(c.LOG_LEVEL))
  .add("db", ({ c }) => createDb(c.D1))
  .add("currentUserStore", () => createCurrentUserStore())
  .add("user", ({ s }) => s.currentUserStore().require())

  .add("batchRepo", ({ s }) => new BatchDrizzleRepository(s.db()))
  .add("budgetRepo", ({ s }) => new BudgetDrizzleRepository(s.db()))
  .add("budgetCategoryRepo", ({ s }) => new BudgetCategoryDrizzleRepository(s.db()))
  .add("categoryRepo", ({ s }) => new CategoryDrizzleRepository(s.db()))
  .add("categoryRuleRepo", ({ s }) => new CategoryRuleDrizzleRepository(s.db()))
  .add("fileFormatRepo", ({ s }) => new FileFormatDrizzleRepository(s.db()))
  .add("groupRepo", ({ s }) => new GroupDrizzleRepository(s.db()))
  .add("inviteRepo", ({ s }) => new InviteDrizzleRepository(s.db()))
  .add("sourceRepo", ({ s }) => new SourceDrizzleRepository(s.db()))
  .add("transactionRepo", ({ s }) => new TransactionDrizzleRepository(s.db()))
  .add("userRepo", ({ s }) => new UserDrizzleRepository(s.db()))

  .add(
    "inviteService",
    ({ s }) => new InviteService(s.userRepo(), s.inviteRepo(), s.user(), s.time()),
  )
  .add("accountService", ({ s }) => new AccountService(s.userRepo(), s.inviteService(), s.user()))
  .add("categoryService", ({ s }) => new CategoryService(s.categoryRepo(), s.user()))
  .add("categoryRuleService", ({ s }) => new CategoryRuleService(s.categoryRuleRepo(), s.user()))
  .add("fileFormatService", ({ s }) => new FileFormatService(s.fileFormatRepo(), s.user()))
  .add("sourceService", ({ s }) => new SourceService(s.sourceRepo(), s.user()))
  .add("transactionService", ({ s }) => new TransactionService(s.transactionRepo(), s.user()))
  .add("userService", ({ s }) => new UserService(s.userRepo(), s.groupRepo()));
