import type { Client } from "@libsql/client";
import { newId, now, num, str } from "../repositories/util";
import { costUsd, type Usage } from "./models";

export const DEFAULT_BUDGET_USD = 10;
const BUDGET_KEY = "monthly_budget_usd";

/** Abrechnungsmonat nach deutscher Zeit, z. B. "2026-12". */
export function monthKey(d = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}`;
}

export async function getBudget(db: Client): Promise<number> {
  const r = await db.execute({ sql: "SELECT value FROM settings WHERE key = ?", args: [BUDGET_KEY] });
  const v = r.rows[0] ? Number(r.rows[0].value) : NaN;
  return Number.isFinite(v) && v >= 0 ? v : DEFAULT_BUDGET_USD;
}

export async function setBudget(db: Client, usd: number): Promise<void> {
  await db.execute({
    sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    args: [BUDGET_KEY, String(usd)],
  });
}

export async function recordUsage(db: Client, purpose: "route" | "answer", model: string, u: Usage): Promise<number> {
  const cost = costUsd(model, u);
  await db.execute({
    sql: `INSERT INTO api_usage (id, created_at, month, purpose, model, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [newId(), now(), monthKey(), purpose, model, u.input, u.output, u.cacheRead, u.cacheWrite, cost],
  });
  return cost;
}

export type MonthSpend = {
  month: string;
  budget: number;
  spent: number;
  remaining: number;
  requests: number;
  byModel: { model: string; requests: number; cost: number }[];
};

export async function monthSpend(db: Client, month = monthKey()): Promise<MonthSpend> {
  const budget = await getBudget(db);
  const r = await db.execute({
    sql: `SELECT model, COUNT(*) AS n, COALESCE(SUM(cost_usd), 0) AS cost FROM api_usage WHERE month = ? GROUP BY model ORDER BY cost DESC`,
    args: [month],
  });
  const byModel = r.rows.map((row) => ({ model: str(row, "model"), requests: num(row, "n"), cost: num(row, "cost") }));
  const spent = byModel.reduce((s, m) => s + m.cost, 0);
  const answers = await db.execute({ sql: "SELECT COUNT(*) AS n FROM api_usage WHERE month = ? AND purpose = 'answer'", args: [month] });
  return { month, budget, spent, remaining: Math.max(0, budget - spent), requests: num(answers.rows[0], "n"), byModel };
}
