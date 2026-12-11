import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureApproverUsers, ensureCertificateTable, generateCertCode } from "@/lib/certificates";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureCertificateTable();
    await ensureApproverUsers();
    const certificates = await prisma.certificate.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({
      certificates,
      currentApproverEmail: user.email.toLowerCase(),
    });
  } catch (err) {
    console.error("GET /api/admin/certificates error:", err);
    return NextResponse.json({ error: "Không thể tải danh sách chứng chỉ" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureCertificateTable();
    const body = (await req.json()) as {
      certCode?: string;
      learnerName?: string;
      team?: string;
      courseTitle?: string;
      issuedDate?: string;
      score?: number | null;
      courseId?: string | null;
      userId?: string | null;
    };

    const learnerName = (body.learnerName ?? "").trim();
    const team = (body.team ?? "").trim();
    const courseTitle = (body.courseTitle ?? "").trim();
    const issuedDate = (body.issuedDate ?? "").trim() || new Date().toLocaleDateString("vi-VN");

    if (!learnerName || !team || !courseTitle) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ Tên học viên, Team và Tên khóa học" },
        { status: 400 }
      );
    }

    const code = (body.certCode ?? "").trim() || generateCertCode("CJA");

    const certificate = await prisma.certificate.upsert({
      where: { certCode: code },
      update: {
        learnerName,
        team,
        courseTitle,
        issuedDate,
        score: typeof body.score === "number" ? body.score : null,
        courseId: body.courseId || null,
        userId: body.userId || null,
      },
      create: {
        certCode: code,
        learnerName,
        team,
        courseTitle,
        issuedDate,
        score: typeof body.score === "number" ? body.score : null,
        courseId: body.courseId || null,
        userId: body.userId || null,
      },
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/certificates error:", err);
    return NextResponse.json({ error: "Không thể lưu chứng chỉ" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureCertificateTable();
    const { id } = (await req.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID chứng chỉ" }, { status: 400 });
    }
    await prisma.certificate.delete({ where: { id: String(id) } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/certificates error:", err);
    return NextResponse.json({ error: "Không thể xóa chứng chỉ" }, { status: 500 });
  }
}
