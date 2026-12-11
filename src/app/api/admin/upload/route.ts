import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getCurrentUser } from "@/lib/auth";

const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
const ALLOWED_EXTS = new Set([".mp4", ".webm", ".mov", ".pdf", ".docx", ".xlsx", ".pptx", ".jpg", ".jpeg", ".png", ".webp"]);
const MAX_VIDEO_BYTES = 250 * 1024 * 1024;
const MAX_DOC_BYTES = 25 * 1024 * 1024;

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
}

async function getR2Bucket(): Promise<R2BucketLike | null> {
  try {
    const mod = await import("cloudflare:workers");
    return ((mod.env as { MEDIA?: R2BucketLike })?.MEDIA) ?? null;
  } catch {
    return null;
  }
}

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

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json({ error: `Định dạng file ${ext || "không xác định"} không được phép` }, { status: 400 });
    }

    const isVideo = [".mp4", ".webm", ".mov"].includes(ext);
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_DOC_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json({ error: `File vượt quá giới hạn ${isVideo ? "250 MB" : "25 MB"}` }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueName = `${Date.now()}_${safeName}`;
    const customName = String(formData.get("exactName") || "").replace(/[^a-zA-Z0-9._-]/g, "");
    const finalName = customName || uniqueName;
    const relKey = `${folder}/${finalName}`;
    const buffer = await file.arrayBuffer();

    const r2 = await getR2Bucket();
    if (r2) {
      await r2.put(relKey, buffer, {
        httpMetadata: { contentType: file.type || "application/octet-stream" },
      });
    } else {
      const targetDir = path.join(UPLOAD_ROOT, folder);
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, finalName), Buffer.from(buffer));
    }

    const sizeKB = Math.round(buffer.byteLength / 1024);
    const sizeLabel = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const publicBase = r2 ? "https://pub-9ce7b7da66e346ac93f7603568347915.r2.dev" : "/api/media";

    return NextResponse.json({
      url: `${publicBase}/${relKey}`,
      fileName: file.name,
      sizeLabel,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Lỗi khi tải file lên server" }, { status: 500 });
  }
}
