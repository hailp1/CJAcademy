import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { lessonId, title, fileUrl, fileType, fileSize } = await req.json();
  if (!lessonId || !title || !fileUrl) {
    return NextResponse.json({ error: "Thiếu thông tin tài liệu" }, { status: 400 });
  }
  const attachment = await prisma.attachment.create({
    data: {
      lessonId,
      title: String(title),
      fileUrl: String(fileUrl),
      fileType: String(fileType || "PDF").toUpperCase(),
      fileSize: String(fileSize || ""),
    },
  });
  return NextResponse.json({ attachment });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.attachment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
