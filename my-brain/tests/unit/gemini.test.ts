import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { CitationParser, generateGeminiJson, geminiErrorMessage, streamGemini, buildGeminiTextRequest } from "@/lib/ai/gemini";
import { aiProvider } from "@/lib/ai/provider";
import { aiConfigured } from "@/lib/ai/client";
import { modelName, priceFor } from "@/lib/ai/models";
import type { StreamEvent } from "@/lib/ai/format";

// Kein echter Gemini-Aufruf: ein lokaler Mock-Server spielt die REST-Antworten (GEMINI_BASE_URL).
const KEYS = ["AI_PROVIDER", "ANTHROPIC_API_KEY", "GEMINI_API_KEY", "GEMINI_BASE_URL", "GEMINI_MODEL"];
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

function parse(chunks: string[], max = 3) {
  const events: StreamEvent[] = [];
  const p = new CitationParser(max, (e) => events.push(e));
  for (const c of chunks) p.push(c);
  p.finish();
  return { blocks: p.blocks, events };
}

describe("Gemini-Belege [n]", () => {
  it("macht aus [n] Belege am vorangehenden Text", () => {
    const { blocks } = parse(["Bismarck wurde 1871 Kanzler [1]. Die Reichsgründung", " war in Versailles [2][1]."]);
    expect(blocks.map((b) => b.cites.map((c) => c.n))).toEqual([[1], [2, 1], []]);
    expect(blocks[0].text).toBe("Bismarck wurde 1871 Kanzler");
    expect(blocks.map((b) => b.text).join("")).toBe("Bismarck wurde 1871 Kanzler. Die Reichsgründung war in Versailles.");
  });

  it("erkennt Marker, die über zwei Stücke verteilt ankommen, auch „[Quelle n]“", () => {
    const { blocks } = parse(["Satz eins [", "3] und Satz zwei [Quel", "le 2]"]);
    expect(blocks.map((b) => b.cites.map((c) => c.n))).toEqual([[3], [2]]);
    expect(blocks.map((b) => b.text).join("")).not.toContain("[");
  });

  it("lässt [Allgemeinwissen] als Text stehen und verwirft unbekannte Nummern", () => {
    const { blocks } = parse(["[Allgemeinwissen] Das ist allgemein [9]. Und [0]."]);
    expect(blocks.flatMap((b) => b.cites)).toEqual([]);
    expect(blocks.map((b) => b.text).join("")).toBe("[Allgemeinwissen] Das ist allgemein. Und.");
  });

  it("behält normale Leerzeichen zwischen Stücken", () => {
    const { blocks } = parse(["Ein ", "Satz ", "ohne Beleg. "]);
    expect(blocks.map((b) => b.text).join("")).toBe("Ein Satz ohne Beleg. ");
  });

  it("gibt eine offene Klammer am Ende trotzdem aus", () => {
    const { blocks } = parse(["Liste [a"]);
    expect(blocks.map((b) => b.text).join("")).toBe("Liste [a");
  });
});

describe("Anbieterwahl", () => {
  it("Claude zuerst, sonst Gemini, AI_PROVIDER entscheidet", () => {
    delete process.env.AI_PROVIDER;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GEMINI_API_KEY;
    expect(aiProvider()).toBeNull();
    expect(aiConfigured()).toBe(false);
    process.env.GEMINI_API_KEY = "test-gemini";
    expect(aiProvider()).toBe("gemini");
    expect(aiConfigured()).toBe(true);
    process.env.ANTHROPIC_API_KEY = "test-anthropic";
    expect(aiProvider()).toBe("anthropic");
    process.env.AI_PROVIDER = "gemini";
    expect(aiProvider()).toBe("gemini");
    delete process.env.GEMINI_API_KEY;
    expect(aiProvider()).toBeNull();
  });

  it("Gemini kostet im Gratis-Kontingent nichts", () => {
    expect(priceFor("gemini-flash-latest").input).toBe(0);
    expect(priceFor("gemini-flash-latest").output).toBe(0);
    expect(modelName("gemini-flash-latest")).toMatch(/Gemini/);
  });

  it("verständliche Fehlermeldungen", () => {
    expect(geminiErrorMessage({ status: 429 })).toMatch(/Kontingent/);
    expect(geminiErrorMessage({ status: 403 })).toMatch(/GEMINI_API_KEY/);
  });
});

