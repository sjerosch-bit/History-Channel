/**
 * End-to-End-Test (Phasen 1–3) im echten Browser (Chromium/Playwright).
 * Startet den Produktions-Server mit einer frischen Test-Datenbank.
 *   npm run build && npm run test:e2e
 */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium, request: pwRequest } = require("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "tests/e2e/output");
const PORT = 3123;
const BASE = `http://localhost:${PORT}`;
const PASSWORD = "e2e-passwort";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const ENV = {
  ...process.env,
  PORT: String(PORT),
  APP_PASSWORD: PASSWORD,
  AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e",
  DATABASE_URL: `file:${path.join(OUT, "e2e.db")}`,
  STORAGE_DRIVER: "local",
  STORAGE_DIR: path.join(OUT, "uploads"),
  // Nachgebaute Anthropic-API (unten) – keine echten Anfragen, keine Kosten.
  ANTHROPIC_API_KEY: "test-key",
  ANTHROPIC_BASE_URL: `http://127.0.0.1:${PORT + 2}`,
};

// ── Nachgebaute Anthropic-API: Einordnung (JSON) und Antwort (SSE mit Belegen) ──
const mockRequests = [];
const mock = createServer(async (req, res) => {
  let raw = "";
  for await (const c of req) raw += c;
  const body = JSON.parse(raw || "{}");
  mockRequests.push({ url: req.url, headers: req.headers, body });
  const lastUser = body.messages?.at(-1);
  const text = typeof lastUser?.content === "string" ? lastUser.content : lastUser?.content?.filter((b) => b.type === "text").map((b) => b.text).join("\n") ?? "";
  const usage = { input_tokens: 1200, output_tokens: 300, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const system = String(body.system ?? "");
  const structured = (obj) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: "msg_s", type: "message", role: "assistant", model: body.model, content: [{ type: "text", text: JSON.stringify(obj) }], stop_reason: "end_turn", stop_sequence: null, usage: { ...usage, output_tokens: 900 } }));
  };
  if (!body.stream && system.includes("Karteikarten")) {
    return structured({ cards: [
      { front: "Wann trat die Weimarer Verfassung in Kraft?", back: "Am 11. August 1919.", source: 1, quote: "Die Verfassung trat am 11. August 1919 in Kraft." },
      { front: "Was regelte Artikel 48?", back: "Notverordnungsrechte des Reichspräsidenten.", source: 1, quote: "Dieses Zitat steht so nicht im Skript" },
      { front: "Wer war erster Reichspräsident?", back: "Friedrich Ebert.", source: 0, quote: "" },
    ] });
  }
  if (!body.stream && system.includes("Multiple Choice")) {
    return structured({ questions: [
      { question: "Wann trat die Verfassung in Kraft?", options: ["1918", "11. August 1919", "1923", "1933"], correct: 1, explanation: "Laut Skript am 11. August 1919.", source: 1, quote: "Die Verfassung trat am 11. August 1919 in Kraft." },
      { question: "Was geschah 1923?", options: ["Hyperinflation", "Kapp-Putsch", "Weltwirtschaftskrise", "Locarno"], correct: 0, explanation: "1923 war das Krisenjahr.", source: 2, quote: "Krisenjahr 1923: Hyperinflation und Ruhrbesetzung." },
    ] });
  }
  if (!body.stream) {
    // Einordnung: "Wann …" ist ganz einfach, alles andere anspruchsvoll.
    const easy = /(^|\n)Wann /.test(text) || text.startsWith("Wann");
    const out = { tier: easy ? "easy" : "complex", search_terms: easy ? ["Weimarer Verfassung", "1919", "Verfassung"] : ["Weimarer Republik", "Krise", "1923"] };
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: "msg_r", type: "message", role: "assistant", model: body.model, content: [{ type: "text", text: JSON.stringify(out) }], stop_reason: "end_turn", stop_sequence: null, usage }));
    return;
  }
  const docs = (Array.isArray(lastUser?.content) ? lastUser.content : []).filter((b) => b.type === "document");
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  const send = async (type, data) => { res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`); await new Promise((r) => setTimeout(r, 15)); };
  await send("message_start", { message: { id: "msg_a", type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } });
  let idx = 0;
  if (docs.length) {
    const quote = docs[0].source.data.split("\n").find((l) => l.includes("Verfassung")) ?? docs[0].source.data.slice(0, 60);
    await send("content_block_start", { index: idx, content_block: { type: "text", text: "", citations: [] } });
    for (const part of ["Laut deinem Skript ", "trat die Verfassung am 11. August 1919 in Kraft."]) await send("content_block_delta", { index: idx, delta: { type: "text_delta", text: part } });
    await send("content_block_delta", { index: idx, delta: { type: "citations_delta", citation: { type: "char_location", cited_text: quote, document_index: 0, document_title: docs[0].title, start_char_index: 0, end_char_index: quote.length } } });
    await send("content_block_stop", { index: idx++ });
  }
  await send("content_block_start", { index: idx, content_block: { type: "text", text: "", citations: [] } });
  for (const part of ["\n\n[Allgemeinwissen] Beschlossen wurde sie in Weimar, ", "weil Berlin als zu unruhig galt.\n\n- **Wichtig:** Artikel 48"]) await send("content_block_delta", { index: idx, delta: { type: "text_delta", text: part } });
  await send("content_block_stop", { index: idx });
  await send("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 300 } });
  await send("message_stop", {});
  res.end();
});
await new Promise((r) => mock.listen(PORT + 2, "127.0.0.1", r));

const results = [];
let failed = 0;
async function step(name, fn) {
  try {
    await fn();
    results.push(`✅ ${name}`);
  } catch (e) {
    failed++;
    results.push(`❌ ${name}\n     ${String(e?.message ?? e).split("\n")[0]}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

let server;
async function startServer() {
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], {
    cwd: ROOT, env: ENV, stdio: ["ignore", "pipe", "pipe"], detached: true,
  });
  server.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`${BASE}/api/health`)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server startet nicht");
}
async function stopServer() {
  // Ganze Prozessgruppe beenden (next start startet Kindprozesse).
  const exited = new Promise((r) => server.once("exit", r));
  try { process.kill(-server.pid, "SIGTERM"); } catch {}
  await exited;
  for (let i = 0; i < 40; i++) {
    try { await fetch(`${BASE}/api/health`); } catch { return; }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Server läuft nach Stopp weiter");
}

const consoleErrors = [];
async function login(page) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="password"]', PASSWORD);
  await Promise.all([page.waitForURL(`${BASE}/`), page.click('button[type="submit"]')]);
}

