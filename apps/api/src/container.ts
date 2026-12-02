import { UserDrizzleRepository } from "@/users/user.drizzle-repository";
import { UserService } from "@/users/user.service";
import { requestContext } from "@/middleware/request-context";
import { AccountService } from "@/accounts/account.service";
import { CurrentUser } from "@/identity/current-user";
import { GroupDrizzleRepository } from "@/groups/group.drizzle-repository";
import { InviteService } from "@/invites/invite.service";
import { InviteDrizzleRepository } from "@/invites/invite.drizzle-repository";
import {
  CloudflareIdentityService,
  type IdentityService,
} from "./identity/cloudflare-identity.service";
import { createLogger } from "./core/logger";
import { createDb } from "./db/client";
import { SourceDrizzleRepository } from "./sources/source.drizzle-repository";
import { SourceService } from "./sources/source.service";
import { FileFormatDrizzleRepository } from "./file-formats/file-format.drizzle-repository";
import { FileFormatService } from "./file-formats/file-format.service";
import { CategoryService } from "./categories/category.service";
import { CategoryDrizzleRepository } from "./categories/category.drizzle-repository";
import { CategoryRuleDrizzleRepository } from "./category-rules/category-rule.drizzle-repository";
import { CategoryRuleService } from "./category-rules/category-rule.service";
import { TransactionDrizzleRepository } from "./transactions/transaction.drizzle-repository";
import { TransactionService } from "./transactions/transaction.service";

export function createContainer(env: Cloudflare.Env) {
  const db = createDb(env.DB);
  const currentTime = () => new Date();
  const fetchHandler = fetch.bind(globalThis);

  const currentUser = new CurrentUser(requestContext);
  const logger = createLogger(env.LOG_LEVEL ?? "info");

  const categoryRepository = new CategoryDrizzleRepository(db);
  const categoryRuleRepository = new CategoryRuleDrizzleRepository(db);
  const fileFormatRepository = new FileFormatDrizzleRepository(db);
  const groupRepository = new GroupDrizzleRepository(db);
  const inviteRepository = new InviteDrizzleRepository(db);
  const sourceRepository = new SourceDrizzleRepository(db);
  const transactionRepository = new TransactionDrizzleRepository(db);
  const userRepository = new UserDrizzleRepository(db);

  const inviteService = new InviteService(
    userRepository,
    inviteRepository,
    currentUser,
    currentTime,
  );

  const accountService = new AccountService(userRepository, inviteService, currentUser);
  const categoryService = new CategoryService(
    categoryRepository,
    transactionRepository,
    currentUser,
  );
  const categoryRuleService = new CategoryRuleService(categoryRuleRepository, currentUser);
  const fileFormatService = new FileFormatService(
    fileFormatRepository,
    sourceRepository,
    currentUser,
  );
  const transactionService = new TransactionService(transactionRepository, currentUser);
  const sourceService = new SourceService(sourceRepository, transactionRepository, currentUser);
  const userService = new UserService(userRepository, groupRepository, currentUser);

  const identityService: IdentityService = new CloudflareIdentityService(fetchHandler, logger);

  return {
    requestContext,
    logger,
    accountService,
    categoryService,
    categoryRuleService,
    fileFormatService,
    inviteService,
    sourceService,
    transactionService,
    userService,
    identityService,
  };
}

export type Container = ReturnType<typeof createContainer>;
