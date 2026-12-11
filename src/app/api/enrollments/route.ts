import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureEnrollmentTable } from "@/lib/enrollments";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureEnrollmentTable();
    const [enrollments, assignments] = await Promise.all([
      prisma.courseEnrollment.findMany({
        where: { userId: user.id },
        orderBy: { enrolledAt: "desc" },
      }),
      prisma.courseAssignment.findMany({
        where: {
          OR: [
            { targetType: "USER", userId: user.id },
            { targetType: "ROLE", targetRole: user.jobRole },
            { targetType: "ROLE", targetRole: "ALL" },
          ],
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return NextResponse.json({ enrollments, assignments });
  } catch (err) {
    console.error("GET /api/enrollments error:", err);
    return NextResponse.json({ error: "Không thể tải danh sách ghi danh" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để đăng ký khóa học" }, { status: 401 });
  }

  try {
    await ensureEnrollmentTable();
    const { courseId } = await req.json();
    if (!courseId) {
      return NextResponse.json({ error: "Thiếu courseId" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: String(courseId) },
      select: { id: true, slug: true },
    });
    if (!course) {
      return NextResponse.json({ error: "Không tìm thấy khóa học" }, { status: 404 });
    }

    const enrollment = await prisma.courseEnrollment.upsert({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      update: {},
      create: {
        userId: user.id,
        courseId: course.id,
        source: "SELF",
      },
    });

    revalidatePath("/");
    revalidatePath(`/courses/${course.slug}`);
    return NextResponse.json({ ok: true, enrollment });
  } catch (err) {
    console.error("POST /api/enrollments error:", err);
    return NextResponse.json({ error: "Không thể đăng ký khóa học" }, { status: 500 });
  }
}