try { await fetch(`${BASE}/api/health`); throw new Error(`Port ${PORT} ist schon belegt – alten Server beenden.`); } catch (e) { if (String(e.message).startsWith("Port")) throw e; }
await startServer();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`${page.url()}: ${m.text()}`); });
page.on("pageerror", (e) => consoleErrors.push(`${page.url()}: ${e.message}`));
page.on("dialog", (d) => d.accept());

await step("Health-Check der Datenbank", async () => {
  const j = await (await fetch(`${BASE}/api/health`)).json();
  assert(j.ok && j.database === "local-file", JSON.stringify(j));
});

await step("Ohne Login → Umleitung auf /login (Dashboard, Fächer, Fachseite)", async () => {
  for (const p of ["/", "/faecher", "/einstellungen", "/faecher/irgendwas"]) {
    await page.goto(BASE + p);
    assert(page.url() === `${BASE}/login`, `${p} → ${page.url()}`);
  }
});

await step("Falsches Passwort wird abgelehnt", async () => {
  await page.fill('input[name="password"]', "falsch");
  await page.click('button[type="submit"]');
  await page.getByText("Falsches Passwort.").waitFor();
  assert(page.url() === `${BASE}/login`, "nicht auf Login geblieben");
});

await step("Login mit richtigem Passwort → Dashboard (leer)", async () => {
  await login(page);
  await page.locator("main").getByText("Noch keine Fächer").waitFor();
  const cookie = (await ctx.cookies()).find((c) => c.name === "mybrain_session");
  assert(cookie?.httpOnly, "Session-Cookie nicht httpOnly");
  await page.screenshot({ path: path.join(OUT, "01-dashboard-leer.png") });
});

await step("Schnellstart: Standardfächer anlegen", async () => {
  await page.goto(`${BASE}/faecher`);
  await page.locator('label.chip-check:has-text("Biologie")').click();
  await Promise.all([page.waitForURL(`${BASE}/faecher?angelegt=4`), page.click('button:has-text("Ausgewählte Fächer anlegen")')]);
  await page.getByText("4 Fächer angelegt.").waitFor();
  const names = await page.locator(".manage-row__name").allInnerTexts();
  assert(names.length === 4, `erwartet 4, ist ${names.length}: ${names}`);
});

let subjectUrl;
await step("Neues Fach: Validierung (leer, doppelt) und Anlage", async () => {
  await page.goto(`${BASE}/faecher/neu`);
  await page.click('button:has-text("Fach anlegen")');
  await page.getByText("Bitte einen Namen eingeben.").waitFor();
  await page.fill('input[name="name"]', "mathematik");
  await page.click('button:has-text("Fach anlegen")');
  await page.getByText("existiert bereits").waitFor();
  await page.fill('input[name="name"]', "Geschichte");
  await page.selectOption('select[name="level"]', "LK");
  await page.selectOption('select[name="examNumber"]', "2");
  await page.fill('input[name="teacher"]', "Hr. Schmidt");
  await page.locator('label.swatch[title="amber"]').click();
  await page.locator('label.icon-pick[title="landmark"]').click();
  await Promise.all([page.waitForURL(/\/faecher\/[0-9a-f-]{36}$/), page.click('button:has-text("Fach anlegen")')]);
  subjectUrl = page.url();
  await page.locator("h1", { hasText: "Geschichte" }).waitFor();
  await page.getByText("2. Prüfungsfach").waitFor();
  await page.getByText("Leistungskurs").waitFor();
});

await step("Fachseite: Upload verfügbar, Link „Frage zu diesem Fach stellen“, keine Platzhalter mehr", async () => {
  const n = await page.getByText(/Noch nicht verfügbar/).count();
  assert(n === 0, `unerwartete Kennzeichnung: ${n}`);
  await page.locator(".dropzone").waitFor();
  assert(await page.locator('.ask-card[href^="/fragen?fach="]').count() === 1, "Link Fragen fehlt");
  assert(await page.locator('.ask-card[href^="/lernen/"]').count() === 1, "Link Lernen fehlt");
});

await step("Themen: Validierung, Anlegen, Gruppierung nach Halbjahr", async () => {
  await page.click('button:has-text("Thema hinzufügen")');
  await page.getByText("Bitte einen Titel eingeben.").waitFor();
  const add = async (title, sem) => {
    await page.fill('.topic-form input[name="title"]', title);
    await page.selectOption('.topic-form select[name="semester"]', sem);
    await page.click('button:has-text("Thema hinzufügen")');
    await page.locator(".topic__title", { hasText: title }).waitFor();
  };
  await add("Weimarer Republik", "Q1");
  await add("Industrialisierung", "Q1");
  await add("Kalter Krieg", "Q3");
  await add("Methoden der Quellenanalyse", "");
  const groups = await page.locator(".topic-group__title").allInnerTexts();
  assert(groups.length === 3 && groups[0].startsWith("Q1"), `Gruppen: ${groups}`);
});

await step("Themen: Status weiterschalten (Offen → In Arbeit → Gelernt)", async () => {
  const row = page.locator("li.topic", { hasText: "Weimarer Republik" });
  await row.locator(".status-dot").click();
  await page.locator("li.topic--in_progress", { hasText: "Weimarer Republik" }).waitFor();
  await page.locator("li.topic", { hasText: "Weimarer Republik" }).locator(".status-dot").click();
  await page.locator("li.topic--done", { hasText: "Weimarer Republik" }).waitFor();
  await page.getByText("Fortschritt 25 %").waitFor();
});

