import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { chapterId, title, description, videoUrl, durationSec } = await req.json();
  if (!chapterId || !title || !videoUrl) {
    return NextResponse.json({ error: "Thiếu tên bài hoặc đường dẫn video" }, { status: 400 });
  }
  const count = await prisma.lesson.count({ where: { chapterId } });
  const lesson = await prisma.lesson.create({
    data: {
      chapterId,
      title: String(title),
      description: String(description || ""),
      videoUrl: String(videoUrl),
      durationSec: Math.max(10, Number(durationSec) || 120),
      orderIndex: count + 1,
    },
  });
  return NextResponse.json({ lesson });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.lesson.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
