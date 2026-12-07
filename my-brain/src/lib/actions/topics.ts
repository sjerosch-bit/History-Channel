"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../db/client";
import { requireSession } from "../auth/session";
import { TOPIC_STATUS_KEYS, type TopicStatus } from "../catalog";
import * as topics from "../repositories/topics";
import { fieldErrors, formToObject, topicInputSchema } from "../validation";
import type { FormState } from "./types";

const FIELDS = ["title", "description", "semester", "status"];

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  if (typeof v !== "string" || !v) throw new Error(`${key} fehlt.`);
  return v;
}

export async function createTopicAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const subjectId = str(fd, "subjectId");
  const parsed = topicInputSchema.safeParse(formToObject(fd, FIELDS));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await topics.createTopic(await getDb(), subjectId, parsed.data);
  revalidatePath("/", "layout");
  return { ok: true, message: "Thema hinzugefügt." };
}

export async function updateTopicAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const parsed = topicInputSchema.safeParse(formToObject(fd, FIELDS));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await topics.updateTopic(await getDb(), str(fd, "id"), parsed.data);
  revalidatePath("/", "layout");
  return { ok: true, message: "Gespeichert." };
}

export async function setTopicStatusAction(fd: FormData): Promise<void> {
  await requireSession();
  const status = str(fd, "status") as TopicStatus;
  if (!TOPIC_STATUS_KEYS.includes(status)) throw new Error("Ungültiger Status.");
  await topics.setTopicStatus(await getDb(), str(fd, "id"), status);
  revalidatePath("/", "layout");
}

export async function deleteTopicAction(fd: FormData): Promise<void> {
  await requireSession();
  await topics.deleteTopic(await getDb(), str(fd, "id"));
  revalidatePath("/", "layout");
}
