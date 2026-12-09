import { createContainer, reserve, type ServicesType } from "@finapp/container";
import { createLogger } from "./core/logger";
import { createDb } from "./db/client";
import { createCurrentUserService } from "./identity/current-user.service";
import type { IdentityService } from "./identity/identity.service";
import { UserService } from "./users/user.service";
import { AccountService } from "./account/account.service";
import { InviteService } from "./invites/invite.service";
import { CategoryService } from "./categories/category.service";
import { CategoryRuleService } from "./category-rules/category-rule.service";
import { FileFormatService } from "./file-formats/file-format.service";
import { SourceService } from "./sources/source.service";
import { TransactionService } from "./transactions/transaction.service";
import { BudgetCategoryDrizzleRepository } from "./budgets/budget-category.repository";
import { BatchDrizzleRepository } from "./batches/batch.repository";
import { BudgetDrizzleRepository } from "./budgets/budget.repository";
import { CategoryDrizzleRepository } from "./categories/category.repository";
import { CategoryRuleDrizzleRepository } from "./category-rules/category-rule.repository";
import { FileFormatDrizzleRepository } from "./file-formats/file-format.repository";
import { InviteDrizzleRepository } from "./invites/invite.repository";
import { SourceDrizzleRepository } from "./sources/source.repository";
import { TransactionDrizzleRepository } from "./transactions/transaction.repository";
import { UserDrizzleRepository } from "./users/user.repository";
import type { GroupId } from "./core/group-id";
import { GlobalUserDrizzleRepository } from "./users/global-user.repository";
import { GlobalUserService } from "./users/global-user.service";

export type Services = ServicesType<typeof container>;
export const container = createContainer<WorkerBindings>()
  .add("identityService", reserve<IdentityService>())

  .add("time", () => Temporal.Now.instant)
  .add("logger", ({ b }) => createLogger(b.LOG_LEVEL))
  .add("db", ({ b }) => createDb(b.D1))
  .add("currentUserService", () => createCurrentUserService())
  .add("currentUser", ({ s }) => s.currentUserService().require())
  .add("groupId", ({ s }) => s.currentUser().groupId as GroupId)

  .add("batchRepo", ({ s }) => new BatchDrizzleRepository(s.db(), s.groupId()))
  .add("budgetRepo", ({ s }) => new BudgetDrizzleRepository(s.db(), s.groupId()))
  .add("budgetCategoryRepo", ({ s }) => new BudgetCategoryDrizzleRepository(s.db(), s.groupId()))
  .add("categoryRepo", ({ s }) => new CategoryDrizzleRepository(s.db(), s.groupId()))
  .add("categoryRuleRepo", ({ s }) => new CategoryRuleDrizzleRepository(s.db(), s.groupId()))
  .add("fileFormatRepo", ({ s }) => new FileFormatDrizzleRepository(s.db(), s.groupId()))
  .add("globalUserRepo", ({ s }) => new GlobalUserDrizzleRepository(s.db()))

  .add("inviteRepo", ({ s }) => new InviteDrizzleRepository(s.db(), s.currentUser()))
  .add("sourceRepo", ({ s }) => new SourceDrizzleRepository(s.db(), s.groupId()))
  .add("transactionRepo", ({ s }) => new TransactionDrizzleRepository(s.db(), s.groupId()))
  .add("userRepo", ({ s }) => new UserDrizzleRepository(s.db(), s.currentUser()))

  .add("inviteService", ({ s }) => new InviteService(s.userRepo(), s.inviteRepo()))
  .add(
    "accountService",
    ({ s }) =>
      new AccountService(s.globalUserRepo(), s.userRepo(), s.inviteService(), s.currentUser()),
  )
  .add("categoryService", ({ s }) => new CategoryService(s.categoryRepo()))
  .add("categoryRuleService", ({ s }) => new CategoryRuleService(s.categoryRuleRepo()))
  .add("fileFormatService", ({ s }) => new FileFormatService(s.fileFormatRepo()))
  .add("globalUserService", ({ s }) => new GlobalUserService(s.globalUserRepo()))
  .add("sourceService", ({ s }) => new SourceService(s.sourceRepo()))
  .add("transactionService", ({ s }) => new TransactionService(s.transactionRepo()))
  .add("userService", ({ s }) => new UserService(s.userRepo()));
