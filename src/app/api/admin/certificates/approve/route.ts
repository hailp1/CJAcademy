import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureCertificateTable } from "@/lib/certificates";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await ensureCertificateTable();
    const body = (await req.json()) as {
      certificateId?: string;
      certificateIds?: string[];
      signerSlot?: "HAI" | "DAT";
      action?: "APPROVE" | "REVOKE";
    };

    const ids: string[] = Array.isArray(body.certificateIds)
      ? body.certificateIds.map((id) => String(id).trim()).filter(Boolean)
      : body.certificateId
      ? [String(body.certificateId).trim()]
      : [];

    if (ids.length === 0) {
      return NextResponse.json({ error: "Vui lòng chọn ít nhất 1 chứng chỉ" }, { status: 400 });
    }

    const email = user.email.toLowerCase();
    let slot: "HAI" | "DAT" | null = null;
    if (email === "hailp") {
      slot = "HAI";
    } else if (email === "datnt") {
      slot = "DAT";
    } else if (body.signerSlot === "HAI" || body.signerSlot === "DAT") {
      slot = body.signerSlot;
    }

    if (!slot) {
      return NextResponse.json(
        { error: "Tài khoản này không nằm trong danh sách người ký duyệt (hailp / datnt)" },
        { status: 403 }
      );
    }

    const isRevoke = body.action === "REVOKE";
    const signedDate = new Date().toLocaleDateString("vi-VN");

    const data =
      slot === "HAI"
        ? {
            haiApprovedAt: isRevoke ? null : signedDate,
            haiApprovedBy: isRevoke ? null : "Lê Phúc Hải",
          }
        : {
            datApprovedAt: isRevoke ? null : signedDate,
            datApprovedBy: isRevoke ? null : "Nguyễn Tuấn Đạt",
          };

    await prisma.certificate.updateMany({
      where: { id: { in: ids } },
      data,
    });

    const updatedList = await prisma.certificate.findMany({
      where: { id: { in: ids } },
    });

    return NextResponse.json({
      certificate: updatedList[0] ?? null,
      certificates: updatedList,
      updatedCount: updatedList.length,
    });
  } catch (err) {
    console.error("POST /api/admin/certificates/approve error:", err);
    return NextResponse.json({ error: "Không thể duyệt ký chứng chỉ" }, { status: 500 });
  }
}
