import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const comments = await prisma.lessonComment.findMany({
      where: { lessonId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            jobRole: true,
            role: true,
          },
        },
      },
    });
    return NextResponse.json({ comments });
  } catch (err) {
    console.error("GET lesson comments error:", err);
    return NextResponse.json({ error: "Không thể tải thảo luận" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Vui lòng đăng nhập để đặt câu hỏi" }, { status: 401 });
    }
    const { lessonId } = await context.params;
    const body = (await req.json()) as { content?: string };
    const content = (body.content ?? "").trim();
    if (!content || content.length > 1000) {
      return NextResponse.json(
        { error: "Nội dung bình luận từ 1 đến 1000 ký tự" },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });
    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học" }, { status: 404 });
    }

    const comment = await prisma.lessonComment.create({
      data: {
        lessonId,
        userId: user.id,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            jobRole: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    console.error("POST lesson comment error:", err);
    return NextResponse.json({ error: "Không thể gửi bình luận" }, { status: 500 });
  }
}