await step("Themen: bearbeiten und löschen (mit Rückfrage)", async () => {
  const row = page.locator("li.topic", { hasText: "Industrialisierung" });
  await row.locator('button[title="Bearbeiten"]').click();
  await page.fill('.topic--editing input[name="title"]', "Industrialisierung in Deutschland");
  await page.selectOption('.topic--editing select[name="semester"]', "Q2");
  await page.click('.topic--editing button:has-text("Speichern")');
  await page.locator(".topic__title", { hasText: "Industrialisierung in Deutschland" }).waitFor();
  await page.locator("li.topic", { hasText: "Kalter Krieg" }).locator('button[aria-label*="löschen"]').click();
  await page.locator(".topic__title", { hasText: "Kalter Krieg" }).waitFor({ state: "detached" });
});

await step("Sicherheit: Server Action ohne Login wird abgewiesen (mit Gegenprobe)", async () => {
  const sel = (st) => page.locator(`li.topic--${st}`, { hasText: "Industrialisierung" });
  // 1. Echte Anfrage „Offen → In Arbeit“ mitschneiden.
  const reqP = page.waitForRequest((r) => r.method() === "POST" && !!r.headers()["next-action"]);
  reqP.catch(() => {});
  await page.locator("li.topic", { hasText: "Industrialisierung" }).locator(".status-dot").click();
  const req = await reqP;
  await sel("in_progress").waitFor();
  // 2. Weiter auf „Gelernt“ schalten.
  await page.locator("li.topic", { hasText: "Industrialisierung" }).locator(".status-dot").click();
  await sel("done").waitFor();
  const headers = { ...req.headers() };
  delete headers.cookie;
  const replay = async (withCookie) => {
    const c = await pwRequest.newContext(withCookie ? { storageState: await ctx.storageState() } : {});
    await c.post(req.url(), { headers, data: req.postDataBuffer(), maxRedirects: 0 }).catch(() => {});
    await c.dispose();
  };
  // 3. Ohne Login erneut senden → muss wirkungslos bleiben.
  await replay(false);
  await page.reload();
  assert(await sel("done").count() === 1, "Status wurde OHNE Login geändert!");
  // 4. Gegenprobe mit Login → Replay wirkt (beweist, dass Schritt 3 aussagekräftig ist).
  await replay(true);
  await page.reload();
  assert(await sel("in_progress").count() === 1, "Gegenprobe fehlgeschlagen – Replay wirkt auch mit Login nicht");
});

await step("Fach bearbeiten → Name in Navigation aktualisiert", async () => {
  await page.click('a:has-text("Bearbeiten")');
  await page.fill('input[name="name"]', "Geschichte LK");
  await Promise.all([page.waitForURL(subjectUrl), page.click('button:has-text("Änderungen speichern")')]);
  await page.locator(".sidebar__subjects a", { hasText: "Geschichte LK" }).waitFor();
});

await step("Fächer sortieren (nach oben)", async () => {
  await page.goto(`${BASE}/faecher`);
  const before = await page.locator(".manage-row__name").allInnerTexts();
  const last = before.at(-1).split(" ·")[0].trim();
  await page.click(`button[aria-label="${last} nach oben"]`);
  await page.waitForFunction((n) => {
    const els = [...document.querySelectorAll(".manage-row__name")].map((e) => e.textContent);
    return els.at(-2)?.startsWith(n);
  }, last);
});

await step("Archivieren → verschwindet aus Dashboard, Wiederherstellen, endgültig Löschen", async () => {
  await page.click('button[aria-label="Biologie archivieren"]');
  await page.getByText("Archiv (1)").waitFor();
  await page.goto(BASE);
  assert(await page.locator(".subject-card", { hasText: "Biologie" }).count() === 0, "Archiviertes Fach im Dashboard");
  await page.goto(`${BASE}/faecher`);
  await page.click('button[aria-label="Biologie wiederherstellen"]');
  await page.getByText("Archiv (0)").waitFor();
  await page.click('button[aria-label="Englisch archivieren"]');
  await page.getByText("Archiv (1)").waitFor();
  await page.click('button[aria-label="Englisch endgültig löschen"]');
  await page.getByText("Archiv (0)").waitFor();
  assert(await page.locator(".manage-row__name", { hasText: "Englisch" }).count() === 0, "Englisch noch vorhanden");
});

await step("Einstellungen: Name + Abiturdatum → Dashboard-Countdown", async () => {
  await page.goto(`${BASE}/einstellungen`);
  await page.fill('input[name="studentName"]', "Alex");
  await page.fill('input[name="abiturDate"]', "2027-04-20");
  await page.click('button:has-text("Speichern")');
  await page.getByText("Einstellungen gespeichert.").waitFor();
  await page.locator(".list-row", { hasText: "Claude API" }).getByText("Schlüssel hinterlegt").waitFor();
  await page.goto(BASE);
  await page.locator("h1", { hasText: ", Alex" }).waitFor();
  await page.getByText("Tage bis zum Abitur (20. April 2027)").waitFor();
});

await step("Unbekanntes Fach → Seite „Nicht gefunden“", async () => {
  // Hinweis: wegen Streaming (loading.tsx) liefert Next.js hier HTTP 200 + noindex statt 404.
  await page.goto(`${BASE}/faecher/gibt-es-nicht`);
  await page.locator("h1", { hasText: "Nicht gefunden" }).waitFor();
});

// ── Phase 2: Unterlagen (lokaler Speicher) ──
const FIX = path.join(ROOT, "tests/fixtures");
const UPLOADS = path.join(OUT, "uploads");
const countFiles = () => (existsSync(UPLOADS) ? readdirSync(UPLOADS, { recursive: true }).filter((f) => statSync(path.join(UPLOADS, f)).isFile()).length : 0);
async function uploadFiles(names, topicLabel) {
  if (topicLabel) await page.selectOption('select[name="uploadTopic"]', { label: topicLabel });
  await page.locator('.dropzone input[type="file"]').setInputFiles(names.map((n) => path.join(FIX, n)));
  // warten, bis keine Datei mehr wartet/hochlädt/verarbeitet wird
  await page.waitForFunction(() => document.querySelectorAll(".upload__item--waiting, .upload__item--uploading, .upload__item--processing").length === 0 && document.querySelectorAll(".upload__item").length > 0, null, { timeout: 60000 });
}
const uploadStatus = (name) => page.locator(".upload__item", { hasText: name }).locator(".upload__status").innerText();
let pdfDocUrl;

