import { describe, expect, it } from "vitest";
import { R2Storage } from "@/lib/storage/r2";

// Offline-Prüfung: Signieren braucht kein Netzwerk. Ein echter Upload zu R2 ist hier nicht getestet.
const r2 = new R2Storage({ endpoint: "https://acc123.r2.cloudflarestorage.com", accessKeyId: "AKIDTEST", secretAccessKey: "secret", bucket: "my-brain" });

describe("R2-Adapter (signierte URLs)", () => {
  it("Upload-URL: richtiger Bucket/Schlüssel, Größe und Typ signiert, keine Prüfsummen-Parameter", async () => {
    const t = await r2.uploadTarget({ key: "documents/abc/Skript.pdf", contentType: "application/pdf", size: 1234 });
    const u = new URL(t.url);
    expect(u.host).toBe("acc123.r2.cloudflarestorage.com");
    expect(u.pathname).toBe("/my-brain/documents/abc/Skript.pdf");
    expect(u.searchParams.get("X-Amz-Expires")).toBe("900");
    const signed = u.searchParams.get("X-Amz-SignedHeaders")!.split(";");
    expect(signed).toEqual(expect.arrayContaining(["content-length", "content-type", "host"]));
    expect([...u.searchParams.keys()].some((k) => k.toLowerCase().includes("checksum"))).toBe(false);
    expect(t.headers).toEqual({ "Content-Type": "application/pdf" });
  });

  it("Download-URL: kurzlebig, mit Dateiname (Umlaute) und Anzeigeart", async () => {
    const url = await r2.downloadUrl("documents/abc/x.pdf", { filename: "Übung.pdf", contentType: "application/pdf", inline: false });
    const u = new URL(url!);
    expect(u.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(u.searchParams.get("response-content-disposition")).toBe(`attachment; filename="_bung.pdf"; filename*=UTF-8''%C3%9Cbung.pdf`);
    expect(u.searchParams.get("response-content-type")).toBe("application/pdf");
  });
});
