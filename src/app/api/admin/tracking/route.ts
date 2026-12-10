import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const learners = await prisma.user.findMany({
    where: { role: "LEARNER" },
    include: {
      progress: { include: { lesson: { include: { chapter: { include: { course: true } } } } } },
      attempts: { include: { quiz: { include: { course: true } } } },
    },
    orderBy: { name: "asc" },
  });

  const rows = [
    ["Ho ten", "Email", "Phong ban", "Bai da xem xong", "Tong thoi gian xem (giay)", "So bai test da lam", "Diem cao nhat (%)"].join(","),
  ];

  for (const l of learners) {
    const completedCount = l.progress.filter((p) => p.isCompleted).length;
    const totalWatchSec = l.progress.reduce((acc, p) => acc + p.maxWatchedSec, 0);
    const bestScore = l.attempts.length > 0 ? Math.max(...l.attempts.map((a) => a.score)) : 0;
    rows.push(
      [
        `"${l.name}"`,
        l.email,
        `"${l.department}"`,
        String(completedCount),
        String(totalWatchSec),
        String(l.attempts.length),
        String(bestScore),
      ].join(",")
    );
  }

  return new NextResponse("\uFEFF" + rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cj-academy-tracking.csv"',
    },
  });
}
