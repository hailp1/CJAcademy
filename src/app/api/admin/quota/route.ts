import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface R2ListObject {
  key: string;
  size: number;
  uploaded?: Date | string;
}

interface R2BucketListLike {
  list(options?: { limit?: number; cursor?: string }): Promise<{
    objects: R2ListObject[];
    truncated: boolean;
    cursor?: string;
  }>;
}

interface D1DatabaseLike {
  prepare(sql: string): {
    all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let r2UsedBytes = 0;
  let r2ObjectCount = 0;
  const r2TopFiles: { key: string; sizeMB: number }[] = [];

  let d1UsedBytes = 0;
  let d1Source = "d1-pragma";

  try {
    const mod = await import("cloudflare:workers");
    const env = mod.env as { MEDIA?: R2BucketListLike; DB?: D1DatabaseLike };

    if (env.MEDIA) {
      let cursor: string | undefined = undefined;
      let loops = 0;
      const allObjs: R2ListObject[] = [];
      do {
        const page = await env.MEDIA.list({ limit: 500, cursor });
        for (const o of page.objects) {
          r2UsedBytes += o.size;
          r2ObjectCount++;
          allObjs.push(o);
        }
        cursor = page.truncated ? page.cursor : undefined;
        loops++;
      } while (cursor && loops < 10);

      allObjs
        .sort((a, b) => b.size - a.size)
        .slice(0, 12)
        .forEach((o) => {
          r2TopFiles.push({
            key: o.key,
            sizeMB: Number((o.size / (1024 * 1024)).toFixed(2)),
          });
        });
    }

    if (env.DB) {
      const pc = await env.DB.prepare("PRAGMA page_count;").all<{ page_count: number }>();
      const ps = await env.DB.prepare("PRAGMA page_size;").all<{ page_size: number }>();
      const count = pc.results?.[0]?.page_count ?? 0;
      const size = ps.results?.[0]?.page_size ?? 4096;
      d1UsedBytes = count * size;
    }
  } catch {
    d1Source = "fallback";
  }

  const [usersCount, coursesCount, lessonsCount, progressCount, attemptsCount] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.lessonProgress.count(),
    prisma.quizAttempt.count(),
  ]);

  const R2_FREE_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB
  const D1_FREE_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB

  return NextResponse.json({
    r2: {
      usedBytes: r2UsedBytes,
      usedMB: Number((r2UsedBytes / (1024 * 1024)).toFixed(2)),
      limitGB: 10,
      pct: Number(((r2UsedBytes / R2_FREE_BYTES) * 100).toFixed(3)),
      objectCount: r2ObjectCount,
      topFiles: r2TopFiles,
    },
    d1: {
      usedBytes: d1UsedBytes,
      usedKB: Number((d1UsedBytes / 1024).toFixed(1)),
      limitGB: 5,
      pct: Number(((d1UsedBytes / D1_FREE_BYTES) * 100).toFixed(4)),
      source: d1Source,
      rows: {
        users: usersCount,
        courses: coursesCount,
        lessons: lessonsCount,
        progress: progressCount,
        attempts: attemptsCount,
      },
    },
    workers: {
      dailyRequestLimit: 100000,
      note: "Video & PDF đã stream trực tiếp từ R2 CDN (r2.dev), không tiêu tốn quota request của Workers.",
    },
    checkedAt: new Date().toISOString(),
  });
}
