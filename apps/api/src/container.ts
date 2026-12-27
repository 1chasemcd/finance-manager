import { createContainer, reserve, type ServicesType } from "@finapp/container";
import { createLogger } from "./core/logger";
import { createDb } from "./db/client";
import { createCurrentUserService } from "./identity/current-user.service";
import type { IdentityService } from "./identity/identity.service";
import { UserService } from "./user/user.service";
import { AccountService } from "./account/account.service";
import { InviteService } from "./invite/invite.service";
import { CategoryService } from "./category/category.service";
import { CategoryPatternService } from "./categorization/category-pattern.service";
import { FileFormatService } from "./file-format/file-format.service";
import { SourceService } from "./source/source.service";
import { TransactionService } from "./transaction/transaction.service";
import { BudgetCategoryDrizzleRepository } from "./budget/budget-category.repository";
import { BatchDrizzleRepository } from "./batch/batch.repository";
import { BudgetDrizzleRepository } from "./budget/budget.repository";
import { CategoryDrizzleRepository } from "./category/category.repository";
import { CategoryPatternDrizzleRepository } from "./categorization/category-pattern.repository";
import { FileFormatDrizzleRepository } from "./file-format/file-format.repository";
import { InviteDrizzleRepository } from "./invite/invite.repository";
import { SourceDrizzleRepository } from "./source/source.repository";
import { TransactionDrizzleRepository } from "./transaction/transaction.repository";
import { UserDrizzleRepository } from "./user/user.repository";
import type { GroupId } from "./group/group.types";
import { GlobalUserDrizzleRepository } from "./user/global-user.repository";
import { GlobalUserService } from "./user/global-user.service";
import { GlobalGroupDrizzleRepository } from "./group/global-group.repository";
import { BatchService } from "./batch/batch.service";
import { BudgetService } from "./budget/budget.service";

export type Services = ServicesType<typeof container>;
export const container = createContainer<WorkerBindings>()
  .add("identityService", reserve<IdentityService>())

  .add("time", () => Temporal.Now.instant)
  .add("logger", ({ b }) => createLogger(b.LOG_LEVEL))
  .add("db", ({ b }) => createDb(b.D1))
  .add("currentUserService", () => createCurrentUserService())
  .add("currentUser", ({ s }) => s.currentUserService().require())
  .add("groupId", ({ s }) => s.currentUser().groupId as GroupId)

  .add("globalGroupRepo", ({ s }) => new GlobalGroupDrizzleRepository(s.db()))
  .add("globalUserRepo", ({ s }) => new GlobalUserDrizzleRepository(s.db()))

  .add("batchRepo", ({ s }) => new BatchDrizzleRepository(s.db(), s.groupId()))
  .add("budgetRepo", ({ s }) => new BudgetDrizzleRepository(s.db(), s.groupId()))
  .add("budgetCategoryRepo", ({ s }) => new BudgetCategoryDrizzleRepository(s.db(), s.groupId()))
  .add("categoryRepo", ({ s }) => new CategoryDrizzleRepository(s.db(), s.groupId()))
  .add("categoryPatternRepo", ({ s }) => new CategoryPatternDrizzleRepository(s.db(), s.groupId()))
  .add("fileFormatRepo", ({ s }) => new FileFormatDrizzleRepository(s.db(), s.groupId()))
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
  .add("batchService", ({ s }) => new BatchService(s.batchRepo()))
  .add("budgetService", ({ s }) => new BudgetService(s.budgetRepo(), s.budgetCategoryRepo()))
  .add("categoryService", ({ s }) => new CategoryService(s.categoryRepo()))
  .add("categoryPatternService", ({ s }) => new CategoryPatternService(s.categoryPatternRepo()))
  .add("fileFormatService", ({ s }) => new FileFormatService(s.fileFormatRepo()))
  .add(
    "globalUserService",
    ({ s }) => new GlobalUserService(s.globalGroupRepo(), s.globalUserRepo()),
  )
  .add("sourceService", ({ s }) => new SourceService(s.sourceRepo()))
  .add("transactionService", ({ s }) => new TransactionService(s.transactionRepo()))
  .add("userService", ({ s }) => new UserService(s.userRepo()));
