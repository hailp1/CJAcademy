import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const courses = await prisma.course.findMany({
    include: {
      chapters: { include: { lessons: { include: { progress: true } } } },
      quizzes: { include: { attempts: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const learners = await prisma.user.findMany({
    where: { role: "LEARNER" },
    include: {
      progress: true,
      attempts: true,
    },
    orderBy: { name: "asc" },
  });

  const totalLessons = courses.reduce(
    (sum, c) => sum + c.chapters.reduce((s, ch) => s + ch.lessons.length, 0),
    0
  );

  const learnerStats = learners.map((l) => {
    const completedLessons = l.progress.filter((p) => p.isCompleted).length;
    const totalWatchMin = Math.round(
      l.progress.reduce((acc, p) => acc + p.maxWatchedSec, 0) / 60
    );
    const bestScore =
      l.attempts.length > 0 ? Math.max(...l.attempts.map((a) => a.score)) : null;
    const lastActive =
      l.progress.length > 0
        ? l.progress
            .map((p) => p.lastWatchedAt)
            .sort((a, b) => b.getTime() - a.getTime())[0]
            .toISOString()
        : null;

    return {
      id: l.id,
      name: l.name,
      email: l.email,
      department: l.department,
      completedLessons,
      totalLessons,
      totalWatchMin,
      attemptsCount: l.attempts.length,
      bestScore,
      lastActive,
    };
  });

  const courseStats = courses.map((c) => {
    const lessons = c.chapters.flatMap((ch) => ch.lessons);
    const completedTotal = lessons.reduce(
      (sum, ls) => sum + ls.progress.filter((p) => p.isCompleted).length,
      0
    );
    const denom = Math.max(1, learners.length * lessons.length);
    const avgCompletionPct = Math.round((completedTotal / denom) * 100);
    const passedUserIds = new Set(
      c.quizzes.flatMap((qz) => qz.attempts.filter((a) => a.passed).map((a) => a.userId))
    );

    return {
      id: c.id,
      title: c.title,
      slug: c.slug,
      category: c.category,
      chaptersCount: c.chapters.length,
      lessonsCount: lessons.length,
      avgCompletionPct,
      quizPassCount: passedUserIds.size,
    };
  });

  return (
    <AdminDashboardClient
      learners={learnerStats}
      courses={courseStats}
      totalLessons={totalLessons}
    />
  );
}
