import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const TRADE_TEMPLATES: Array<{
  orderIndex: number;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: string;
}> = [
  {
    orderIndex: 1,
    title: "01. Sell-in / Sell-out Performance Report Template (CJ Foods)",
    fileUrl: "/templates/trade-marketing/01_SellIn_SellOut_Report_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 2,
    title: "02. Category Management & Ma trận GE 3×2 Template",
    fileUrl: "/templates/trade-marketing/02_Category_GE_Matrix_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 3,
    title: "03. Assortment & Must-Stock-List (MSL) Plan Template",
    fileUrl: "/templates/trade-marketing/03_Assortment_MSL_Plan_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 4,
    title: "04. Commercial Execution & OSA/POSM Audit Checklist",
    fileUrl: "/templates/trade-marketing/04_Commercial_Execution_Checklist_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 5,
    title: "05. Sales & Distribution Plan (Coverage/AO/VPO) Template",
    fileUrl: "/templates/trade-marketing/05_Distribution_Plan_RTM_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 6,
    title: "06. Trade Promotion Uplift & ROI Calculator Template",
    fileUrl: "/templates/trade-marketing/06_Trade_Promo_ROI_Template_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 7,
    title: "07. Performance Logic Tree & Root-Cause Report Template",
    fileUrl: "/templates/trade-marketing/07_Performance_Logic_Tree_CJ.csv",
    fileType: "CSV",
    fileSize: "1 KB",
  },
  {
    orderIndex: 8,
    title: "08. Data Storytelling Executive Slide Outline (MBR)",
    fileUrl: "/templates/trade-marketing/08_Data_Storytelling_Outline_CJ.md",
    fileType: "MD",
    fileSize: "1 KB",
  },
];

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const course = await prisma.course.findFirst({
      where: { slug: { contains: "data-driven-trade-marketing-excellence" } },
      include: {
        chapters: {
          orderBy: { orderIndex: "asc" },
          include: {
            lessons: {
              orderBy: { orderIndex: "asc" },
              include: { attachments: true },
            },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Không tìm thấy khóa Trade Marketing" }, { status: 404 });
    }

    let attachedCount = 0;
    for (const ch of course.chapters) {
      const tpl = TRADE_TEMPLATES.find((t) => t.orderIndex === ch.orderIndex);
      const lesson = ch.lessons[0];
      if (!tpl || !lesson) continue;

      const exists = lesson.attachments.some((a) => a.fileUrl === tpl.fileUrl);
      if (!exists) {
        await prisma.attachment.create({
          data: {
            lessonId: lesson.id,
            title: tpl.title,
            fileUrl: tpl.fileUrl,
            fileType: tpl.fileType,
            fileSize: tpl.fileSize,
          },
        });
        attachedCount++;
      }
    }

    revalidatePath("/");
    revalidatePath(`/courses/${course.slug}`);
    return NextResponse.json({ ok: true, courseSlug: course.slug, attachedCount });
  } catch (err) {
    console.error("POST /api/admin/courses/enrich-trade error:", err);
    return NextResponse.json({ error: "Không thể nạp tài liệu khóa học" }, { status: 500 });
  }
}
