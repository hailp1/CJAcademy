import { prisma } from "@/lib/prisma";

let enrollmentTableEnsured = false;

const CREATE_ENROLLMENT_TABLE_SQL =
  'CREATE TABLE IF NOT EXISTS "CourseEnrollment" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "courseId" TEXT NOT NULL, "source" TEXT NOT NULL DEFAULT \'SELF\', "enrolledAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CourseEnrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT "CourseEnrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE CASCADE ON UPDATE CASCADE)';

const CREATE_ENROLLMENT_INDEX_SQL =
  'CREATE UNIQUE INDEX IF NOT EXISTS "CourseEnrollment_userId_courseId_key" ON "CourseEnrollment"("userId", "courseId")';

export async function ensureEnrollmentTable() {
  if (enrollmentTableEnsured) return;
  try {
    const mod = await import("cloudflare:workers");
    const db = (mod.env as { DB?: { prepare: (q: string) => { run: () => Promise<unknown> } } })?.DB;
    if (db) {
      await db.prepare(CREATE_ENROLLMENT_TABLE_SQL).run();
      await db.prepare(CREATE_ENROLLMENT_INDEX_SQL).run();
      enrollmentTableEnsured = true;
      return;
    }
  } catch {
    // Fallback to Prisma raw execution in local Node environment
  }

  try {
    await prisma.$executeRawUnsafe(CREATE_ENROLLMENT_TABLE_SQL);
    await prisma.$executeRawUnsafe(CREATE_ENROLLMENT_INDEX_SQL);
    enrollmentTableEnsured = true;
  } catch (err) {
    console.error("ensureEnrollmentTable fallback error:", err);
  }
}

export async function getUserCourseAccess(
  userId: string,
  jobRole: string,
  courseId: string
) {
  await ensureEnrollmentTable();

  const [enrollment, assignment] = await Promise.all([
    prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    }),
    prisma.courseAssignment.findFirst({
      where: {
        courseId,
        OR: [
          { targetType: "USER", userId },
          { targetType: "ROLE", targetRole: jobRole },
          { targetType: "ROLE", targetRole: "ALL" },
        ],
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    isEnrolled: Boolean(enrollment),
    isAssigned: Boolean(assignment),
    canLearn: Boolean(enrollment || assignment),
    enrollmentSource: enrollment?.source || null,
    enrolledAt: enrollment?.enrolledAt || null,
    assignment: assignment
      ? {
          targetType: assignment.targetType,
          targetRole: assignment.targetRole,
          isRequired: assignment.isRequired,
          dueDate: assignment.dueDate,
          assignedBy: assignment.assignedBy,
        }
      : null,
  };
}
