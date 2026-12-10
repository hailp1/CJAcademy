import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("Admin123!", 10);
  const learnerHash = await bcrypt.hash("Learner123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@cjacademy.local" },
    update: {},
    create: {
      name: "Quản trị viên CJ",
      email: "admin@cjacademy.local",
      passwordHash: adminHash,
      role: "ADMIN",
      department: "L&D / Đào tạo",
    },
  });

  const minh = await prisma.user.upsert({
    where: { email: "minh.nguyen@cjacademy.local" },
    update: {},
    create: {
      name: "Nguyễn Văn Minh",
      email: "minh.nguyen@cjacademy.local",
      passwordHash: learnerHash,
      role: "LEARNER",
      department: "Marketing",
    },
  });

  const lan = await prisma.user.upsert({
    where: { email: "lan.tran@cjacademy.local" },
    update: {},
    create: {
      name: "Trần Thị Lan",
      email: "lan.tran@cjacademy.local",
      passwordHash: learnerHash,
      role: "LEARNER",
      department: "Product",
    },
  });

  // Course 1: Phương pháp Nghiên cứu & Tư duy Phản biện
  const existingC1 = await prisma.course.findUnique({ where: { slug: "phuong-phap-nghien-cuu-ung-dung" } });
  if (!existingC1) {
    const c1 = await prisma.course.create({
      data: {
        title: "Phương pháp Nghiên cứu Ứng dụng & Tư duy Dữ liệu",
        slug: "phuong-phap-nghien-cuu-ung-dung",
        description:
          "Khoá học nền tảng dành cho thành viên CJ Academy: cách chọn đề tài thực tế, đặt câu hỏi nghiên cứu cốt lõi, tổng quan tài liệu (Literature Review) và phỏng vấn chuyên gia.",
        category: "Nghiên cứu & Tư duy",
        instructor: "TS. Hải — CJ Academy",
        isPublished: true,
        chapters: {
          create: [
            {
              title: "Chương 1: Đặt vấn đề & Hình thành Đề tài",
              orderIndex: 1,
              lessons: {
                create: [
                  {
                    title: "1.1 Chọn đề tài: Đừng bắt đầu từ 'sao Hoả'",
                    description:
                      "Cách phân biệt đề tài hào nhoáng thiếu thực tế với vấn đề thật sự hiện hữu trong doanh nghiệp và học thuật.",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                    durationSec: 60,
                    orderIndex: 1,
                    attachments: {
                      create: [
                        {
                          title: "Slide Chương 1 — Chọn Đề Tài Chuẩn.pdf",
                          fileUrl: "/docs/chuong-1-chon-de-tai.pdf",
                          fileType: "PDF",
                          fileSize: "1.4 MB",
                        },
                        {
                          title: "Template_Dat_Van_De_CJ.docx",
                          fileUrl: "/docs/template-dat-van-de.docx",
                          fileType: "DOCX",
                          fileSize: "320 KB",
                        },
                      ],
                    },
                  },
                  {
                    title: "1.2 Chuyển lời than của sếp thành Câu hỏi Nghiên cứu",
                    description:
                      "Phân biệt câu hỏi hiện tượng ('Tại sao rớt số?') với câu hỏi nghiên cứu tạo giải pháp ('Yếu tố nào tác động?').",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                    durationSec: 75,
                    orderIndex: 2,
                    attachments: {
                      create: [
                        {
                          title: "CaseStudy_Marketing_HR.pdf",
                          fileUrl: "/docs/case-study-marketing.pdf",
                          fileType: "PDF",
                          fileSize: "890 KB",
                        },
                      ],
                    },
                  },
                ],
              },
            },
            {
              title: "Chương 2: Literature Review & Phỏng vấn Chuyên gia",
              orderIndex: 2,
              lessons: {
                create: [
                  {
                    title: "2.1 Bí kíp đọc tài liệu để tìm Research Gap",
                    description:
                      "Cách đọc tài liệu quốc tế, nhặt mô hình & biến số phù hợp, và xác định khoảng trống nghiên cứu.",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
                    durationSec: 90,
                    orderIndex: 1,
                    attachments: {
                      create: [
                        {
                          title: "Bang_Tong_Hop_Literature_Review.xlsx",
                          fileUrl: "/docs/literature-review-matrix.xlsx",
                          fileType: "XLSX",
                          fileSize: "240 KB",
                        },
                      ],
                    },
                  },
                  {
                    title: "2.2 Nghiên cứu Định tính: Phỏng vấn Chuyên gia",
                    description:
                      "Chuẩn bị bộ câu hỏi phỏng vấn sâu (In-depth Interview) với Trưởng phòng nhân sự & Giám đốc kinh doanh.",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
                    durationSec: 80,
                    orderIndex: 2,
                  },
                ],
              },
            },
          ],
        },
        quizzes: {
          create: [
            {
              title: "Bài kiểm tra Cuối khoá: Phương pháp Nghiên cứu Ứng dụng",
              passScore: 80,
              timeLimitMin: 10,
              questions: {
                create: [
                  {
                    content: "Điểm xuất phát tốt nhất của một đề tài nghiên cứu ứng dụng là gì?",
                    options: [
                      "Chọn chủ đề đang hot nhất trên mạng xã hội",
                      "Một vấn đề thật sự hiện hữu, cụ thể trong bối cảnh thực tế",
                      "Đề tài càng vĩ mô như lên vũ trụ càng dễ được duyệt",
                      "Gom tất cả các ngành từ xã hội học đến vũ trụ học vào đặt vấn đề",
                    ],
                    correctIndex: 1,
                    explanation: "Đặt vấn đề chuẩn phải xuất phát từ một bối cảnh cụ thể và vấn đề thật sự tồn tại.",
                    orderIndex: 1,
                  },
                  {
                    content: "Khi chủ doanh nghiệp hỏi 'Tại sao nhân sự nghỉ nhiều quá?', nhà nghiên cứu cần chuyển thành câu hỏi nào?",
                    options: [
                      "Lặp lại nguyên văn câu hỏi 'Tại sao?' trong báo cáo",
                      "Yếu tố nào tác động đến quyết định nghỉ việc và làm sao giữ chân nhân lực?",
                      "Doanh nghiệp đối thủ có bị giống vậy không?",
                      "Lương trung bình thị trường năm nay là bao nhiêu?",
                    ],
                    correctIndex: 1,
                    explanation: "Câu hỏi nghiên cứu tốt phải hướng đến biến số tác động và giải pháp xử lý cốt lõi.",
                    orderIndex: 2,
                  },
                  {
                    content: "Research Gap (Khoảng trống nghiên cứu) xuất hiện khi nào?",
                    options: [
                      "Khi ta không tìm thấy bất kỳ bài báo nào trên Google",
                      "Khi đọc tài liệu quốc tế và phát hiện điểm chưa phù hợp với bối cảnh thực tế của mình",
                      "Khi chưa phỏng vấn đủ 100 người",
                      "Khi dữ liệu bị thiếu cột trong Excel",
                    ],
                    correctIndex: 1,
                    explanation: "Literature Review giúp nhận ra mô hình hiện tại chưa giải quyết được khía cạnh đặc thù của bối cảnh mới.",
                    orderIndex: 3,
                  },
                ],
              },
            },
          ],
        },
      },
      include: { chapters: { include: { lessons: true } }, quizzes: true },
    });

    // Seed sample progress for Minh & Lan
    const allLessons = c1.chapters.flatMap((ch) => ch.lessons);
    if (allLessons.length >= 3) {
      await prisma.lessonProgress.createMany({
        data: [
          { userId: minh.id, lessonId: allLessons[0].id, watchedSec: 60, maxWatchedSec: 60, isCompleted: true },
          { userId: minh.id, lessonId: allLessons[1].id, watchedSec: 75, maxWatchedSec: 75, isCompleted: true },
          { userId: minh.id, lessonId: allLessons[2].id, watchedSec: 45, maxWatchedSec: 45, isCompleted: false },
          { userId: lan.id, lessonId: allLessons[0].id, watchedSec: 60, maxWatchedSec: 60, isCompleted: true },
          { userId: lan.id, lessonId: allLessons[1].id, watchedSec: 75, maxWatchedSec: 75, isCompleted: true },
          { userId: lan.id, lessonId: allLessons[2].id, watchedSec: 90, maxWatchedSec: 90, isCompleted: true },
          { userId: lan.id, lessonId: allLessons[3].id, watchedSec: 80, maxWatchedSec: 80, isCompleted: true },
        ],
      });
    }
    if (c1.quizzes.length > 0) {
      await prisma.quizAttempt.create({
        data: {
          userId: lan.id,
          quizId: c1.quizzes[0].id,
          score: 100,
          passed: true,
          answers: [1, 1, 1],
        },
      });
    }
  }

  // Course 2: Quy trình Onboarding & Văn hoá CJ Team
  const existingC2 = await prisma.course.findUnique({ where: { slug: "onboarding-quy-trinh-lam-viec-cj" } });
  if (!existingC2) {
    await prisma.course.create({
      data: {
        title: "Onboarding & Quy trình Vận hành Chuẩn CJ Team",
        slug: "onboarding-quy-trinh-lam-viec-cj",
        description:
          "Khoá đào tạo bắt buộc cho thành viên mới: văn hoá giao tiếp, quy trình bàn giao sản phẩm và tiêu chuẩn báo cáo tiến độ hàng tuần.",
        category: "Văn hoá & Vận hành",
        instructor: "Ban Điều Hành CJ",
        isPublished: true,
        chapters: {
          create: [
            {
              title: "Chương 1: Văn hoá & Công cụ làm việc",
              orderIndex: 1,
              lessons: {
                create: [
                  {
                    title: "1.1 Nguyên tắc giao tiếp & Phản hồi trong team",
                    description: "Cách viết update ngắn gọn, rõ ràng và xử lý blocker kịp thời.",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
                    durationSec: 60,
                    orderIndex: 1,
                  },
                ],
              },
            },
          ],
        },
        quizzes: {
          create: [
            {
              title: "Kiểm tra Onboarding CJ Team",
              passScore: 80,
              timeLimitMin: 10,
              questions: {
                create: [
                  {
                    content: "Khi gặp vấn đề chặn tiến độ (blocker), thành viên nên làm gì?",
                    options: [
                      "Im lặng tự xử lý đến hết tuần",
                      "Báo cáo ngay kèm bối cảnh và phương án đề xuất",
                      "Chờ họp cuối tháng mới nêu",
                      "Chuyển task sang người khác",
                    ],
                    correctIndex: 1,
                    explanation: "Giao tiếp minh bạch và chủ động đề xuất giải pháp giúp cả team hỗ trợ kịp thời.",
                    orderIndex: 1,
                  },
                ],
              },
            },
          ],
        },
      },
    });
  }

  console.log("Seeded CJ Academy DB successfully. Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
