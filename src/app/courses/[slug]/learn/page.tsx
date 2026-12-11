import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureEnrollmentTable } from "@/lib/enrollments";
import { CoursePlayerClient } from "@/components/CoursePlayerClient";

export const dynamic = "force-dynamic";

export default async function CourseLearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const user = await getCurrentUser();
  const { slug } = await params;
  const { lesson: initialLessonId } = await searchParams;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: { attachments: true },
          },
        },
      },
      quizzes: true,
    },
  });

  if (!course) notFound();

  if (user) {
    await ensureEnrollmentTable();
    await prisma.courseEnrollment.upsert({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      update: {},
      create: { userId: user.id, courseId: course.id, source: "SELF" },
    });
  }

  const lessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
  const progressRows = user
    ? await prisma.lessonProgress.findMany({
        where: { userId: user.id, lessonId: { in: lessonIds } },
        orderBy: { lastWatchedAt: "desc" },
      })
    : [];

  const initialProgressMap: Record<string, { watchedSec: number; isCompleted: boolean }> = {};
  for (const row of progressRows) {
    initialProgressMap[row.lessonId] = {
      watchedSec: row.watchedSec,
      isCompleted: row.isCompleted,
    };
  }

  const latestUnfinishedRow = progressRows.find((r) => !r.isCompleted) || progressRows[0];
  const resolvedInitialLessonId = initialLessonId || latestUnfinishedRow?.lessonId;

  const passedAttempts = user
    ? await prisma.quizAttempt.findMany({
        where: { userId: user.id, passed: true, quizId: { in: course.quizzes.map((q) => q.id) } },
        select: { quizId: true },
      })
    : [];

  return (
    <CoursePlayerClient
      course={course}
      initialProgressMap={initialProgressMap}
      passedQuizIds={passedAttempts.map((a) => a.quizId)}
      initialLessonId={resolvedInitialLessonId}
    />
  );
}
