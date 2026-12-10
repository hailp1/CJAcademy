import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { courseId, title } = await req.json();
  if (!courseId || !title) {
    return NextResponse.json({ error: "Thiếu thông tin chương" }, { status: 400 });
  }
  const count = await prisma.chapter.count({ where: { courseId } });
  const chapter = await prisma.chapter.create({
    data: { courseId, title: String(title), orderIndex: count + 1 },
  });
  return NextResponse.json({ chapter });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.chapter.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
