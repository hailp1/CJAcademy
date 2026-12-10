import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { QuizClient } from "@/components/QuizClient";

export const dynamic = "force-dynamic";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string; quizId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { slug, quizId } = await params;

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      course: { select: { title: true, slug: true } },
      questions: { orderBy: { orderIndex: "asc" } },
    },
  });

  if (!quiz || quiz.course.slug !== slug) notFound();

  const attempts = await prisma.quizAttempt.findMany({
    where: { userId: user.id, quizId: quiz.id },
    orderBy: { completedAt: "desc" },
    take: 5,
  });

  return (
    <QuizClient
      courseSlug={quiz.course.slug}
      courseTitle={quiz.course.title}
      quiz={{
        id: quiz.id,
        title: quiz.title,
        passScore: quiz.passScore,
        timeLimitMin: quiz.timeLimitMin,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          content: q.content,
          options: Array.isArray(q.options) ? (q.options as string[]) : [],
        })),
      }}
      pastAttempts={attempts.map((a) => ({
        id: a.id,
        score: a.score,
        passed: a.passed,
        completedAt: a.completedAt.toISOString(),
      }))}
    />
  );
}
