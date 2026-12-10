import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();

  if (body.action === "create_quiz") {
    const { courseId, title, passScore, timeLimitMin } = body;
    if (!courseId || !title) {
      return NextResponse.json({ error: "Thiếu tiêu đề bài test" }, { status: 400 });
    }
    const quiz = await prisma.quiz.create({
      data: {
        courseId,
        title: String(title),
        passScore: Number(passScore) || 80,
        timeLimitMin: Number(timeLimitMin) || 10,
      },
    });
    return NextResponse.json({ quiz });
  }

  if (body.action === "add_question") {
    const { quizId, content, options, correctIndex, explanation } = body;
    if (!quizId || !content || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json({ error: "Thiếu nội dung câu hỏi hoặc đáp án" }, { status: 400 });
    }
    const count = await prisma.question.count({ where: { quizId } });
    const question = await prisma.question.create({
      data: {
        quizId,
        content: String(content),
        options,
        correctIndex: Number(correctIndex) || 0,
        explanation: String(explanation || ""),
        orderIndex: count + 1,
      },
    });
    return NextResponse.json({ question });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { questionId } = await req.json();
  if (!questionId) return NextResponse.json({ error: "Missing questionId" }, { status: 400 });
  await prisma.question.delete({ where: { id: questionId } });
  return NextResponse.json({ ok: true });
}
