import type { Row } from "@libsql/client";

export const str = (r: Row, k: string): string => (r[k] == null ? "" : String(r[k]));
export const num = (r: Row, k: string): number => Number(r[k] ?? 0);
export const now = () => new Date().toISOString();
export const newId = () => crypto.randomUUID();

export class DuplicateNameError extends Error {
  constructor(name: string) {
    super(`Ein Fach mit dem Namen „${name}“ existiert bereits.`);
  }
}

export class NotFoundError extends Error {}