describe("Gemini-REST (Mock-Server)", () => {
  let server: Server;
  const seen: { url: string; key: string; body: Record<string, unknown> }[] = [];
  let status = 200;

  beforeAll(async () => {
    server = createServer((req, res) => {
      let raw = "";
      req.on("data", (d) => (raw += d));
      req.on("end", () => {
        seen.push({ url: req.url ?? "", key: String(req.headers["x-goog-api-key"]), body: JSON.parse(raw) });
        if (status !== 200) { res.writeHead(status).end("{}"); return; }
        if (req.url?.includes(":streamGenerateContent")) {
          res.writeHead(200, { "content-type": "text/event-stream" });
          const chunk = (o: object) => `data: ${JSON.stringify(o)}\r\n\r\n`;
          res.write(chunk({ candidates: [{ content: { parts: [{ text: "Gedanke", thought: true }, { text: "Die Märzrevolution begann 1848 [" }] } }] }));
          res.write(chunk({ candidates: [{ content: { parts: [{ text: "1]." }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 120, candidatesTokenCount: 15 } }));
          res.end();
        } else {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"items":[1,2]}' }] }, finishReason: "STOP" }] }));
        }
      });
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  function useMock() {
    process.env.GEMINI_API_KEY = "test-key-nicht-echt";
    process.env.GEMINI_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    process.env.GEMINI_MODEL = "gemini-test";
  }

  it("streamt Text mit Belegen, Gedanken werden ausgelassen, Kosten 0", async () => {
    useMock();
    status = 200;
    const events: StreamEvent[] = [];
    const src = [{ n: 1, documentTitle: "Skript", locator: "Seite 2", excerpt: false, subjectName: "Geschichte", topicTitle: null, text: "1848 Revolution" }];
    const r = await streamGemini(buildGeminiTextRequest("System", src as never, [{ role: "user", text: "Vorher" }, { role: "assistant", text: "Antwort" }], "Frage?"), 1, (e) => events.push(e));
    expect(r.blocks).toEqual([{ text: "Die Märzrevolution begann 1848", cites: [{ n: 1, quote: "" }] }, { text: ".", cites: [] }]);
    expect(r.costUsd).toBe(0);
    expect(r.stop).toBe("end");
    expect(r.usage.input).toBe(120);
    expect(r.model).toBe("gemini-test");
    const last = seen.at(-1)!;
    expect(last.url).toBe("/v1beta/models/gemini-test:streamGenerateContent?alt=sse");
    expect(last.key).toBe("test-key-nicht-echt");
    const contents = last.body.contents as { role: string; parts: { text: string }[] }[];
    expect(contents.map((c) => c.role)).toEqual(["user", "model", "user"]);
    expect(contents[2].parts[0].text).toContain("[Quelle 1] Skript – Seite 2");
    expect(events.some((e) => e.type === "cite")).toBe(true);
  });

  it("JSON-Ausgabe nach Schema", async () => {
    useMock();
    status = 200;
    const r = await generateGeminiJson({ system: "S", contents: [{ role: "user", parts: [{ text: "x" }] }], maxTokens: 100, json: { schema: { type: "object" } } });
    expect(r.data).toEqual({ items: [1, 2] });
    const cfg = seen.at(-1)!.body.generationConfig as Record<string, unknown>;
    expect(cfg.responseMimeType).toBe("application/json");
  });

  it("Fehlerstatus wird weitergegeben (z. B. Kontingent erschöpft)", async () => {
    useMock();
    status = 429;
    await expect(streamGemini(buildGeminiTextRequest("S", [], [], "F"), 0, () => {})).rejects.toMatchObject({ status: 429 });
    status = 200;
  });
});
