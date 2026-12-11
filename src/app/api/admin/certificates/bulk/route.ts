import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureCertificateTable, generateCertCode } from "@/lib/certificates";

interface BulkCertInput {
  learnerName: string;
  team: string;
  courseTitle: string;
  issuedDate?: string;
  score?: number | null;
  courseId?: string | null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureCertificateTable();
    const body = (await req.json()) as { items?: BulkCertInput[] };
    const items = Array.isArray(body.items) ? body.items : [];

    if (items.length === 0 || items.length > 100) {
      return NextResponse.json(
        { error: "Danh sách phải có từ 1 đến 100 học viên mỗi lần" },
        { status: 400 }
      );
    }

    const defaultDate = new Date().toLocaleDateString("vi-VN");
    const created = [];

    for (const item of items) {
      const learnerName = String(item.learnerName || "").trim();
      const team = String(item.team || "").trim();
      const courseTitle = String(item.courseTitle || "").trim();
      if (!learnerName || !team || !courseTitle) continue;

      const certCode = generateCertCode("CJA");
      const cert = await prisma.certificate.create({
        data: {
          certCode,
          learnerName,
          team,
          courseTitle,
          issuedDate: String(item.issuedDate || "").trim() || defaultDate,
          score: typeof item.score === "number" ? item.score : 100,
          courseId: item.courseId || null,
        },
      });
      created.push(cert);
    }

    return NextResponse.json(
      { certificates: created, createdCount: created.length },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/certificates/bulk error:", err);
    return NextResponse.json({ error: "Không thể cấp chứng chỉ hàng loạt" }, { status: 500 });
  }
}
