// Minimal type declarations for Node's built-in `node:sqlite` module.
// @types/node@20 predates it; this covers the synchronous API we use.
// (Node 22.5+ ships node:sqlite; it is stable in the Node 26 runtime here.)

declare module "node:sqlite" {
  type SqlValue = string | number | bigint | null | Uint8Array;

  interface StatementSync {
    run(...params: SqlValue[]): { changes: number; lastInsertRowid: number | bigint };
    get<T = unknown>(...params: SqlValue[]): T | undefined;
    all<T = unknown>(...params: SqlValue[]): T[];
  }

  export class DatabaseSync {
    constructor(path: string, options?: { open?: boolean; readOnly?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
