import { describe, expect, it } from "vitest";
import { migrate } from "@/lib/db/migrations";
import * as S from "@/lib/repositories/subjects";
import * as T from "@/lib/repositories/topics";
import { getSettings, saveSettings } from "@/lib/repositories/settings";
import { DuplicateNameError, NotFoundError } from "@/lib/repositories/util";
import { subj, testDb, topic } from "./helpers";

describe("Migrationen", () => {
  it("laufen idempotent", async () => {
    const db = await testDb();
    expect(await migrate(db)).toEqual([]);
  });
});

describe("Fächer", () => {
  it("anlegen, lesen, Kürzel ableiten", async () => {
    const db = await testDb();
    const s = await S.createSubject(db, subj({ name: "Politik / Sozialwissenschaften", level: "LK", examNumber: "2" }));
    expect(s.shortName).toBe("PS");
    expect(s.level).toBe("LK");
    expect(s.examNumber).toBe(2);
    expect((await S.getSubject(db, s.id))?.name).toBe("Politik / Sozialwissenschaften");
  });

  it("verhindert doppelte Namen (Groß-/Kleinschreibung egal)", async () => {
    const db = await testDb();
    await S.createSubject(db, subj());
    await expect(S.createSubject(db, subj({ name: "mathematik" }))).rejects.toBeInstanceOf(DuplicateNameError);
  });

  it("bearbeiten (gleicher Name erlaubt, fremder nicht)", async () => {
    const db = await testDb();
    const a = await S.createSubject(db, subj());
    await S.createSubject(db, subj({ name: "Deutsch" }));
    const upd = await S.updateSubject(db, a.id, subj({ teacher: "Fr. Müller", color: "red" }));
    expect(upd.teacher).toBe("Fr. Müller");
    expect(upd.color).toBe("red");
    await expect(S.updateSubject(db, a.id, subj({ name: "Deutsch" }))).rejects.toBeInstanceOf(DuplicateNameError);
    await expect(S.updateSubject(db, "nope", subj())).rejects.toBeInstanceOf(NotFoundError);
  });

  it("sortieren nach oben/unten", async () => {
    const db = await testDb();
    const a = await S.createSubject(db, subj({ name: "A" }));
    const b = await S.createSubject(db, subj({ name: "B" }));
    const c = await S.createSubject(db, subj({ name: "C" }));
    await S.moveSubject(db, c.id, "up");
    expect((await S.listSubjects(db)).map((s) => s.name)).toEqual(["A", "C", "B"]);
    await S.moveSubject(db, a.id, "up"); // schon oben: keine Änderung
    await S.moveSubject(db, a.id, "down");
    expect((await S.listSubjects(db)).map((s) => s.name)).toEqual(["C", "A", "B"]);
    expect(b).toBeTruthy();
  });

  it("archivieren und wiederherstellen", async () => {
    const db = await testDb();
    const a = await S.createSubject(db, subj());
    await S.setSubjectArchived(db, a.id, true);
    expect(await S.listSubjects(db)).toHaveLength(0);
    expect(await S.listSubjects(db, { archived: true })).toHaveLength(1);
    await S.setSubjectArchived(db, a.id, false);
    expect(await S.listSubjects(db)).toHaveLength(1);
  });

  it("löschen entfernt auch Themen", async () => {
    const db = await testDb();
    const a = await S.createSubject(db, subj());
    await T.createTopic(db, a.id, topic());
    await S.deleteSubject(db, a.id);
    expect(await S.getSubject(db, a.id)).toBeNull();
    const left = await db.execute("SELECT COUNT(*) AS n FROM topics");
    expect(Number(left.rows[0]!.n)).toBe(0);
  });

  it("Mehrfach-Anlage überspringt Vorhandene", async () => {
    const db = await testDb();
    await S.createSubject(db, subj({ name: "Deutsch" }));
    const n = await S.createManySubjects(db, [subj({ name: "Deutsch" }), subj({ name: "Englisch" })]);
    expect(n).toBe(1);
  });
});

describe("Themen", () => {
  it("CRUD, Status und Statistik", async () => {
    const db = await testDb();
    const s = await S.createSubject(db, subj());
    const t1 = await T.createTopic(db, s.id, topic({ semester: "Q1" }));
    const t2 = await T.createTopic(db, s.id, topic({ title: "Stochastik" }));
    expect((await T.listTopics(db, s.id)).map((t) => t.title)).toEqual(["Analysis", "Stochastik"]);
    await T.setTopicStatus(db, t1.id, "done");
    await T.setTopicStatus(db, t2.id, "in_progress");
    const [stats] = await S.listSubjects(db);
    expect(stats).toMatchObject({ topicCount: 2, doneCount: 1, inProgressCount: 1 });
    const upd = await T.updateTopic(db, t2.id, topic({ title: "Stochastik II", semester: "Q2", status: "open" }));
    expect(upd).toMatchObject({ title: "Stochastik II", semester: "Q2", status: "open" });
    await T.deleteTopic(db, t1.id);
    expect(await T.listTopics(db, s.id)).toHaveLength(1);
  });

  it("Thema für unbekanntes Fach wird abgelehnt", async () => {
    const db = await testDb();
    await expect(T.createTopic(db, "nope", topic())).rejects.toBeInstanceOf(NotFoundError);
  });

  it("zuletzt bearbeitet ohne archivierte Fächer", async () => {
    const db = await testDb();
    const a = await S.createSubject(db, subj());
    const b = await S.createSubject(db, subj({ name: "Bio" }));
    await T.createTopic(db, a.id, topic());
    await T.createTopic(db, b.id, topic({ title: "Genetik" }));
    await S.setSubjectArchived(db, b.id, true);
    const recent = await T.recentTopics(db);
    expect(recent.map((t) => t.title)).toEqual(["Analysis"]);
    expect(recent[0]!.subjectName).toBe("Mathematik");
  });
});

describe("Einstellungen", () => {
  it("speichern und überschreiben", async () => {
    const db = await testDb();
    expect(await getSettings(db)).toEqual({ studentName: "", abiturDate: "" });
    await saveSettings(db, { studentName: "Lea", abiturDate: "2027-04-20" });
    await saveSettings(db, { studentName: "Lea M.", abiturDate: "2027-04-20" });
    expect(await getSettings(db)).toEqual({ studentName: "Lea M.", abiturDate: "2027-04-20" });
  });
});
