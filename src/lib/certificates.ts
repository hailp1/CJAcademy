import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

let tableEnsured = false;
let approversEnsured = false;

const CREATE_CERT_TABLE_SQL =
  'CREATE TABLE IF NOT EXISTS "Certificate" ("id" TEXT NOT NULL PRIMARY KEY, "certCode" TEXT NOT NULL UNIQUE, "learnerName" TEXT NOT NULL, "team" TEXT NOT NULL, "courseTitle" TEXT NOT NULL, "issuedDate" TEXT NOT NULL, "score" INTEGER, "courseId" TEXT, "userId" TEXT, "issuedBy" TEXT NOT NULL DEFAULT \'SE - CJ Foods VN\', "haiApprovedAt" TEXT, "haiApprovedBy" TEXT, "datApprovedAt" TEXT, "datApprovedBy" TEXT, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)';

const ALTER_COLUMNS_SQL = [
  'ALTER TABLE "Certificate" ADD COLUMN "haiApprovedAt" TEXT',
  'ALTER TABLE "Certificate" ADD COLUMN "haiApprovedBy" TEXT',
  'ALTER TABLE "Certificate" ADD COLUMN "datApprovedAt" TEXT',
  'ALTER TABLE "Certificate" ADD COLUMN "datApprovedBy" TEXT',
];

export async function ensureCertificateTable() {
  if (tableEnsured) return;
  try {
    const mod = await import("cloudflare:workers");
    const db = (mod.env as { DB?: { prepare: (q: string) => { run: () => Promise<unknown> } } })?.DB;
    if (db) {
      await db.prepare(CREATE_CERT_TABLE_SQL).run();
      for (const alterSql of ALTER_COLUMNS_SQL) {
        try {
          await db.prepare(alterSql).run();
        } catch {
          // Column already exists
        }
      }
      tableEnsured = true;
      return;
    }
  } catch {
    // Fallback to Prisma raw execution in local Node environment
  }
  await prisma.$executeRawUnsafe(CREATE_CERT_TABLE_SQL);
  for (const alterSql of ALTER_COLUMNS_SQL) {
    try {
      await prisma.$executeRawUnsafe(alterSql);
    } catch {
      // Column already exists
    }
  }
  tableEnsured = true;
}

export async function ensureApproverUsers() {
  if (approversEnsured) return;
  try {
    const existingDat = await prisma.user.findUnique({ where: { email: "datnt" } });
    if (!existingDat) {
      const passwordHash = await bcrypt.hash("Coke@2015", 10);
      await prisma.user.create({
        data: {
          name: "Nguyễn Tuấn Đạt",
          email: "datnt",
          passwordHash,
          role: "ADMIN",
          jobRole: "RSM",
          department: "Head of Sales Strategy",
        },
      });
    }
    approversEnsured = true;
  } catch (err) {
    console.error("ensureApproverUsers error:", err);
  }
}

export function generateCertCode(prefix = "CJA"): string {
  const now = new Date();
  const yymmdd =
    String(now.getFullYear()).slice(-2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${yymmdd}-${rand}`;
}
