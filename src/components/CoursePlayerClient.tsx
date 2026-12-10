"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  PlayCircle,
  FileText,
  Download,
  Award,
  ChevronRight,
  Clock,
  BookOpen,
} from "lucide-react";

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
}

export function CoursePlayerClient({
  course,
  initialProgressMap,
  passedQuizIds,
}: CoursePlayerClientProps) {
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const firstUnfinished =
    allLessons.find((l) => !initialProgressMap[l.id]?.isCompleted) || allLessons[0];

  const [activeLessonId, setActiveLessonId] = useState<string>(firstUnfinished?.id || "");
  const [progressMap, setProgressMap] = useState(initialProgressMap);
  const [activeTab, setActiveTab] = useState<"overview" | "attachments">("overview");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(0);

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const nextLesson = activeIndex >= 0 && activeIndex < allLessons.length - 1 ? allLessons[activeIndex + 1] : null;

  const completedCount = allLessons.filter((l) => progressMap[l.id]?.isCompleted).length;
  const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  useEffect(() => {
    if (videoRef.current && activeLesson) {
      const savedSec = progressMap[activeLesson.id]?.watchedSec || 0;
      if (savedSec > 2 && savedSec < activeLesson.durationSec - 3) {
        videoRef.current.currentTime = savedSec;
      }
      lastSavedRef.current = savedSec;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLessonId]);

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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Breadcrumb & Course Progress Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/" className="hover:text-[#0F2942]">
              Thư viện Khoá học
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-[#0F2942]">{course.category}</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-[#0F2942] sm:text-2xl">{course.title}</h1>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
          <div className="text-right">
            <div className="text-[11px] font-medium text-slate-500">Tiến độ hoàn thành</div>
            <div className="text-sm font-bold text-[#0F2942]">
              {completedCount}/{allLessons.length} clip ({pct}%)
            </div>
          </div>
          <div className="h-9 w-9 rounded-full border-4 border-amber-500/20 flex items-center justify-center text-xs font-bold text-[#0F2942]">
            {pct}%
          </div>
        </div>
      </div>

      {/* 2-Column Coursera Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column (70%): Video Player + Details/Attachments */}
        <div className="lg:col-span-8">
          {activeLesson ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="aspect-video bg-slate-950">
                <video
                  ref={videoRef}
                  key={activeLesson.id}
                  src={activeLesson.videoUrl}
                  controls
                  controlsList="nodownload"
                  className="h-full w-full"
                  onTimeUpdate={(e) => saveProgress(e.currentTarget.currentTime)}
                  onPause={(e) => saveProgress(e.currentTarget.currentTime, true)}
                  onEnded={(e) => saveProgress(e.currentTarget.duration || activeLesson.durationSec, true)}
                />
              </div>

              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F2942]">{activeLesson.title}</h2>
                    <p className="mt-1 text-xs text-slate-500">Giảng viên: {course.instructor}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {progressMap[activeLesson.id]?.isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Đã hoàn thành
                      </span>
                    )}
                    {nextLesson && (
                      <button
                        onClick={() => setActiveLessonId(nextLesson.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#173B5E]"
                      >
                        Bài tiếp theo <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Tabs: Overview & Attachments */}
                <div className="mt-5 flex gap-4 border-b border-slate-200">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`border-b-2 pb-2.5 text-sm font-semibold transition ${
                      activeTab === "overview"
                        ? "border-[#0F2942] text-[#0F2942]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Nội dung bài học
                  </button>
                  <button
                    onClick={() => setActiveTab("attachments")}
                    className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition ${
                      activeTab === "attachments"
                        ? "border-[#0F2942] text-[#0F2942]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Tài liệu đính kèm
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {activeLesson.attachments.length}
                    </span>
                  </button>
                </div>

                <div className="pt-4">
                  {activeTab === "overview" ? (
                    <p className="text-sm leading-relaxed text-slate-700">
                      {activeLesson.description || "Chưa có mô tả chi tiết cho bài học này."}
                    </p>
                  ) : activeLesson.attachments.length === 0 ? (
                    <p className="text-sm text-slate-500">Bài học này không có tài liệu đính kèm.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeLesson.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942]/10 text-[#0F2942]">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-slate-800">{att.title}</div>
                              <div className="text-xs text-slate-500">
                                {att.fileType} {att.fileSize ? `• ${att.fileSize}` : ""}
                              </div>
                            </div>
                          </div>
                          <a
                            href={att.fileUrl}
                            download
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-100"
                          >
                            <Download className="h-3.5 w-3.5" /> Tải về
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              Khoá học chưa có bài giảng nào.
            </div>
          )}
        </div>

        {/* Right Column (30%): Chapters -> Lessons + End-of-Course Quiz */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#0F2942]">
              <BookOpen className="h-4 w-4 text-amber-500" />
              Nội dung theo Chương
            </h3>

            <div className="space-y-4">
              {course.chapters.map((ch) => (
                <div key={ch.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="mb-2 text-xs font-bold text-[#0F2942]">{ch.title}</div>
                  <div className="space-y-1.5">
                    {ch.lessons.map((lesson) => {
                      const isDone = progressMap[lesson.id]?.isCompleted;
                      const isActive = lesson.id === activeLesson?.id;
                      const mins = Math.max(1, Math.round(lesson.durationSec / 60));
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLessonId(lesson.id)}
                          className={`flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left transition ${
                            isActive
                              ? "bg-[#0F2942] text-white shadow-sm"
                              : "bg-white text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isActive ? "text-emerald-400" : "text-emerald-600"
                              }`}
                            />
                          ) : (
                            <PlayCircle
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isActive ? "text-amber-400" : "text-slate-400"
                              }`}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold leading-snug">{lesson.title}</div>
                            <div
                              className={`mt-1 flex items-center gap-2 text-[11px] ${
                                isActive ? "text-slate-300" : "text-slate-500"
                              }`}
                            >
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {mins} phút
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
                </div>
              ))}
            </div>

            {/* End-of-Course Quizzes */}
            {course.quizzes.length > 0 && (
              <div className="mt-5 border-t border-slate-200 pt-4">
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700">
                  <Award className="h-4 w-4 text-amber-600" />
                  Bài Test Cuối Khoá
                </h4>
                <div className="space-y-2">
                  {course.quizzes.map((qz) => {
                    const passed = passedQuizIds.includes(qz.id);
                    return (
                      <Link
                        key={qz.id}
                        href={`/courses/${course.slug}/quiz/${qz.id}`}
                        className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-3 transition hover:border-amber-400"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#0F2942]">{qz.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-600">
                            Đạt từ {qz.passScore}% • {qz.timeLimitMin} phút
                          </div>
                        </div>
                        {passed ? (
                          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                            ĐÃ ĐẠT
                          </span>
                        ) : (
                          <span className="rounded-lg bg-[#0F2942] px-2.5 py-1 text-[11px] font-semibold text-white">
                            Làm bài
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
