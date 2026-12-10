import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
];

async function main() {
  // Clean existing courses/quizzes/progress to seed fresh CJ Foods Vietnam FMCG catalog
  await prisma.quizAttempt.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.course.deleteMany();

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const learnerHash = await bcrypt.hash("Learner123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@cjacademy.local" },
    update: { name: "L&D Manager — CJ Foods VN", department: "Training & Capability" },
    create: {
      name: "L&D Manager — CJ Foods VN",
      email: "admin@cjacademy.local",
      passwordHash: adminHash,
      role: "ADMIN",
      department: "Training & Capability",
    },
  });

  const minh = await prisma.user.upsert({
    where: { email: "minh.nguyen@cjacademy.local" },
    update: { name: "Nguyễn Văn Minh", department: "GT Sales — Miền Nam" },
    create: {
      name: "Nguyễn Văn Minh",
      email: "minh.nguyen@cjacademy.local",
      passwordHash: learnerHash,
      role: "LEARNER",
      department: "GT Sales — Miền Nam",
    },
  });

  const lan = await prisma.user.upsert({
    where: { email: "lan.tran@cjacademy.local" },
    update: { name: "Trần Thị Lan", department: "Key Account (MT)" },
    create: {
      name: "Trần Thị Lan",
      email: "lan.tran@cjacademy.local",
      passwordHash: learnerHash,
      role: "LEARNER",
      department: "Key Account (MT)",
    },
  });

  const hung = await prisma.user.upsert({
    where: { email: "hung.le@cjacademy.local" },
    update: { name: "Lê Quốc Hùng", department: "Area Sales Supervisor" },
    create: {
      name: "Lê Quốc Hùng",
      email: "hung.le@cjacademy.local",
      passwordHash: learnerHash,
      role: "LEARNER",
      department: "Area Sales Supervisor",
    },
  });

  // 1. Quy trình Bán hàng 5 Bước Chuẩn CJ Foods
  const c1 = await prisma.course.create({
    data: {
      title: "Quy trình Bán hàng 5 Bước Chuẩn CJ Foods Việt Nam",
      slug: "quy-trinh-ban-hang-5-buoc-cj-foods",
      category: "Kỹ năng Bán hàng (GT/MT)",
      instructor: "Sales Training Team • CJ Foods VN",
      description:
        "Chuẩn hoá 5 bước viếng thăm điểm bán (Sales Call): Chuẩn bị trước khi vào shop, Kiểm tra tồn kho & Trưng bày, Chào hàng & Xử lý từ chối, Chốt đơn và Chăm sóc sau bán.",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Chuẩn bị & Kiểm tra Điểm bán (Bước 1 - 2)",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Bước 1: Chuẩn bị trước khi vào cửa hàng (Pre-call)",
                  description: "Xem lại lịch sử mua hàng, công nợ, tồn kho và mục tiêu SKU trọng tâm trước khi bước vào điểm bán.",
                  videoUrl: SAMPLE_VIDEOS[0],
                  durationSec: 180,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Checklist_5_Buoc_Ban_Hang_CJFoods.pdf",
                        fileUrl: "/docs/checklist-5-buoc.pdf",
                        fileType: "PDF",
                        fileSize: "1.2 MB",
                      },
                    ],
                  },
                },
                {
                  title: "1.2 Bước 2: Chào hỏi, Kiểm tồn kho & Trưng bày (Stock Check)",
                  description: "Kiểm tra hàng trong tủ mát/tủ đông theo nguyên tắc FIFO, kiểm tra hạn sử dụng và vệ sinh quầy kệ Bibigo/Cầu Tre.",
                  videoUrl: SAMPLE_VIDEOS[1],
                  durationSec: 240,
                  orderIndex: 2,
                },
              ],
            },
          },
          {
            title: "Chương 2: Chào hàng, Xử lý từ chối & Chốt đơn (Bước 3 - 5)",
            orderIndex: 2,
            lessons: {
              create: [
                {
                  title: "2.1 Bước 3 & 4: Trình bày giải pháp & Xử lý từ chối giá/tồn",
                  description: "Kịch bản xử lý 5 câu từ chối phổ biến của chủ tiệm tạp hoá & minimart khi chào SKU mới.",
                  videoUrl: SAMPLE_VIDEOS[2],
                  durationSec: 300,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Kich_Ban_Xu_Ly_Tu_Choi_GT.docx",
                        fileUrl: "/docs/kich-ban-tu-choi.docx",
                        fileType: "DOCX",
                        fileSize: "480 KB",
                      },
                    ],
                  },
                },
                {
                  title: "2.2 Bước 5: Chốt đơn hàng & Xác nhận lịch giao",
                  description: "Kỹ thuật gợi ý tăng số lượng (Upsell/Cross-sell) và ghi nhận thông tin chính xác trên app DMS.",
                  videoUrl: SAMPLE_VIDEOS[3],
                  durationSec: 210,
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
            title: "Bài Test Cuối khoá: Quy trình Bán hàng 5 Bước",
            passScore: 80,
            timeLimitMin: 10,
            questions: {
              create: [
                {
                  content: "Việc đầu tiên nhân viên Sales cần làm ngay trước khi bước vào điểm bán (Bước 1) là gì?",
                  options: [
                    "Vào chào chủ shop ngay rồi hỏi hôm nay lấy gì",
                    "Kiểm tra lịch sử đơn hàng, mục tiêu SKU trọng tâm và chương trình khuyến mãi đang chạy",
                    "Chụp ảnh bảng hiệu cửa hàng",
                    "Gọi điện báo kho xuất hàng trước",
                  ],
                  correctIndex: 1,
                  explanation: "Chuẩn bị kỹ dữ liệu khách hàng giúp cuộc chào hàng đi thẳng vào nhu cầu thực tế của chủ shop.",
                  orderIndex: 1,
                },
                {
                  content: "Khi kiểm tra hàng trong tủ đông/tủ mát (Bước 2), nguyên tắc sắp xếp chuẩn là gì?",
                  options: [
                    "Hàng mới để phía trước cho đẹp",
                    "FIFO — Hàng có hạn sử dụng gần hơn xếp ra ngoài/lên trên để bán trước",
                    "Xếp lẫn lộn các nhãn hàng để tiết kiệm chỗ",
                    "Không cần kiểm tra date nếu khách không hỏi",
                  ],
                  correctIndex: 1,
                  explanation: "Nguyên tắc FIFO (First In, First Out) giúp giảm tối đa rủi ro hàng cận date/hết hạn tại điểm bán.",
                  orderIndex: 2,
                },
                {
                  content: "Khi chủ shop từ chối nhập thêm vì 'hàng cũ bán chậm', Sales nên làm gì?",
                  options: [
                    "Bỏ qua và đi sang điểm bán tiếp theo",
                    "Giảm giá tuỳ ý ngoài chính sách để ép đơn",
                    "Kiểm tra lại vị trí trưng bày, tư vấn chương trình hỗ trợ bán ra (Sell-out) & đề xuất đơn nhỏ thử nghiệm",
                    "Tranh cãi với chủ shop về chất lượng sản phẩm",
                  ],
                  correctIndex: 2,
                  explanation: "Sales chuyên nghiệp giải quyết nguyên nhân gốc rễ (trưng bày khuất, thiếu POSM, thiếu push sell-out) thay vì bỏ cuộc.",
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

  // 2. Quy trình Coaching ABCD
  await prisma.course.create({
    data: {
      title: "Quy trình Coaching Thực địa ABCD cho Giám sát (ASM/SS)",
      slug: "quy-trinh-coaching-abcd-cj-foods",
      category: "Quản lý & Coaching",
      instructor: "Capability Team • CJ Foods VN",
      description:
        "Phương pháp huấn luyện nhân viên bán hàng ngoài thị trường theo mô hình ABCD: Assess (Đánh giá) – Build (Làm mẫu) – Coach (Kèm cặp) – Debrief (Phản hồi & Cam kết).",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Nguyên tắc Coaching & Bước A-B (Assess & Build)",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Phân biệt Ra lệnh vs Coaching thực địa",
                  description: "Tại sao đi thị trường làm thay nhân viên khiến đội ngũ mãi không tự lập.",
                  videoUrl: SAMPLE_VIDEOS[1],
                  durationSec: 210,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Form_Cham_Diem_Coaching_ABCD.xlsx",
                        fileUrl: "/docs/form-coaching-abcd.xlsx",
                        fileType: "XLSX",
                        fileSize: "350 KB",
                      },
                    ],
                  },
                },
                {
                  title: "1.2 Bước A & B: Quan sát thầm lặng & Làm mẫu chuẩn",
                  description: "Cách ASM/SS quan sát 3 điểm bán đầu tiên để tìm đúng 1 kỹ năng cần cải thiện nhất.",
                  videoUrl: SAMPLE_VIDEOS[2],
                  durationSec: 260,
                  orderIndex: 2,
                },
              ],
            },
          },
          {
            title: "Chương 2: Bước C-D (Coach & Debrief) cuối ngày",
            orderIndex: 2,
            lessons: {
              create: [
                {
                  title: "2.1 Kỹ thuật Phản hồi 2 chiều & Chốt Action Plan",
                  description: "Cách đặt câu hỏi gợi mở để nhân viên tự nhận ra điểm mạnh/điểm yếu và cam kết hành động.",
                  videoUrl: SAMPLE_VIDEOS[3],
                  durationSec: 240,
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
            title: "Kiểm tra: Quy trình Coaching ABCD",
            passScore: 80,
            timeLimitMin: 10,
            questions: {
              create: [
                {
                  content: "Trong buổi đi thị trường Coaching, khi nhân viên đang chào hàng bị vấp, Giám sát (SS/ASM) nên làm gì?",
                  options: [
                    "Ngắt lời ngay trước mặt chủ shop để nói thay cho nhanh",
                    "Quan sát ghi nhận, chỉ hỗ trợ khi thực sự cần và góp ý riêng sau khi rời điểm bán",
                    "Phê bình nhân viên ngay tại cửa hàng",
                    "Bỏ về văn phòng",
                  ],
                  correctIndex: 1,
                  explanation: "Giữ uy tín cho nhân viên trước mặt khách hàng và phản hồi riêng tư là nguyên tắc vàng của Coaching.",
                  orderIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 3. Quản lý Lãnh thổ & Tuyến bán hàng
  await prisma.course.create({
    data: {
      title: "Quản lý Lãnh thổ & Tối ưu Tuyến bán hàng (Territory & MCP)",
      slug: "quan-ly-lanh-tho-tuyen-ban-hang",
      category: "Quản lý & Coaching",
      instructor: "RTM & Sales Ops • CJ Foods VN",
      description:
        "Cách phân chia địa bàn, thiết lập tuyến bán hàng chuẩn MCP (Master Call Plan), tăng độ phủ điểm bán (Numeric Distribution) và tối ưu tần suất viếng thăm.",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Thiết lập Bản đồ Phủ & Tuyến MCP",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Phân loại điểm bán (Tier A/B/C) & Tần suất viếng thăm",
                  description: "Cách phân bổ thời gian hợp lý giữa các điểm bán trọng điểm (F4/F2) và điểm bán nhỏ (F1).",
                  videoUrl: SAMPLE_VIDEOS[4],
                  durationSec: 270,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Huong_Dan_Lap_Tuyen_MCP_CJ.pdf",
                        fileUrl: "/docs/huong-dan-mcp.pdf",
                        fileType: "PDF",
                        fileSize: "1.8 MB",
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      quizzes: {
        create: [
          {
            title: "Bài Test: Quản lý Lãnh thổ & MCP",
            passScore: 80,
            timeLimitMin: 10,
            questions: {
              create: [
                {
                  content: "Mục tiêu chính của việc phân loại điểm bán Tier A/B/C theo tuyến MCP là gì?",
                  options: [
                    "Để giảm số lượng cửa hàng phải đi",
                    "Tối ưu thời gian chăm sóc vào nhóm khách hàng tạo doanh số cao và tăng tỷ lệ đặt hàng thành công",
                    "Chỉ để báo cáo cho đủ form",
                    "Không cần đi các điểm nhỏ",
                  ],
                  correctIndex: 1,
                  explanation: "MCP giúp tối ưu nguồn lực Sales đúng nơi, đúng tần suất.",
                  orderIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 4. Hiểu Bộ Sản phẩm CJ Foods Việt Nam
  await prisma.course.create({
    data: {
      title: "Hiểu Bộ Sản phẩm CJ Foods VN (Bibigo • Cầu Tre • Minh Đạt)",
      slug: "hieu-bo-san-pham-cj-foods-viet-nam",
      category: "Kiến thức Sản phẩm",
      instructor: "Brand Marketing • CJ Foods VN",
      description:
        "Nắm vững toàn bộ danh mục sản phẩm chủ lực của CJ Foods tại Việt Nam: Mandu Bibigo, Kimchi, Chả giò Cầu Tre, Xúc xích & Chả lụa, USP nổi bật và điều kiện bảo quản.",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Dòng Hàng Đông Lạnh & Mát (Bibigo & Cầu Tre)",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Bibigo Mandu & Kimchi — Điểm khác biệt tạo doanh số",
                  description: "Hiểu rõ công nghệ vỏ bánh mỏng, nhân thịt chuẩn Hàn Quốc và quy trình lên men Kimchi tự nhiên.",
                  videoUrl: SAMPLE_VIDEOS[0],
                  durationSec: 240,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Catalog_San_Pham_CJFoods_VN_2026.pdf",
                        fileUrl: "/docs/catalog-cjfoods.pdf",
                        fileType: "PDF",
                        fileSize: "4.5 MB",
                      },
                    ],
                  },
                },
                {
                  title: "1.2 Cầu Tre & Hàng Chế biến — Tư vấn cho chủ quán & gia đình",
                  description: "Cách tư vấn combo sản phẩm Cầu Tre cho kênh Horeca, tạp hoá và siêu thị.",
                  videoUrl: SAMPLE_VIDEOS[3],
                  durationSec: 200,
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
            title: "Kiểm tra Kiến thức Sản phẩm CJ Foods VN",
            passScore: 80,
            timeLimitMin: 10,
            questions: {
              create: [
                {
                  content: "Nhiệt độ bảo quản chuẩn đối với dòng sản phẩm đông lạnh Bibigo Mandu và Chả giò Cầu Tre là bao nhiêu?",
                  options: [
                    "0°C đến 5°C (Ngăn mát)",
                    "-18°C trở xuống (Ngăn đông chuẩn)",
                    "Nhiệt độ phòng thoáng mát",
                    "10°C đến 15°C",
                  ],
                  correctIndex: 1,
                  explanation: "Hàng đông lạnh phải luôn giữ ở -18°C trở xuống để đảm bảo kết cấu vỏ bánh và chất lượng nhân.",
                  orderIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 5. Chính sách KPI & Trade Promotion
  await prisma.course.create({
    data: {
      title: "Chính sách KPI, Thưởng Doanh số & Quản lý Trade Promotion",
      slug: "chinh-sach-kpi-thuong-trade-promotion",
      category: "Chính sách & Vận hành",
      instructor: "C&B & Trade Marketing • CJ Foods VN",
      description:
        "Giải thích minh bạch cấu trúc KPI (Sell-in, Sell-out, SKU Focus, Độ phủ), công thức tính thưởng đạt chỉ tiêu và quy định triển khai chương trình khuyến mãi tại điểm bán.",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Cấu trúc KPI & Công thức Tính thưởng",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Cách đọc bảng KPI tháng & Trọng số từng chỉ tiêu",
                  description: "Hiểu rõ tỷ trọng doanh số tổng, độ phủ điểm bán có phát sinh đơn (Active Outlet) và nhóm SKU trọng tâm.",
                  videoUrl: SAMPLE_VIDEOS[2],
                  durationSec: 220,
                  orderIndex: 1,
                  attachments: {
                    create: [
                      {
                        title: "Bang_Mo_Phong_Tinh_Thuong_KPI_2026.xlsx",
                        fileUrl: "/docs/kpi-simulator.xlsx",
                        fileType: "XLSX",
                        fileSize: "190 KB",
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      quizzes: {
        create: [
          {
            title: "Bài Test: Chính sách KPI & Khuyến mãi",
            passScore: 80,
            timeLimitMin: 10,
            questions: {
              create: [
                {
                  content: "Chỉ số Active Outlet (Điểm bán có phát sinh đơn hàng) đo lường điều gì?",
                  options: [
                    "Tổng số tiền khuyến mãi đã chi",
                    "Số lượng điểm bán thực tế có nhập hàng trong kỳ đánh giá",
                    "Số lượng nhân viên nghỉ việc",
                    "Số ngày đi làm trong tháng",
                  ],
                  correctIndex: 1,
                  explanation: "Active Outlet phản ánh độ phủ thực chất của sản phẩm CJ Foods trên địa bàn.",
                  orderIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 6. Trưng bày Điểm bán & POSM
  await prisma.course.create({
    data: {
      title: "Tiêu chuẩn Trưng bày Điểm bán & Quản lý POSM Chuẩn FMCG",
      slug: "tieu-chuan-trung-bay-diem-ban-posm",
      category: "Trade Marketing",
      instructor: "Trade Marketing • CJ Foods VN",
      description:
        "Nguyên tắc trưng bày thu hút ánh nhìn (Eye-level is Buy-level), sắp xếp theo nhóm nhãn hiệu Bibigo/Cầu Tre và giữ gìn hình ảnh thương hiệu tại GT & MT.",
      isPublished: true,
      chapters: {
        create: [
          {
            title: "Chương 1: Nguyên tắc Trưng bày & Bảo trì POSM",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "1.1 Nguyên tắc 'Ngang tầm mắt' & Khối màu thương hiệu",
                  description: "Cách đàm phán vị trí đẹp trong tủ đông/kệ hàng và dán decal/wobbler đúng quy chuẩn.",
                  videoUrl: SAMPLE_VIDEOS[4],
                  durationSec: 190,
                  orderIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  // Seed realistic learner progress & quiz attempts for Tracking Dashboard
  const c1Lessons = c1.chapters.flatMap((ch) => ch.lessons);
  if (c1Lessons.length >= 4) {
    await prisma.lessonProgress.createMany({
      data: [
        { userId: minh.id, lessonId: c1Lessons[0].id, watchedSec: 180, maxWatchedSec: 180, isCompleted: true },
        { userId: minh.id, lessonId: c1Lessons[1].id, watchedSec: 240, maxWatchedSec: 240, isCompleted: true },
        { userId: minh.id, lessonId: c1Lessons[2].id, watchedSec: 160, maxWatchedSec: 160, isCompleted: false },
        { userId: lan.id, lessonId: c1Lessons[0].id, watchedSec: 180, maxWatchedSec: 180, isCompleted: true },
        { userId: lan.id, lessonId: c1Lessons[1].id, watchedSec: 240, maxWatchedSec: 240, isCompleted: true },
        { userId: lan.id, lessonId: c1Lessons[2].id, watchedSec: 300, maxWatchedSec: 300, isCompleted: true },
        { userId: lan.id, lessonId: c1Lessons[3].id, watchedSec: 210, maxWatchedSec: 210, isCompleted: true },
        { userId: hung.id, lessonId: c1Lessons[0].id, watchedSec: 180, maxWatchedSec: 180, isCompleted: true },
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
        answers: [1, 1, 2],
      },
    });
    await prisma.quizAttempt.create({
      data: {
        userId: minh.id,
        quizId: c1.quizzes[0].id,
        score: 67,
        passed: false,
        answers: [1, 0, 2],
      },
    });
  }

  console.log("Seeded 6 CJ Foods Vietnam FMCG courses successfully! Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