await step("Upload: PDF mit Thema → Text erkannt, Themen-Zähler erscheint", async () => {
  await page.goto(subjectUrl);
  await uploadFiles(["weimarer-republik.pdf"], "Weimarer Republik");
  const st = await uploadStatus("weimarer-republik.pdf");
  assert(st === "Fertig – Text erkannt", st);
  await page.locator(".doc-row", { hasText: "weimarer-republik" }).waitFor();
  await page.locator("li.topic", { hasText: "Weimarer Republik" }).locator(".doc-count", { hasText: "1" }).waitFor();
});

await step("Upload mehrerer Dateien: PPTX, DOCX, MD, Foto, Scan – ehrliche Status", async () => {
  await page.goto(subjectUrl);
  await uploadFiles(["kalter-krieg.pptx", "industrialisierung.docx", "notizen.md", "tafelbild.jpg", "scan.pdf"]);
  const want = {
    "kalter-krieg.pptx": "Fertig – Text erkannt",
    "industrialisierung.docx": "Fertig – Text erkannt",
    "notizen.md": "Fertig – Text erkannt",
    "tafelbild.jpg": "Gespeichert – Bild (ohne Texterkennung)",
    "scan.pdf": "Gespeichert – kein Text erkannt",
  };
  for (const [n, w] of Object.entries(want)) {
    const st = await uploadStatus(n);
    assert(st === w, `${n}: „${st}“ statt „${w}“`);
  }
  await page.reload();
  assert(await page.locator(".doc-row").count() === 6, "nicht 6 Dokumente in der Liste");
  assert(countFiles() === 6, `Dateien im Speicher: ${countFiles()}`);
});

await step("Abgelehnt: Keynote-Datei (mit Export-Hinweis) und umbenannte Fälschung – nichts bleibt liegen", async () => {
  await page.goto(subjectUrl);
  await uploadFiles(["vortrag.key", "gefaelscht.pdf"]);
  assert((await uploadStatus("vortrag.key")).includes("Keynote"), "kein Keynote-Hinweis");
  assert((await uploadStatus("gefaelscht.pdf")).includes("passt nicht zur Dateiendung"), "Fälschung nicht erkannt");
  await page.reload();
  assert(await page.locator(".doc-row").count() === 6, "abgelehnte Datei in der Liste");
  assert(countFiles() === 6, `Datei liegen geblieben: ${countFiles()}`);
});

