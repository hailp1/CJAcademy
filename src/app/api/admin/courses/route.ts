import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { title, category, description, instructor, chapterTitle, lessonTitle, videoUrl, durationSec, attachmentTitle, attachmentUrl } = await req.json();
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

    const course = await prisma.course.create({
      data: {
        title: String(title),
        slug,
        category: String(category),
        description: String(description || ""),
        instructor: String(instructor || "CJ Academy"),
        isPublished: true,
        chapters: chapterTitle
          ? {
              create: [
                {
                  title: String(chapterTitle),
                  orderIndex: 1,
                  lessons: lessonTitle
                    ? {
                        create: [
                          {
                            title: String(lessonTitle),
                            videoUrl: String(videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"),
                            durationSec: Number(durationSec) || 60,
                            orderIndex: 1,
                            attachments: attachmentTitle && attachmentUrl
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
              ],
            }
          : undefined,
      },
    });

    return NextResponse.json({ course });
  } catch (err) {
    console.error("Create course error:", err);
    return NextResponse.json({ error: "Không thể tạo khoá học" }, { status: 500 });
  }
}
