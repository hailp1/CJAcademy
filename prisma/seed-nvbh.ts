import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const slug = "ngay-ban-hang-thanh-cong-nvbh-cj-foods";

  // Remove existing course with same slug so re-running is idempotent
  await prisma.course.deleteMany({ where: { slug } });

  const course = await prisma.course.create({
    data: {
      title: "Ngày Bán Hàng Thành Công – Chuẩn Thực Thi NVBH CJ Foods Việt Nam",
      slug,
      description:
        "Khóa học chuẩn hóa quy trình làm việc 1 ngày của Nhân viên Bán hàng (NVBH) kênh GT tại CJ Foods Việt Nam: từ họp sáng 07:30 tại NPP, quy tắc ASO >= 70% MCP, thực thi 5 bước bán hàng chuẩn trên DMS (quét QR & chụp ảnh tủ đông, xử lý từ chối) đến tổng kết công nợ và KPI cuối ngày 16:30–17:30.",
      category: "Quy trình Bán hàng & Thực thi Thị trường (GT)",
      instructor: "SE - CJ Foods VN",
      thumbnailUrl: "/api/media/images/nvbh-thumb.jpg",
      isPublished: true,
    },
  });

  // Chapter 1
  const ch1 = await prisma.chapter.create({
    data: {
      courseId: course.id,
      title: "Chương 1: Tổng quan CJ Foods & Kỷ luật Ngày bán hàng tại NPP",
      orderIndex: 1,
    },
  });

  const l11 = await prisma.lesson.create({
    data: {
      chapterId: ch1.id,
      title: "Bài 1.1: Sứ mệnh CJ Foods & Khung thời gian Ngày bán hàng chuẩn",
      description:
        "Hiểu sứ mệnh CJ Group & CJ Foods Việt Nam, nắm vững 3 khung giờ vàng (07:30–08:30 tại NPP, 08:30–16:30 ngoài thị trường, 16:30–17:30 tổng kết) và 5 tiêu chí đánh giá một ngày bán hàng thành công.",
      videoUrl: "/api/media/videos/nvbh-1-1.mp4",
      durationSec: 175,
      orderIndex: 1,
    },
  });

  await prisma.attachment.create({
    data: {
      lessonId: l11.id,
      title: "Sổ tay Lịch trình Ngày Bán Hàng Chuẩn NVBH (PDF)",
      fileUrl: "/api/media/docs/So_Tay_Lich_Trinh_Ngay_NVBH_CJ_Foods.pdf",
      fileType: "PDF",
      fileSize: "190 KB",
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: ch1.id,
      title: "Bài 1.2: Họp sáng 07:30 tại NPP & Bộ 5 công cụ ra thị trường",
      description:
        "Quy trình họp sáng cùng Giám sát (SS), review các chỉ số ASO, SKU/hóa đơn, quy tắc ASO >= 70% MCP trong 2 tuần đầu, mốc check-in cửa hàng đầu tiên trước 09:00 và checklist 5 công cụ (DMS, Bảng giá, CTKM, Hàng mẫu, POSM).",
      videoUrl: "/api/media/videos/nvbh-1-2.mp4",
      durationSec: 95,
      orderIndex: 2,
    },
  });

  // Chapter 2
  const ch2 = await prisma.chapter.create({
    data: {
      courseId: course.id,
      title: "Chương 2: Thực thi 5 Bước Bán Hàng Chuẩn Ngoài Thị Trường (08:30–16:30)",
      orderIndex: 2,
    },
  });

  const l21 = await prisma.lesson.create({
    data: {
      chapterId: ch2.id,
      title: "Bài 2.1: Quy trình 5 Bước Bán Hàng Chuẩn & Thực thi trên DMS",
      description:
        "Thực hành chi tiết 5 bước tại điểm bán GT: chuẩn bị SKU trọng tâm, chào hỏi, vệ sinh tủ 2 phút & kiểm tồn DMS (bắt buộc quét QR code + chụp ảnh trưng bày tủ đông), trình bày đơn hàng & xử lý từ chối, check-out DMS đúng vị trí và case study kiên trì chinh phục khách hàng khó tính.",
      videoUrl: "/api/media/videos/nvbh-2-1.mp4",
      durationSec: 250,
      orderIndex: 1,
    },
  });

  await prisma.attachment.create({
    data: {
      lessonId: l21.id,
      title: "Checklist 5 Bước Bán Hàng Chuẩn, QR Tủ Đông & Xử Lý Từ Chối (PDF)",
      fileUrl: "/api/media/docs/Checklist_5_Buoc_Ban_Hang_DMS_CJ_Foods.pdf",
      fileType: "PDF",
      fileSize: "210 KB",
    },
  });

  // Chapter 3
  const ch3 = await prisma.chapter.create({
    data: {
      courseId: course.id,
      title: "Chương 3: Tổng kết Cuối Ngày tại NPP (16:30–17:30) & Đánh giá Năng lực",
      orderIndex: 3,
    },
  });

  const l31 = await prisma.lesson.create({
    data: {
      chapterId: ch3.id,
      title: "Bài 3.1: Quy trình Tổng kết Ngày 16:30–17:30 & Bàn giao KPI",
      description:
        "Tổng kết kết quả thực tế cuối ngày (tỷ lệ viếng thăm 30/30, đơn hàng, doanh số), đối chiếu tiền hàng/công nợ với NPP, kiểm tra giao hàng, họp rút kinh nghiệm cùng Giám sát (SS) và lập kế hoạch ngày tiếp theo.",
      videoUrl: "/api/media/videos/nvbh-3-1.mp4",
      durationSec: 70,
      orderIndex: 1,
    },
  });

  await prisma.attachment.create({
    data: {
      lessonId: l31.id,
      title: "Mẫu Báo Cáo Cuối Ngày & Công Thức KPI FMCG GT (PDF)",
      fileUrl: "/api/media/docs/Mau_Bao_Cao_Cuoi_Ngay_NVBH_CJ_Foods.pdf",
      fileType: "PDF",
      fileSize: "195 KB",
    },
  });

  // Final Course Quiz (8 questions, 10 minutes, 80% passScore)
  const quiz = await prisma.quiz.create({
    data: {
      courseId: course.id,
      title: "Bài Kiểm Tra Cuối Khóa: Chuẩn Thực Thi Ngày Bán Hàng NVBH CJ Foods VN",
      passScore: 80,
      timeLimitMin: 10,
    },
  });

  const questions = [
    {
      content:
        "Theo lịch trình chuẩn của NVBH CJ Foods Việt Nam, khung giờ họp sáng tại NPP và mốc giờ trễ nhất phải check-in cửa hàng đầu tiên là khi nào?",
      options: [
        "Họp sáng 07:00–08:00 tại NPP; check-in cửa hàng đầu tiên trước 08:30",
        "Họp sáng 07:30–08:30 tại NPP; check-in cửa hàng đầu tiên không trễ hơn 09:00",
        "Họp sáng 08:00–09:00 tại NPP; check-in cửa hàng đầu tiên trước 09:30",
        "Không cố định giờ họp, chỉ cần đủ 30 cửa hàng trong ngày",
      ],
      correctIndex: 1,
      explanation:
        "NVBH họp sáng 07:30–08:30 tại NPP cùng Giám sát (SS) và bắt buộc check-in cửa hàng đầu tiên không trễ hơn 09:00 sáng.",
    },
    {
      content:
        "Trong 2 tuần đầu tiên của tháng, chỉ số độ phủ ASO (Active Selling Outlets) bắt buộc phải đạt tối thiểu bao nhiêu % MCP?",
      options: ["50% MCP", "60% MCP", "70% MCP", "85% MCP"],
      correctIndex: 2,
      explanation:
        "Quy tắc bắt buộc trong video đào tạo: ASO phải đạt tối thiểu 70% MCP trong 2 tuần đầu tiên.",
    },
    {
      content:
        "Bộ 5 công cụ NVBH bắt buộc phải kiểm tra đầy đủ trước khi rời NPP ra thị trường gồm những gì?",
      options: [
        "Điện thoại (app DMS), Bảng giá sản phẩm, CTKM, Hàng mẫu, POSM",
        "Điện thoại, Máy in hóa đơn, Xe đẩy hàng, Đồng phục, Thùng đá",
        "Laptop, Hợp đồng đại lý, Catalogue, Quà Tết, Biên bản thu hồi nợ",
        "Điện thoại, Sổ tay ghi chép, Bút bi, Bảng giá, Hóa đơn đỏ",
      ],
      correctIndex: 0,
      explanation:
        "5 công cụ chuẩn gồm: Điện thoại cài app DMS, Bảng giá sản phẩm, Chương trình khuyến mãi (CTKM), Hàng mẫu và POSM.",
    },
    {
      content:
        "Trong quy trình 5 Bước bán hàng chuẩn tại điểm bán, bước nào thực hiện việc vệ sinh tủ/kệ (2 phút), nhập tồn kho thực tế lên DMS và trưng bày theo nguyên tắc Dễ thấy – Dễ lấy – Dễ mua?",
      options: [
        "Bước 1: Mở đầu cuộc bán hàng",
        "Bước 2: Thăm viếng và chào hỏi",
        "Bước 3: Kiểm tồn và trưng bày",
        "Bước 4: Trình bày bán hàng",
      ],
      correctIndex: 2,
      explanation:
        "Bước 3 (Kiểm tồn & Trưng bày) bao gồm vệ sinh tủ, kiểm đếm tồn kho thực tế từng SKU trên DMS và sắp xếp trưng bày chuẩn.",
    },
    {
      content:
        "Đối với cửa hàng có trang bị tủ đông CJ, thao tác bắt buộc của NVBH tại Bước 3 trên ứng dụng DMS là gì?",
      options: [
        "Chỉ cần đếm số lượng gói Mandu còn trong tủ",
        "Quét mã QR code tủ đông và chụp hình trưng bày tủ đông",
        "Gọi điện báo Giám sát (SS) xác nhận tủ đang hoạt động",
        "Dán thêm tem giá mới lên mặt kính tủ đông",
      ],
      correctIndex: 1,
      explanation:
        "Với khách hàng có tủ đông, NVBH bắt buộc quét QR code và chụp hình trưng bày tủ đông trực tiếp trên DMS.",
    },
    {
      content:
        "Khi chủ cửa hàng từ chối đơn hàng đề xuất vì cho rằng 'lấy hơi nhiều', cách xử lý chuẩn của NVBH CJ Foods là gì?",
      options: [
        "Cắt giảm một nửa đơn hàng ngay lập tức để lấy lòng chủ tiệm",
        "Bỏ qua cửa hàng đó và chuyển sang điểm bán tiếp theo trên tuyến",
        "Phân tích tồn kho & tốc độ bán thực tế của từng SKU, nhấn mạnh chiết khấu/lợi nhuận từ CTKM và tư vấn thêm SKU tiềm năng",
        "Đề nghị ký gửi hàng hóa không cần thanh toán",
      ],
      correctIndex: 2,
      explanation:
        "NVBH dùng số liệu tồn kho thực tế để chứng minh tốc độ bán nhanh, giới thiệu lợi ích CTKM/trưng bày và tư vấn thêm SKU phù hợp.",
    },
    {
      content:
        "Ở Bước 5 (Kết thúc bán hàng), thao tác nào trên app DMS giúp đảm bảo tính tuân thủ tuyến (GPS Compliance) và dữ liệu chính xác?",
      options: [
        "Về đến nhà mới tổng hợp nhập toàn bộ đơn hàng trong ngày",
        "Nhập đơn hàng lên DMS ngay tại cửa hàng và thực hiện check-out đúng vị trí",
        "Nhờ chủ cửa hàng tự đặt đơn qua tin nhắn cuối tuần",
        "Chỉ cần chụp ảnh mặt tiền cửa hàng rồi rời đi",
      ],
      correctIndex: 1,
      explanation:
        "4 lưu ý ở Bước 5 bắt đầu bằng việc nhập đơn lên DMS ngay tại cửa hàng và check-out đúng vị trí.",
    },
    {
      content:
        "Trong khung giờ 16:30–17:30 cuối ngày tại NPP, NVBH cần hoàn tất những đầu việc nào?",
      options: [
        "Chỉ cần gửi ảnh chụp màn hình DMS vào nhóm chat rồi ra về",
        "Tổng kết KPI ngày, đối chiếu tiền hàng/công nợ, kiểm tra giao hàng, họp cùng Giám sát (SS) và lên kế hoạch ngày mai",
        "Đi giao hàng thay cho bộ phận kho vận của NPP",
        "Kiểm kê lại toàn bộ kho tổng của Nhà phân phối",
      ],
      correctIndex: 1,
      explanation:
        "Khung 16:30–17:30 tại NPP gồm: tổng kết ngày, thanh toán tiền hàng/công nợ, kiểm tra giao hàng, báo cáo khó khăn/KPI với SS và lên kế hoạch ngày mai.",
    },
  ];

  for (let i = 0; i < questions.length; i++) {
    await prisma.question.create({
      data: {
        quizId: quiz.id,
        content: questions[i].content,
        options: questions[i].options,
        correctIndex: questions[i].correctIndex,
        explanation: questions[i].explanation,
        orderIndex: i + 1,
      },
    });
  }

  console.log("Seeded CJ NVBH Course successfully:", course.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