await step("Dokumentseite: Vorschau, Text je Seite, Download liefert Originaldatei", async () => {
  await page.goto(subjectUrl);
  await Promise.all([page.waitForURL(/\/dokumente\//), page.locator(".doc-row", { hasText: "weimarer-republik" }).click()]);
  pdfDocUrl = page.url();
  await page.getByText("2 Seiten", { exact: true }).waitFor();
  await page.locator("#seite-2", { hasText: "Stresemann" }).waitFor();
  assert(await page.locator(".doc-preview iframe").count() === 1, "keine PDF-Vorschau");
  const id = pdfDocUrl.split("/").pop();
  const inline = await page.request.get(`${BASE}/api/dokumente/${id}/datei`);
  assert(inline.headers()["content-type"] === "application/pdf" && inline.headers()["content-disposition"].startsWith("inline"), "Inline-Header falsch");
  const dl = await page.request.get(`${BASE}/api/dokumente/${id}/datei?download=1`);
  assert(dl.headers()["content-disposition"].startsWith("attachment"), "Download-Header falsch");
  assert(Buffer.compare(await dl.body(), readFileSync(path.join(FIX, "weimarer-republik.pdf"))) === 0, "Datei verändert");
});

await step("Präsentation: Folien in Reihenfolge inkl. Sprechernotizen", async () => {
  await page.goto(subjectUrl);
  await Promise.all([page.waitForURL(/\/dokumente\//), page.locator(".doc-row", { hasText: "kalter-krieg" }).click()]);
  await page.getByText("3 Folien", { exact: true }).waitFor();
  await page.locator("#seite-2", { hasText: "Kubakrise" }).waitFor();
  await page.locator("#seite-1", { hasText: "Notizen: Truman-Doktrin" }).waitFor();
});

await step("Dokument umbenennen und anderem Thema zuordnen; Themenfilter auf Fachseite", async () => {
  await page.goto(pdfDocUrl);
  await page.fill('input[name="title"]', "Skript Weimar");
  await page.selectOption('select[name="topicId"]', { label: "Industrialisierung in Deutschland" });
  await page.click('form:has(input[name="title"]) button:has-text("Speichern")');
  await page.getByText("Gespeichert.").waitFor();
  await page.goto(subjectUrl);
  await page.locator(".chip", { hasText: "Industrialisierung in Deutschland" }).click();
  await page.waitForURL(/thema=/);
  const rows = await page.locator(".doc-row__title").allInnerTexts();
  assert(rows.length === 1 && rows[0] === "Skript Weimar", `Filter: ${rows}`);
});

await step("Suche in allen Unterlagen: Treffer mit Seitenangabe und Ausschnitt", async () => {
  await page.goto(`${BASE}/unterlagen?q=Stresemann`);
  const hit = page.locator(".doc-row", { hasText: "Skript Weimar" });
  await hit.waitFor();
  assert((await hit.locator(".doc-row__snippet").innerText()).startsWith("S. 2:"), "keine Seitenangabe");
  await page.goto(`${BASE}/unterlagen?q=Kubakrise`);
  await page.locator(".doc-row", { hasText: "kalter-krieg" }).waitFor();
  await page.goto(`${BASE}/unterlagen?q=Quantenphysik`);
  await page.getByText("Keine Treffer").waitFor();
});

await step("Sicherheit: Datei-Abruf und Upload ohne Login → 401", async () => {
  const anon = await pwRequest.newContext();
  const id = pdfDocUrl.split("/").pop();
  const get = await anon.get(`${BASE}/api/dokumente/${id}/datei`);
  const put = await anon.put(`${BASE}/api/dokumente/${id}/upload`, { data: "x" });
  await anon.dispose();
  assert(get.status() === 401 && put.status() === 401, `GET ${get.status()}, PUT ${put.status()}`);
});

await step("Dokument löschen entfernt Datei aus dem Speicher", async () => {
  await page.goto(subjectUrl);
  await Promise.all([page.waitForURL(/\/dokumente\//), page.locator(".doc-row", { hasText: "notizen" }).click()]);
  await Promise.all([page.waitForURL(subjectUrl), page.click('button:has-text("Dokument löschen")')]);
  assert(await page.locator(".doc-row", { hasText: "notizen" }).count() === 0, "noch in Liste");
  assert(countFiles() === 5, `Dateien: ${countFiles()}`);
});

await step("Fach mit Unterlagen löschen entfernt auch deren Dateien", async () => {
  await page.goto(BASE);
  await Promise.all([page.waitForURL(/\/faecher\/[0-9a-f-]{36}$/), page.locator(".subject-card", { hasText: "Biologie" }).click()]);
  await uploadFiles(["notizen.md"]);
  assert(countFiles() === 6, `nach Upload: ${countFiles()}`);
  await page.goto(`${BASE}/faecher`);
  await page.click('button[aria-label="Biologie archivieren"]');
  await page.getByText("Archiv (1)").waitFor();
  await page.click('button[aria-label="Biologie endgültig löschen"]');
  await page.getByText("Archiv (0)").waitFor();
  assert(countFiles() === 5, `nach Löschen: ${countFiles()}`);
});

await step("Dashboard zeigt Unterlagen-Zahl und neue Unterlagen", async () => {
  await page.goto(BASE);
  await page.locator(".stat--link", { hasText: "Unterlagen" }).locator(".stat__value", { hasText: "5" }).waitFor();
  await page.locator("section", { hasText: "Neue Unterlagen" }).locator(".doc-row").first().waitFor();
});

// ── Phase 3: Claude fragen (gegen die nachgebaute API) ──
let convUrl = "";
const answerRequests = () => mockRequests.filter((r) => r.body.stream);
await step("Frage (automatisch → Haiku): Antwort mit Beleg aus dem PDF, Allgemeinwissen markiert", async () => {
  await page.goto(subjectUrl);
  await Promise.all([page.waitForURL(/\/fragen\?fach=/), page.click('.ask-card[href^="/fragen"]')]);
  assert(await page.locator('select[name="subjectId"] option:checked').innerText() === "Geschichte LK", "Fach nicht vorausgewählt");
  await page.fill('textarea[name="question"]', "Wann trat die Weimarer Verfassung in Kraft?");
  await Promise.all([page.waitForURL(/\/fragen\/[0-9a-f-]{36}$/), page.click('button:has-text("Fragen")')]);
  convUrl = page.url();
  const answer = page.locator("article.answer").first();
  await answer.locator(".sources a", { hasText: "Skript Weimar – Seite 1" }).waitFor();
  assert(await answer.locator(".answer__body a.cite").count() === 1, "Beleg-Nummer fehlt");
  assert(await answer.locator(".answer__body .is-general .origin-tag--general").count() >= 1, "Allgemeinwissen nicht markiert");
  await answer.locator(".origin-tag--docs", { hasText: "Aus deinen Unterlagen (1 Quelle)" }).waitFor();
  await answer.locator("blockquote", { hasText: "11. August 1919" }).waitFor();
  const meta = await answer.locator(".answer__meta").innerText();
  assert(meta.includes("Haiku 5.5") && meta.includes("automatisch gewählt: ganz einfache Frage"), meta);
  assert(await answer.locator(".answer__body strong", { hasText: "Wichtig:" }).count() === 1, "Fettdruck fehlt");
  const route = mockRequests.find((r) => !r.body.stream);
  assert(route.body.model === "claude-haiku-5-5" && route.body.output_config?.format?.type === "json_schema", "Einordnung falsch");
  const a = answerRequests().at(-1);
  assert(a.headers["x-api-key"] === "test-key" || a.headers.authorization === "Bearer test-key", "API-Schlüssel nicht serverseitig gesendet");
  assert(a.body.model === "claude-haiku-5-5" && !a.body.fallbacks, `Modell ${a.body.model}`);
  const docs = a.body.messages.at(-1).content.filter((b) => b.type === "document");
  assert(docs.length >= 1 && docs.every((d) => d.citations?.enabled && d.source.type === "text"), "Dokumente ohne Belege");
  assert(docs.some((d) => d.title === "Skript Weimar – Seite 1") && docs.every((d) => d.context.startsWith("Fach: Geschichte LK")), docs.map((d) => d.title).join());
  assert(!("temperature" in a.body) && a.body.system.includes("[Allgemeinwissen]"), "Anfrage-Parameter falsch");
  await page.screenshot({ path: path.join(OUT, "20-antwort-mit-quelle.png"), fullPage: true });
});

await step("Rückfrage mit Opus von Hand: Verlauf als Klartext, Ausweichmodell aktiv", async () => {
  await page.selectOption('select[name="model"]', "opus");
  await page.fill('textarea[name="question"]', "Warum scheiterte die Republik trotzdem?");
  await page.click('button:has-text("Fragen")');
  await page.locator("article.answer").nth(1).locator(".answer__meta", { hasText: "von dir gewählt" }).waitFor();
  assert(await page.locator(".bubble--user").count() === 2, "Fragen fehlen");
  const a = answerRequests().at(-1);
  assert(a.body.model === "claude-opus-5-5" && a.body.fallbacks === "default" && a.body.output_config.effort === "high", JSON.stringify({ m: a.body.model, f: a.body.fallbacks }));
  assert(String(a.headers["anthropic-beta"]).includes("server-side-fallback-2026-07-01"), "Beta-Header fehlt");
  const [q1, a1] = a.body.messages;
  assert(a.body.messages.length === 3 && q1.role === "user" && typeof a1.content === "string" && a1.content.includes("1919"), "Verlauf falsch");
  assert(!a1.content.includes("\uE000"), "Marker im Verlauf");
});

await step("Beleg-Link öffnet das Dokument an der zitierten Seite", async () => {
  await Promise.all([page.waitForURL(/\/dokumente\/.+#seite-1$/), page.locator("article.answer").first().locator(".sources a").first().click()]);
  await page.locator("#seite-1", { hasText: "Verfassung" }).waitFor();
});

await step("Kosten werden gezählt; Restbudget- und Monatslimit sperren teure bzw. alle Fragen", async () => {
  await page.goto(`${BASE}/einstellungen`);
  const kosten = page.locator("#kosten");
  await kosten.locator(".list-row", { hasText: "Opus 5.5" }).waitFor();
  await kosten.locator(".list-row", { hasText: "Haiku 5.5" }).waitFor();
  assert(await kosten.locator(".stat__label", { hasText: "Antworten" }).locator("..").locator(".stat__value").innerText() === "2", "Antwortzahl");
  // Restbudget 0,05 $: Opus (ungünstigster Fall ~0,40 $) wird abgelehnt, Haiku geht.
  await kosten.locator('input[name="budget"]').fill("0,05");
  await kosten.locator('button:has-text("Limit speichern")').click();
  await kosten.getByText("Limit gespeichert.").waitFor();
  const before = answerRequests().length;
  const opus = await page.request.post(`${BASE}/api/fragen`, { data: { question: "Erkläre die Dolchstoßlegende ausführlich.", model: "opus" } });
  assert(opus.status() === 402 && (await opus.json()).error.includes("Opus-Antwort"), `Opus: ${opus.status()}`);
  assert(answerRequests().length === before, "Opus-Anfrage trotzdem gesendet");
  await page.goto(`${BASE}/einstellungen`);
  await kosten.locator('input[name="budget"]').fill("0");
  await kosten.locator('button:has-text("Limit speichern")').click();
  await kosten.getByText("Limit gespeichert.").waitFor();
  await page.goto(`${BASE}/fragen`);
  await page.getByText("Monatslimit erreicht").waitFor();
  assert(await page.locator('textarea[name="question"]').count() === 0, "Eingabe trotz Limit");
  const blocked = await page.request.post(`${BASE}/api/fragen`, { data: { question: "Test?" } });
  assert(blocked.status() === 402, `API: ${blocked.status()}`);
  await page.goto(`${BASE}/einstellungen`);
  await kosten.locator('input[name="budget"]').fill("10");
  await kosten.locator('button:has-text("Limit speichern")').click();
  await kosten.getByText("Limit gespeichert.").waitFor();
});

await step("Sicherheit: /api/fragen ohne Login → 401, ohne JSON → 415", async () => {
  const anon = await pwRequest.newContext();
  const r = await anon.post(`${BASE}/api/fragen`, { data: { question: "Hallo?" } });
  await anon.dispose();
  assert(r.status() === 401, `ohne Login: ${r.status()}`);
  const form = await page.request.post(`${BASE}/api/fragen`, { form: { question: "Hallo?" } });
  assert(form.status() === 415, `Formular: ${form.status()}`);
});

await step("Gesprächsliste zeigt Gespräch mit Fach und Fragenzahl", async () => {
  await page.goto(`${BASE}/fragen`);
  const row = page.locator(".conv-row", { hasText: "Wann trat die Weimarer Verfassung in Kraft?" });
  await row.waitFor();
  assert((await row.innerText()).includes("Geschichte LK · 2 Fragen"), await row.innerText());
});

// ── Phase 4: Lernen ──
let learnUrl = "", quizUrl = "", summaryUrl = "";
await step("Lernzettel aus einem Dokument („Daraus lernen“): Streaming, Belege, Opus automatisch", async () => {
  await page.goto(pdfDocUrl);
  await Promise.all([page.waitForURL(/\/lernen\/[0-9a-f-]{36}\?grundlage=d:/), page.click('a:has-text("Daraus lernen")')]);
  learnUrl = page.url().split("?")[0];
  assert((await page.locator('select[name="scope"] option:checked').innerText()) === "Skript Weimar", "Dokument nicht vorausgewählt");
  await Promise.all([page.waitForURL(/\/lernen\/lernzettel\//), page.click('button:has-text("Lernzettel erstellen")')]);
  summaryUrl = page.url();
  await page.locator("h1", { hasText: "Lernzettel: Skript Weimar" }).waitFor();
  await page.locator(".sources a", { hasText: "Skript Weimar – Seite 1" }).waitFor();
  const a = answerRequests().at(-1);
  assert(a.body.system.includes("Lernzettel") && a.body.model === "claude-opus-5-5" && a.body.fallbacks === "default", "Anfrage falsch");
  const docs = a.body.messages[0].content.filter((b) => b.type === "document");
  assert(docs.length === 2 && docs.every((d) => d.citations.enabled), `Dokumente: ${docs.length}`);
});

await step("Karteikarten erstellen: Quelle geprüft, ungeprüftes Zitat und Allgemeinwissen markiert", async () => {
  await page.goto(`${learnUrl}?grundlage=${pdfDocUrl.split("/").pop().replace(/^/, "d:")}`);
  await page.locator('.segmented__item:has-text("Karteikarten")').click();
  await page.selectOption('select[name="count"]', "5");
  await page.click('button:has-text("Karteikarten erstellen")');
  await page.getByText("3 Karteikarten erstellt").waitFor();
  await page.getByText("Bei einer Karte wurde das Zitat nicht wörtlich").waitFor();
  const req = mockRequests.at(-1);
  assert(req.body.output_config.format.type === "json_schema" && req.body.messages[0].content.includes("[Quelle 1] Skript Weimar – Seite 1"), "Karten-Anfrage falsch");
  assert(req.body.max_tokens <= 12000, "max_tokens");
  const items = page.locator(".card-item");
  await items.nth(2).waitFor();
  assert(await items.count() === 3, `Karten: ${await items.count()}`);
  await items.nth(0).locator("summary").click();
  await items.nth(0).locator(".card-source a", { hasText: "Skript Weimar – Seite 1" }).waitFor();
  assert(await items.nth(0).getByText("Zitat ungeprüft").count() === 0, "geprüftes Zitat als ungeprüft markiert");
  await items.nth(1).locator("summary").click();
  await items.nth(1).getByText("Zitat ungeprüft").waitFor();
  await items.nth(2).locator("summary").click();
  await items.nth(2).locator(".origin-tag--general").waitFor();
});

await step("Eigene Karte anlegen (ohne Claude) und bearbeiten", async () => {
  const before = mockRequests.length;
  await page.locator("summary", { hasText: "Eigene Karte anlegen" }).click();
  await page.locator('.disclosure textarea[name="front"]').fill("Was war der Hitler-Putsch?");
  await page.locator('.disclosure textarea[name="back"]').fill("Putschversuch in München, November 1923.");
  await page.click('button:has-text("Karte anlegen")');
  await page.getByText("Karte angelegt.").waitFor();
  await page.locator(".card-item", { hasText: "Hitler-Putsch" }).waitFor();
  const item = page.locator(".card-item", { hasText: "Hitler-Putsch" });
  await item.locator("summary").click();
  await item.locator('textarea[name="back"]').fill("Gescheiterter Putsch in München am 9. November 1923.");
  await item.locator('button:has-text("Speichern")').click();
  await item.getByText("Gespeichert.").waitFor();
  assert(mockRequests.length === before, "eigene Karte hat Claude aufgerufen");
});

await step("Dashboard zeigt fällige Karteikarten", async () => {
  await page.goto(BASE);
  await page.locator(".due-banner", { hasText: "Heute fällig: 4 Karteikarten" }).waitFor();
});

await step("Wiederholen: Antwort zeigen, Gewusst/Nicht gewusst, Nicht-Gewusstes kommt wieder", async () => {
  await Promise.all([page.waitForURL(/\/wiederholen$/), page.locator(".due-banner .chip").first().click()]);
  let rounds = 0;
  while (!(await page.getByText("Runde geschafft!").isVisible())) {
    await page.click('button:has-text("Antwort zeigen")');
    await page.locator(".flashcard__back").waitFor();
    await page.getByRole("button", { name: rounds === 0 ? "Nicht gewusst" : "Gewusst", exact: true }).click();
    rounds++;
    if (rounds > 8) throw new Error("Endlosschleife");
    await page.waitForFunction(() => !document.querySelector(".flashcard__back") || document.body.innerText.includes("Runde geschafft"));
  }
  assert(rounds === 5, `Runden: ${rounds}`);
  await page.getByText("4 gewusst · 1× nicht gewusst").waitFor();
  await page.goto(learnUrl);
  await page.getByText("Heute alles wiederholt").waitFor();
});

await step("Abfrage: erstellen, beantworten mit Erklärung, Ergebnis gespeichert", async () => {
  await page.locator('.segmented__item:has-text("Abfrage")').click();
  await Promise.all([page.waitForURL(/\/lernen\/abfrage\//), page.click('button:has-text("Abfrage erstellen")')]);
  quizUrl = page.url();
  await page.locator(".quiz__option", { hasText: "11. August 1919" }).click();
  await page.getByText("Richtig!").waitFor();
  await page.locator(".quiz__feedback .card-source a", { hasText: "Seite 1" }).waitFor();
  await page.click('button:has-text("Weiter")');
  await page.locator(".quiz__option", { hasText: "Kapp-Putsch" }).click();
  await page.getByText("Leider falsch.").waitFor();
  await page.click('button:has-text("Auswerten")');
  await page.getByText("1 von 2 richtig (50 %)").waitFor();
  await page.goto(quizUrl);
  await page.getByText("bestes Ergebnis 1/2").waitFor();
});

await step("Vorauswahl „Immer Opus“ gilt beim Fragen", async () => {
  await page.goto(`${BASE}/einstellungen`);
  await page.selectOption('select[name="defaultModel"]', "opus");
  await page.click('button:has-text("Vorauswahl speichern")');
  await page.getByText("Vorauswahl gespeichert.").waitFor();
  await page.goto(`${BASE}/fragen`);
  assert(await page.locator('select[name="model"]').inputValue() === "opus", "Vorauswahl nicht übernommen");
  await page.goto(`${BASE}/einstellungen`);
  await page.selectOption('select[name="defaultModel"]', "auto");
  await page.click('button:has-text("Vorauswahl speichern")');
  await page.getByText("Vorauswahl gespeichert.").waitFor();
});

await step("Sicherheit: /api/lernen ohne Login → 401; Fach ohne Unterlagen → 422", async () => {
  const anon = await pwRequest.newContext();
  const r = await anon.post(`${BASE}/api/lernen`, { data: { kind: "cards", subjectId: "x" } });
  await anon.dispose();
  assert(r.status() === 401, `ohne Login: ${r.status()}`);
  await page.goto(`${BASE}/lernen`);
  await Promise.all([page.waitForURL(/\/lernen\/[0-9a-f-]{36}$/), page.locator(".learn-card", { hasText: "Mathematik" }).click()]);
  await page.getByText("noch keine Unterlagen mit erkanntem Text").waitFor();
  const id = page.url().split("/").pop();
  const e = await page.request.post(`${BASE}/api/lernen`, { data: { kind: "summary", subjectId: id } });
  assert(e.status() === 422, `leer: ${e.status()}`);
});

await step("Lernzettel löschen", async () => {
  await page.goto(summaryUrl);
  await Promise.all([page.waitForURL(learnUrl), page.click('button[aria-label="Lernzettel löschen"]')]);
  assert(await page.getByText("Noch keine Lernzettel.").count() === 1, "Lernzettel noch da");
});

// ── Responsive: Desktop, iPad quer/hoch, Smartphone ──
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, nav: "sidebar" },
  { name: "ipad-quer", width: 1180, height: 820, nav: "sidebar", touch: true },
  { name: "ipad-hoch", width: 820, height: 1180, nav: "tabbar", touch: true },
  { name: "iphone", width: 390, height: 844, nav: "tabbar", touch: true },
];
for (const vp of VIEWPORTS) {
  await step(`Responsive ${vp.name} (${vp.width}×${vp.height}): Navigation, kein Überlauf, Touch-Ziele ≥ 44 px`, async () => {
    const c = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, deviceScaleFactor: 1, storageState: await ctx.storageState() });
    const p = await c.newPage();
    p.on("pageerror", (e) => consoleErrors.push(`${vp.name}: ${e.message}`));
    for (const [slug, url] of [["dashboard", "/"], ["faecher", "/faecher"], ["fach", subjectUrl.replace(BASE, "")], ["neu", "/faecher/neu"], ["einstellungen", "/einstellungen"], ["unterlagen", "/unterlagen?q=Krieg"], ["dokument", pdfDocUrl.replace(BASE, "")], ["fragen", "/fragen"], ["gespraech", convUrl.replace(BASE, "")], ["lernen", "/lernen"], ["lernen-fach", learnUrl.replace(BASE, "")], ["abfrage", quizUrl.replace(BASE, "")]]) {
      await p.goto(BASE + url);
      await p.locator("main h1").first().waitFor();
      const info = await p.evaluate(() => {
        const vis = (sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== "none"; };
        const small = [...document.querySelectorAll("main .btn, main .icon-btn, .tabbar .tab, .sidebar .navlink, main .status-dot")]
          .filter((e) => e.offsetParent !== null)
          .map((e) => { const r = e.getBoundingClientRect(); return { h: r.height, w: r.width, t: e.getAttribute("aria-label") || e.textContent.trim() }; })
          .filter((r) => r.h < 44 || r.w < 44);
        return { overflow: document.documentElement.scrollWidth - window.innerWidth, sidebar: vis(".sidebar"), tabbar: vis(".tabbar"), small };
      });
      assert(info.overflow <= 0, `${slug}: horizontaler Überlauf ${info.overflow}px`);
      assert(vp.nav === "sidebar" ? info.sidebar && !info.tabbar : info.tabbar && !info.sidebar, `${slug}: falsche Navigation`);
      if (vp.touch) assert(info.small.length === 0, `${slug}: zu kleine Touch-Ziele: ${JSON.stringify(info.small.slice(0, 3))}`);
      await p.screenshot({ path: path.join(OUT, `${vp.name}-${slug}.png`), fullPage: slug !== "fach" });
    }
    if (vp.nav === "tabbar") {
      await p.goto(BASE);
      await p.click('.tabbar a:has-text("Fächer")');
      await p.waitForURL(`${BASE}/faecher`);
      assert(await p.locator('.tabbar a[aria-current="page"]').innerText() === "Fächer", "Tab nicht aktiv markiert");
    }
    await c.close();
  });
}

await step("Dunkelmodus wird unterstützt", async () => {
  const c = await browser.newContext({ viewport: { width: 1180, height: 820 }, colorScheme: "dark", storageState: await ctx.storageState() });
  const p = await c.newPage();
  await p.goto(BASE);
  await p.locator("main h1").waitFor();
  const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert(bg === "rgb(12, 12, 16)", `Hintergrund ${bg}`);
  await p.screenshot({ path: path.join(OUT, "dark-dashboard.png") });
  await p.goto(convUrl);
  await p.locator("article.answer .sources").first().waitFor();
  await p.screenshot({ path: path.join(OUT, "dark-antwort.png"), fullPage: true });
  await c.close();
});

await step("Abmelden beendet die Sitzung", async () => {
  await page.goto(`${BASE}/einstellungen`);
  await Promise.all([page.waitForURL(`${BASE}/login`), page.locator("main").getByRole("button", { name: "Abmelden" }).click()]);
  await page.goto(`${BASE}/faecher`);
  assert(page.url() === `${BASE}/login`, "nach Logout noch Zugriff");
});

await step("Gespräch löschen (mit Rückfrage)", async () => {
  await login(page);
  await page.goto(convUrl);
  await Promise.all([page.waitForURL(`${BASE}/fragen`), page.click('button[aria-label="Gespräch löschen"]')]);
  assert(await page.locator(".conv-row").count() === 0, "Gespräch noch da");
  // Ein neues Gespräch für den Neustart-Test
  await page.fill('textarea[name="question"]', "Wann war die Ruhrbesetzung?");
  await Promise.all([page.waitForURL(/\/fragen\/[0-9a-f-]{36}$/), page.click('button:has-text("Fragen")')]);
  convUrl = page.url();
  await page.locator("article.answer").waitFor();
});

await step("Daten bleiben nach Server-Neustart erhalten; ohne API-Schlüssel ehrlicher Hinweis", async () => {
  await page.goto("about:blank"); // keine offene Seite, die während des Neustarts nachlädt
  await stopServer();
  ENV.ANTHROPIC_API_KEY = "";
  ENV.GEMINI_API_KEY = "";
  await startServer();
  await page.goto(BASE); // Sitzung (Cookie) gilt auch nach dem Neustart
  await page.locator(".subject-card", { hasText: "Geschichte LK" }).waitFor();
  await page.goto(subjectUrl);
  await page.locator("li.topic--done", { hasText: "Weimarer Republik" }).waitFor();
  assert(await page.locator("li.topic").count() === 3, "Themenanzahl falsch");
  const dl = await page.request.get(`${BASE}/api/dokumente/${pdfDocUrl.split("/").pop()}/datei?download=1`);
  assert(dl.ok() && (await dl.body()).length === statSync(path.join(FIX, "weimarer-republik.pdf")).size, "Datei nach Neustart nicht abrufbar");
  await page.goto(convUrl);
  await page.locator("article.answer .sources a").first().waitFor();
  await page.getByText("KI ist noch nicht eingerichtet").waitFor();
  const r = await page.request.post(`${BASE}/api/fragen`, { data: { question: "Test?" } });
  assert(r.status() === 503, `ohne Schlüssel: ${r.status()}`);
  await page.goto(`${BASE}/einstellungen`);
  await page.locator(".list-row", { hasText: "Claude API" }).getByText("Nicht eingerichtet").waitFor();
  await page.locator(".list-row", { hasText: "Aktive KI" }).getByText("Nicht eingerichtet").waitFor();
});

await step("Keine Browser-Konsolenfehler", async () => {
  assert(consoleErrors.length === 0, consoleErrors.join(" | "));
});

await step("Kein API-Schlüssel/Server-Geheimnis im Frontend-Bundle", async () => {
  const dir = path.join(ROOT, ".next/static");
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const hits = walk(dir).filter((f) => /ANTHROPIC_API_KEY|GEMINI_API_KEY|AUTH_SECRET|APP_PASSWORD|DATABASE_AUTH_TOKEN|R2_SECRET_ACCESS_KEY|R2_ACCESS_KEY_ID|TURSO_AUTH_TOKEN|vercel_blob_rw_[A-Za-z0-9]/.test(readFileSync(f, "utf8")));
  assert(hits.length === 0, hits.join(", "));
});

await browser.close();
await stopServer();
mock.close();
console.log("\n" + results.join("\n"));
console.log(`\n${results.length - failed}/${results.length} Prüfungen bestanden. Screenshots: tests/e2e/output/`);
process.exit(failed ? 1 : 0);
