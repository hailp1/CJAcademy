"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { JOB_ROLES } from "@/lib/roles";
import { CertificateTemplate } from "@/components/CertificateTemplate";
import {
  Users,
  BookOpen,
  Award,
  Download,
  PlusCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Shield,
  ClipboardCheck,
  BarChart3,
  Upload,
  Target,
  HardDrive,
  RefreshCw,
  Printer,
  X,
} from "lucide-react";

interface LearnerStat {
  id: string;
  name: string;
  email: string;
  jobRole: string;
  department: string;
  completedLessons: number;
  totalLessons: number;
  totalWatchMin: number;
  attemptsCount: number;
  passedCourses: number;
  bestScore: number | null;
  lastActive: string | null;
  perCourse: Record<string, { pct: number; passed: boolean }>;
}

interface CourseStat {
  id: string;
  title: string;
  slug: string;
  category: string;
  instructor: string;
  description: string;
  thumbnailUrl: string | null;
  isPublished: boolean;
  chaptersCount: number;
  lessonsCount: number;
  quizzesCount: number;
  avgCompletionPct: number;
  quizPassCount: number;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "LEARNER";
  jobRole: string;
  department: string;
  completedLessons: number;
  attemptsCount: number;
  createdAt: string;
}

interface AssignmentRow {
  id: string;
  courseId: string;
  courseTitle: string;
  targetType: "ROLE" | "USER";
  targetRole: string | null;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  isRequired: boolean;
  dueDate: string | null;
  assignedBy: string;
  createdAt: string;
}

interface QuizAttemptRow {
  id: string;
  userName: string;
  userEmail: string;
  department: string;
  courseTitle: string;
  quizTitle: string;
  score: number;
  passed: boolean;
  completedAt: string;
}

type AdminTab = "overview" | "profiles" | "courses" | "users" | "attempts" | "reports" | "quota";

interface QuotaData {
  r2: {
    usedBytes: number;
    usedMB: number;
    limitGB: number;
    pct: number;
    objectCount: number;
    topFiles: { key: string; sizeMB: number }[];
  };
  d1: {
    usedBytes: number;
    usedKB: number;
    limitGB: number;
    pct: number;
    rows: { users: number; courses: number; lessons: number; progress: number; attempts: number };
  };
  workers: { dailyRequestLimit: number; note: string };
  checkedAt: string;
}

