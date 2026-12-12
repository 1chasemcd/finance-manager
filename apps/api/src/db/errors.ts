import { err, ok, type Result } from "@finapp/result";

type SqliteConstraintErr = ForeignKeyErr | UniqueErr | NotNullErr;

interface ForeignKeyErr {
  _tag: "ForeignKeyErr";
}
interface UniqueErr {
  _tag: "UniqueErr";
  columns: string[];
}

interface NotNullErr {
  _tag: "NotNullErr";
  column: string;
}

function parseForeignKeyError(message: string): ForeignKeyErr | undefined {
  if (
    /FOREIGN KEY constraint failed:\s*SQLITE_CONSTRAINT\b.*\bSQLITE_CONSTRAINT_FOREIGNKEY\b/.test(
      message,
    )
  ) {
    return {
      _tag: "ForeignKeyErr",
    };
  }
  return undefined;
}

function parseNotNullError(message: string): NotNullErr | undefined {
  const notNullMatch = /NOT NULL constraint failed:\s*[^\s:]+\.([^\s:]+)/.exec(message);

  if (notNullMatch?.[1]) {
    return {
      _tag: "NotNullErr",
      column: notNullMatch[1],
    };
  }

  return undefined;
}

function parseUniqueError(message: string): UniqueErr | undefined {
  const uniqueMatch = /UNIQUE constraint failed:\s*([^:]+):\s*SQLITE_CONSTRAINT/.exec(message);

  if (uniqueMatch?.[1]) {
    const qualifiedColumns = uniqueMatch[1].split(",").map((column) => column.trim());

    const parsedColumns = qualifiedColumns.map((column) => {
      const separator = column.lastIndexOf(".");
      return separator === -1 ? column : column.slice(separator + 1);
    });

    return {
      _tag: "UniqueErr",
      columns: parsedColumns,
    };
  }

  return undefined;
}

export function parseSqliteConstraintError(error: unknown): SqliteConstraintErr | undefined {
  if (!(error instanceof Error)) return undefined;
  const cause = (error as Error & { cause?: unknown }).cause;
  if (!(cause instanceof Error)) return undefined;

  const message = cause.message;

  const notNull = parseNotNullError(message);
  if (notNull) return notNull;

  const unique = parseUniqueError(message);
  if (unique) return unique;

  const foreignKey = parseForeignKeyError(message);
  if (foreignKey) return foreignKey;

  return undefined;
}

export async function handleSqliteConstraintError<T>(
  query: () => Promise<T>,
): Promise<Result<T, SqliteConstraintErr>> {
  try {
    return ok(await query());
  } catch (error) {
    const sqliteError = parseSqliteConstraintError(error);
    if (!sqliteError) throw error;
    return err(sqliteError);
  }
}
