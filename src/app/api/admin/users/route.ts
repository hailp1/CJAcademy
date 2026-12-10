import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, password, department, role, jobRole } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: "Thiếu họ tên, email hoặc mật khẩu" }, { status: 400 });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (exists) {
    return NextResponse.json({ error: "Email này đã tồn tại trên hệ thống" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const created = await prisma.user.create({
    data: {
      name: String(name),
      email: cleanEmail,
      passwordHash,
      department: String(department || "GT Sales"),
      role: role === "ADMIN" ? "ADMIN" : "LEARNER",
      jobRole: String(jobRole || "SM"),
    },
    select: { id: true, name: true, email: true, department: true, role: true, jobRole: true },
  });

  return NextResponse.json({ user: created });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, name, department, role, jobRole, password } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID tài khoản" }, { status: 400 });
  }

  if (id === user.id && role && role !== "ADMIN") {
    return NextResponse.json({ error: "Không thể tự hạ quyền tài khoản đang đăng nhập" }, { status: 400 });
  }

  const data: Record<string, string> = {};
  if (name !== undefined) data.name = String(name).trim();
  if (department !== undefined) data.department = String(department).trim();
  if (role !== undefined) data.role = role === "ADMIN" ? "ADMIN" : "LEARNER";
  if (jobRole !== undefined) data.jobRole = String(jobRole).trim();
  if (password && String(password).trim().length >= 6) {
    data.passwordHash = await bcrypt.hash(String(password).trim(), 10);
  }

  const updated = await prisma.user.update({
    where: { id: String(id) },
    data,
    select: { id: true, name: true, email: true, department: true, role: true, jobRole: true },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id || id === user.id) {
    return NextResponse.json({ error: "Không thể xoá tài khoản đang đăng nhập" }, { status: 400 });
  }
  await prisma.user.delete({ where: { id: String(id) } });
  return NextResponse.json({ ok: true });
}