export function AdminDashboardClient({
  currentUserId,
  learners,
  courses,
  users,
  assignments,
  quizAttempts,
  totalLessons,
}: {
  currentUserId: string;
  learners: LearnerStat[];
  courses: CourseStat[];
  users: UserRow[];
  assignments: AssignmentRow[];
  quizAttempts: QuizAttemptRow[];
  totalLessons: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab") as AdminTab | null;
  const activeTab: AdminTab = urlTab && ["overview", "profiles", "courses", "users", "attempts", "reports", "quota"].includes(urlTab) ? urlTab : "overview";

  const [quota, setQuota] = useState<QuotaData | null>(null);
  const [quotaLoading, setQuotaLoading] = useState(false);

  async function loadQuota() {
    setQuotaLoading(true);
    try {
      const res = await fetch("/api/admin/quota");
      if (res.ok) setQuota(await res.json());
    } finally {
      setQuotaLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === "quota" && !quota) {
      loadQuota();
    }
  }, [activeTab]);

  // Bulk import state
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState(
    "Nguyễn Thị Hoa, hoa.nguyen@cjacademy.local, SS, GT Sales Miền Bắc, Learner123!\nTrần Văn Nam, nam.tran@cjacademy.local, ASM, GT Sales Miền Trung, Learner123!"
  );
  const [bulkResult, setBulkResult] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);

  // Search & filter states
  const [learnerQuery, setLearnerQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [userQuery, setUserQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "LEARNER">("ALL");

  // Course modals
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Quy trình Bán hàng & Thực thi Thị trường (GT)");
  const [instructor, setInstructor] = useState("SE - CJ Foods VN");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [chapterTitle, setChapterTitle] = useState("Chương 1: Tổng quan");
  const [lessonTitle, setLessonTitle] = useState("1.1 Bài mở đầu");
  const [videoUrl, setVideoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingCourse, setEditingCourse] = useState<CourseStat | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // User modals
  const [showUserModal, setShowUserModal] = useState(false);
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPass, setUPass] = useState("Learner123!");
  const [uDept, setUDept] = useState("GT Sales — Miền Nam");
  const [uRole, setURole] = useState<"LEARNER" | "ADMIN">("LEARNER");
  const [uJobRole, setUJobRole] = useState("SM");
  const [uError, setUError] = useState("");

  // Assignment form state
  const [assignTargetType, setAssignTargetType] = useState<"ROLE" | "USER">("ROLE");
  const [assignRole, setAssignRole] = useState("SM");
  const [assignUserId, setAssignUserId] = useState(users[0]?.id || "");
  const [assignCourseId, setAssignCourseId] = useState(courses[0]?.id || "");
  const [assignRequired, setAssignRequired] = useState(true);
  const [assignDueDate, setAssignDueDate] = useState("");
  const [assignSaving, setAssignSaving] = useState(false);

  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [editUserPassword, setEditUserPassword] = useState("");

  // Certificate Auto-Template & DB Issuance state
  interface IssuedCertRow {
    id: string;
    certCode: string;
    learnerName: string;
    team: string;
    courseTitle: string;
    issuedDate: string;
    score: number | null;
    haiApprovedAt?: string | null;
    haiApprovedBy?: string | null;
    datApprovedAt?: string | null;
    datApprovedBy?: string | null;
    createdAt: string;
  }
  const [tplCourseId, setTplCourseId] = useState(courses[0]?.id || "__CUSTOM__");
  const [tplCustomCourseTitle, setTplCustomCourseTitle] = useState("");
  const [tplLearnerName, setTplLearnerName] = useState("Nguyễn Văn An");
  const [tplTeam, setTplTeam] = useState("SM • Kênh GT Miền Nam");
  const [tplIssuedDate, setTplIssuedDate] = useState(() =>
    new Date().toLocaleDateString("vi-VN")
  );
  const [tplCertCode, setTplCertCode] = useState("CJA-TEMPLATE-PREVIEW");
  const [issuingCert, setIssuingCert] = useState(false);
  const [tplSavedMsg, setTplSavedMsg] = useState("");
  const [issuedCerts, setIssuedCerts] = useState<IssuedCertRow[]>([]);
  const [currentApproverEmail, setCurrentApproverEmail] = useState<string>("hailp");
  const [approvingId, setApprovingId] = useState<string>("");
  const [selectedCertIds, setSelectedCertIds] = useState<string[]>([]);
  const [batchApproving, setBatchApproving] = useState(false);
  const [previewAttempt, setPreviewAttempt] = useState<QuizAttemptRow | null>(null);

  // Bulk Certificate Issuance state
  const [bulkCertCourseId, setBulkCertCourseId] = useState(courses[0]?.id || "__CUSTOM__");
  const [bulkCertCustomTitle, setBulkCertCustomTitle] = useState("");
  const [bulkCertDate, setBulkCertDate] = useState(() => new Date().toLocaleDateString("vi-VN"));
  const [bulkCertText, setBulkCertText] = useState("");
  const [bulkCertSaving, setBulkCertSaving] = useState(false);
  const [bulkCertMsg, setBulkCertMsg] = useState("");

  // Role Compliance Filter in Reports tab
  const [onlyIncompleteReport, setOnlyIncompleteReport] = useState(false);

  // Learner Q&A Moderation state (lazy-loaded on Overview tab)
  interface AdminCommentRow {
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; name: string; email: string; jobRole: string; role: string };
    lesson: {
      id: string;
      title: string;
      chapter: { course: { id: string; title: string; slug: string } };
    };
  }
  const [adminComments, setAdminComments] = useState<AdminCommentRow[]>([]);

  useEffect(() => {
    if (activeTab !== "overview") return;
    fetch("/api/admin/comments")
      .then((r) => (r.ok ? r.json() : { comments: [] }))
      .then((d) => {
        if (Array.isArray(d.comments)) setAdminComments(d.comments);
      })
      .catch(() => {});
  }, [activeTab]);

  async function handleDeleteComment(id: string) {
    const res = await fetch("/api/admin/comments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setAdminComments((prev) => prev.filter((c) => c.id !== id));
    }
  }

  async function handleBulkIssueCerts() {
    const courseTitle =
      bulkCertCourseId === "__CUSTOM__"
        ? bulkCertCustomTitle.trim()
        : courses.find((c) => c.id === bulkCertCourseId)?.title || "";
    if (!courseTitle || !bulkCertText.trim()) return;

    const lines = bulkCertText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines
      .map((line) => {
        const parts = line.split(/[|,;\t]/).map((p) => p.trim());
        return {
          learnerName: parts[0] || "",
          team: parts[1] || "Sales Domestic • CJ Foods VN",
          courseTitle,
          issuedDate: bulkCertDate.trim() || new Date().toLocaleDateString("vi-VN"),
          score: parts[2] ? Number(parts[2]) || 100 : 100,
          courseId: bulkCertCourseId === "__CUSTOM__" ? null : bulkCertCourseId,
        };
      })
      .filter((x) => x.learnerName);

    if (items.length === 0) return;
    setBulkCertSaving(true);
    setBulkCertMsg("");
    try {
      const res = await fetch("/api/admin/certificates/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.certificates)) {
        setIssuedCerts((prev) => [...data.certificates, ...prev]);
        setBulkCertText("");
        setBulkCertMsg(`✓ Đã cấp & lưu ${data.createdCount} chứng chỉ vào DB (chờ Hailp/Datnt ký duyệt).`);
      }
    } finally {
      setBulkCertSaving(false);
    }
  }

  useEffect(() => {
    if (activeTab !== "attempts") return;
    fetch("/api/admin/certificates")
      .then((r) => (r.ok ? r.json() : { certificates: [] }))
      .then((d) => {
        if (Array.isArray(d.certificates)) setIssuedCerts(d.certificates);
        if (typeof d.currentApproverEmail === "string") {
          setCurrentApproverEmail(d.currentApproverEmail);
        }
      })
      .catch(() => {});
  }, [activeTab]);

  async function handleApproveCert(
    certificateId: string,
    signerSlot: "HAI" | "DAT",
    action: "APPROVE" | "REVOKE" = "APPROVE"
  ) {
    setApprovingId(`${certificateId}:${signerSlot}`);
    try {
      const res = await fetch("/api/admin/certificates/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateId, signerSlot, action }),
      });
      const data = await res.json();
      if (res.ok && data.certificate) {
        setIssuedCerts((prev) =>
          prev.map((c) => (c.id === data.certificate.id ? data.certificate : c))
        );
      }
    } finally {
      setApprovingId("");
    }
  }

  async function handleBatchApprove() {
    if (selectedCertIds.length === 0 || batchApproving) return;
    setBatchApproving(true);
    try {
      const signerSlot: "HAI" | "DAT" = currentApproverEmail === "datnt" ? "DAT" : "HAI";
      const res = await fetch("/api/admin/certificates/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateIds: selectedCertIds,
          signerSlot,
          action: "APPROVE",
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.certificates)) {
        const updatedMap = new Map<string, IssuedCertRow>(
          data.certificates.map((c: IssuedCertRow) => [c.id, c])
        );
        setIssuedCerts((prev) => prev.map((c) => updatedMap.get(c.id) || c));
        setSelectedCertIds([]);
      }
    } finally {
      setBatchApproving(false);
    }
  }

  async function issueCertificateToDb(andPrint = false) {
    const isCustom = tplCourseId === "__CUSTOM__";
    const courseTitle = isCustom
      ? tplCustomCourseTitle.trim()
      : courses.find((c) => c.id === tplCourseId)?.title ||
        "Tên khóa học CJ Foods Academy";
    if (!tplLearnerName.trim() || !tplTeam.trim() || !courseTitle) return;
    setIssuingCert(true);
    setTplSavedMsg("");
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certCode: tplCertCode !== "CJA-TEMPLATE-PREVIEW" ? tplCertCode : undefined,
          learnerName: tplLearnerName.trim(),
          team: tplTeam.trim(),
          courseTitle,
          issuedDate: tplIssuedDate.trim() || new Date().toLocaleDateString("vi-VN"),
          score: 100,
          courseId: isCustom ? null : tplCourseId || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.certificate) {
        setTplCertCode(data.certificate.certCode);
        setTplSavedMsg(`Đã lưu vào DB • Mã QR: ${data.certificate.certCode}`);
        setIssuedCerts((prev) => [
          data.certificate,
          ...prev.filter((c) => c.certCode !== data.certificate.certCode),
        ]);
        if (andPrint) {
          setTimeout(() => window.print(), 350);
        }
      }
    } finally {
      setIssuingCert(false);
    }
  }

  const avgTeamPct =
    learners.length > 0 && totalLessons > 0
      ? Math.round(
          (learners.reduce((a, l) => a + l.completedLessons, 0) /
            (learners.length * totalLessons)) *
            100
        )
      : 0;

  const totalCertificates = learners.reduce((a, l) => a + l.passedCourses, 0);
  const departments = Array.from(new Set(learners.map((l) => l.department))).filter(Boolean);

  const filteredLearners = learners.filter((l) => {
    const matchDept = deptFilter === "ALL" || l.department === deptFilter;
    const q = learnerQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.department.toLowerCase().includes(q);
    return matchDept && matchQ;
  });

  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = userQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  function exportCsv() {
    const headers = [
      "Họ tên",
      "Email",
      "Phòng ban",
      "Bài đã học",
      "Tổng bài học",
      "Tỷ lệ (%)",
      "Thời lượng xem (phút)",
      "Số lượt thi",
      "Điểm cao nhất (%)",
      "Chứng chỉ đạt",
    ];
    const rows = filteredLearners.map((l) => [
      l.name,
      l.email,
      l.department,
      l.completedLessons,
      l.totalLessons,
      l.totalLessons > 0 ? Math.round((l.completedLessons / l.totalLessons) * 100) : 0,
      l.totalWatchMin,
      l.attemptsCount,
      l.bestScore ?? "",
      l.passedCourses,
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cj_academy_tracking_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleUploadThumb(file: File, onDone: (url: string) => void) {
    setUploadingThumb(true);
    try {
      const fd = new FormData();
      fd.append("folder", "images");
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onDone(data.url);
      } else {
        alert(data.error || "Upload ảnh thất bại");
      }
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          instructor,
          description,
          thumbnailUrl: thumbnailUrl || null,
          chapterTitle,
          lessonTitle,
          videoUrl,
        }),
      });
      if (res.ok) {
        setShowCreateCourse(false);
        setTitle("");
        setDescription("");
        setThumbnailUrl("");
        setVideoUrl("");
        router.refresh();
      } else {
        const d = await res.json();
        alert(d.error || "Không thể tạo khóa học");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCourse) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCourse.id,
          title: editingCourse.title,
          category: editingCourse.category,
          instructor: editingCourse.instructor,
          description: editingCourse.description,
          thumbnailUrl: editingCourse.thumbnailUrl,
          isPublished: editingCourse.isPublished,
        }),
      });
      if (res.ok) {
        setEditingCourse(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(c: CourseStat) {
    await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isPublished: !c.isPublished }),
    });
    router.refresh();
  }

  async function handleDeleteCourse(c: CourseStat) {
    if (!confirm(`Xoá vĩnh viễn khoá học "${c.title}"? Toàn bộ chương, bài học và lượt thi sẽ bị xoá.`)) return;
    await fetch("/api/admin/courses", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id }),
    });
    router.refresh();
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setUError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: uName,
        email: uEmail,
        password: uPass,
        department: uDept,
        role: uRole,
        jobRole: uJobRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setUError(data.error || "Không thể tạo tài khoản");
      return;
    }
    setShowUserModal(false);
    setUName("");
    setUEmail("");
    router.refresh();
  }

  async function handleUpdateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingUser.id,
        name: editingUser.name,
        department: editingUser.department,
        role: editingUser.role,
        jobRole: editingUser.jobRole,
        password: editUserPassword || undefined,
      }),
    });
    if (res.ok) {
      setEditingUser(null);
      setEditUserPassword("");
      router.refresh();
    } else {
      const d = await res.json();
      alert(d.error || "Lỗi cập nhật tài khoản");
    }
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!assignCourseId) return;
    setAssignSaving(true);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: assignCourseId,
          targetType: assignTargetType,
          targetRole: assignTargetType === "ROLE" ? assignRole : null,
          userId: assignTargetType === "USER" ? assignUserId : null,
          isRequired: assignRequired,
          dueDate: assignDueDate || null,
        }),
      });
      if (res.ok) {
        setAssignDueDate("");
        router.refresh();
      } else {
        const d = await res.json();
        alert(d.error || "Không thể gán khóa học");
      }
    } finally {
      setAssignSaving(false);
    }
  }

  async function handleDeleteAssignment(id: string) {
    await fetch("/api/admin/assignments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    setBulkSaving(true);
    setBulkResult("");
    try {
      const rows = bulkText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, email, jobRole, department, password] = line.split(",").map((s) => (s || "").trim());
          return { name, email, jobRole, department, password };
        });
      const res = await fetch("/api/admin/users/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (res.ok) {
        setBulkResult(`Đã tạo ${data.createdCount} tài khoản, bỏ qua ${data.skippedCount}.`);
        router.refresh();
      } else {
        setBulkResult(data.error || "Import thất bại");
      }
    } finally {
      setBulkSaving(false);
    }
  }

  function exportMatrixCsv() {
    const headers = ["Họ tên", "Email", "Chức danh", "Phòng ban", ...courses.map((c) => c.title)];
    const rows = learners.map((l) => [
      l.name,
      l.email,
      l.jobRole,
      l.department,
      ...courses.map((c) => {
        const st = l.perCourse[c.id];
        if (!st) return "0%";
        return st.passed ? `${st.pct}% (Đạt)` : `${st.pct}%`;
      }),
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cj_academy_training_matrix_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDeleteUser(u: UserRow) {
    if (!confirm(`Xoá tài khoản ${u.name} (${u.email})?`)) return;
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id }),
    });
    if (res.ok) {
      router.refresh();
    } else {
      const d = await res.json();
      alert(d.error || "Không thể xoá tài khoản");
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2942]">
            {activeTab === "overview" && "Tổng quan Hệ thống & Tracking Học viên"}
            {activeTab === "profiles" && "Hồ sơ Học tập & Gán Khóa học theo Vai trò"}
            {activeTab === "courses" && "Quản lý Danh mục Khóa học"}
            {activeTab === "users" && "Quản lý Nhân sự & Phân quyền"}
            {activeTab === "attempts" && "Lịch sử Kiểm tra & Cấp Chứng chỉ"}
            {activeTab === "reports" && "Ma trận Đào tạo & Xuất Báo cáo"}
            {activeTab === "quota" && "Giám sát Dung lượng Miễn phí Cloudflare"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Cổng quản trị tập trung LMS — CJ Foods Việt Nam
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowBulkModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Upload className="h-4 w-4 text-[#0056D2]" />
            Import nhân sự
          </button>
          <button
            onClick={() => setShowUserModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Users className="h-4 w-4 text-[#0056D2]" />
            + Thêm nhân sự
          </button>
          <button
            onClick={() => setShowCreateCourse(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#00419E]"
          >
            <PlusCircle className="h-4 w-4" />
            Tạo khóa học mới
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            Học viên hoạt động
            <Users className="h-4 w-4 text-[#0056D2]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0F2942]">{learners.length}</p>
          <p className="mt-1 text-xs text-slate-500">Tổng {users.length} tài khoản (gồm Admin)</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            Khóa học &amp; Bài giảng
            <BookOpen className="h-4 w-4 text-[#0056D2]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0F2942]">{courses.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            {totalLessons} clip bài giảng • {courses.filter((c) => c.isPublished).length} đang mở
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            Hoàn thành trung bình
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">{avgTeamPct}%</p>
          <p className="mt-1 text-xs text-slate-500">Tỷ lệ xem &gt;= 80% thời lượng video</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            Chứng chỉ đã cấp
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0F2942]">{totalCertificates}</p>
          <p className="mt-1 text-xs text-slate-500">{quizAttempts.length} lượt làm bài kiểm tra</p>
        </div>
      </div>

      {/* Quick Mobile Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 lg:hidden">
        {[
          { id: "overview", label: "Tổng quan", icon: BarChart3 },
          { id: "profiles", label: `Hồ sơ & Gán (${assignments.length})`, icon: Target },
          { id: "courses", label: `Khóa học (${courses.length})`, icon: BookOpen },
          { id: "users", label: `Nhân sự (${users.length})`, icon: Users },
          { id: "attempts", label: `Thi & Chứng chỉ`, icon: ClipboardCheck },
          { id: "reports", label: `Ma trận & Báo cáo`, icon: Download },
          { id: "quota", label: `Quota Cloudflare`, icon: HardDrive },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              href={`/admin?tab=${tab.id}`}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#0F2942] text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & LEARNER TRACKING */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Role Progress Summary */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#0F2942]">
              Tiến độ Đào tạo theo 7 Chức danh (SM / SS / ASM / KAM / RSM / Trade / SO)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {JOB_ROLES.map((r) => {
                const roleLearners = learners.filter((l) => l.jobRole === r.code);
                const rolePct =
                  roleLearners.length > 0 && totalLessons > 0
                    ? Math.round(
                        (roleLearners.reduce((a, l) => a + l.completedLessons, 0) /
                          (roleLearners.length * totalLessons)) *
                          100
                      )
                    : 0;
                return (
                  <div key={r.code} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F2942] text-xs">{r.code}</span>
                      <span className="text-[11px] font-semibold text-slate-500">{roleLearners.length} HV</span>
                    </div>
                    <p className="mt-2 text-xl font-extrabold text-[#0056D2]">{rolePct}%</p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-[#0056D2]" style={{ width: `${rolePct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={learnerQuery}
                  onChange={(e) => setLearnerQuery(e.target.value)}
                  placeholder="Tìm tên hoặc email học viên..."
                  className="rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#0056D2]"
              >
                <option value="ALL">Tất cả phòng ban / kênh</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#0056D2]" />
              Xuất CSV Báo cáo
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Học viên</th>
                  <th className="px-5 py-3">Phòng ban / Kênh</th>
                  <th className="px-5 py-3">Tiến độ bài học</th>
                  <th className="px-5 py-3">Thời gian học</th>
                  <th className="px-5 py-3">Điểm Quiz cao nhất</th>
                  <th className="px-5 py-3">Chứng chỉ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLearners.map((l) => {
                  const pct =
                    l.totalLessons > 0 ? Math.round((l.completedLessons / l.totalLessons) * 100) : 0;
                  return (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{l.name}</p>
                        <p className="text-xs text-slate-500">{l.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{l.department}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-[#0056D2]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-[#0F2942]">
                            {l.completedLessons}/{l.totalLessons} ({pct}%)
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {l.totalWatchMin} phút
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {l.bestScore !== null ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              l.bestScore >= 80
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {l.bestScore}% ({l.attemptsCount} lượt)
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Chưa thi</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {l.passedCourses > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#0056D2]">
                            <Award className="h-3.5 w-3.5" />
                            {l.passedCourses} chứng chỉ
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredLearners.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">
                      Không tìm thấy học viên phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>

          {/* Learner Q&A Moderation Panel */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">
                  Hỏi đáp &amp; Thảo luận Bài học gần đây ({adminComments.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Theo dõi câu hỏi của học viên dưới các video bài giảng để phản hồi hoặc kiểm duyệt.
                </p>
              </div>
            </div>
            {adminComments.length === 0 ? (
              <div className="px-5 py-6 text-center text-xs text-slate-500">
                Chưa có câu hỏi nào từ học viên.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {adminComments.slice(0, 10).map((cm) => (
                  <div key={cm.id} className="flex items-start justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#0F2942]">{cm.user.name}</span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-[#0056D2]">
                          {cm.user.jobRole}
                        </span>
                        <span className="text-slate-400">•</span>
                        <Link
                          href={`/courses/${cm.lesson.chapter.course.slug}/learn?lesson=${cm.lesson.id}`}
                          className="truncate font-semibold text-[#0056D2] hover:underline"
                        >
                          {cm.lesson.chapter.course.title} — {cm.lesson.title}
                        </Link>
                      </div>
                      <p className="mt-1 text-sm text-slate-700">{cm.content}</p>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {new Date(cm.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(cm.id)}
                      className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Xóa bình luận"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 1.5: ROLE LEARNING PROFILES & ASSIGNMENTS */}
      {activeTab === "profiles" && (
        <div className="space-y-6">
          {/* Assign Course Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-[#0F2942]">
              Gán Khóa học cho Nhóm Vai trò (SM / SS / ASM / KAM / RSM / Trade / SO) hoặc Cá nhân
            </h2>
            <form onSubmit={handleCreateAssignment} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">Khóa học</label>
                <select
                  value={assignCourseId}
                  onChange={(e) => setAssignCourseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Hình thức gán</label>
                <select
                  value={assignTargetType}
                  onChange={(e) => setAssignTargetType(e.target.value as "ROLE" | "USER")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                >
                  <option value="ROLE">Nhóm vai trò</option>
                  <option value="USER">Nhân sự cụ thể</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {assignTargetType === "ROLE" ? "Chọn vai trò" : "Chọn nhân sự"}
                </label>
                {assignTargetType === "ROLE" ? (
                  <select
                    value={assignRole}
                    onChange={(e) => setAssignRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  >
                    {JOB_ROLES.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={assignUserId}
                    onChange={(e) => setAssignUserId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.jobRole})
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Hạn hoàn thành</label>
                <input
                  type="date"
                  value={assignDueDate}
                  onChange={(e) => setAssignDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="flex flex-col justify-end gap-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={assignRequired}
                    onChange={(e) => setAssignRequired(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Bắt buộc hoàn thành
                </label>
                <button
                  type="submit"
                  disabled={assignSaving}
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E] disabled:opacity-50"
                >
                  {assignSaving ? "Đang gán..." : "+ Gán khóa học"}
                </button>
              </div>
            </form>
          </div>

          {/* 7 Role Learning Profiles Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOB_ROLES.map((r) => {
              const roleUsers = users.filter((u) => u.jobRole === r.code);
              const roleAssigns = assignments.filter((a) => a.targetType === "ROLE" && a.targetRole === r.code);
              return (
                <div key={r.code} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-[#0F2942] px-2.5 py-0.5 text-xs font-bold text-white">
                      {r.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{roleUsers.length} nhân sự</span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[#0F2942]">{r.label}</p>
                  <p className="text-xs text-slate-500">{r.desc}</p>
                  <p className="mt-3 border-t border-slate-100 pt-2 text-xs font-semibold text-[#0056D2]">
                    {roleAssigns.length} khóa học đã gán cho nhóm
                  </p>
                </div>
              );
            })}
          </div>

          {/* Active Assignments Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-bold text-[#0F2942]">Danh sách Khóa học đã Gán</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Khóa học</th>
                    <th className="px-5 py-3">Đối tượng nhận</th>
                    <th className="px-5 py-3">Yêu cầu</th>
                    <th className="px-5 py-3">Hạn hoàn thành</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-[#0F2942]">{a.courseTitle}</td>
                      <td className="px-5 py-3">
                        {a.targetType === "ROLE" ? (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#0056D2]">
                            Nhóm vai trò: {a.targetRole}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            Cá nhân: {a.userName} ({a.userEmail})
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs font-semibold">
                        {a.isRequired ? (
                          <span className="text-rose-600">Bắt buộc</span>
                        ) : (
                          <span className="text-slate-500">Khuyến khích</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">{a.dueDate || "Không giới hạn"}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDeleteAssignment(a.id)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Gỡ gán khóa học"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                        Chưa có phân công khóa học nào. Hãy chọn khóa học và nhóm vai trò ở trên để bắt đầu!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COURSES MANAGEMENT */}
      {activeTab === "courses" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {c.category}
                  </span>
                  <button
                    onClick={() => handleTogglePublish(c)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                      c.isPublished
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {c.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {c.isPublished ? "Đang mở" : "Bản nháp"}
                  </button>
                </div>
                <h3 className="text-base font-bold text-[#0F2942]">{c.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {c.instructor} • {c.chaptersCount} chương • {c.lessonsCount} video • {c.quizzesCount} quiz
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                  <span>Hoàn thành TB: {c.avgCompletionPct}%</span>
                  <span className="font-semibold text-emerald-700">{c.quizPassCount} học viên đạt</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <Link
                  href={`/admin/courses/${c.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B5E]"
                >
                  Biên tập Bài &amp; Quiz
                </Link>
                <button
                  onClick={() => setEditingCourse(c)}
                  title="Sửa thông tin"
                  className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <Link
                  href={`/courses/${c.slug}/learn`}
                  title="Xem thử"
                  className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => handleDeleteCourse(c)}
                  title="Xoá khoá học"
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: USERS & PERMISSIONS */}
      {activeTab === "users" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Tìm nhân sự..."
                  className="rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as "ALL" | "ADMIN" | "LEARNER")}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#0056D2]"
              >
                <option value="ALL">Tất cả vai trò</option>
                <option value="ADMIN">Quản trị viên (ADMIN)</option>
                <option value="LEARNER">Học viên / SM (LEARNER)</option>
              </select>
            </div>
            <button
              onClick={() => setShowUserModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0056D2] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#00419E]"
            >
              <PlusCircle className="h-4 w-4" />
              Thêm tài khoản
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Họ tên &amp; Email</th>
                  <th className="px-5 py-3">Vai trò</th>
                  <th className="px-5 py-3">Phòng ban</th>
                  <th className="px-5 py-3">Hoạt động</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.role === "ADMIN"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-[#0056D2]"
                        }`}
                      >
                        {u.role}
                      </span>
                      <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {u.jobRole}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.department}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {u.completedLessons} bài xong • {u.attemptsCount} lượt thi
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingUser(u);
                            setEditUserPassword("");
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Sửa / Reset MK
                        </button>
                        {u.id !== currentUserId && (
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Xoá tài khoản"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: QUIZ ATTEMPTS & CERTIFICATES */}
      {activeTab === "attempts" && (
        <div className="space-y-6">
          {/* Built-in Certificate Auto-Template */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print:border-0 print:p-0 print:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 print:hidden">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">
                  Mẫu Chứng Chỉ Chuẩn &amp; Cấp Bằng (Auto-Template + QR DB)
                </h2>
                <p className="text-xs text-slate-500">
                  Nhập thông tin học viên, bấm <strong>Cấp &amp; Lưu bằng vào DB</strong> để tạo mã QR xác thực thật trước khi in PDF.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={issuingCert}
                  onClick={() => issueCertificateToDb(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {issuingCert ? "Đang lưu..." : "Cấp & Lưu bằng vào DB"}
                </button>
                <button
                  type="button"
                  disabled={issuingCert}
                  onClick={() => {
                    if (tplCertCode === "CJA-TEMPLATE-PREVIEW") {
                      issueCertificateToDb(true);
                    } else {
                      window.print();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#00419E] disabled:opacity-60"
                >
                  <Printer className="h-3.5 w-3.5" />
                  In / Lưu PDF
                </button>
              </div>
            </div>

            {tplSavedMsg && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 print:hidden">
                <span>✓ {tplSavedMsg}</span>
                <a
                  href={`/certificates/${encodeURIComponent(tplCertCode)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#0056D2] hover:underline"
                >
                  Mở link xác thực QR <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Chọn khóa học
                </label>
                <select
                  value={tplCourseId}
                  onChange={(e) => {
                    setTplCourseId(e.target.value);
                    setTplCertCode("CJA-TEMPLATE-PREVIEW");
                    setTplSavedMsg("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                  <option value="__CUSTOM__">
                    + Tự nhập tên khóa học ngoài hệ thống...
                  </option>
                </select>
                {tplCourseId === "__CUSTOM__" && (
                  <input
                    type="text"
                    value={tplCustomCourseTitle}
                    onChange={(e) => {
                      setTplCustomCourseTitle(e.target.value);
                      setTplCertCode("CJA-TEMPLATE-PREVIEW");
                      setTplSavedMsg("");
                    }}
                    placeholder="VD: Workshop Coaching Thực địa Q4/2026"
                    className="mt-2 w-full rounded-lg border border-[#0056D2]/40 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2]"
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tên học viên
                </label>
                <input
                  type="text"
                  value={tplLearnerName}
                  onChange={(e) => {
                    setTplLearnerName(e.target.value);
                    setTplCertCode("CJA-TEMPLATE-PREVIEW");
                    setTplSavedMsg("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Team / Bộ phận
                </label>
                <input
                  type="text"
                  value={tplTeam}
                  onChange={(e) => {
                    setTplTeam(e.target.value);
                    setTplCertCode("CJA-TEMPLATE-PREVIEW");
                    setTplSavedMsg("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Ngày cấp bằng
                </label>
                <input
                  type="text"
                  value={tplIssuedDate}
                  onChange={(e) => {
                    setTplIssuedDate(e.target.value);
                    setTplCertCode("CJA-TEMPLATE-PREVIEW");
                    setTplSavedMsg("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-5">
              <CertificateTemplate
                learnerName={tplLearnerName || "Tên học viên"}
                team={tplTeam || "Team / Bộ phận"}
                courseTitle={
                  tplCourseId === "__CUSTOM__"
                    ? tplCustomCourseTitle || "Tên khóa học / chương trình đào tạo"
                    : courses.find((c) => c.id === tplCourseId)?.title ||
                      "Tên khóa học CJ Foods Academy"
                }
                issuedDate={tplIssuedDate || new Date().toLocaleDateString("vi-VN")}
                certCode={tplCertCode}
                score={100}
                printable={!previewAttempt}
              />
            </div>
          </div>

          {/* Bulk Certificate Issuance Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">
                  Cấp Chứng chỉ Hàng loạt (Danh sách / CSV)
                </h2>
                <p className="text-xs text-slate-500">
                  Mỗi dòng nhập theo định dạng: <code className="rounded bg-slate-100 px-1">Tên học viên | Team / Bộ phận</code> (hoặc dấu phẩy). Hệ thống sẽ tạo mã QR hàng loạt chờ duyệt.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Khóa học / Chương trình
                </label>
                <select
                  value={bulkCertCourseId}
                  onChange={(e) => setBulkCertCourseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                  <option value="__CUSTOM__">+ Tự nhập tên khóa học ngoài hệ thống...</option>
                </select>
                {bulkCertCourseId === "__CUSTOM__" && (
                  <input
                    type="text"
                    value={bulkCertCustomTitle}
                    onChange={(e) => setBulkCertCustomTitle(e.target.value)}
                    placeholder="VD: Workshop Sales Domestic Q4/2026"
                    className="mt-2 w-full rounded-lg border border-[#0056D2]/40 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Ngày cấp bằng
                </label>
                <input
                  type="text"
                  value={bulkCertDate}
                  onChange={(e) => setBulkCertDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  disabled={bulkCertSaving || !bulkCertText.trim()}
                  onClick={handleBulkIssueCerts}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00419E] disabled:opacity-50"
                >
                  <PlusCircle className="h-4 w-4" />
                  {bulkCertSaving ? "Đang cấp hàng loạt..." : "Cấp hàng loạt & Tạo QR"}
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={bulkCertText}
              onChange={(e) => setBulkCertText(e.target.value)}
              placeholder={"Nguyễn Văn A | SM • Kênh GT Miền Nam\nTrần Thị B | ASM • Kênh MT Miền Bắc"}
              className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 outline-none focus:border-[#0056D2] focus:bg-white"
            />
            {bulkCertMsg && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">{bulkCertMsg}</p>
            )}
          </div>

          {/* Saved Issued Certificates Registry + Batch Approval */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">
                  Sổ Chứng chỉ đã cấp &amp; Lưu DB ({issuedCerts.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Chọn nhiều chứng chỉ để duyệt &amp; ký số hàng loạt cho tài khoản đang đăng nhập ({currentApproverEmail}).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const isDat = currentApproverEmail === "datnt";
                  const pendingIds = issuedCerts
                    .filter((c) => (isDat ? !c.datApprovedAt : !c.haiApprovedAt))
                    .map((c) => c.id);
                  return (
                    <>
                      {pendingIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedCertIds(pendingIds)}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                        >
                          Chọn {pendingIds.length} bằng chờ duyệt
                        </button>
                      )}
                      {selectedCertIds.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedCertIds([])}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Bỏ chọn
                          </button>
                          <button
                            type="button"
                            disabled={batchApproving}
                            onClick={handleBatchApprove}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {batchApproving
                              ? "Đang duyệt..."
                              : `Ký duyệt hàng loạt (${selectedCertIds.length})`}
                          </button>
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>

            {(() => {
              const isDat = currentApproverEmail === "datnt";
              const pendingCount = issuedCerts.filter((c) =>
                isDat ? !c.datApprovedAt : !c.haiApprovedAt
              ).length;
              if (pendingCount === 0) return null;
              return (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50/80 px-5 py-2.5 text-xs font-semibold text-amber-900">
                  <span>
                    Yêu cầu phê duyệt: Tài khoản <strong>{currentApproverEmail}</strong> đang có{" "}
                    <strong>{pendingCount}</strong> chứng chỉ chờ ký duyệt.
                  </span>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Chọn tất cả chứng chỉ"
                        checked={
                          issuedCerts.length > 0 &&
                          selectedCertIds.length === issuedCerts.length
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCertIds(issuedCerts.map((c) => c.id));
                          } else {
                            setSelectedCertIds([]);
                          }
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-[#0056D2]"
                      />
                    </th>
                    <th className="px-4 py-3">Mã xác thực</th>
                    <th className="px-4 py-3">Học viên / Team</th>
                    <th className="px-4 py-3">Khóa học</th>
                    <th className="px-4 py-3">Ngày cấp</th>
                    <th className="px-4 py-3">Phê duyệt &amp; Chữ ký số</th>
                    <th className="px-4 py-3 text-right">Tra cứu QR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {issuedCerts.map((c) => {
                    const isHai = currentApproverEmail === "hailp";
                    const isDat = currentApproverEmail === "datnt";
                    const showHaiBtn = isHai || (!isHai && !isDat);
                    const showDatBtn = isDat || (!isHai && !isDat);
                    const isChecked = selectedCertIds.includes(c.id);
                    return (
                    <tr key={c.id} className={isChecked ? "bg-blue-50/50" : "hover:bg-slate-50/70"}>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${c.certCode}`}
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedCertIds((prev) =>
                                prev.includes(c.id) ? prev : [...prev, c.id]
                              );
                            } else {
                              setSelectedCertIds((prev) => prev.filter((id) => id !== c.id));
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-[#0056D2]"
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0056D2]">
                        {c.certCode}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{c.learnerName}</p>
                        <p className="text-xs text-slate-500">{c.team}</p>
                      </td>
                      <td className="px-5 py-3 text-xs font-medium text-slate-700 max-w-xs truncate">
                        {c.courseTitle}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">{c.issuedDate}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col gap-1.5 text-[11px]">
                          <div className="flex items-center gap-2">
                            {c.haiApprovedAt ? (
                              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                                ✓ Hailp đã ký ({c.haiApprovedAt})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                                ⏳ Chờ Hailp duyệt
                              </span>
                            )}
                            {showHaiBtn && (
                              <button
                                type="button"
                                disabled={approvingId === `${c.id}:HAI`}
                                onClick={() =>
                                  handleApproveCert(c.id, "HAI", c.haiApprovedAt ? "REVOKE" : "APPROVE")
                                }
                                className={`rounded px-2 py-0.5 text-[10px] font-bold transition ${
                                  c.haiApprovedAt
                                    ? "border border-slate-200 text-slate-500 hover:bg-slate-100"
                                    : "bg-[#0056D2] text-white hover:bg-[#00419E]"
                                }`}
                              >
                                {c.haiApprovedAt ? "Hủy ký" : "Ký duyệt (Hailp)"}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {c.datApprovedAt ? (
                              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                                ✓ Datnt đã ký ({c.datApprovedAt})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                                ⏳ Chờ Datnt duyệt
                              </span>
                            )}
                            {showDatBtn && (
                              <button
                                type="button"
                                disabled={approvingId === `${c.id}:DAT`}
                                onClick={() =>
                                  handleApproveCert(c.id, "DAT", c.datApprovedAt ? "REVOKE" : "APPROVE")
                                }
                                className={`rounded px-2 py-0.5 text-[10px] font-bold transition ${
                                  c.datApprovedAt
                                    ? "border border-slate-200 text-slate-500 hover:bg-slate-100"
                                    : "bg-[#0F2942] text-white hover:bg-[#193B5C]"
                                }`}
                              >
                                {c.datApprovedAt ? "Hủy ký" : "Ký duyệt (Datnt)"}
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`/certificates/${encodeURIComponent(c.certCode)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0056D2] hover:bg-blue-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Mở bằng
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch("/api/admin/certificates", {
                                method: "DELETE",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: c.id }),
                              });
                              if (res.ok) {
                                setIssuedCerts((prev) => prev.filter((x) => x.id !== c.id));
                              }
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Xóa chứng chỉ"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                  {issuedCerts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-6 text-center text-xs text-slate-500">
                        Chưa có chứng chỉ nào được lưu thủ công vào DB. Hãy bấm &ldquo;Cấp &amp; Lưu bằng vào DB&rdquo; ở trên.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-xs print:hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-[#0F2942]">Nhật ký Kiểm tra Cuối khóa &amp; Cấp Chứng chỉ</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Học viên</th>
                    <th className="px-5 py-3">Khóa học / Bài thi</th>
                    <th className="px-5 py-3">Điểm số</th>
                    <th className="px-5 py-3">Kết quả</th>
                    <th className="px-5 py-3">Thời gian nộp</th>
                    <th className="px-5 py-3 text-right">Chứng chỉ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quizAttempts.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{a.userName}</p>
                        <p className="text-xs text-slate-500">{a.department}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">{a.courseTitle}</p>
                        <p className="text-xs text-slate-500">{a.quizTitle}</p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#0F2942]">{a.score}%</td>
                      <td className="px-5 py-3.5">
                        {a.passed ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            ĐẠT • Cấp chứng chỉ
                          </span>
                        ) : (
                          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                            Chưa đạt
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {new Date(a.completedAt).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {a.passed ? (
                          <button
                            type="button"
                            onClick={() => setPreviewAttempt(a)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0056D2] transition hover:bg-blue-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Xem bằng
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {quizAttempts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">
                        Chưa có lượt làm bài thi nào được ghi nhận.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal previewing a learner's issued certificate */}
          {previewAttempt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
              <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-slate-100 p-4 sm:p-6">
                <div className="mb-3 flex items-center justify-between print:hidden">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Chứng chỉ của {previewAttempt.userName}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#00419E]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      In / Lưu PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewAttempt(null)}
                      className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <CertificateTemplate
                  learnerName={previewAttempt.userName}
                  team={previewAttempt.department}
                  courseTitle={previewAttempt.courseTitle}
                  issuedDate={new Date(previewAttempt.completedAt).toLocaleDateString("vi-VN")}
                  certCode={`CJA-${previewAttempt.id.slice(-6).toUpperCase()}`}
                  score={previewAttempt.score}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: TRAINING MATRIX & REPORTS */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          {/* 7-Role Compliance Summary Grid */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-[#0F2942]">
              Báo cáo Tuân thủ theo 7 Vai trò (SM / SS / ASM / KAM / RSM / Trade / SO)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tổng hợp tỷ lệ hoàn thành trung bình và chứng chỉ đạt được theo từng nhóm vị trí.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {JOB_ROLES.map((r) => {
                const roleLearners = learners.filter((l) => l.jobRole === r.code);
                const roleAvgPct =
                  roleLearners.length > 0 && totalLessons > 0
                    ? Math.round(
                        (roleLearners.reduce((s, l) => s + l.completedLessons, 0) /
                          (roleLearners.length * totalLessons)) *
                          100
                      )
                    : 0;
                const roleCerts = roleLearners.reduce((s, l) => s + l.passedCourses, 0);
                return (
                  <div
                    key={r.code}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#0F2942] px-2 py-0.5 text-[11px] font-bold text-white">
                        {r.code}
                      </span>
                      <span className="text-xs font-bold text-[#0056D2]">{roleAvgPct}%</span>
                    </div>
                    <div className="mt-2 text-xs font-semibold text-slate-700">
                      {roleLearners.length} nhân sự
                    </div>
                    <div className="text-[11px] text-slate-500">{roleCerts} chứng chỉ</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#0F2942]">Ma trận Đào tạo (Học viên × Khóa học)</h2>
                <p className="text-xs text-slate-500">Theo dõi trạng thái hoàn thành &amp; chứng chỉ từng khóa học cho toàn bộ nhân sự.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={onlyIncompleteReport}
                    onChange={(e) => setOnlyIncompleteReport(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#0056D2]"
                  />
                  Chỉ hiện chưa hoàn thành (&lt; 100%)
                </label>
                <button
                  onClick={exportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5 text-[#0056D2]" />
                  CSV Tổng hợp
                </button>
                <button
                  onClick={exportMatrixCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00419E]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Xuất CSV Ma trận
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="sticky left-0 bg-slate-50 px-4 py-3">Nhân sự</th>
                    <th className="px-3 py-3">Vai trò</th>
                    {courses.map((c) => (
                      <th key={c.id} className="min-w-[140px] px-3 py-3">
                        <span className="line-clamp-2">{c.title}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {learners
                    .filter((l) => {
                      if (!onlyIncompleteReport) return true;
                      return courses.some((c) => !(l.perCourse[c.id]?.passed));
                    })
                    .map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="sticky left-0 bg-white px-4 py-3 font-semibold text-slate-900">
                      {l.name}
                      <span className="block text-[11px] font-normal text-slate-500">{l.department}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">{l.jobRole}</span>
                    </td>
                    {courses.map((c) => {
                      const st = l.perCourse[c.id] || { pct: 0, passed: false };
                      return (
                        <td key={c.id} className="px-3 py-3">
                          {st.passed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                              <Award className="h-3 w-3" /> {st.pct}% • Đạt
                            </span>
                          ) : st.pct > 0 ? (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 font-bold text-[#0056D2]">
                              {st.pct}%
                            </span>
                          ) : (
                            <span className="text-slate-400">0%</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      )}

      {/* TAB 7: CLOUDFLARE FREE QUOTA MONITOR */}
      {activeTab === "quota" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#0F2942]">
                Theo dõi Giới hạn Gói Miễn phí (Cloudflare Free Tier)
              </h2>
              <p className="text-xs text-slate-500">
                Đo lường trực tiếp dung lượng thực tế trên R2 (`cj-academy-media`) &amp; D1 (`cj-academy-db`) để cảnh báo sớm trước khi chạm ngưỡng tính phí.
              </p>
            </div>
            <button
              onClick={loadQuota}
              disabled={quotaLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B5E] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${quotaLoading ? "animate-spin" : ""}`} />
              {quotaLoading ? "Đang đo..." : "Làm mới số liệu thực tế"}
            </button>
          </div>

          {quota && (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                {/* R2 Storage */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-500">Cloudflare R2 Storage</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        quota.r2.pct >= 80
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {quota.r2.pct >= 80 ? "Sắp chạm ngưỡng" : "Trong hạn mức Free"}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-[#0F2942]">
                    {quota.r2.usedMB} MB <span className="text-sm font-medium text-slate-400">/ {quota.r2.limitGB} GB</span>
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0056D2]"
                      style={{ width: `${Math.min(100, Math.max(1.5, quota.r2.pct))}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Đã sử dụng <strong>{quota.r2.pct}%</strong> • {quota.r2.objectCount} tệp media (Video/PDF/Ảnh) • Egress miễn phí không giới hạn.
                  </p>
                </div>

                {/* D1 Database */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-500">Cloudflare D1 Database</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      Trong hạn mức Free
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-[#0F2942]">
                    {quota.d1.usedKB} KB <span className="text-sm font-medium text-slate-400">/ {quota.d1.limitGB} GB</span>
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${Math.min(100, Math.max(1, quota.d1.pct))}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {quota.d1.rows.users} users • {quota.d1.rows.courses} khóa học • {quota.d1.rows.lessons} bài • {quota.d1.rows.attempts} lượt thi.
                  </p>
                </div>

                {/* Workers Requests */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-500">Workers Free Quota</span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0056D2]">
                      Tối ưu CDN
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-[#0F2942]">
                    100,000 <span className="text-sm font-medium text-slate-400">req / ngày</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{quota.workers.note}</p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Cập nhật lúc: {new Date(quota.checkedAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>

              {/* Top files consuming R2 storage */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h3 className="text-sm font-bold text-[#0F2942]">Chi tiết Dung lượng Tệp trên R2 (`cj-academy-media`)</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Đường dẫn tệp trên R2</th>
                        <th className="px-5 py-3 text-right">Dung lượng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {quota.r2.topFiles.map((f) => (
                        <tr key={f.key} className="hover:bg-slate-50/70">
                          <td className="px-5 py-2.5 font-mono text-slate-700">{f.key}</td>
                          <td className="px-5 py-2.5 text-right font-bold text-[#0F2942]">{f.sizeMB} MB</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* MODAL: BULK IMPORT USERS */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F2942]">Import Hàng Loạt Nhân Sự</h2>
            <p className="mt-1 text-xs text-slate-500">
              Mỗi dòng 1 nhân sự theo định dạng: <code>Họ tên, Email, Chức danh (SM/SS/ASM/KAM/RSM/Trade/SO), Phòng ban, Mật khẩu</code>
            </p>
            <form onSubmit={handleBulkImport} className="mt-4 space-y-3">
              <textarea
                rows={6}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs outline-none focus:border-[#0056D2]"
              />
              {bulkResult && (
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#0056D2]">{bulkResult}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={bulkSaving}
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E] disabled:opacity-50"
                >
                  {bulkSaving ? "Đang import..." : "Import ngay"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE COURSE */}
      {showCreateCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F2942]">Tạo khóa học mới</h2>
            <form onSubmit={handleCreateCourse} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tên khóa học *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Danh mục *</label>
                  <input
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Giảng viên / Đơn vị</label>
                  <input
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Mô tả</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Ảnh bìa (Thumbnail R2)</label>
                <div className="flex items-center gap-2">
                  <input
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="/api/media/images/..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingThumb ? "Đang tải..." : "Tải ảnh"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadThumb(f, setThumbnailUrl);
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Chương 1</label>
                  <input
                    value={chapterTitle}
                    onChange={(e) => setChapterTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Bài 1</label>
                  <input
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Video URL bài 1 (tùy chọn)</label>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="/api/media/videos/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateCourse(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E] disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Tạo khóa học"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT COURSE */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F2942]">Cập nhật thông tin khóa học</h2>
            <form onSubmit={handleUpdateCourse} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tên khóa học *</label>
                <input
                  required
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Danh mục *</label>
                  <input
                    required
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Giảng viên</label>
                  <input
                    value={editingCourse.instructor}
                    onChange={(e) => setEditingCourse({ ...editingCourse, instructor: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Mô tả</label>
                <textarea
                  rows={3}
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Ảnh bìa (Thumbnail R2)</label>
                <div className="flex items-center gap-2">
                  <input
                    value={editingCourse.thumbnailUrl || ""}
                    onChange={(e) => setEditingCourse({ ...editingCourse, thumbnailUrl: e.target.value || null })}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingThumb ? "Đang tải..." : "Đổi ảnh"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadThumb(f, (url) => setEditingCourse({ ...editingCourse, thumbnailUrl: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E]"
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE USER */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F2942]">Thêm nhân sự mới</h2>
            <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Họ và tên *</label>
                <input
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Email *</label>
                <input
                  type="email"
                  required
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Mật khẩu *</label>
                <input
                  required
                  value={uPass}
                  onChange={(e) => setUPass(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Chức danh (Hồ sơ học tập)</label>
                  <select
                    value={uJobRole}
                    onChange={(e) => setUJobRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  >
                    {JOB_ROLES.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Vai trò hệ thống</label>
                  <select
                    value={uRole}
                    onChange={(e) => setURole(e.target.value as "LEARNER" | "ADMIN")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  >
                    <option value="LEARNER">LEARNER (Học viên)</option>
                    <option value="ADMIN">ADMIN (Quản trị)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Phòng ban / Kênh</label>
                <input
                  value={uDept}
                  onChange={(e) => setUDept(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              {uError && <p className="text-xs font-medium text-rose-600">{uError}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E]"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT USER */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F2942]">Cập nhật tài khoản: {editingUser.email}</h2>
            <form onSubmit={handleUpdateUser} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Họ và tên</label>
                <input
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Chức danh (Hồ sơ học tập)</label>
                  <select
                    value={editingUser.jobRole}
                    onChange={(e) => setEditingUser({ ...editingUser, jobRole: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                  >
                    {JOB_ROLES.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Vai trò hệ thống</label>
                  <select
                    value={editingUser.role}
                    disabled={editingUser.id === currentUserId}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, role: e.target.value as "LEARNER" | "ADMIN" })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2] disabled:bg-slate-100"
                  >
                    <option value="LEARNER">LEARNER (Học viên)</option>
                    <option value="ADMIN">ADMIN (Quản trị)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Phòng ban / Kênh</label>
                <input
                  value={editingUser.department}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Mật khẩu mới (để trống nếu giữ nguyên)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={editUserPassword}
                  onChange={(e) => setEditUserPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0056D2]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00419E]"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
