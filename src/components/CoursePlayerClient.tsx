"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { TradeInteractiveLab } from "@/components/TradeInteractiveLab";
import { TradeSlideDeck } from "@/components/TradeSlideDeck";
import {
  CheckCircle2,
  PlayCircle,
  FileText,
  Download,
  Award,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Clock,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Send,
  Calculator,
} from "lucide-react";

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    jobRole: string;
    role: string;
  };
}

interface AttachmentItem {
  id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: string;
}

interface LessonItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  durationSec: number;
  attachments: AttachmentItem[];
}

interface ChapterItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface QuizItem {
  id: string;
  title: string;
  passScore: number;
  timeLimitMin: number;
}

interface CoursePlayerClientProps {
  course: {
    id: string;
    title: string;
    slug: string;
    category: string;
    instructor: string;
    chapters: ChapterItem[];
    quizzes: QuizItem[];
  };
  initialProgressMap: Record<string, { watchedSec: number; isCompleted: boolean }>;
  passedQuizIds: string[];
  initialLessonId?: string;
}

export function CoursePlayerClient({
  course,
  initialProgressMap,
  passedQuizIds,
  initialLessonId,
}: CoursePlayerClientProps) {
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const requestedLesson = initialLessonId
    ? allLessons.find((l) => l.id === initialLessonId)
    : undefined;
  const firstUnfinished =
    requestedLesson ||
    allLessons.find((l) => !initialProgressMap[l.id]?.isCompleted) ||
    allLessons[0];

  const [activeLessonId, setActiveLessonId] = useState<string>(firstUnfinished?.id || "");
  const [progressMap, setProgressMap] = useState(initialProgressMap);
  const [activeTab, setActiveTab] = useState<"overview" | "lab" | "attachments" | "qa">("overview");
  const [seekWarning, setSeekWarning] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    course.chapters.forEach((ch) => {
      m[ch.id] = true;
    });
    return m;
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(0);

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const prevLesson = activeIndex > 0 ? allLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < allLessons.length - 1 ? allLessons[activeIndex + 1] : null;

  const completedCount = allLessons.filter((l) => progressMap[l.id]?.isCompleted).length;
  const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  useEffect(() => {
    if (videoRef.current && activeLesson) {
      const savedSec = progressMap[activeLesson.id]?.watchedSec || 0;
      if (savedSec > 2 && (activeLesson.durationSec === 0 || savedSec < activeLesson.durationSec - 3)) {
        if (videoRef.current.readyState >= 1) {
          videoRef.current.currentTime = savedSec;
        }
      }
      lastSavedRef.current = savedSec;
    }
    if (activeLesson) {
      // Touch lesson progress on open so HomePage "Continue Learning" reflects the active course
      const savedSec = progressMap[activeLesson.id]?.watchedSec || 0;
      saveProgress(Math.max(1, savedSec), true);

      setCommentsLoading(true);
      setCommentError("");
      fetch(`/api/lessons/${activeLesson.id}/comments`)
        .then((res) => (res.ok ? res.json() : { comments: [] }))
        .then((data) => {
          setComments(Array.isArray(data.comments) ? data.comments : []);
        })
        .catch(() => setComments([]))
        .finally(() => setCommentsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLessonId]);

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLesson || !commentInput.trim() || commentSubmitting) return;
    setCommentSubmitting(true);
    setCommentError("");
    try {
      const res = await fetch(`/api/lessons/${activeLesson.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || "Không thể gửi câu hỏi");
      } else if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setCommentInput("");
      }
    } catch {
      setCommentError("Lỗi kết nối khi gửi bình luận");
    } finally {
      setCommentSubmitting(false);
    }
  }

  async function saveProgress(sec: number, force = false) {
    if (!activeLesson) return;
    if (!force && Math.abs(sec - lastSavedRef.current) < 5) return;
    lastSavedRef.current = sec;

    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: activeLesson.id,
          watchedSec: sec,
          durationSec: activeLesson.durationSec || Math.floor(videoRef.current?.duration || 60),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProgressMap((prev) => ({
          ...prev,
          [activeLesson.id]: {
            watchedSec: data.progress.watchedSec,
            isCompleted: data.progress.isCompleted,
          },
        }));
      }
    } catch {
      // ignore transient network errors
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      {/* Coursera Slim Classroom Top Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-800 bg-[#0F2942] px-4 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-md bg-white px-2.5 py-1 text-xs font-extrabold text-[#0F2942] transition hover:bg-slate-100"
          >
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-5 w-auto" />
            <span className="hidden sm:inline">Foods <span className="text-[#0056D2]">Academy</span></span>
          </Link>
          <span className="text-slate-400">/</span>
          <h1 className="truncate text-sm font-bold text-white">{course.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs sm:flex">
            <span className="text-slate-300">Tiến độ:</span>
            <span className="font-bold text-amber-400">
              {completedCount}/{allLessons.length} ({pct}%)
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            <span className="hidden md:inline">{sidebarOpen ? "Ẩn mục lục" : "Hiện mục lục"}</span>
          </button>
        </div>
      </header>

      {/* Main Classroom Split: Left Syllabus + Center/Right Video Stage */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Coursera Syllabus Sidebar */}
        {sidebarOpen && (
          <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:w-84 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-200 px-4 py-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Nội dung khoá học
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto divide-y divide-slate-100">
              {course.chapters.map((ch) => {
                const isOpen = openChapters[ch.id] ?? true;
                const chDone = ch.lessons.filter((l) => progressMap[l.id]?.isCompleted).length;
                return (
                  <div key={ch.id}>
                    <button
                      onClick={() =>
                        setOpenChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                      }
                      className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3 text-left transition hover:bg-slate-100"
                    >
                      <div className="pr-2">
                        <div className="text-xs font-bold text-slate-900">{ch.title}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {chDone}/{ch.lessons.length} bài hoàn thành
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-50">
                        {ch.lessons.map((lesson) => {
                          const isDone = progressMap[lesson.id]?.isCompleted;
                          const isActive = lesson.id === activeLesson?.id;
                          const mins = Math.max(1, Math.round(lesson.durationSec / 60));
                          return (
                            <button
                              key={lesson.id}
                              onClick={() => setActiveLessonId(lesson.id)}
                              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                                isActive
                                  ? "border-l-4 border-[#0056D2] bg-[#F0F6FF]"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              ) : (
                                <PlayCircle
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isActive ? "text-[#0056D2]" : "text-slate-400"
                                  }`}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-xs font-semibold leading-snug ${
                                    isActive ? "text-[#0056D2]" : "text-slate-800"
                                  }`}
                                >
                                  {lesson.title}
                                </div>
                                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> Video • {mins} phút
                                  </span>
                                  {lesson.attachments.length > 0 && (
                                    <span>• {lesson.attachments.length} tài liệu</span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Quiz Items & Certificate */}
              {course.quizzes.length > 0 && (
                <div className="p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    <Award className="h-3.5 w-3.5" /> Kiểm tra cuối khoá
                  </div>
                  <div className="space-y-2">
                    {course.quizzes.map((qz) => {
                      const passed = passedQuizIds.includes(qz.id);
                      const unlocked = pct >= 80 || passed;
                      return unlocked ? (
                        <Link
                          key={qz.id}
                          href={`/courses/${course.slug}/quiz/${qz.id}`}
                          className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-3 transition hover:border-amber-400"
                        >
                          <div>
                            <div className="text-xs font-bold text-slate-900">{qz.title}</div>
                            <div className="mt-0.5 text-[11px] text-slate-600">
                              Đạt từ {qz.passScore}% • {qz.timeLimitMin} phút
                            </div>
                          </div>
                          {passed ? (
                            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                              ĐÃ ĐẠT
                            </span>
                          ) : (
                            <span className="rounded-lg bg-[#0056D2] px-2.5 py-1 text-[11px] font-bold text-white">
                              Thi ngay
                            </span>
                          )}
                        </Link>
                      ) : (
                        <div
                          key={qz.id}
                          className="rounded-xl border border-slate-200 bg-slate-100 p-3 opacity-80"
                        >
                          <div className="text-xs font-bold text-slate-700">{qz.title}</div>
                          <div className="mt-1 text-[11px] font-medium text-amber-700">
                            🔒 Hoàn thành tối thiểu 80% bài giảng để mở khoá ({pct}%/80%)
                          </div>
                        </div>
                      );
                    })}

                    {passedQuizIds.length > 0 && (
                      <Link
                        href={`/courses/${course.slug}/certificate`}
                        className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-extrabold text-[#0F2942] shadow-xs transition hover:bg-amber-400"
                      >
                        <Award className="h-4 w-4" /> Nhận Chứng chỉ CJ Academy
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Center/Right Video Stage */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-4xl">
            {activeLesson ? (
              <>
                {/* Top Lesson Nav */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0056D2]">
                      {course.category}
                    </span>
                    <h2 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {prevLesson && (
                      <button
                        onClick={() => setActiveLessonId(prevLesson.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" /> Trước
                      </button>
                    )}
                    {nextLesson && (
                      <button
                        onClick={() => setActiveLessonId(nextLesson.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0056D2] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#00419E]"
                      >
                        Bài tiếp theo <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Main Learning Stage: Interactive Slide Deck for Trade Marketing without real video, else Video Player */}
                {course.slug.includes("trade-marketing") &&
                (!activeLesson.videoUrl ||
                  activeLesson.videoUrl.includes("commondatastorage.googleapis.com") ||
                  activeLesson.videoUrl.includes("ForBiggerBlazes")) ? (
                  <TradeSlideDeck
                    key={activeLesson.id}
                    lessonTitle={activeLesson.title}
                    attachmentCount={activeLesson.attachments.length}
                    onOpenLab={() => setActiveTab("lab")}
                    onOpenAttachments={() => setActiveTab("attachments")}
                    onSlideChange={(idx, total) => {
                      const totalDur = activeLesson.durationSec || 60;
                      const sec = Math.max(1, Math.floor(totalDur * ((idx + 1) / total) * 0.75));
                      saveProgress(sec, true);
                    }}
                  />
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
                    <div className="aspect-video">
                      <video
                        ref={videoRef}
                        key={activeLesson.id}
                        src={activeLesson.videoUrl}
                        controls
                        controlsList="nodownload"
                        className="h-full w-full"
                        onLoadedMetadata={(e) => {
                          const savedSec = progressMap[activeLesson.id]?.watchedSec || 0;
                          const dur = e.currentTarget.duration || activeLesson.durationSec || 0;
                          if (savedSec > 2 && (dur === 0 || savedSec < dur - 3)) {
                            e.currentTarget.currentTime = savedSec;
                          }
                          lastSavedRef.current = savedSec;
                        }}
                        onSeeking={(e) => {
                          const isDone = progressMap[activeLesson.id]?.isCompleted;
                          const maxAllowed = Math.max(
                            lastSavedRef.current,
                            progressMap[activeLesson.id]?.watchedSec || 0
                          ) + 3;
                          if (!isDone && e.currentTarget.currentTime > maxAllowed) {
                            e.currentTarget.currentTime = Math.max(0, maxAllowed - 3);
                            setSeekWarning(true);
                            setTimeout(() => setSeekWarning(false), 3000);
                          }
                        }}
                        onTimeUpdate={(e) => saveProgress(e.currentTarget.currentTime)}
                        onPause={(e) => saveProgress(e.currentTarget.currentTime, true)}
                        onEnded={(e) =>
                          saveProgress(e.currentTarget.duration || activeLesson.durationSec, true)
                        }
                      />
                    </div>
                  </div>
                )}
                {seekWarning && (
                  <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                    Chế độ học tuần tự: Vui lòng không tua nhanh qua phần chưa xem.
                  </div>
                )}

                {/* Completion Bar + Tabs */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div className="flex gap-6">
                      <button
                        onClick={() => setActiveTab("overview")}
                        className={`border-b-2 pb-2 text-sm font-bold transition ${
                          activeTab === "overview"
                            ? "border-[#0056D2] text-[#0056D2]"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        Tổng quan bài học
                      </button>
                      {course.slug.includes("trade-marketing") && (
                        <button
                          onClick={() => setActiveTab("lab")}
                          className={`flex items-center gap-1.5 border-b-2 pb-2 text-sm font-bold transition ${
                            activeTab === "lab"
                              ? "border-[#0056D2] text-[#0056D2]"
                              : "border-transparent text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <Calculator className="h-4 w-4 text-[#0056D2]" />
                          Thực hành Lab
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#0056D2]">
                            Tương tác
                          </span>
                        </button>
                      )}
                      <button
                        onClick={() => setActiveTab("attachments")}
                        className={`flex items-center gap-2 border-b-2 pb-2 text-sm font-bold transition ${
                          activeTab === "attachments"
                            ? "border-[#0056D2] text-[#0056D2]"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        Tài liệu đính kèm
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          {activeLesson.attachments.length}
                        </span>
                      </button>
                      <button
                        onClick={() => setActiveTab("qa")}
                        className={`flex items-center gap-2 border-b-2 pb-2 text-sm font-bold transition ${
                          activeTab === "qa"
                            ? "border-[#0056D2] text-[#0056D2]"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        <MessageSquare className="h-4 w-4" />
                        Hỏi đáp bài học
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          {comments.length}
                        </span>
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        saveProgress(activeLesson.durationSec || 60, true)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                        progressMap[activeLesson.id]?.isCompleted
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-[#0F2942] text-white hover:bg-[#173B5E]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {progressMap[activeLesson.id]?.isCompleted
                        ? "Đã hoàn thành bài này"
                        : "Đánh dấu hoàn thành"}
                    </button>
                  </div>

                  <div className="pt-4">
                    {activeTab === "overview" ? (
                      <div className="space-y-3">
                        {activeLesson.description ? (
                          <div className="space-y-2 text-sm leading-relaxed text-slate-700">
                            {activeLesson.description
                              .split(/\r?\n/)
                              .map((line) => line.trim())
                              .filter(Boolean)
                              .map((line, idx) => {
                                const isBullet = /^[•\-*]/.test(line);
                                const clean = line.replace(/^[•\-*]\s*/, "");
                                return isBullet ? (
                                  <div key={idx} className="flex items-start gap-2.5 pl-1">
                                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0056D2]" />
                                    <span>{clean}</span>
                                  </div>
                                ) : (
                                  <p key={idx} className="font-semibold text-slate-900">
                                    {line}
                                  </p>
                                );
                              })}
                          </div>
                        ) : (
                          <p className="text-sm leading-relaxed text-slate-500">
                            Chưa có mô tả chi tiết cho bài giảng này.
                          </p>
                        )}
                        <p className="border-t border-slate-100 pt-2 text-xs text-slate-400">
                          Giảng viên: {course.instructor}
                        </p>
                        {course.slug.includes("trade-marketing") && (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => setActiveTab("lab")}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#F0F6FF] px-4 py-2 text-xs font-bold text-[#0056D2] transition hover:bg-blue-100"
                            >
                              <Calculator className="h-4 w-4" />
                              Mở Phòng Thực hành Lab &amp; Kiểm tra nhanh →
                            </button>
                          </div>
                        )}
                      </div>
                    ) : activeTab === "lab" ? (
                      <TradeInteractiveLab
                        key={activeLesson.id}
                        courseSlug={course.slug}
                        lessonTitle={activeLesson.title}
                      />
                    ) : activeTab === "attachments" ? (
                      activeLesson.attachments.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Bài học này chưa có tài liệu đính kèm.
                        </p>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {activeLesson.attachments.map((att) => (
                            <div
                              key={att.id}
                              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0056D2]/10 text-[#0056D2]">
                                  <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-bold text-slate-900">
                                    {att.title}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {att.fileType} {att.fileSize ? `• ${att.fileSize}` : ""}
                                  </div>
                                </div>
                              </div>
                              <a
                                href={att.fileUrl}
                                download
                                className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0056D2] hover:bg-slate-100"
                              >
                                <Download className="h-3.5 w-3.5" /> Tải
                              </a>
                            </div>
                          ))}
                        </div>
                      )
                    ) : (
                      <div className="space-y-5">
                        <form onSubmit={handleCommentSubmit} className="space-y-2.5">
                          <textarea
                            rows={3}
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            placeholder="Đặt câu hỏi hoặc chia sẻ kinh nghiệm thực tế về bài học này..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0056D2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0056D2]/15"
                          />
                          {commentError && (
                            <p className="text-xs font-medium text-rose-600">{commentError}</p>
                          )}
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={commentSubmitting || !commentInput.trim()}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00419E] disabled:opacity-50"
                            >
                              <Send className="h-3.5 w-3.5" />
                              {commentSubmitting ? "Đang gửi..." : "Gửi câu hỏi"}
                            </button>
                          </div>
                        </form>

                        {commentsLoading ? (
                          <p className="text-xs text-slate-400">Đang tải thảo luận...</p>
                        ) : comments.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                            Chưa có câu hỏi nào cho bài học này. Hãy là người đầu tiên đặt câu hỏi!
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {comments.map((c) => (
                              <div
                                key={c.id}
                                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-900">
                                      {c.user.name}
                                    </span>
                                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#0056D2]">
                                      {c.user.role === "ADMIN" ? "Admin / Giảng viên" : c.user.jobRole}
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-slate-400">
                                    {new Date(c.createdAt).toLocaleString("vi-VN")}
                                  </span>
                                </div>
                                <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-700">
                                  {c.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Khoá học chưa có bài giảng nào.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
