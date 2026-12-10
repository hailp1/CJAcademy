import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getCurrentUser } from "@/lib/auth";

export const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") || "general").replace(/[^a-z0-9_-]/gi, "");

    if (!file) {
      return NextResponse.json({ error: "Không có file được gửi lên" }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueName = `${Date.now()}_${safeName}`;
    const targetDir = path.join(UPLOAD_ROOT, folder);
    await fs.mkdir(targetDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    const targetPath = path.join(targetDir, uniqueName);
    await fs.writeFile(targetPath, buffer);

    const sizeKB = Math.round(buffer.length / 1024);
    const sizeLabel = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

    return NextResponse.json({
      url: `/api/media/${folder}/${uniqueName}`,
      fileName: file.name,
      sizeLabel,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Lỗi khi tải file lên server" }, { status: 500 });
  }
}
