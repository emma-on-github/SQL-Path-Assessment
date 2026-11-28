import { SEED_SQL } from '../data/database';
import { QueryResult, SqlValue, ValidationResult } from '../types/sql';

interface SqlJsDatabase {
  run: (sql: string) => void;
  exec: (sql: string) => Array<{ columns: string[]; values: SqlValue[][] }>;
  close: () => void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

declare global {
  interface Window {
    initSqlJs?: (config?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

const SQL_JS_CDNS = [
  {
    scriptUrl: 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js',
    baseUrl: 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/',
  },
  {
    scriptUrl: 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/sql-wasm.js',
    baseUrl: 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/',
  },
];

let sqlModulePromise: Promise<SqlJsStatic> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (typeof window.initSqlJs === 'function') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export async function initSqlEngine(): Promise<SqlJsStatic> {
  if (sqlModulePromise) {
    return sqlModulePromise;
  }

  sqlModulePromise = (async () => {
    let lastError: unknown = null;

    for (const cdn of SQL_JS_CDNS) {
      try {
        await loadScript(cdn.scriptUrl);
        if (typeof window.initSqlJs !== 'function') {
          throw new Error('sql.js loader did not expose initSqlJs');
        }
        const SQL = await window.initSqlJs({
          locateFile: (file: string) => `${cdn.baseUrl}${file}`,
        });
        return SQL;
      } catch (err) {
        lastError = err;
      }
    }

    sqlModulePromise = null;
    throw lastError instanceof Error
      ? lastError
      : new Error('Unable to initialise SQLite WebAssembly engine.');
  })();

  return sqlModulePromise;
}

/**
 * Executes SQL against a freshly seeded in-memory SQLite database.
 * Rebuilding the database before every run guarantees deterministic results
 * even if a user runs DROP, DELETE, INSERT, or UPDATE statements.
 */
export async function executeSqlQuery(sql: string): Promise<QueryResult> {
  const trimmed = sql.trim();
  if (!trimmed) {
    return {
      columns: [],
      rows: [],
      executionTimeMs: 0,
      error: 'Please enter a SQL query before running.',
    };
  }

  const SQL = await initSqlEngine();
  const db = new SQL.Database();
  const startedAt = performance.now();

  try {
    db.run(SEED_SQL);
    const statements = db.exec(trimmed);
    const elapsed = Math.max(0.1, Number((performance.now() - startedAt).toFixed(2)));

    if (statements.length === 0) {
      return {
        columns: [],
        rows: [],
        executionTimeMs: elapsed,
      };
    }

    const lastResult = statements[statements.length - 1];
    return {
      columns: lastResult.columns,
      rows: lastResult.values,
      executionTimeMs: elapsed,
    };
  } catch (err) {
    const elapsed = Math.max(0.1, Number((performance.now() - startedAt).toFixed(2)));
    const message = err instanceof Error ? err.message : 'Unknown SQL execution error.';
    return {
      columns: [],
      rows: [],
      executionTimeMs: elapsed,
      error: message,
    };
  } finally {
    db.close();
  }
}

function normalizeCell(value: SqlValue): string {
  if (value === null || value === undefined) {
    return '__SQL_NULL__';
  }
  if (typeof value === 'number') {
    if (Number.isInteger(value)) {
      return String(value);
    }
    return Number(value.toFixed(4)).toString();
  }
  if (value instanceof Uint8Array) {
    return Array.from(value).join(',');
  }
  return String(value).trim();
}

export function compareQueryResults(
  userResult: QueryResult,
  expectedResult: QueryResult
): ValidationResult {
  if (userResult.error) {
    return {
      passed: false,
      reason: `Query error: ${userResult.error}`,
      userResult,
      expectedResult,
    };
  }

  if (expectedResult.error) {
    return {
      passed: false,
      reason: `Internal reference query error: ${expectedResult.error}`,
      userResult,
      expectedResult,
    };
  }

  const userCols = userResult.columns.map((c) => c.trim().toLowerCase());
  const expectedCols = expectedResult.columns.map((c) => c.trim().toLowerCase());

  if (userCols.length !== expectedCols.length) {
    return {
      passed: false,
      reason: `Expected ${expectedCols.length} column${expectedCols.length === 1 ? '' : 's'} (${expectedResult.columns.join(', ')}), but got ${userCols.length}.`,
      userResult,
      expectedResult,
    };
  }

  for (let i = 0; i < expectedCols.length; i += 1) {
    if (userCols[i] !== expectedCols[i]) {
      return {
        passed: false,
        reason: `Column ${i + 1} should be named "${expectedResult.columns[i]}" (got "${userResult.columns[i]}").`,
        userResult,
        expectedResult,
      };
    }
  }

  if (userResult.rows.length !== expectedResult.rows.length) {
    return {
      passed: false,
      reason: `Expected ${expectedResult.rows.length} row${expectedResult.rows.length === 1 ? '' : 's'}, but got ${userResult.rows.length}.`,
      userResult,
      expectedResult,
    };
  }

  for (let r = 0; r < expectedResult.rows.length; r += 1) {
    const userRow = userResult.rows[r];
    const expectedRow = expectedResult.rows[r];
    for (let c = 0; c < expectedCols.length; c += 1) {
      const uVal = normalizeCell(userRow[c]);
      const eVal = normalizeCell(expectedRow[c]);
      if (uVal !== eVal) {
        return {
          passed: false,
          reason: `Row ${r + 1}, column "${expectedResult.columns[c]}" expected "${expectedRow[c] === null ? 'NULL' : String(expectedRow[c])}" but got "${userRow[c] === null ? 'NULL' : String(userRow[c])}".`,
          userResult,
          expectedResult,
        };
      }
    }
  }

  return {
    passed: true,
    reason: `Matched all ${expectedResult.rows.length} rows and ${expectedResult.columns.length} columns.`,
    userResult,
    expectedResult,
  };
}

export async function validateAgainstReference(
  userSql: string,
  referenceSql: string
): Promise<ValidationResult> {
  const [userResult, expectedResult] = await Promise.all([
    executeSqlQuery(userSql),
    executeSqlQuery(referenceSql),
  ]);
  return compareQueryResults(userResult, expectedResult);
}
