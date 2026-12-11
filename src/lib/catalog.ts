import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const getCachedCatalog = unstable_cache(
  async () => {
    const rawCourses = await prisma.course.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        thumbnailUrl: true,
        chapters: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            title: true,
            lessons: {
              orderBy: { orderIndex: "asc" },
              select: {
                id: true,
                title: true,
                durationSec: true,
                videoUrl: true,
                _count: { select: { attachments: true } },
              },
            },
          },
        },
        quizzes: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const isFlagship = (c: (typeof rawCourses)[number]) =>
      c.slug === "ngay-ban-hang-thanh-cong-nvbh-cj-foods" ||
      c.chapters.some((ch) =>
        ch.lessons.some((l) => l.videoUrl.includes("r2.dev"))
      );

    return [...rawCourses].sort((a, b) => {
      const aReal = isFlagship(a) ? 1 : 0;
      const bReal = isFlagship(b) ? 1 : 0;
      if (aReal !== bReal) return bReal - aReal;
      return 0;
    });
  },
  ["cj-academy-catalog-v1"],
  { revalidate: 60, tags: ["catalog"] }
);
