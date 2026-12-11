import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { rows } = await req.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: "Danh sách nhân sự trống" }, { status: 400 });
    }

    let createdCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const row of rows.slice(0, 100)) {
      const name = String(row.name || "").trim();
      const email = String(row.email || "").trim().toLowerCase();
      const jobRole = String(row.jobRole || "SM").trim();
      const department = String(row.department || "GT Sales").trim();
      const password = String(row.password || "Learner123!").trim();

      if (!name || !email) {
        skippedCount++;
        continue;
      }

      const exists = await prisma.user.findUnique({ where: { email } });
      if (exists) {
        skippedCount++;
        errors.push(`Đã tồn tại: ${email}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "LEARNER",
          jobRole,
          department,
        },
      });
      createdCount++;
    }

    return NextResponse.json({ createdCount, skippedCount, errors });
  } catch (err) {
    console.error("Bulk import error:", err);
    return NextResponse.json({ error: "Lỗi khi import danh sách nhân sự" }, { status: 500 });
  }
}
