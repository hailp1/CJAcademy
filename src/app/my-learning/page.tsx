import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getJobRoleLabel } from "@/lib/roles";
import { ensureCertificateTable } from "@/lib/certificates";
import {
  MyLearningClient,
  type MyCertificateItem,
  type RoadmapCourseCard,
} from "@/components/MyLearningClient";
import { BookOpen, UserCheck } from "lucide-react";

export const dynamic = "force-dynamic";

function getCourseCover(slug: string, category: string, thumbnailUrl: string | null): string {
  if (thumbnailUrl) return thumbnailUrl;
  const s = slug.toLowerCase();
  const c = category.toLowerCase();
  if (s.includes("ngay-ban-hang-thanh-cong")) return "/images/cover-nvbh.jpg";
  if (s.includes("trade-marketing") || c.includes("trade")) return "/images/cj-team-2.jpg";
  if (s.includes("ai-transformation") || c.includes("ai")) return "/images/cj-team-4.jpg";
  if (s.includes("coaching") || c.includes("coaching") || c.includes("quản lý")) return "/images/cj-team-8.jpg";
  if (s.includes("san-pham")) return "/images/cj-team-3.jpg";
  if (s.includes("kpi")) return "/images/cj-team-5.jpg";
  return "/images/cj-team-1.jpg";
}

function parseDeadlineStatus(dueDate: string | null): {
  status: "OVERDUE" | "URGENT" | "NORMAL" | null;
  daysLeft: number | null;
} {
  if (!dueDate) return { status: null, daysLeft: null };
  // Support YYYY-MM-DD or DD/MM/YYYY
  let target: Date | null = null;
  if (/^\d{4}-\d{2}-\d{2}/.test(dueDate)) {
    target = new Date(dueDate);
  } else {
    const m = dueDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) {
      target = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    }
  }
  if (!target || Number.isNaN(target.getTime())) {
    return { status: "NORMAL", daysLeft: null };
  }
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: "OVERDUE", daysLeft: diffDays };
  if (diffDays <= 7) return { status: "URGENT", daysLeft: diffDays };
  return { status: "NORMAL", daysLeft: diffDays };
}

