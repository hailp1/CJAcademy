import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureCertificateTable } from "@/lib/certificates";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        notifications: [],
        unreadCount: 0,
        pendingApprovalsCount: 0,
      });
    }

    const isAdmin = user.role === "ADMIN";
    const email = user.email.toLowerCase();

    const [assignments, progressList, pendingApprovalsCount] = await Promise.all([
      prisma.courseAssignment.findMany({
        where: {
          OR: [
            { targetType: "USER", userId: user.id },
            { targetType: "ROLE", targetRole: user.jobRole },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          isRequired: true,
          dueDate: true,
          assignedBy: true,
          course: {
            select: {
              id: true,
              slug: true,
              title: true,
              chapters: {
                select: {
                  lessons: {
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.lessonProgress.findMany({
        where: { userId: user.id, isCompleted: true },
        select: { lessonId: true },
      }),
      (async () => {
        if (!isAdmin) return 0;
        await ensureCertificateTable();
        if (email === "hailp") {
          return prisma.certificate.count({ where: { haiApprovedAt: null } });
        }
        if (email === "datnt") {
          return prisma.certificate.count({ where: { datApprovedAt: null } });
        }
        return prisma.certificate.count({
          where: { OR: [{ haiApprovedAt: null }, { datApprovedAt: null }] },
        });
      })(),
    ]);
    const completedSet = new Set(progressList.map((p) => p.lessonId));

    const seenCourses = new Set<string>();
    const notifications = [];

    for (const a of assignments) {
      if (seenCourses.has(a.course.id)) continue;
      seenCourses.add(a.course.id);

      const lessonIds = a.course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
      const totalLessons = lessonIds.length;
      const doneLessons = lessonIds.filter((id) => completedSet.has(id)).length;
      const progressPct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

      if (progressPct < 100) {
        notifications.push({
          id: a.id,
          courseId: a.course.id,
          courseSlug: a.course.slug,
          courseTitle: a.course.title,
          isRequired: a.isRequired,
          dueDate: a.dueDate,
          assignedBy: a.assignedBy,
          progressPct,
          doneLessons,
          totalLessons,
        });
      }
    }

    return NextResponse.json({
      notifications,
      unreadCount: notifications.length + (pendingApprovalsCount > 0 ? 1 : 0),
      pendingApprovalsCount,
    });
  } catch (err) {
    console.error("GET notifications error:", err);
    return NextResponse.json({
      notifications: [],
      unreadCount: 0,
      pendingApprovalsCount: 0,
    });
  }
}
