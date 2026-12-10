import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CourseEditorClient } from "@/components/CourseEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminCourseEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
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
      quizzes: {
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      },
    },
  });

  if (!course) notFound();

  return (
    <CourseEditorClient
      course={{
        id: course.id,
        title: course.title,
        slug: course.slug,
        category: course.category,
        chapters: course.chapters,
        quizzes: course.quizzes.map((qz) => ({
          ...qz,
          questions: qz.questions.map((q) => ({
            id: q.id,
            content: q.content,
            options: Array.isArray(q.options) ? (q.options as string[]) : [],
            correctIndex: q.correctIndex,
          })),
        })),
      }}
    />
  );
}
