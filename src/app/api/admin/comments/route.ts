import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const comments = await prisma.lessonComment.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        user: {
          select: { id: true, name: true, email: true, jobRole: true, role: true },
        },
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                course: { select: { id: true, title: true, slug: true } },
              },
            },
          },
        },
      },
    });
    return NextResponse.json({ comments });
  } catch (err) {
    console.error("GET /api/admin/comments error:", err);
    return NextResponse.json({ comments: [] });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = (await req.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID bình luận" }, { status: 400 });
    }
    await prisma.lessonComment.delete({ where: { id: String(id) } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/comments error:", err);
    return NextResponse.json({ error: "Không thể xóa bình luận" }, { status: 500 });
  }
}
