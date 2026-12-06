import { LogLevel } from "./core/logger";

declare global {
  interface WorkerBindings {
    D1: D1Database;
    LOG_LEVEL?: LogLevel;
  }
}
