import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { lessonId, watchedSec, durationSec } = await req.json();
    if (!lessonId || typeof watchedSec !== "number") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const existing = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });

    const cleanSec = Math.max(0, Math.floor(watchedSec));
    const maxSec = Math.max(existing?.maxWatchedSec ?? 0, cleanSec);
    const totalDur = typeof durationSec === "number" && durationSec > 0 ? durationSec : 60;
    const isCompleted = existing?.isCompleted || maxSec >= Math.floor(totalDur * 0.85);

    const updated = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: {
        watchedSec: cleanSec,
        maxWatchedSec: maxSec,
        isCompleted,
        lastWatchedAt: new Date(),
      },
      create: {
        userId: user.id,
        lessonId,
        watchedSec: cleanSec,
        maxWatchedSec: maxSec,
        isCompleted,
      },
    });

    return NextResponse.json({ progress: updated });
  } catch (err) {
    console.error("Progress error:", err);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
