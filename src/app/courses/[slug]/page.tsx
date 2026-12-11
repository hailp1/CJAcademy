import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getUserCourseAccess } from "@/lib/enrollments";
import { EnrollCourseButton } from "@/components/EnrollCourseButton";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  PlayCircle,
  Sparkles,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

function formatDuration(totalSec: number) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h} giờ ${m} phút`;
  }
  return mins > 0 ? `${mins} phút${secs > 0 ? ` ${secs} giây` : ""}` : `${secs} giây`;
}

function parseCourseDescription(raw: string): {
  intro: string;
  takeawaysHeading: string | null;
  takeaways: Array<{ title: string; detail: string }>;
} {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const introLines: string[] = [];
  let takeawaysHeading: string | null = null;
  const takeaways: Array<{ title: string; detail: string }> = [];

  for (const line of lines) {
    const numMatch = line.match(/^\d+\.\s*(.+)$/);
    if (numMatch) {
      const body = numMatch[1].trim();
      const colonIdx = body.indexOf(":");
      if (colonIdx > 0 && colonIdx < 60) {
        takeaways.push({
          title: body.slice(0, colonIdx).trim(),
          detail: body.slice(colonIdx + 1).trim(),
        });
      } else {
        takeaways.push({ title: body, detail: "" });
      }
    } else if (/^8\s*GIÁ TRỊ|^NHỮNG GIÁ TRỊ|^ĐIỀU CẦM VỀ/i.test(line)) {
      takeawaysHeading = line.replace(/:$/, "");
    } else if (takeaways.length === 0 && !takeawaysHeading) {
      introLines.push(line);
    }
  }

  return {
    intro: introLines.join(" ") || raw,
    takeawaysHeading,
    takeaways,
  };
}

export default async function CourseOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: {
              attachments: true,
            },
          },
          quiz: {
            include: {
              _count: { select: { questions: true } },
            },
          },
        },
      },
      quizzes: {
        where: { chapterId: null },
        include: {
          _count: { select: { questions: true } },
        },
      },
    },
  });

  if (!course || (!course.isPublished && user?.role !== "ADMIN")) {
    notFound();
  }

  const allLessonIds = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  const totalDurationSec = course.chapters.reduce(
    (sum, c) => sum + c.lessons.reduce((s, l) => s + (l.durationSec || 0), 0),
    0
  );
  const totalAttachments = course.chapters.reduce(
    (sum, c) => sum + c.lessons.reduce((s, l) => s + l.attachments.length, 0),
    0
  );
  const totalQuizzes =
    course.chapters.filter((c) => c.quiz !== null).length + course.quizzes.length;

  let completedLessonIds = new Set<string>();
  let hasStarted = false;

  if (user && allLessonIds.length > 0) {
    const progress = await prisma.lessonProgress.findMany({
      where: {
        userId: user.id,
        lessonId: { in: allLessonIds },
      },
      select: { lessonId: true, isCompleted: true, watchedSec: true },
    });
    hasStarted = progress.some((p) => p.watchedSec > 0 || p.isCompleted);
    completedLessonIds = new Set(
      progress.filter((p) => p.isCompleted).map((p) => p.lessonId)
    );
  }

  const completedCount = completedLessonIds.size;
  const progressPct =
    allLessonIds.length > 0
      ? Math.round((completedCount / allLessonIds.length) * 100)
      : 0;

  const access = user
    ? await getUserCourseAccess(user.id, user.jobRole, course.id)
    : { isEnrolled: false, isAssigned: false, canLearn: false, assignment: null };

  const assignmentLabel = access.assignment
    ? access.assignment.targetType === "ROLE"
      ? `Chỉ định theo cấp bậc ${access.assignment.targetRole}`
      : `Admin chỉ định${access.assignment.dueDate ? ` • Hạn ${access.assignment.dueDate}` : ""}`
    : null;

  const { intro, takeawaysHeading, takeaways } = parseCourseDescription(
    course.description
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#0F2942] via-[#13385C] to-[#0056D2] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh mục khóa học
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {course.category}
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
                {course.title}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                {intro}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-blue-100 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-amber-300" />
                  Giảng viên: <strong className="text-white">{course.instructor}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-blue-200" />
                  {course.chapters.length} chương • {allLessonIds.length} bài giảng
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-blue-200" />
                  {totalDurationSec > 0 ? formatDuration(totalDurationSec) : "Tự học linh hoạt"}
                </span>
                {totalQuizzes > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-emerald-300" />
                    {totalQuizzes} bài kiểm tra
                  </span>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <EnrollCourseButton
                  courseId={course.id}
                  courseSlug={course.slug}
                  isLoggedIn={Boolean(user)}
                  canLearn={access.canLearn || hasStarted}
                  isAssigned={access.isAssigned}
                  assignmentLabel={assignmentLabel}
                  hasStarted={hasStarted}
                  progressPct={progressPct}
                />

                {user && allLessonIds.length > 0 && (
                  <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 text-xs backdrop-blur">
                    <div>
                      <div className="font-semibold text-white">
                        Tiến độ của bạn: {completedCount}/{allLessonIds.length} bài
                      </div>
                      <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="font-bold text-emerald-300">{progressPct}%</span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-2xl">
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-tr from-[#0056D2] to-[#0F2942]">
                    <PlayCircle className="h-14 w-14 text-white/80" />
                  </div>
                )}
                <div className="bg-white p-4 text-slate-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Bao gồm trong khóa học
                  </div>
                  <ul className="mt-2.5 space-y-2 text-xs font-medium text-slate-700">
                    <li className="flex items-center gap-2">
                      <PlayCircle className="h-4 w-4 text-[#0056D2]" />
                      {allLessonIds.length} video bài giảng thực chiến FMCG
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#0056D2]" />
                      {totalAttachments} tài liệu đính kèm &amp; biểu mẫu
                    </li>
                    <li className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-[#0056D2]" />
                      {totalQuizzes} bài kiểm tra đánh giá năng lực
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Coursera "What you'll learn" Key Takeaways Box */}
        {takeaways.length > 0 && (
          <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {takeawaysHeading || "Giá trị cốt lõi bạn sẽ đạt được"}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {takeaways.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0056D2]" />
                  <div className="text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                    <span className="font-bold text-slate-900">{item.title}</span>
                    {item.detail && (
                      <p className="mt-0.5 text-slate-600">{item.detail}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Đề cương khóa học (Syllabus)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {course.chapters.length} chương • {allLessonIds.length} bài học chi tiết
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {course.chapters.map((chapter, chIdx) => (
            <div
              key={chapter.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                    Chương {chIdx + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {chapter.title}
                  </h3>
                </div>
                <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
                  {chapter.lessons.length} bài học
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {chapter.lessons.map((lesson, lIdx) => {
                  const isDone = completedLessonIds.has(lesson.id);
                  return (
                    <Link
                      key={lesson.id}
                      href={`/courses/${course.slug}/learn?lesson=${lesson.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-blue-50/40"
                    >
                      <div className="flex items-start gap-3">
                        {isDone ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                          <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#0056D2]" />
                        )}
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            {chIdx + 1}.{lIdx + 1} {lesson.title}
                          </div>
                          {lesson.description && (
                            <div className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-600">
                              {lesson.description
                                .split(/\r?\n/)
                                .map((line) => line.trim())
                                .filter(Boolean)
                                .map((line, lineIdx) => {
                                  const isBullet = /^[•\-*]/.test(line);
                                  const clean = line.replace(/^[•\-*]\s*/, "");
                                  return isBullet ? (
                                    <div key={lineIdx} className="flex items-start gap-2 pl-1">
                                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0056D2]/70" />
                                      <span>{clean}</span>
                                    </div>
                                  ) : (
                                    <p key={lineIdx} className="font-semibold text-slate-700">
                                      {line}
                                    </p>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                        {lesson.attachments.length > 0 && (
                          <span className="hidden items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600 sm:inline-flex">
                            <FileText className="h-3 w-3" />
                            {lesson.attachments.length} tài liệu
                          </span>
                        )}
                        {lesson.durationSec > 0 && (
                          <span className="font-medium">
                            {Math.floor(lesson.durationSec / 60)}:
                            {String(lesson.durationSec % 60).padStart(2, "0")}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}

                {chapter.quiz && (
                  <div className="flex items-center justify-between bg-amber-50/50 px-5 py-3 text-xs">
                    <div className="flex items-center gap-2.5 font-semibold text-amber-900">
                      <Award className="h-4 w-4 text-amber-600" />
                      Kiểm tra cuối chương: {chapter.quiz.title}
                    </div>
                    <span className="text-amber-700 font-medium">
                      {chapter.quiz._count.questions} câu hỏi • Đạt ≥ {chapter.quiz.passScore}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {course.quizzes.map((finalQuiz) => (
            <div
              key={finalQuiz.id}
              className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/60 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <Award className="h-6 w-6 text-emerald-600" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Đánh giá tổng kết khóa học
                  </div>
                  <div className="text-sm font-bold text-slate-900">{finalQuiz.title}</div>
                </div>
              </div>
              <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs">
                {finalQuiz._count.questions} câu hỏi • Đạt ≥ {finalQuiz.passScore}%
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
