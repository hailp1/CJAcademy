import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getJobRoleLabel } from "@/lib/roles";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  Target,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyLearningPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const assignments = await prisma.courseAssignment.findMany({
    where: {
      OR: [
        { targetType: "ROLE", targetRole: user.jobRole },
        { targetType: "USER", userId: user.id },
      ],
    },
    include: {
      course: {
        include: {
          chapters: {
            include: {
              lessons: {
                include: {
                  progress: { where: { userId: user.id } },
                },
              },
            },
          },
          quizzes: {
            include: {
              attempts: {
                where: { userId: user.id },
                orderBy: { score: "desc" },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Deduplicate by courseId (prefer USER-specific assignment if both ROLE & USER exist)
  const byCourse = new Map<string, typeof assignments[number]>();
  for (const a of assignments) {
    const prev = byCourse.get(a.courseId);
    if (!prev || a.targetType === "USER") {
      byCourse.set(a.courseId, a);
    }
  }

  const roadmapItems = Array.from(byCourse.values()).map((a) => {
    const lessons = a.course.chapters.flatMap((ch) => ch.lessons);
    const completedLessons = lessons.filter((l) => l.progress[0]?.isCompleted).length;
    const totalLessons = lessons.length;
    const progressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const watchMin = Math.round(
      lessons.reduce((acc, l) => acc + (l.progress[0]?.maxWatchedSec || 0), 0) / 60
    );
    const quiz = a.course.quizzes[0] ?? null;
    const bestAttempt = quiz?.attempts[0] ?? null;
    const passed = Boolean(bestAttempt?.passed);

    return {
      assignmentId: a.id,
      targetType: a.targetType,
      targetRole: a.targetRole,
      isRequired: a.isRequired,
      dueDate: a.dueDate,
      course: a.course,
      completedLessons,
      totalLessons,
      progressPct,
      watchMin,
      quiz,
      bestAttempt,
      passed,
    };
  });

  const totalAssigned = roadmapItems.length;
  const completedCourses = roadmapItems.filter((r) => r.passed || (r.totalLessons > 0 && r.progressPct === 100 && !r.quiz)).length;
  const certificatesCount = roadmapItems.filter((r) => r.passed).length;
  const avgProgress =
    totalAssigned > 0
      ? Math.round(roadmapItems.reduce((s, r) => s + r.progressPct, 0) / totalAssigned)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Learning Profile Header */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-r from-[#0F2942] to-[#173B5E] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-blue-100">
              <UserCheck className="h-3.5 w-3.5" />
              Hồ sơ Học tập Cá nhân • {getJobRoleLabel(user.jobRole)}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{user.name}</h1>
            <p className="mt-1 text-sm text-blue-100">
              {user.email} • Phòng ban: {user.department}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-[#0F2942] transition hover:bg-blue-50"
          >
            <BookOpen className="h-4 w-4 text-[#0056D2]" />
            Xem toàn bộ khóa học
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">Khóa được gán</p>
            <p className="mt-1 text-2xl font-extrabold">{totalAssigned}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">Đã hoàn thành</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-300">{completedCourses}/{totalAssigned}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">Tiến độ trung bình</p>
            <p className="mt-1 text-2xl font-extrabold">{avgProgress}%</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">Chứng chỉ đạt được</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-300">{certificatesCount}</p>
          </div>
        </div>
      </div>

      {/* Assigned Courses Roadmap */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2942]">
            Lộ trình Khóa học &amp; Báo cáo Tiến độ ({user.jobRole})
          </h2>
          <p className="text-sm text-slate-600">
            Bao gồm các khóa học được Admin gán cho nhóm vai trò <strong>{user.jobRole}</strong> và các khóa chỉ định riêng cho bạn.
          </p>
        </div>
      </div>

      {roadmapItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Target className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-800">
            Chưa có khóa học nào được gán cho hồ sơ {user.jobRole}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Bạn vẫn có thể chủ động học tất cả khóa học trong Danh mục khóa học, hoặc liên hệ SE - CJ Foods VN để gán lộ trình.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E]"
          >
            Khám phá khóa học
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {roadmapItems.map((item) => (
            <div
              key={item.assignmentId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.isRequired ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.isRequired ? "Bắt buộc" : "Khuyến khích"}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0056D2]">
                    {item.targetType === "ROLE" ? `Nhóm vai trò: ${item.targetRole}` : "Gán riêng cá nhân"}
                  </span>
                  {item.dueDate && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                      <Calendar className="h-3.5 w-3.5" />
                      Hạn: {item.dueDate}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#0F2942]">{item.course.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {item.course.category} • {item.completedLessons}/{item.totalLessons} bài học • Đã xem {item.watchMin} phút
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#0056D2]"
                      style={{ width: `${item.progressPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#0F2942]">{item.progressPct}%</span>
                  {item.bestAttempt && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                        item.passed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.passed ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      Quiz: {item.bestAttempt.score}%
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/courses/${item.course.slug}/learn`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#00419E]"
                >
                  <Play className="h-4 w-4" />
                  {item.progressPct > 0 ? "Học tiếp" : "Bắt đầu học"}
                </Link>
                {item.passed && (
                  <Link
                    href={`/courses/${item.course.slug}/certificate`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Award className="h-4 w-4" />
                    Chứng chỉ
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
