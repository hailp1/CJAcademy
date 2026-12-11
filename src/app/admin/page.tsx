import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const [courses, allUsers, rawAssignments] = await Promise.all([
    prisma.course.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        instructor: true,
        description: true,
        thumbnailUrl: true,
        isPublished: true,
        chapters: {
          select: {
            id: true,
            lessons: {
              select: { id: true },
            },
          },
        },
        quizzes: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobRole: true,
        department: true,
        createdAt: true,
        progress: {
          select: {
            lessonId: true,
            isCompleted: true,
            maxWatchedSec: true,
            lastWatchedAt: true,
          },
        },
        attempts: {
          select: {
            id: true,
            score: true,
            passed: true,
            completedAt: true,
            quiz: {
              select: {
                title: true,
                course: { select: { id: true, title: true, slug: true } },
              },
            },
          },
          orderBy: { completedAt: "desc" },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.courseAssignment.findMany({
      select: {
        id: true,
        courseId: true,
        targetType: true,
        targetRole: true,
        userId: true,
        isRequired: true,
        dueDate: true,
        assignedBy: true,
        createdAt: true,
        course: { select: { id: true, title: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const learners = allUsers.filter((u) => u.role === "LEARNER");

  const totalLessons = courses.reduce(
    (sum, c) => sum + c.chapters.reduce((s, ch) => s + ch.lessons.length, 0),
    0
  );

  // Aggregate per-lesson completion & per-course quiz pass counts from learners in O(N)
  const lessonDoneCounts = new Map<string, number>();
  const coursePassedUsers = new Map<string, Set<string>>();

  const learnerStats = learners.map((l) => {
    const completedLessons = l.progress.filter((p) => p.isCompleted).length;
    const totalWatchMin = Math.round(
      l.progress.reduce((acc, p) => acc + p.maxWatchedSec, 0) / 60
    );
    const bestScore =
      l.attempts.length > 0 ? Math.max(...l.attempts.map((a) => a.score)) : null;
    const passedCourses = new Set(
      l.attempts.filter((a) => a.passed).map((a) => a.quiz.course.slug)
    ).size;
    const lastActive =
      l.progress.length > 0
        ? l.progress
            .map((p) => new Date(p.lastWatchedAt))
            .sort((a, b) => b.getTime() - a.getTime())[0]
            .toISOString()
        : null;

    const progressSet = new Set<string>();
    for (const p of l.progress) {
      if (p.isCompleted) {
        progressSet.add(p.lessonId);
        lessonDoneCounts.set(p.lessonId, (lessonDoneCounts.get(p.lessonId) || 0) + 1);
      }
    }

    for (const a of l.attempts) {
      if (a.passed) {
        const cid = a.quiz.course.id;
        if (!coursePassedUsers.has(cid)) coursePassedUsers.set(cid, new Set());
        coursePassedUsers.get(cid)!.add(l.id);
      }
    }

    const perCourse: Record<string, { pct: number; passed: boolean }> = {};
    for (const c of courses) {
      const cLessons = c.chapters.flatMap((ch) => ch.lessons);
      const doneCount = cLessons.filter((ls) => progressSet.has(ls.id)).length;
      const pct = cLessons.length > 0 ? Math.round((doneCount / cLessons.length) * 100) : 0;
      const passed = l.attempts.some((a) => a.passed && a.quiz.course.slug === c.slug);
      perCourse[c.id] = { pct, passed };
    }

    return {
      id: l.id,
      name: l.name,
      email: l.email,
      jobRole: l.jobRole,
      department: l.department,
      completedLessons,
      totalLessons,
      totalWatchMin,
      attemptsCount: l.attempts.length,
      passedCourses,
      bestScore,
      lastActive,
      perCourse,
    };
  });

  const courseStats = courses.map((c) => {
    const lessons = c.chapters.flatMap((ch) => ch.lessons);
    const completedTotal = lessons.reduce(
      (sum, ls) => sum + (lessonDoneCounts.get(ls.id) || 0),
      0
    );
    const denom = Math.max(1, learners.length * lessons.length);
    const avgCompletionPct = Math.round((completedTotal / denom) * 100);

    return {
      id: c.id,
      title: c.title,
      slug: c.slug,
      category: c.category,
      instructor: c.instructor,
      description: c.description,
      thumbnailUrl: c.thumbnailUrl,
      isPublished: c.isPublished,
      chaptersCount: c.chapters.length,
      lessonsCount: lessons.length,
      quizzesCount: c.quizzes.length,
      avgCompletionPct,
      quizPassCount: coursePassedUsers.get(c.id)?.size || 0,
    };
  });

  const userRows = allUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: (u.role === "ADMIN" ? "ADMIN" : "LEARNER") as "ADMIN" | "LEARNER",
    jobRole: u.jobRole,
    department: u.department,
    completedLessons: u.progress.filter((p) => p.isCompleted).length,
    attemptsCount: u.attempts.length,
    createdAt: new Date(u.createdAt).toISOString(),
  }));

  const assignments = rawAssignments.map((a) => ({
    id: a.id,
    courseId: a.courseId,
    courseTitle: a.course.title,
    targetType: a.targetType as "ROLE" | "USER",
    targetRole: a.targetRole,
    userId: a.userId,
    userName: a.user?.name ?? null,
    userEmail: a.user?.email ?? null,
    isRequired: a.isRequired,
    dueDate: a.dueDate,
    assignedBy: a.assignedBy,
    createdAt: new Date(a.createdAt).toISOString(),
  }));

  const quizAttempts = allUsers
    .flatMap((u) =>
      u.attempts.map((a) => ({
        id: a.id,
        userName: u.name,
        userEmail: u.email,
        department: u.department,
        courseTitle: a.quiz.course.title,
        quizTitle: a.quiz.title,
        score: a.score,
        passed: a.passed,
        completedAt: new Date(a.completedAt).toISOString(),
      }))
    )
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  return (
    <AdminDashboardClient
      currentUserId={user.id}
      learners={learnerStats}
      courses={courseStats}
      users={userRows}
      assignments={assignments}
      quizAttempts={quizAttempts}
      totalLessons={totalLessons}
    />
  );
}
