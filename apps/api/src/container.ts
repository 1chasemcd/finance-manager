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
import { createDb, type Db } from "./db/client";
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
import type { GroupRepository } from "./groups/group.repository";
import type { UserRepository } from "./users/user.repository";
import type { InviteRepository } from "./invites/invite.repository";
import type { FileFormatRepository } from "./file-formats/file-format.repository";
import type { SourceRepository } from "./sources/source.repository";
import type { CategoryRepository } from "./categories/category.repository";
import type { CategoryRuleRepository } from "./category-rules/category-rule.repository";
import type { TransactionRepository } from "./transactions/transaction.repository";

export interface Repositories {
  groupRepository: GroupRepository;
  userRepository: UserRepository;
  inviteRepository: InviteRepository;
  fileFormatRepository: FileFormatRepository;
  sourceRepository: SourceRepository;
  categoryRepository: CategoryRepository;
  categoryRuleRepository: CategoryRuleRepository;
  transactionRepository: TransactionRepository;
}

export function createRepositories(db: Db): Repositories {
  return {
    groupRepository: new GroupDrizzleRepository(db),
    inviteRepository: new InviteDrizzleRepository(db),
    userRepository: new UserDrizzleRepository(db),
    fileFormatRepository: new FileFormatDrizzleRepository(db),
    sourceRepository: new SourceDrizzleRepository(db),
    categoryRepository: new CategoryDrizzleRepository(db),
    categoryRuleRepository: new CategoryRuleDrizzleRepository(db),
    transactionRepository: new TransactionDrizzleRepository(db),
  };
}

export function createContainer(env: Cloudflare.Env) {
  const db = createDb(env.DB);
  const currentTime = () => Temporal.Now.instant();
  const fetchHandler = fetch.bind(globalThis);

  const currentUser = new CurrentUser(requestContext);
  const logger = createLogger(env.LOG_LEVEL ?? "info");

  const repositories = createRepositories(db);

  const inviteService = new InviteService(
    userRepository,
    inviteRepository,
    currentUser,
    currentTime,
  );

  const accountService = new AccountService(userRepository, inviteService, currentUser);
  const categoryService = new CategoryService(categoryRepository, currentUser);
  const categoryRuleService = new CategoryRuleService(categoryRuleRepository, currentUser);
  const fileFormatService = new FileFormatService(fileFormatRepository, currentUser);
  const transactionService = new TransactionService(transactionRepository, currentUser);
  const sourceService = new SourceService(sourceRepository, currentUser);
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
