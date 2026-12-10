import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { courseId, targetType, targetRole, userId, isRequired, dueDate } = await req.json();
    if (!courseId || (targetType !== "ROLE" && targetType !== "USER")) {
      return NextResponse.json({ error: "Thiếu khóa học hoặc đối tượng gán" }, { status: 400 });
    }
    if (targetType === "ROLE" && !targetRole) {
      return NextResponse.json({ error: "Vui lòng chọn nhóm vai trò (SM/SS/ASM/KAM/RSM/Trade/SO)" }, { status: 400 });
    }
    if (targetType === "USER" && !userId) {
      return NextResponse.json({ error: "Vui lòng chọn nhân sự cụ thể" }, { status: 400 });
    }

    const existing = await prisma.courseAssignment.findFirst({
      where: {
        courseId: String(courseId),
        targetType,
        targetRole: targetType === "ROLE" ? String(targetRole) : null,
        userId: targetType === "USER" ? String(userId) : null,
      },
    });
    if (existing) {
      const updated = await prisma.courseAssignment.update({
        where: { id: existing.id },
        data: {
          isRequired: isRequired !== false,
          dueDate: dueDate ? String(dueDate) : null,
          assignedBy: user.name,
        },
      });
      return NextResponse.json({ assignment: updated });
    }

    const assignment = await prisma.courseAssignment.create({
      data: {
        courseId: String(courseId),
        targetType,
        targetRole: targetType === "ROLE" ? String(targetRole) : null,
        userId: targetType === "USER" ? String(userId) : null,
        isRequired: isRequired !== false,
        dueDate: dueDate ? String(dueDate) : null,
        assignedBy: user.name,
      },
    });

    return NextResponse.json({ assignment });
  } catch (err) {
    console.error("Create assignment error:", err);
    return NextResponse.json({ error: "Không thể gán khóa học" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID phân công" }, { status: 400 });
  }
  await prisma.courseAssignment.delete({ where: { id: String(id) } });
  return NextResponse.json({ ok: true });
}
