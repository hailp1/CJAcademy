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
      signerSlot?: "HAI" | "DAT";
      action?: "APPROVE" | "REVOKE";
    };

    const certId = (body.certificateId ?? "").trim();
    if (!certId) {
      return NextResponse.json({ error: "Thiếu ID chứng chỉ" }, { status: 400 });
    }

    const email = user.email.toLowerCase();
    // Enforce identity-bound signing: hailp signs HAI, datnt signs DAT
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

    const certificate = await prisma.certificate.update({
      where: { id: certId },
      data,
    });

    return NextResponse.json({ certificate });
  } catch (err) {
    console.error("POST /api/admin/certificates/approve error:", err);
    return NextResponse.json({ error: "Không thể duyệt ký chứng chỉ" }, { status: 500 });
  }
}
