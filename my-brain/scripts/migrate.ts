/** Schema manuell migrieren (z. B. vor dem ersten Cloud-Deploy):  npm run db:migrate */
import { createClient } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { migrate } from "../src/lib/db/migrations";

const url = process.env.DATABASE_URL?.trim() || "file:data/mybrain.db";
if (url.startsWith("file:")) mkdirSync(path.dirname(path.resolve(url.slice(5))), { recursive: true });
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
const ran = await migrate(db);
console.log(ran.length ? `Migriert: ${ran.join(", ")}` : "Schema ist aktuell.");