export default async function MyLearningPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await ensureCertificateTable();

  const [assignments, allProgress, allAttempts, allPublishedCourses, userCertificates] =
    await Promise.all([
      prisma.courseAssignment.findMany({
        where: {
          OR: [
            { targetType: "ROLE", targetRole: user.jobRole },
            { targetType: "USER", userId: user.id },
          ],
        },
        select: {
          id: true,
          courseId: true,
          targetType: true,
          targetRole: true,
          isRequired: true,
          dueDate: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.lessonProgress.findMany({
        where: { userId: user.id },
        select: {
          lessonId: true,
          isCompleted: true,
          maxWatchedSec: true,
          lastWatchedAt: true,
        },
        orderBy: { lastWatchedAt: "desc" },
      }),
      prisma.quizAttempt.findMany({
        where: { userId: user.id },
        select: {
          quizId: true,
          score: true,
          passed: true,
        },
        orderBy: { score: "desc" },
      }),
      prisma.course.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          thumbnailUrl: true,
          chapters: {
            orderBy: { orderIndex: "asc" },
            select: {
              id: true,
              title: true,
              lessons: {
                orderBy: { orderIndex: "asc" },
                select: { id: true, title: true },
              },
            },
          },
          quizzes: {
            select: { id: true },
          },
        },
      }),
      prisma.certificate.findMany({
        where: {
          OR: [{ userId: user.id }, { learnerName: user.name }],
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const progressByLesson = new Map(allProgress.map((p) => [p.lessonId, p]));
  const bestAttemptByQuiz = new Map<string, { score: number; passed: boolean }>();
  for (const a of allAttempts) {
    if (!bestAttemptByQuiz.has(a.quizId)) {
      bestAttemptByQuiz.set(a.quizId, { score: a.score, passed: a.passed });
    }
  }

  const courseById = new Map(allPublishedCourses.map((c) => [c.id, c]));

  // Deduplicate assignments by courseId (prefer USER-specific assignment)
  const assignmentByCourse = new Map<string, (typeof assignments)[number]>();
  for (const a of assignments) {
    const prev = assignmentByCourse.get(a.courseId);
    if (!prev || a.targetType === "USER") {
      assignmentByCourse.set(a.courseId, a);
    }
  }

  const buildCard = (
    course: (typeof allPublishedCourses)[number],
    assignment?: (typeof assignments)[number]
  ): RoadmapCourseCard => {
    const lessons = course.chapters.flatMap((ch) =>
      ch.lessons.map((l) => ({ ...l, chapterTitle: ch.title }))
    );
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => progressByLesson.get(l.id)?.isCompleted).length;
    const progressPct =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const watchMin = Math.round(
      lessons.reduce((acc, l) => acc + (progressByLesson.get(l.id)?.maxWatchedSec || 0), 0) / 60
    );

    const nextLesson =
      lessons.find((l) => !progressByLesson.get(l.id)?.isCompleted) || lessons[0] || null;

    let bestScore: number | null = null;
    let passed = false;
    for (const qz of course.quizzes) {
      const att = bestAttemptByQuiz.get(qz.id);
      if (att) {
        if (bestScore === null || att.score > bestScore) bestScore = att.score;
        if (att.passed) passed = true;
      }
    }

    const isCompletedCourse =
      passed || (totalLessons > 0 && progressPct === 100 && course.quizzes.length === 0);

    const { status: deadlineStatus, daysLeft } = parseDeadlineStatus(
      assignment?.dueDate ?? null
    );

    return {
      courseId: course.id,
      slug: course.slug,
      title: course.title,
      category: course.category,
      coverSrc: getCourseCover(course.slug, course.category, course.thumbnailUrl),
      sourceType: assignment
        ? assignment.isRequired
          ? "REQUIRED_ASSIGNMENT"
          : "RECOMMENDED_ASSIGNMENT"
        : "SELF_ENROLLED",
      targetLabel: assignment
        ? assignment.targetType === "ROLE"
          ? `Nhóm vai trò: ${assignment.targetRole}`
          : "Gán riêng cá nhân"
        : "Tự học mở rộng",
      dueDate: assignment?.dueDate ?? null,
      deadlineStatus,
      daysLeft,
      completedLessons,
      totalLessons,
      progressPct,
      watchMin,
      nextLessonTitle: nextLesson ? nextLesson.title : null,
      bestScore,
      passed,
      isCompletedCourse,
    };
  };

  const assignedItems: RoadmapCourseCard[] = Array.from(assignmentByCourse.values())
    .map((a) => {
      const c = courseById.get(a.courseId);
      return c ? buildCard(c, a) : null;
    })
    .filter((x): x is RoadmapCourseCard => x !== null)
    .sort((a, b) => {
      const urgencyRank = (s: RoadmapCourseCard["deadlineStatus"]) =>
        s === "OVERDUE" ? 0 : s === "URGENT" ? 1 : 2;
      const ua = urgencyRank(a.deadlineStatus);
      const ub = urgencyRank(b.deadlineStatus);
      if (ua !== ub) return ua - ub;
      if (a.sourceType !== b.sourceType) {
        return a.sourceType === "REQUIRED_ASSIGNMENT" ? -1 : 1;
      }
      return b.progressPct - a.progressPct;
    });

  // Self-enrolled courses: user watched at least 1 lesson or attempted quiz outside assigned list
  const selfEnrolledItems: RoadmapCourseCard[] = allPublishedCourses
    .filter((c) => {
      if (assignmentByCourse.has(c.id)) return false;
      const hasProg = c.chapters.some((ch) =>
        ch.lessons.some((l) => progressByLesson.has(l.id))
      );
      const hasAtt = c.quizzes.some((q) => bestAttemptByQuiz.has(q.id));
      return hasProg || hasAtt;
    })
    .map((c) => buildCard(c));

  const certificates: MyCertificateItem[] = userCertificates.map((cert) => ({
    id: cert.id,
    certCode: cert.certCode,
    courseTitle: cert.courseTitle,
    team: cert.team,
    issuedDate: cert.issuedDate,
    score: cert.score,
    haiApprovedAt: cert.haiApprovedAt,
    datApprovedAt: cert.datApprovedAt,
    courseSlug: cert.courseId ? courseById.get(cert.courseId)?.slug ?? null : null,
  }));

  const totalAssigned = assignedItems.length;
  const completedAssignedCount = assignedItems.filter((r) => r.isCompletedCourse).length;
  const avgProgress =
    totalAssigned > 0
      ? Math.round(assignedItems.reduce((s, r) => s + r.progressPct, 0) / totalAssigned)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Learning Profile Header */}
      <div className="mb-7 rounded-2xl border border-slate-200 bg-gradient-to-r from-[#0F2942] to-[#173B5E] p-6 text-white shadow-sm sm:p-8">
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
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">
              Khóa được gán
            </p>
            <p className="mt-1 text-2xl font-extrabold">{totalAssigned}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">
              Đã hoàn thành
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-300">
              {completedAssignedCount}/{totalAssigned}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">
              Tiến độ lộ trình
            </p>
            <p className="mt-1 text-2xl font-extrabold">{avgProgress}%</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">
              Chứng chỉ đã lưu
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-300">{certificates.length}</p>
          </div>
        </div>
      </div>

      {/* Coursera My Learning Tabs & Roadmap */}
      <MyLearningClient
        jobRole={user.jobRole}
        assignedItems={assignedItems}
        selfEnrolledItems={selfEnrolledItems}
        certificates={certificates}
      />
    </div>
  );
}
