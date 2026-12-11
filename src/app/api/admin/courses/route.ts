import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const {
      title,
      category,
      description,
      instructor,
      thumbnailUrl,
      chapterTitle,
      lessonTitle,
      videoUrl,
      durationSec,
      attachmentTitle,
      attachmentUrl,
      chapters,
      quiz,
    } = await req.json();
    if (!title || !category) {
      return NextResponse.json({ error: "Thiếu tiêu đề hoặc danh mục khoá học" }, { status: 400 });
    }

    const slug =
      String(title)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    const chaptersCreate =
      Array.isArray(chapters) && chapters.length > 0
        ? chapters.map(
            (
              ch: {
                title: string;
                lessons?: Array<{
                  title: string;
                  description?: string;
                  videoUrl?: string;
                  durationSec?: number;
                }>;
              },
              cIdx: number
            ) => ({
              title: String(ch.title),
              orderIndex: cIdx + 1,
              lessons:
                Array.isArray(ch.lessons) && ch.lessons.length > 0
                  ? {
                      create: ch.lessons.map((l, lIdx) => ({
                        title: String(l.title),
                        description: String(l.description || ""),
                        videoUrl: String(
                          l.videoUrl ||
                            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                        ),
                        durationSec: Number(l.durationSec) || 1800,
                        orderIndex: lIdx + 1,
                      })),
                    }
                  : undefined,
            })
          )
        : chapterTitle
        ? [
            {
              title: String(chapterTitle),
              orderIndex: 1,
              lessons: lessonTitle
                ? {
                    create: [
                      {
                        title: String(lessonTitle),
                        videoUrl: String(
                          videoUrl ||
                            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                        ),
                        durationSec: Number(durationSec) || 60,
                        orderIndex: 1,
                        attachments:
                          attachmentTitle && attachmentUrl
                            ? {
                                create: [
                                  {
                                    title: String(attachmentTitle),
                                    fileUrl: String(attachmentUrl),
                                    fileType: "PDF",
                                  },
                                ],
                              }
                            : undefined,
                      },
                    ],
                  }
                : undefined,
            },
          ]
        : undefined;

    const course = await prisma.course.create({
      data: {
        title: String(title),
        slug,
        category: String(category),
        description: String(description || ""),
        instructor: String(instructor || "SE - CJ Foods VN"),
        thumbnailUrl: thumbnailUrl ? String(thumbnailUrl) : null,
        isPublished: true,
        chapters: chaptersCreate ? { create: chaptersCreate } : undefined,
        quizzes:
          quiz && Array.isArray(quiz.questions) && quiz.questions.length > 0
            ? {
                create: [
                  {
                    title: String(quiz.title || `Kiểm tra cuối khóa: ${title}`),
                    passScore: Number(quiz.passScore) || 80,
                    timeLimitMin: Number(quiz.timeLimitMin) || 20,
                    questions: {
                      create: quiz.questions.map(
                        (
                          q: {
                            content: string;
                            options: string[];
                            correctIndex: number;
                            explanation?: string;
                          },
                          qIdx: number
                        ) => ({
                          content: String(q.content),
                          options: q.options,
                          correctIndex: Number(q.correctIndex) || 0,
                          explanation: String(q.explanation || ""),
                          orderIndex: qIdx + 1,
                        })
                      ),
                    },
                  },
                ],
              }
            : undefined,
      },
    });

    revalidatePath("/");
    return NextResponse.json({ course });
  } catch (err) {
    console.error("Create course error:", err);
    return NextResponse.json({ error: "Không thể tạo khoá học" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id, title, category, description, instructor, thumbnailUrl, isPublished } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID khoá học" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (title !== undefined) data.title = String(title).trim();
    if (category !== undefined) data.category = String(category).trim();
    if (description !== undefined) data.description = String(description);
    if (instructor !== undefined) data.instructor = String(instructor).trim();
    if (thumbnailUrl !== undefined) data.thumbnailUrl = thumbnailUrl ? String(thumbnailUrl) : null;
    if (isPublished !== undefined) data.isPublished = Boolean(isPublished);

    const course = await prisma.course.update({
      where: { id: String(id) },
      data,
    });

    revalidatePath("/");
    return NextResponse.json({ course });
  } catch (err) {
    console.error("Update course error:", err);
    return NextResponse.json({ error: "Không thể cập nhật khoá học" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID khoá học" }, { status: 400 });
    }
    await prisma.course.delete({ where: { id: String(id) } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete course error:", err);
    return NextResponse.json({ error: "Không thể xoá khoá học" }, { status: 500 });
  }
}
