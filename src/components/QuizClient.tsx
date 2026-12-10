"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Award, CheckCircle2, XCircle, RotateCcw, ArrowLeft, Clock } from "lucide-react";

interface QuestionItem {
  id: string;
  content: string;
  options: string[];
}

interface QuizClientProps {
  courseSlug: string;
  courseTitle: string;
  quiz: {
    id: string;
    title: string;
    passScore: number;
    timeLimitMin: number;
    questions: QuestionItem[];
  };
  pastAttempts: {
    id: string;
    score: number;
    passed: boolean;
    completedAt: string;
  }[];
}

interface GradeDetail {
  questionId: string;
  selected: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export function QuizClient({ courseSlug, courseTitle, quiz, pastAttempts }: QuizClientProps) {
  const [answers, setAnswers] = useState<number[]>(Array(quiz.questions.length).fill(-1));
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimitMin * 60);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    total: number;
    details: GradeDetail[];
  } | null>(null);

  const submitAnswers = useCallback(async () => {
    if (submitting || result) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      }
    } finally {
      setSubmitting(false);
    }
  }, [answers, quiz.id, result, submitting]);

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void submitAnswers();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [result, submitAnswers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitAnswers();
  }

  function handleRetry() {
    setAnswers(Array(quiz.questions.length).fill(-1));
    setTimeLeft(quiz.timeLimitMin * 60);
    setResult(null);
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href={`/courses/${courseSlug}/learn`}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại khoá học: {courseTitle}
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              <Award className="h-3.5 w-3.5" /> Đạt từ {quiz.passScore}% • {quiz.questions.length} câu hỏi
            </div>
            <h1 className="mt-2 text-2xl font-bold text-[#0F2942]">{quiz.title}</h1>
          </div>
          {!result && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold ${
                timeLeft <= 60
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-slate-50 text-[#0F2942]"
              }`}
            >
              <Clock className="h-4 w-4" />
              {mm}:{ss}
            </div>
          )}
        </div>

        {result ? (
          <div className="mt-6 space-y-6">
            <div
              className={`rounded-xl border p-5 ${
                result.passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">
                    {result.passed ? "Chúc mừng! Bạn đã ĐẠT bài kiểm tra" : "Chưa đạt ngưỡng yêu cầu"}
                  </div>
                  <div className="mt-1 text-3xl font-extrabold">
                    {result.score}%{" "}
                    <span className="text-sm font-medium">
                      ({result.correctCount}/{result.total} câu đúng)
                    </span>
                  </div>
                </div>
                {result.passed ? (
                  <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                ) : (
                  <XCircle className="h-12 w-12 text-rose-600" />
                )}
              </div>
            </div>

            <div className="space-y-4">
              {quiz.questions.map((q, idx) => {
                const d = result.details[idx];
                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-[#0F2942]">
                        Câu {idx + 1}: {q.content}
                      </div>
                      {d.isCorrect ? (
                        <span className="shrink-0 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          Đúng
                        </span>
                      ) : (
                        <span className="shrink-0 rounded bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                          Sai
                        </span>
                      )}
                    </div>
                    <div className="mt-2 space-y-1 text-xs">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`rounded-lg px-3 py-1.5 ${
                            oIdx === d.correctIndex
                              ? "bg-emerald-50 font-semibold text-emerald-800"
                              : oIdx === d.selected && !d.isCorrect
                              ? "bg-rose-50 text-rose-700 line-through"
                              : "text-slate-600"
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                    {d.explanation && (
                      <div className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <span className="font-semibold text-[#0F2942]">Giải thích:</span> {d.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F2942] hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" /> Làm lại bài test
              </button>
              {result.passed && (
                <Link
                  href={`/courses/${courseSlug}/certificate`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-[#0F2942] hover:bg-amber-400"
                >
                  <Award className="h-4 w-4" /> Xem &amp; In Chứng chỉ PDF
                </Link>
              )}
              <Link
                href={`/courses/${courseSlug}/learn`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173B5E]"
              >
                Về trang khoá học
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {quiz.questions.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
                <div className="mb-3 text-sm font-bold text-[#0F2942]">
                  Câu {idx + 1}: {q.content}
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition ${
                        answers[idx] === oIdx
                          ? "border-[#0F2942] bg-[#0F2942]/5 font-semibold text-[#0F2942]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q_${idx}`}
                        checked={answers[idx] === oIdx}
                        onChange={() => {
                          const next = [...answers];
                          next[idx] = oIdx;
                          setAnswers(next);
                        }}
                        className="accent-[#0F2942]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting || answers.some((a) => a === -1)}
              className="w-full rounded-xl bg-[#0F2942] py-3 text-sm font-bold text-white transition hover:bg-[#173B5E] disabled:opacity-50"
            >
              {submitting ? "Đang chấm điểm..." : "Nộp bài & Xem kết quả"}
            </button>
          </form>
        )}

        {pastAttempts.length > 0 && (
          <div className="mt-8 border-t border-slate-200 pt-5">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Lịch sử làm bài của bạn
            </h3>
            <div className="space-y-1.5">
              {pastAttempts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="text-slate-600">{new Date(a.completedAt).toLocaleString("vi-VN")}</span>
                  <span className={`font-bold ${a.passed ? "text-emerald-700" : "text-rose-600"}`}>
                    {a.score}% ({a.passed ? "Đạt" : "Chưa đạt"})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
