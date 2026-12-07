"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { TOPIC_STATUS, type TopicStatus } from "@/lib/catalog";
import { deleteTopicAction, setTopicStatusAction } from "@/lib/actions/topics";
import type { Topic } from "@/lib/repositories/topics";
import { ConfirmSubmit } from "./ConfirmSubmit";
import { Icon } from "./Icon";
import { TopicForm } from "./TopicForm";

const NEXT: Record<TopicStatus, TopicStatus> = { open: "in_progress", in_progress: "done", done: "open" };

export function TopicItem({ topic, docCount = 0 }: { topic: Topic; docCount?: number }) {
  const [editing, setEditing] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  if (editing) {
    return <li className="topic topic--editing"><TopicForm subjectId={topic.subjectId} topic={topic} onDone={close} /></li>;
  }
  return (
    <li className={`topic topic--${topic.status}`}>
      <form action={setTopicStatusAction}>
        <input type="hidden" name="id" value={topic.id} />
        <input type="hidden" name="status" value={NEXT[topic.status]} />
        <button
          type="submit"
          className={`status-dot status-dot--${topic.status}`}
          aria-label={`Status: ${TOPIC_STATUS[topic.status]}. Wechseln zu „${TOPIC_STATUS[NEXT[topic.status]]}“`}
          title={`${TOPIC_STATUS[topic.status]} → ${TOPIC_STATUS[NEXT[topic.status]]}`}
        >
          {topic.status === "done" && <Icon name="check" size={14} />}
        </button>
      </form>
      <div className="topic__body">
        <span className="topic__title">{topic.title}</span>
        {topic.description && <span className="topic__desc muted">{topic.description}</span>}
      </div>
      {docCount > 0 && (
        <Link href={`/faecher/${topic.subjectId}?thema=${topic.id}#unterlagen`} className="doc-count" scroll={false} aria-label={`${docCount} Unterlagen zu „${topic.title}“ anzeigen`} title="Unterlagen anzeigen">
          <Icon name="file" size={15} />{docCount}
        </Link>
      )}
      <span className={`pill pill--${topic.status}`}>{TOPIC_STATUS[topic.status]}</span>
      <div className="topic__actions">
        <button type="button" className="icon-btn" onClick={() => setEditing(true)} aria-label={`„${topic.title}“ bearbeiten`} title="Bearbeiten"><Icon name="edit" size={18} /></button>
        <form action={deleteTopicAction}>
          <input type="hidden" name="id" value={topic.id} />
          <ConfirmSubmit className="icon-btn icon-btn--danger" message={`Thema „${topic.title}“ wirklich löschen?`} label={`„${topic.title}“ löschen`}>
            <Icon name="trash" size={18} />
          </ConfirmSubmit>
        </form>
      </div>
    </li>
  );
}

