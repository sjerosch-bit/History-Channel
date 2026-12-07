"use client";

import { useState } from "react";
import { submitQuizAction } from "@/lib/actions/learn";
import type { QuizQuestion } from "@/lib/learn/generate";
import { CardSourceLine } from "./CardSourceLine";
import { Icon } from "./Icon";

export function QuizRunner({ quizId, questions }: { quizId: string; questions: QuizQuestion[] }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const q = questions[i];
  const picked = answers[i];
  const answered = picked !== undefined;

  async function next() {
    if (i + 1 < questions.length) { setI(i + 1); return; }
    try { setResult(await submitQuizAction(quizId, answers)); } catch { setError("Ergebnis konnte nicht gespeichert werden."); }
  }
  function restart() { setI(0); setAnswers([]); setResult(null); }

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <section className="card quiz-result" aria-live="polite">
        <h2 className="h2">{result.score} von {result.total} richtig ({pct} %)</h2>
        <ol className="quiz-review">
          {questions.map((qq, j) => (
            <li key={j} className={answers[j] === qq.correct ? "is-right" : "is-wrong"}>
              <strong>{qq.question}</strong>
              <span className="small">Richtig: {qq.options[qq.correct]}{answers[j] !== qq.correct && ` · deine Antwort: ${qq.options[answers[j]] ?? "–"}`}</span>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary" onClick={restart}><Icon name="restore" size={18} />Noch einmal</button>
      </section>
    );
  }
  return (
    <section className="card quiz">
      <p className="small muted">Frage {i + 1} von {questions.length}</p>
      <h2 className="h3 quiz__q">{q.question}</h2>
      <div className="quiz__options">
        {q.options.map((o, j) => {
          const state = !answered ? "" : j === q.correct ? " is-right" : j === picked ? " is-wrong" : "";
          return (
            <button key={j} type="button" className={`quiz__option${state}`} disabled={answered} aria-pressed={picked === j}
              onClick={() => setAnswers((a) => { const c = a.slice(); c[i] = j; return c; })}>
              <span className="quiz__letter">{"ABCD"[j]}</span>{o}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`notice ${picked === q.correct ? "notice--ok" : "notice--warn"} quiz__feedback`}>
          <p><strong>{picked === q.correct ? "Richtig!" : "Leider falsch."}</strong> {q.explanation}{q.general && <span className="origin-tag origin-tag--general">Allgemeinwissen</span>}</p>
          <CardSourceLine source={q.source} />
        </div>
      )}
      {error && <p className="notice notice--warn">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn--primary" onClick={next} disabled={!answered}>{i + 1 < questions.length ? "Weiter" : "Auswerten"}</button>
      </div>
    </section>
  );
}
