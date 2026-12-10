"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  FileText,
  Video,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";

interface AttachmentItem {
  id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: string;
}

interface LessonItem {
  id: string;
  title: string;
  videoUrl: string;
  durationSec: number;
  attachments: AttachmentItem[];
}

interface ChapterItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface QuestionItem {
  id: string;
  content: string;
  options: string[];
  correctIndex: number;
}

interface QuizItem {
  id: string;
  title: string;
  passScore: number;
  timeLimitMin: number;
  questions: QuestionItem[];
}

export function CourseEditorClient({
  course,
}: {
  course: {
    id: string;
    title: string;
    slug: string;
    category: string;
    chapters: ChapterItem[];
    quizzes: QuizItem[];
  };
}) {
  const router = useRouter();
  const [newChapter, setNewChapter] = useState("");
  const [lessonForm, setLessonForm] = useState<{
    chapterId: string;
    title: string;
    description: string;
    videoUrl: string;
    durationSec: number;
  } | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [attachForm, setAttachForm] = useState<{
    lessonId: string;
    title: string;
    fileUrl: string;
    fileType: string;
    fileSize: string;
  } | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const [quizTitle, setQuizTitle] = useState("");
  const [passScore, setPassScore] = useState(80);
  const [timeLimitMin, setTimeLimitMin] = useState(10);

  const [qForm, setQForm] = useState<{
    quizId: string;
    content: string;
    opt0: string;
    opt1: string;
    opt2: string;
    opt3: string;
    correctIndex: number;
    explanation: string;
  } | null>(null);

  async function addChapter(e: React.FormEvent) {
    e.preventDefault();
    if (!newChapter.trim()) return;
    await fetch("/api/admin/chapters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: course.id, title: newChapter }),
    });
    setNewChapter("");
    router.refresh();
  }

  async function deleteChapter(id: string) {
    await fetch("/api/admin/chapters", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function handleUploadFile(file: File, folder: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (!res.ok) throw new Error("Upload failed");
    return (await res.json()) as { url: string; fileName: string; sizeLabel: string };
  }

  async function saveLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!lessonForm) return;
    await fetch("/api/admin/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lessonForm),
    });
    setLessonForm(null);
    router.refresh();
  }

  async function deleteLesson(id: string) {
    await fetch("/api/admin/lessons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function saveAttachment(e: React.FormEvent) {
    e.preventDefault();
    if (!attachForm) return;
    await fetch("/api/admin/attachments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attachForm),
    });
    setAttachForm(null);
    router.refresh();
  }

  async function deleteAttachment(id: string) {
    await fetch("/api/admin/attachments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function createQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!quizTitle.trim()) return;
    await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_quiz",
        courseId: course.id,
        title: quizTitle,
        passScore,
        timeLimitMin,
      }),
    });
    setQuizTitle("");
    router.refresh();
  }

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!qForm) return;
    const options = [qForm.opt0, qForm.opt1, qForm.opt2, qForm.opt3].filter((o) => o.trim());
    await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_question",
        quizId: qForm.quizId,
        content: qForm.content,
        options,
        correctIndex: qForm.correctIndex,
        explanation: qForm.explanation,
      }),
    });
    setQForm(null);
    router.refresh();
  }

  async function deleteQuestion(questionId: string) {
    await fetch("/api/admin/quizzes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId }),
    });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Dashboard Admin
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F2942]">
            Biên tập Khoá học: {course.title}
          </h1>
          <p className="text-xs text-slate-500">
            Upload video MP4, đính kèm tài liệu PDF/Excel và quản lý ngân hàng câu hỏi kiểm tra.
          </p>
        </div>
        <Link
          href={`/courses/${course.slug}/learn`}
          className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white hover:bg-[#00419E]"
        >
          Xem thử giao diện Học viên
        </Link>
      </div>

      {/* Chapters & Lessons */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#0F2942]">1. Cấu trúc Chương, Clip Video &amp; Tài liệu</h2>

        <form onSubmit={addChapter} className="mt-4 flex gap-2">
          <input
            value={newChapter}
            onChange={(e) => setNewChapter(e.target.value)}
            placeholder="Tên chương mới (VD: Chương 3: Kỹ năng Chốt đơn Nâng cao)"
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#0056D2]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-bold text-white hover:bg-[#173B5E]"
          >
            <Plus className="h-4 w-4" /> Thêm Chương
          </button>
        </form>

        <div className="mt-5 space-y-4">
          {course.chapters.map((ch) => (
            <div key={ch.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F2942]">{ch.title}</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setLessonForm({
                        chapterId: ch.id,
                        title: "",
                        description: "",
                        videoUrl: "",
                        durationSec: 120,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-[#0056D2] px-3 py-1 text-xs font-semibold text-white hover:bg-[#00419E]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Thêm Clip
                  </button>
                  <button
                    onClick={() => deleteChapter(ch.id)}
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Xoá chương"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {ch.lessons.map((l) => (
                  <div key={l.id} className="rounded-lg border border-slate-200 bg-white p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <Video className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{l.title}</div>
                          <div className="text-[11px] text-slate-500">
                            {Math.round(l.durationSec / 60)} phút • {l.videoUrl}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setAttachForm({
                              lessonId: l.id,
                              title: "",
                              fileUrl: "",
                              fileType: "PDF",
                              fileSize: "",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-[#0F2942] hover:bg-slate-50"
                        >
                          <Upload className="h-3 w-3" /> Đính kèm Tài liệu
                        </button>
                        <button
                          onClick={() => deleteLesson(l.id)}
                          className="rounded p-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {l.attachments.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                        {l.attachments.map((att) => (
                          <span
                            key={att.id}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                          >
                            <FileText className="h-3 w-3 text-amber-600" />
                            {att.title} ({att.fileType})
                            <button
                              onClick={() => deleteAttachment(att.id)}
                              className="ml-1 text-rose-500 hover:text-rose-700"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quizzes & Question Bank */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#0F2942]">2. Bài Kiểm tra &amp; Ngân hàng Câu hỏi</h2>

        {course.quizzes.length === 0 && (
          <form onSubmit={createQuiz} className="mt-4 flex flex-wrap gap-2">
            <input
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              placeholder="Tên bài kiểm tra cuối khoá..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              value={passScore}
              onChange={(e) => setPassScore(Number(e.target.value))}
              className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              title="Điểm đạt (%)"
            />
            <input
              type="number"
              value={timeLimitMin}
              onChange={(e) => setTimeLimitMin(Number(e.target.value))}
              className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              title="Thời gian (phút)"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white"
            >
              Tạo Bài Test
            </button>
          </form>
        )}

        <div className="mt-4 space-y-4">
          {course.quizzes.map((qz) => (
            <div key={qz.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#0F2942]">{qz.title}</h3>
                  <p className="text-xs text-slate-600">
                    Đạt từ {qz.passScore}% • Thời gian làm bài: {qz.timeLimitMin} phút • {qz.questions.length} câu hỏi
                  </p>
                </div>
                <button
                  onClick={() =>
                    setQForm({
                      quizId: qz.id,
                      content: "",
                      opt0: "",
                      opt1: "",
                      opt2: "",
                      opt3: "",
                      correctIndex: 0,
                      explanation: "",
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm Câu hỏi
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {qz.questions.map((q, idx) => (
                  <div key={q.id} className="flex items-start justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942]">
                        <HelpCircle className="h-3.5 w-3.5 text-amber-600" />
                        Câu {idx + 1}: {q.content}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-2 pl-5 text-[11px] text-slate-600">
                        {q.options.map((opt, oIdx) => (
                          <span
                            key={oIdx}
                            className={oIdx === q.correctIndex ? "font-bold text-emerald-700 inline-flex items-center gap-0.5" : ""}
                          >
                            {oIdx === q.correctIndex && <CheckCircle2 className="h-3 w-3" />}
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Lesson Modal (with real MP4 upload) */}
      {lessonForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F2942]">Thêm Clip Đào tạo mới</h3>
            <form onSubmit={saveLesson} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tiêu đề clip</label>
                <input
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Upload file Video (MP4/WebM)</label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingVideo(true);
                    try {
                      const res = await handleUploadFile(f, "videos");
                      setLessonForm((prev) => (prev ? { ...prev, videoUrl: res.url } : null));
                    } finally {
                      setUploadingVideo(false);
                    }
                  }}
                  className="w-full text-xs"
                />
                {uploadingVideo && <p className="mt-1 text-xs text-[#0056D2]">Đang tải video lên server...</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Hoặc nhập URL Video</label>
                <input
                  required
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  placeholder="/api/media/videos/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Thời lượng (giây)</label>
                <input
                  type="number"
                  value={lessonForm.durationSec}
                  onChange={(e) => setLessonForm({ ...lessonForm, durationSec: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setLessonForm(null)} className="rounded-lg border px-4 py-2 text-xs font-semibold">
                  Huỷ
                </button>
                <button type="submit" disabled={uploadingVideo} className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white">
                  Lưu bài giảng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Attachment Modal (with real PDF/DOCX/XLSX upload) */}
      {attachForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F2942]">Upload Tài liệu Đính kèm</h3>
            <form onSubmit={saveAttachment} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Chọn file (PDF, DOCX, XLSX, PPTX)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingDoc(true);
                    try {
                      const res = await handleUploadFile(f, "docs");
                      const ext = f.name.split(".").pop()?.toUpperCase() || "PDF";
                      setAttachForm((prev) =>
                        prev
                          ? {
                              ...prev,
                              title: prev.title || f.name,
                              fileUrl: res.url,
                              fileType: ext,
                              fileSize: res.sizeLabel,
                            }
                          : null
                      );
                    } finally {
                      setUploadingDoc(false);
                    }
                  }}
                  className="w-full text-xs"
                />
                {uploadingDoc && <p className="mt-1 text-xs text-[#0056D2]">Đang tải tài liệu lên...</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tên hiển thị tài liệu</label>
                <input
                  required
                  value={attachForm.title}
                  onChange={(e) => setAttachForm({ ...attachForm, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setAttachForm(null)} className="rounded-lg border px-4 py-2 text-xs font-semibold">
                  Huỷ
                </button>
                <button type="submit" disabled={uploadingDoc || !attachForm.fileUrl} className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                  Đính kèm ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Question Modal */}
      {qForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F2942]">Thêm Câu hỏi Trắc nghiệm</h3>
            <form onSubmit={addQuestion} className="mt-4 space-y-3">
              <textarea
                required
                rows={2}
                placeholder="Nội dung câu hỏi..."
                value={qForm.content}
                onChange={(e) => setQForm({ ...qForm, content: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct"
                    checked={qForm.correctIndex === idx}
                    onChange={() => setQForm({ ...qForm, correctIndex: idx })}
                  />
                  <input
                    required={idx < 2}
                    placeholder={`Đáp án ${idx + 1}`}
                    value={qForm[`opt${idx}` as "opt0" | "opt1" | "opt2" | "opt3"]}
                    onChange={(e) => setQForm({ ...qForm, [`opt${idx}`]: e.target.value })}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
              <input
                placeholder="Giải thích đáp án đúng (tuỳ chọn)"
                value={qForm.explanation}
                onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setQForm(null)} className="rounded-lg border px-4 py-2 text-xs font-semibold">
                  Huỷ
                </button>
                <button type="submit" className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white">
                  Lưu câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
