"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Layers,
  Target,
  TrendingUp,
} from "lucide-react";

export interface SlideData {
  tag: string;
  frameworkRef?: string;
  title: string;
  subtitle: string;
  bullets?: string[];
  formulaBox?: { label: string; formula: string; benchmark: string };
  table?: { headers: string[]; rows: string[][] };
  dilemma?: { scenario: string; wrongMove: string; rightMove: string };
  roleActions?: Array<{ role: string; action: string }>;
  callout?: { type: "tip" | "warning"; title: string; text: string };
}

export interface SessionDeck {
  sessionNumber: number;
  sessionTitle: string;
  durationLabel: string;
  slides: SlideData[];
}

function detectSessionNumber(title: string): number {
  const m = title.match(/(?:Buổi|Chương)\s*(\d+)/i) || title.match(/^(\d+)\./);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 8) return n;
  }
  return 1;
}

const TRADE_SLIDE_DECKS: Record<number, SessionDeck> = {
  1: {
    sessionNumber: 1,
    sessionTitle: "Trade Value Chain & Cold-Chain Data Architecture",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "Vietnam FMCG Cold-Chain & General Trade Reality",
        title: "Đặc thù Chuỗi Giá Trị Hàng Lạnh/Mát & Hàng Khô tại Việt Nam",
        subtitle:
          "Tại Việt Nam, kênh GT vẫn chiếm 60–70% tổng dung lượng bán lẻ thực phẩm, nhưng hạ tầng bảo quản lạnh tại NPP tuyến tỉnh là nút thắt lớn nhất quyết định tăng trưởng.",
        bullets: [
          "Khác với hàng khô (Mì Ohya! để nhiệt độ thường 9–12 tháng), nhóm Bibigo Mandu & Chả giò Cầu Tre đòi hỏi chuỗi lạnh -18°C xuyên suốt từ Nhà máy → Xe tải lạnh → Kho NPP → Tủ đông điểm bán.",
          "Chỉ cần 1 lần rã đông rồi cấp đông lại ở kho NPP khi cúp điện mùa nắng nóng, vỏ bánh Mandu bị nứt/dính cục — mất khách hàng vĩnh viễn dù hạn sử dụng (HSD) trên bao bì vẫn còn.",
          "Do đó, dữ liệu Sell-in / Sell-out không chỉ là bài toán doanh số, mà là bài toán kiểm soát tuổi tồn kho (Shelf-life Remaining ≥ 65% khi xuất NPP).",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "Ehrenberg-Bass • Forrester Bullwhip Effect",
        title: "Đo lường Pipeline Distortion & Bullwhip Effect trên DMS",
        subtitle: "Phát hiện sớm hiện tượng 'đẩy hàng ảo' trước khi NPP tắc dòng tiền và ngưng nhập hàng.",
        formulaBox: {
          label: "Stock Days & Pipeline Distortion",
          formula: "Stock Days = (Ending Stock / Avg Daily Sell-out)  |  Distortion % = (Sell-in − Sell-out) / Sell-out",
          benchmark: "Hàng lạnh/mát: 14–21 ngày (tối đa 25 ngày dịp cận Tết) • Hàng khô: 20–28 ngày • Distortion > +15% liên tiếp 2 tháng = Báo động đỏ",
        },
        bullets: [
          "Physical Availability (Byron Sharp): Doanh số bền vững chỉ tăng khi hàng nằm trên kệ/tủ đông điểm bán (Sell-out), không phải nằm trong kho NPP (Sell-in).",
          "Độ trễ dữ liệu (Pipeline Lag): Kênh MT (WinMart, Bách Hóa Xanh) cập nhật ePOS theo ngày nhưng giao hàng qua DC tổng có độ trễ 5–7 ngày so với tồn kho thực tại cửa hàng.",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "Field Reality • Quarter-End Push & Wholesale Leakage",
        title: "3 cơ chế ngầm làm méo mó số liệu Sell-in / Sell-out ngoài thị trường",
        subtitle: "Những điều không bao giờ hiện trên bảng Excel nếu bạn không hiểu cách vận hành thực tế của Sales và NPP.",
        bullets: [
          "1. Quarter-end Push & Hàng gửi (Consignment): Tuần cuối quý, để đạt KPI thưởng, Sales thường thương lượng NPP nhập trước đơn lớn với thỏa thuận miệng 'tháng sau bán chậm sẽ đổi/trả' → Sell-in vọt lên rồi tháng sau rơi tự do.",
          "2. Tràn hàng Đại lý cấp 1 (Cross-channel Leakage): Đại lý bán buôn ôm hàng giá chiết khấu cao ở khu vực có promo rồi bán phá giá sang tỉnh lân cận, làm số Sell-out trên DMS của tỉnh nhận hàng bị 'mù'.",
          "3. Đầu cơ trước đợt tăng giá (Forward Buying): Khi có tin tăng giá nguyên liệu/bao bì, NPP ôm hàng đủ bán 45–60 ngày → gây khan hàng giả tạo ở nhà máy.",
        ],
        callout: {
          type: "warning",
          title: "Dấu hiệu nhận biết ngay trên DMS",
          text: "Nếu tỷ trọng Sell-in 5 ngày cuối tháng chiếm > 40% tổng tháng của NPP nhưng Sell-out 10 ngày đầu tháng sau không tăng tương ứng → 100% là Push ảo.",
        },
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "DMS Diagnostic Matrix • Quý 3",
        title: "Bóc tách Sức khỏe Tồn kho & Rủi ro Cận Date tại 3 Vùng",
        subtitle: "Kết hợp Stock Days với tỷ lệ hàng dưới 50% HSD để ra quyết định điều phối.",
        table: {
          headers: ["Khu vực", "Sell-in / Sell-out", "Distortion", "Stock Days", "Tỷ lệ <50% HSD", "Quyết định Vận hành"],
          rows: [
            ["HCM & ĐNB", "18.5 / 19.2 tỷ", "-3.6%", "15.0 ngày", "1.8%", "Cầu thật khỏe — Ưu tiên slot xe lạnh bổ sung"],
            ["Hà Nội & MB", "14.2 / 11.0 tỷ", "+29.1%", "38.3 ngày", "11.4%", "Khóa Sell-in thêm, dồn ngân sách kích Pull tại điểm bán"],
            ["Mekong", "8.4 / 8.1 tỷ", "+3.7%", "18.2 ngày", "3.1%", "Cân bằng — Chỉ đẩy mạnh nhóm hàng Tết từ tuần 3"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Decision Dilemma",
        title: "Tình huống: NPP Miền Bắc tồn 38 ngày nhưng xin nhập thêm đơn lớn",
        subtitle: "Xử lý xung đột mục tiêu ngắn hạn giữa Sales và Trade/Supply Chain.",
        dilemma: {
          scenario:
            "Ngày 26 cuối tháng, ASM Miền Bắc báo chỉ tiêu Sell-in vùng còn thiếu 1.2 tỷ. NPP Bắc Việt đang tồn 38 ngày (trong đó 11% cận date) đề nghị nhập thêm 1.2 tỷ Bibigo Mandu nếu được chiết khấu thêm 5%.",
          wrongMove:
            "Duyệt chiết khấu 5% để chốt đủ KPI Sell-in tháng. Hệ quả: Tháng sau NPP ngừng nhập 6 tuần, 1.5 tỷ hàng cận date phải hủy hoặc bán thanh lý phá giá thị trường.",
          rightMove:
            "Từ chối chiết khấu Sell-in. Chuyển 5% ngân sách đó thành gói Pull Sell-out (tặng kèm tương ớt/nước chấm hoặc hỗ trợ PG cuối tuần ở Top 50 cửa hàng quanh NPP Bắc Việt) để xả nhanh tồn kho về < 20 ngày.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "Action Checklist",
        title: "Ngày mai đi làm bạn cần kiểm tra gì trên DMS / RTM?",
        subtitle: "Phân công rõ trách nhiệm giữa Trade Marketing, ASM và SS.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Thiết lập cảnh báo tự động mỗi thứ Hai cho tất cả NPP có Stock Days > 25 ngày hoặc Distortion > +15%.",
          },
          {
            role: "ASM / RSM",
            action: "Cấm giao đơn mới cho NPP đang có lô hàng < 50% HSD trước khi có kế hoạch xả kho tại điểm bán (Sell-through plan).",
          },
          {
            role: "SS / NVBH",
            action: "Kiểm tra trực tiếp nhiệt độ kho lạnh NPP và nguyên tắc FEFO (First Expired, First Out) khi đi tuyến cùng xe giao hàng.",
          },
        ],
      },
    ],
  },
  2: {
    sessionNumber: 2,
    sessionTitle: "Strategic Category Management (ECR 8-Step & Retailer P&L)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "ECR 8-Step • Modern Trade vs General Trade Reality",
        title: "Bản chất Cuộc chiến Kệ Lạnh: Khi Siêu thị & Tạp hóa nghĩ khác hoàn toàn",
        subtitle:
          "Tại Việt Nam, ngành hàng Thực phẩm đông lạnh (Frozen) có chi phí vận hành cao nhất cho nhà bán lẻ (tiền điện tủ đông 24/7, tỷ lệ hao hụt/hủy hàng cao). Muốn thắng, phải giải bài toán lợi nhuận cho nhà bán lẻ.",
        bullets: [
          "Với chuỗi MT (Bách Hóa Xanh, WinMart+, Co.opmart): Không gian tủ đông cực kỳ đắt đỏ (~1.5–2m chiều ngang/cửa hàng). Buyer không quan tâm 'Brand bạn muốn bán gì', họ quan tâm 'Doanh thu & Lợi nhuận gộp trên mỗi mét tủ đông (Sales & Margin per Linear Meter)'.",
          "Với tiệm GT (Tạp hóa): Chủ tiệm thường dùng chung 1 tủ đông cho cả kem, xúc xích, cá viên, chả giò. Sản phẩm quay vòng chậm hơn 2 tuần sẽ bị chủ tiệm tự ý rút điện ban đêm hoặc đẩy xuống đáy tủ.",
          "Quy trình ECR 8-Step (Category Definition → Role → Assessment → Scorecard → Strategy → Tactics → Implementation → Review) giúp CJ đóng vai trò 'Category Advisor' thuyết phục chuỗi MT mở rộng không gian tủ đông.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "Shopper Decision Tree (SDT) • GE 3×2 & Fair Share Index",
        title: "Shopper Decision Tree (SDT) & Fair Share Index (FSI)",
        subtitle: "Sắp xếp danh mục theo đúng thứ tự ra quyết định trong đầu người Việt, không theo mã kế toán nội bộ.",
        formulaBox: {
          label: "Fair Share Index (FSI) & Category Margin Pool",
          formula: "FSI = (Brand Share trong Kênh/Chuỗi ÷ Brand Share toàn thị trường) × 100",
          benchmark: "FSI < 85: Khoảng trống cơ hội rõ rệt (Under-indexed) • FSI > 115: Thế mạnh áp đảo • GE Score ≥ 3.7: Invest to Grow",
        },
        bullets: [
          "SDT người Việt mua đồ đông lạnh: (1) Dịp ăn (Bữa cơm gia đình vs Ăn vặt tối vs Tiệc cuối tuần) → (2) Loại món (Mandu/Há cảo vs Chả giò vs Viên thả lẩu) → (3) Thương hiệu (Bibigo/Cầu Tre) → (4) Giá gói (ngưỡng tâm lý 35k–55k/gói).",
          "Phân vai ngành hàng (Category Role) cho Buyer: Bibigo Mandu = Destination (kéo traffic giới trẻ/gia đình trẻ); Kimchi = Routine (tạo tần suất mua lặp lại hàng tuần); Chả giò Cầu Tre = Seasonal (bùng nổ dịp Tết/Giỗ).",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "MT Back-Margin & GT Freezer Economics",
        title: "Tại sao đề xuất mở rộng danh mục hay bị Buyer MT từ chối?",
        subtitle: "Hiểu cấu trúc lợi nhuận thực tế (Front Margin + Back Margin) của chuỗi siêu thị Việt Nam.",
        bullets: [
          "1. Bẫy Front-Margin thấp: Nhiều chuỗi bán lẻ hiện đại kiếm lời chính từ Back-margin (chiết khấu thương mại, phí hỗ trợ mở cửa hàng mới, phí trưng bày đầu kệ, rebate doanh số). Nếu chỉ tính giá bán lẻ trừ giá nhập, bạn đang thương lượng sai trọng tâm.",
          "2. Hiệu ứng Cannibalization với Nhãn hàng riêng (Private Label): WinMart, Bách Hóa Xanh, Co.op đều đẩy mạnh hàng nhãn riêng giá rẻ (chả giò, cá viên). Muốn họ giữ hàng CJ, phải chứng minh Bibigo mang lại 'Basket Size' (giá trị giỏ hàng) cao hơn và thu hút tệp khách hàng thu nhập trung-khá.",
          "3. Tốc độ quay vòng ngày (ROS): Ở cửa hàng tiện lợi (Circle K, GS25, FamilyMart), diện tích tủ đông chỉ chứa được tối đa 6–8 mặt hàng — bất kỳ SKU nào bán < 1 gói/ngày/CH sẽ bị cắt mã (Delist) ngay sau 60 ngày.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "Portfolio Allocation & FSI Diagnostic",
        title: "Ma trận Đầu tư 4 Ngành hàng CJ theo GE 3×2 & Fair Share Index",
        subtitle: "Chuyển ngân sách từ nơi đã bão hòa sang kênh đang có FSI thấp.",
        table: {
          headers: ["Ngành hàng (Brand)", "Category Role", "GE Score", "FSI Kênh GT vs MT", "Chiến lược Thương mại"],
          rows: [
            ["Mandu (Bibigo)", "Destination", "4.5 / 4.4", "MT=124 | GT=68", "Dồn lực tủ đông chuyên dụng & sampling cho GT thành thị"],
            ["Kimchi (Bibigo)", "Routine", "4.2 / 4.6", "MT=118 | GT=74", "Bảo vệ mặt kệ ngang tầm mắt MT; ra gói nhỏ 150g giá 22k cho GT"],
            ["Chả giò (Cầu Tre)", "Seasonal", "3.6 / 3.8", "MT=92 | GT=108", "Giữ ổn định, dồn 60% ngân sách trưng bày vào 8 tuần trước Tết"],
            ["Mì gói (Ohya!)", "Convenience", "4.0 / 2.6", "MT=85 | GT=54", "Mở rộng độ phủ GT bằng gói dùng thử + trưng bày quầy tính tiền"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "KAM & Category Advisor Dilemma",
        title: "Tình huống: Buyer siêu thị đòi cắt 2 SKU Cầu Tre vì 'bán chậm hơn hàng nhãn riêng'",
        subtitle: "Cách dùng dữ liệu Shopper & Basket Analysis để giữ mã hàng.",
        dilemma: {
          scenario:
            "Buyer chuỗi MT báo muốn delist Chả giò Rế Cầu Tre 400g để nhường chỗ cho Chả giò nhãn riêng giá rẻ hơn 25%, vì sản lượng gói bán ra của nhãn riêng cao hơn.",
          wrongMove:
            "Xin giảm giá 15% để cạnh tranh trực tiếp với hàng nhãn riêng — vừa mất biên lợi nhuận, vừa không thắng nổi giá vốn của siêu thị.",
          rightMove:
            "Trình bày dữ liệu Basket Value & Gross Profit Dollars: Chứng minh 1 khách mua Chả giò Cầu Tre mang lại lợi nhuận gộp tuyệt đối (VND/gói) cao hơn 35% và thường mua kèm rau sống, bún, nước chấm (tổng giỏ hàng cao hơn 2.1x) — đề xuất giữ Cầu Tre ở phân khúc Premium & dùng promo mua kèm cuối tuần.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "ECR Execution",
        title: "Ứng dụng Category Management vào công việc hàng tuần",
        subtitle: "Chuyển từ tư duy 'bán mọi thứ cho mọi nơi' sang 'đúng vai trò, đúng kênh'.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Xây dựng Category Story Deck (không quá 8 slide) chứng minh CJ giúp tăng tổng doanh thu ngành hàng của chuỗi MT, cập nhật mỗi quý.",
          },
          {
            role: "KAM (Kênh MT)",
            action: "Đàm phán không gian tủ đông dựa trên GMROII & Profit per Meter thay vì chỉ xin giảm phí listing.",
          },
          {
            role: "ASM (Kênh GT)",
            action: "Kiểm tra FSI từng tỉnh; tỉnh nào FSI < 75 thì tập trung mở điểm bán có tủ đông chuẩn thay vì rải đều.",
          },
        ],
      },
    ],
  },
  3: {
    sessionNumber: 3,
    sessionTitle: "Assortment Optimization (CEPs, TURF & Pack-Price Architecture)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "Category Entry Points (CEPs) • Pack-Price Architecture (PPA)",
        title: "Bài toán Sức chứa Tủ đông & Ngưỡng Chi tiêu (Price Point) người Việt",
        subtitle:
          "Ở kênh GT Việt Nam, 75% người nội trợ đi chợ/tạp hóa hằng ngày với ngân sách chi tiêu mỗi lần mua đồ ăn kèm chỉ từ 25,000 – 50,000đ. Đưa gói 500g giá 85,000đ vào tiệm tạp hóa nhỏ là công thức thất bại.",
        bullets: [
          "Pack-Price Architecture (PPA): Phải thiết kế thang giá & trọng lượng riêng cho từng kênh. Gói 150g–175g (22k–29k) giúp phá rào cản dùng thử ở GT & CVS; gói 350g–500g (49k–79k) tối ưu cho gia đình đi siêu thị cuối tuần; gói 1kg tối ưu cho Horeca/Quán ăn.",
          "Category Entry Points (CEPs): Người Việt mua Bibigo Mandu cho 3 tình huống chính: (1) Bữa sáng nhanh cho con trước khi đi học, (2) Món nhậu/ăn đêm nhanh cho giới trẻ, (3) Thả lẩu cuối tuần. Mỗi CEP đòi hỏi định vị hương vị & kích cỡ khác nhau.",
          "Luật hiệu suất tủ đông: Một tủ đông GT chuẩn 300L chỉ trưng bày đẹp tối đa 6–8 SKU của một nhà cung cấp. Đưa 15 SKU vào sẽ làm 7 SKU nằm dưới đáy tủ và hết hạn.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "TURF Analysis • GMROII & Velocity",
        title: "Lọc danh mục MSL bằng TURF Analysis & GMROII",
        subtitle: "Tìm tập hợp SKU ít nhất nhưng phủ được nhiều nhu cầu Shopper nhất (tránh ăn thịt nội bộ).",
        formulaBox: {
          label: "Velocity & GMROII",
          formula: "Velocity = Units Sold / Active Outlets  |  GMROII = Gross Margin (VND) / Avg Inventory Cost (VND)",
          benchmark: "MSL Winner: Velocity Top 30% & GMROII ≥ 2.5 • Nếu SKU mới có Incremental Reach < 3% trên TURF → Cắt/Thay thế",
        },
        bullets: [
          "TURF (Total Unduplicated Reach & Frequency): Đo xem khi thêm 1 SKU mới (VD: Mandu Phô mai), có bao nhiêu % khách hàng MỚI bước vào ngành hàng so với việc chỉ chuyển khách từ Mandu Thịt sang (Cannibalization).",
          "Phân tầng Must-Stock-List (MSL): Không bắt mọi cửa hàng nhập cùng một danh sách; chia rõ Core MSL (4 SKU bắt buộc mọi nơi) và Tier-A Expansion (+4 SKU chỉ dành cho cửa hàng doanh số cao).",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "Regional Taste & Shopper Mission",
        title: "3 bẫy chết người khi làm Assortment giữa các vùng Việt Nam",
        subtitle: "Khẩu vị, thu nhập và thói quen dự trữ giữa Hà Nội – TP.HCM – Mekong khác biệt rất lớn.",
        bullets: [
          "1. Áp đặt danh mục Miền Nam ra Miền Bắc: Người tiêu dùng Miền Nam chuộng vị ngọt nhẹ, tiện lợi (Chả giò rế tôm thịt, Mandu bắp/hải sản); Miền Bắc chuộng vị đậm đà truyền thống và nấu lẩu/chiên giòn nhiều hơn vào mùa đông.",
          "2. Nghịch lý 'Gói nhỏ lợi nhuận cao nhưng khó bán ở MT': Ở siêu thị lớn, khách hàng so sánh giá trên mỗi 100g (Unit Price) — gói lớn/value pack bán chạy; nhưng ở tạp hóa GT, khách chỉ nhìn tổng tiền phải rút ví (Out-of-pocket Price) dưới 35,000đ.",
          "3. Bẫy SKU 'Cái tôi của Brand' (Vanity SKUs): Các hương vị giới hạn (Limited Edition) chỉ bán tốt ở thành phố lớn trong 2 tháng đầu, nhưng nếu để Sales rải xuống tuyến huyện sẽ trở thành hàng tồn chết.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "Tái cấu trúc MSL Tủ đông Kênh GT",
        title: "Cắt giảm SKU đuôi dài để tăng +28% doanh số trên cùng 1 tủ đông",
        subtitle: "Phân tích thực tế 4 SKU tại 100 điểm bán GT có tủ đông CJ.",
        table: {
          headers: ["SKU", "Velocity (Gói/CH/Tháng)", "GMROII", "Incremental Reach (TURF)", "Quyết định MSL"],
          rows: [
            ["Bibigo Mandu Thịt 350g", "50", "3.4", "Anchor (Cốt lõi)", "Core MSL — Cấp 2 facings ngang tầm mắt"],
            ["Bibigo Kimchi 150g/500g", "40", "3.1", "+22% khách mới", "Core MSL — 150g cho GT, 500g cho MT"],
            ["Chả giò Cầu Tre Rế 400g", "25", "2.3", "+14% dịp tiệc/cuối tuần", "Tier A/B MSL — Tăng tồn trước Lễ/Tết"],
            ["Há cảo Mini Gói lớn 1kg", "7", "0.9", "< 2% (Ăn thịt gói 300g)", "Delist khỏi GT — Chuyển sang B2B/Horeca"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "NPD Launch & Assortment Dilemma",
        title: "Tình huống: Công ty ra mắt 3 vị Mandu mới — có nên ép phủ 100% điểm bán GT?",
        subtitle: "Xử lý bài toán xung đột giữa KPI độ phủ NPD và sức khỏe tủ đông.",
        dilemma: {
          scenario:
            "Bộ phận Marketing vừa ra mắt 3 SKU Mandu vị mới (Phô mai, Bò bulgogi, Chay) và yêu cầu đội Sales phủ cả 3 SKU vào 5,000 điểm bán GT trong tháng đầu tiên.",
          wrongMove:
            "Ép NVBH nhồi cả 3 SKU mới vào tất cả tiệm tạp hóa nhỏ. Chủ tiệm phải bớt số lượng nhập của Mandu Thịt (SKU bán chạy nhất) → gây OOS SKU chủ lực, còn SKU mới bán chậm bị cận date.",
          rightMove:
            "Áp dụng phân tầng NPD: Phủ 100% vào kênh MT & CVS thành thị; ở kênh GT chỉ đưa vào Top 20% cửa hàng Tier A có tủ đông lớn. Dùng SKU Mandu Chay tập trung đánh quanh các khu vực gần chùa/chợ vào ngày Mùng 1 & Rằm.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "MSL Governance",
        title: "Checklist tối ưu Assortment hàng quý",
        subtitle: "Giữ danh mục luôn tinh gọn và sinh lời cao nhất.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Chạy phân tích Pareto & GMROII mỗi quý; mạnh dạn đề xuất cắt/chuyển kênh 10–15% SKU đáy bảng.",
          },
          {
            role: "Sales (SS / NVBH)",
            action: "Kiểm tra tuân thủ 100% Core MSL trước khi chào thêm các SKU phụ hoặc SKU mới.",
          },
          {
            role: "KAM",
            action: "Đàm phán giữ đúng Pack-Price Architecture theo từng chuỗi (VD: gói 175g cho WinMart+/GS25, gói 500g–1kg cho Lotte/AEON).",
          },
        ],
      },
    ],
  },
  4: {
    sessionNumber: 4,
    sessionTitle: "Commercial Execution & Perfect Store Science",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "Shopper Attention Science • Distinctive Brand Assets",
        title: "Cuộc chiến 3–7 giây trước Cửa Kính Mờ của Tủ Đông",
        subtitle:
          "Ngành hàng đông lạnh có một bất lợi vật lý cực lớn so với hàng khô: sản phẩm nằm sau lớp kính đóng sương/tuyết và ánh sáng yếu. Nếu bao bì và POSM không đủ nổi bật, Shopper sẽ lướt qua trong 3 giây.",
        bullets: [
          "Distinctive Brand Assets (DBAs — Jenni Romaniuk): Màu xanh lá/vàng đặc trưng của Bibigo và đỏ/vàng của Cầu Tre phải xuất hiện đồng bộ trên Header tủ đông, Decal dán kính và Bảng giá kẹp kệ (Price Strip).",
          "Hiệu ứng 'Cửa kính mở ra đóng vào': Khách hàng ngại đứng mở cửa tủ đông lâu để tìm hàng vì lạnh tay. Những gói hàng nằm ở hàng đầu tiên (Eye-level / Top basket) có tỷ lệ được nhặt cao gấp 2.4 lần hàng nằm ở giỏ dưới.",
          "Quy luật Weekend Spike: Tại Việt Nam, 55–65% lượng mua thực phẩm đông lạnh kênh MT & GT thành thị rơi vào chiều Thứ 6, Thứ 7 và Chủ Nhật. Nếu OOS vào sáng Thứ 7, bạn mất hơn nửa doanh số tuần.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "NielsenIQ Perfect Store • SOVS vs SOM • Phantom Inventory",
        title: "Chấm điểm Perfect Store (PSEI) & Truy vết Phantom Inventory",
        subtitle: "Đo lường thực thi gắn liền với chuyển đổi doanh số thật, không chấm điểm hình thức.",
        formulaBox: {
          label: "Perfect Store Execution Index (PSEI) & Fair Share of Shelf",
          formula: "PSEI = 40%×OSA + 25%×Planogram (Top Basket/Eye-level) + 20%×POSM/DBAs + 15%×Pricing",
          benchmark: "SOVS (Tỷ lệ mặt tủ đông) phải ≥ SOM (Thị phần) • Chuẩn Perfect Store: PSEI ≥ 90% & 0% OOS cuối tuần",
        },
        bullets: [
          "Phantom Inventory (Tồn kho ma): Lỗi phổ biến nhất ở siêu thị MT — hệ thống báo còn 24 gói Mandu (do mất cắp, hỏng bao bì hoặc kẹt trong kho lạnh phía sau chưa châm ra tủ), khiến hệ thống đặt hàng tự động (Auto-replenishment) không lên đơn mới trong suốt 2 tuần.",
          "Shopper OOS Reaction: Theo nghiên cứu hành vi tại Việt Nam, khi món đông lạnh định mua hết hàng, ~45% shopper lấy ngay thương hiệu đối thủ ngay trong cùng tủ đông, ~30% đổi sang món khác → mất trắng doanh số.",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "Field Audit Reality",
        title: "3 chiêu thức 'lách audit' và sai lệch thực thi ngoài điểm bán",
        subtitle: "Những điều ảnh chụp check-in đẹp lung linh trên app nhưng doanh số vẫn không tăng.",
        bullets: [
          "1. Xếp hàng 'mặt tiền' chỉ để chụp ảnh: Nhân viên xếp 3 gói ra sát kính chụp ảnh báo cáo Perfect Store, bên trong rỗng hoặc bị hàng đối thủ chiếm chỗ ngay sau khi nhân viên rời đi.",
          "2. Tủ đông tài trợ bị 'chiếm dụng' (Freezer Hijacking): CJ đầu tư tủ đông cho tiệm GT, nhưng chủ tiệm bỏ đầy thịt cá tươi sống hoặc hàng của đối thủ lên trên che lấp toàn bộ sản phẩm CJ.",
          "3. Giá bán lẻ bị đẩy cao bất thường ở GT hoặc sai bảng giá promo ở MT: Bảng giá dán trên kệ vẫn ghi giá khuyến mãi tuần trước hoặc không có giá, khiến shopper ngại hỏi và bỏ qua.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "Execution Impact on Weekly Velocity",
        title: "Chênh lệch Doanh số gấp 2.5x giữa Cửa hàng Perfect Store và Lỗi Thực thi",
        subtitle: "Dữ liệu đối chiếu 2 nhóm cửa hàng cùng quy mô khu dân cư tại TP.HCM.",
        table: {
          headers: ["Hạng mục Audit", "Nhóm Perfect Store (PSEI ≥ 90%)", "Nhóm Lỗi Thực thi (PSEI < 70%)", "Hệ quả trực tiếp"],
          rows: [
            ["OSA (đặc biệt T6–CN)", "98% (Châm hàng sáng T6)", "62% (OOS Bibigo Mandu 350g)", "Mất toàn bộ sóng mua cuối tuần"],
            ["Vị trí giỏ tủ đông", "Top basket / Ngang tầm mắt (SOVS 42%)", "Đáy tủ / Đóng tuyết (SOVS 15%)", "Giảm 60% khả năng nhìn thấy"],
            ["POSM & Bảng giá", "Rõ giá, sạch sẽ, không che kính", "Rách, thiếu giá, bị dán đè", "Shopper không biết có KM"],
            ["Doanh số/CH/tháng", "4.8 triệu VND", "1.9 triệu VND", "Gấp 2.52 lần doanh số"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Freezer ROI & Execution Dilemma",
        title: "Tình huống: 30% tủ đông CJ tài trợ ở GT đang bị chủ tiệm bỏ lẫn hàng đối thủ",
        subtitle: "Xử lý khéo léo để giữ quan hệ chủ tiệm nhưng vẫn bảo vệ được tài sản thương hiệu.",
        dilemma: {
          scenario:
            "Audit thực địa phát hiện 30% tủ đông có logo Bibigo/Cầu Tre tại tuyến tỉnh đang bị chủ tiệm dùng để trữ hải sản tươi sống và sản phẩm của đối thủ, làm doanh số CJ tụt giảm.",
          wrongMove:
            "Căng thẳng dọa thu hồi tủ ngay lập tức với mọi cửa hàng vi phạm → chủ tiệm tự ái, cắt luôn mã hàng CJ và chuyển sang nhập hoàn toàn của đối thủ.",
          rightMove:
            "Phân loại theo doanh số: Với cửa hàng vẫn đạt ≥ 80% cam kết doanh số tháng, đàm phán chia ngăn bằng vách ngăn mica (giữ 70% diện tích mặt trên cho CJ). Với cửa hàng dưới 50% cam kết liên tiếp 2 tháng dù đã Coach hỗ trợ, kiên quyết luân chuyển tủ sang điểm bán mới tiềm năng hơn.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "Coach ABCD + Execution Loop",
        title: "Quy trình 48 giờ sửa lỗi thực thi ngoài thị trường",
        subtitle: "Gắn dữ liệu ảnh chụp với hành động thực tế của đội ngũ.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Thiết kế POSM chống ẩm/chống đọng sương chuyên dụng cho tủ đông và chuẩn hóa Planogram theo 3 kích cỡ tủ (300L, 500L, 1000L).",
          },
          {
            role: "SS / Coach",
            action: "Khi đi thị trường, kiểm tra 3 điểm đầu tiên: Kính tủ có sạch không? Giỏ trên cùng có đủ Core MSL không? Kho sau có bị Phantom Inventory không?",
          },
          {
            role: "KAM / PG (Kênh MT)",
            action: "Bắt buộc châm đầy kệ (Refill) vào chiều Thứ 5 và sáng Thứ 7 để đón sóng mua cuối tuần.",
          },
        ],
      },
    ],
  },
  5: {
    sessionNumber: 5,
    sessionTitle: "Distribution & Route-to-Market (ACV, PCV & Cost-to-Serve)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "NielsenIQ ND vs ACV vs PCV • Cold-Chain RTM",
        title: "Bài toán Độ phủ Thực chất: Đừng để bị lừa bởi 'Độ phủ số lượng'",
        subtitle:
          "Việt Nam có hàng trăm nghìn tiệm tạp hóa nhỏ, nhưng chi phí giao hàng lạnh (xe tải lạnh, đá khô, nhân sự tuyến) đắt gấp 2–2.5 lần hàng khô. Mở sai điểm bán là đốt lợi nhuận.",
        bullets: [
          "Numeric Distribution (ND%): % số điểm bán có hàng trên tổng Universe. Nếu NVBH mở 100 tiệm tạp hóa hẻm sâu chỉ nhập 1–2 gói/tháng, ND% tăng đẹp nhưng công ty lỗ tiền xăng xe giao hàng.",
          "ACV% (All Commodity Volume / Weighted Distribution): Đo % tổng sức mua bán lẻ của các cửa hàng có bán hàng CJ. Phản ánh bạn có mặt ở những cửa hàng 'ra tiền' hay không.",
          "PCV% (Product Category Volume): Đo % tổng doanh số riêng ngành hàng Thực phẩm đông lạnh mà các điểm bán của bạn đang nắm giữ — thước đo chuẩn xác nhất cho Trade Marketing.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "SPWD & Execution Gap Matrix",
        title: "Chẩn đoán Execution Gap qua ND% – ACV% & SPWD",
        subtitle: "Phân biệt vùng thiếu điểm bán lớn với vùng bị tắc ở điểm bán nhỏ.",
        formulaBox: {
          label: "SPWD (Sales Per Point of Weighted Distribution)",
          formula: "SPWD = Total Brand Sales ÷ ACV%  |  Coverage % = (AO ÷ Universe) × 100",
          benchmark: "Chuẩn khỏe: ACV% ≥ ND% + 15% (đã phủ tốt điểm bán lớn) • Nếu ND% > ACV% + 15%: Đang phủ tràn lan tiệm nhỏ, Cost-to-Serve quá cao",
        },
        bullets: [
          "Tín hiệu cảnh báo SPWD: Khi ACV tăng thêm +10 điểm % nhờ mở rộng kênh mới nhưng SPWD giảm > 15%, nghĩa là sản phẩm mới đưa vào không phù hợp với tệp khách của điểm bán đó.",
          "Rolling AO (90 ngày) vs Monthly AO: Một điểm bán thực sự khỏe phải phát sinh đơn hàng lặp lại tối thiểu 2 lần trong 90 ngày (Repeat Purchase Rate).",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "RTM Cold-chain vs Ambient & Ghost Outlets",
        title: "3 lỗ hổng kinh điển trong quản trị Tuyến bán hàng (RTM) tại Việt Nam",
        subtitle: "Vì sao báo cáo mở mới điểm bán tháng nào cũng vượt KPI nhưng tổng doanh số vùng vẫn đi ngang?",
        bullets: [
          "1. Bẫy 'Ghost Outlets' (Điểm bán ma / Đơn 1 lần): Cuối tháng thiếu KPI mở mới, NVBH nhờ người quen hoặc tiệm nhỏ lấy 1 đơn tối thiểu 200k để ghi nhận AO, tháng sau 70% nhóm này không bao giờ mua lại.",
          "2. Giao chung tuyến Khô và Lạnh không tối ưu: Tiệm tạp hóa nhỏ không có tủ đông chỉ bán được Mì Ohya! và gia vị; ngược lại cửa hàng thực phẩm sạch cần xe lạnh giao Bibigo & Cầu Tre — gộp chung một tiêu chuẩn phủ sẽ làm sai lệch năng lực tuyến.",
          "3. Bỏ rơi khách hàng cũ (Churn Blindness): Chi phí tìm 1 điểm bán mới đắt gấp 4–5 lần giữ 1 điểm bán cũ, nhưng KPI thường chỉ thưởng cho 'Mở mới' mà không phạt khi mất 'Rolling AO'.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "RTM Regional Gap Diagnostic",
        title: "Phân tích Ma trận ND%, ACV% và Cost-to-Serve trên 3 Vùng",
        subtitle: "Mỗi vùng có một cấu trúc khoảng trống phân phối hoàn toàn khác nhau.",
        table: {
          headers: ["Khu vực", "ND %", "ACV %", "SPWD (Tr/%)", "VPO (Tr/Đơn)", "Hành động RTM Chuẩn"],
          rows: [
            ["HCM Nội thành", "75.8%", "88.0%", "66.2", "3.20", "Phủ điểm lớn tốt — Tập trung tăng VPO bằng Cross-sell"],
            ["Miền Trung", "48.0%", "41.0%", "50.9", "2.90", "ACV quá thấp — Dồn lực mở Key GT & chuỗi siêu thị địa phương"],
            ["Đông Nam Bộ", "70.0%", "52.0%", "43.6", "1.80", "ND > ACV (phủ nhiều tiệm nhỏ) — Cắt giảm tần suất tiệm nhỏ, nâng Drop Size"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Cost-to-Serve Dilemma",
        title: "Tình huống: Đội Sales mở thêm 400 tiệm nhỏ nhưng lợi nhuận vùng lại giảm",
        subtitle: "Cân bằng giữa tăng trưởng độ phủ và hiệu quả chi phí vận hành.",
        dilemma: {
          scenario:
            "Quý vừa qua, vùng Đông Nam Bộ mở mới 400 điểm bán GT (tăng ND% từ 55% lên 70%), nhưng ACV% chỉ tăng 3% và chi phí xe lạnh giao hàng tăng vọt 18%, làm âm lợi nhuận vùng.",
          wrongMove:
            "Tiếp tục đặt KPI mở thêm 300 điểm bán nữa ở tuyến xã/huyện xa bằng mọi giá để giữ đà tăng trưởng ND%.",
          rightMove:
            "Tái phân tầng tuyến (Route Re-engineering): Chuyển các tiệm có Drop Size < 500k/đơn sang tần suất F1 (1 lần/tháng) hoặc giao qua đại lý sỉ trung tâm (Sub-D), giải phóng xe lạnh tập trung phục vụ tần suất F4 cho nhóm cửa hàng Tier A/B (ACV cao).",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "RTM Execution",
        title: "Checklist quản trị Độ phủ chất lượng trên RTM",
        subtitle: "Chuyển trọng tâm từ 'bao nhiêu tiệm' sang 'tiệm nào ra tiền'.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Đo lường song song Coverage (AO) và Churn Rate (điểm bán ngưng mua > 60 ngày) trong báo cáo RTM hàng tháng.",
          },
          {
            role: "ASM / RSM",
            action: "Thiết lập ngưỡng đơn hàng tối thiểu (Minimum Order Value - MOV) cho xe giao lạnh để bảo vệ Cost-to-Serve.",
          },
          {
            role: "SS / NVBH",
            action: "Ưu tiên kích hoạt lại (Win-back) nhóm điểm bán Tier A/B vừa ngưng mua trong 45 ngày gần nhất trước khi đi tìm điểm mới.",
          },
        ],
      },
    ],
  },
  6: {
    sessionNumber: 6,
    sessionTitle: "Precision RGM & Trade Promotion ROI (Vietnam GT/MT Mechanics)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "McKinsey Precision RGM • GT vs MT Pass-Through Rate",
        title: "Nghịch lý Khuyến mãi Việt Nam: Hãng mất 15% biên nhưng Người mua không thấy giảm giá",
        subtitle:
          "Theo McKinsey, 50–60% chương trình Trade Promotion trong FMCG bị lỗ. Tại Việt Nam, tỷ lệ thất thoát còn cao hơn vì sự đứt gãy giữa chiết khấu cho điểm bán và giá đến tay người tiêu dùng.",
        bullets: [
          "Pass-through Rate ở kênh GT rất thấp (< 30%): Khi bạn chạy 'Chiết khấu hóa đơn 12% cho chủ tiệm tạp hóa', 70% chủ tiệm sẽ giữ lại 12% đó bỏ túi và vẫn bán cho người tiêu dùng ở nguyên giá cũ! Sản lượng bán ra hầu như không tăng.",
          "Ở kênh MT (Siêu thị): Khuyến mãi giảm giá sâu liên tục tạo ra nhóm 'Promo-hunters' — người tiêu dùng chỉ chờ đến cuối tuần giảm giá mới mua tích trữ vào tủ lạnh gia đình (Pantry Loading), dẫn đến tuần sau doanh số rơi tự do.",
          "Do đó, cơ chế khuyến mãi phải được thiết kế để ép buộc lợi ích chạm tới người tiêu dùng cuối (Consumer Pull) hoặc gắn điều kiện trưng bày/số lượng rõ ràng.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "Baseline Econometric Decomposition • Price Elasticity (PED)",
        title: "Phân rã Baseline, Cannibalization, Post-Promo Dip & Price Elasticity",
        subtitle: "Tính Net-Net ROI thực chất thay vì nhìn doanh số gộp (Gross Uplift).",
        formulaBox: {
          label: "Net Incremental & Price Elasticity (PED)",
          formula: "Net Inc = (Promo − Base) − Cannibalization − Post-Promo Dip  |  PED = %ΔQ / %ΔP",
          benchmark: "Net ROI > 0% mới hòa vốn • Nếu |PED| < 1.0 (cầu ít co giãn, VD: Kimchi gia đình đã quen dùng): Cấm giảm giá trực tiếp, hãy dùng Bundle/Tặng kèm",
        },
        bullets: [
          "Price Waterfall: Phải cộng đủ chi phí chiết khấu hóa đơn, hàng tặng (Free goods tính theo giá vốn + vận chuyển), phí đầu kệ MT (Display fee) và công PG sampling.",
          "Halo Effect (Hiệu ứng lan tỏa): Một chương trình thành công thực sự là khi khuyến mãi Bibigo Mandu kéo theo khách mua thêm Kimchi hoặc Nước chấm mà không cần giảm giá Kimchi.",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "Promo Mechanics & Channel Conflict",
        title: "So sánh hiệu quả thực tế các cơ chế Trade Promo tại Việt Nam",
        subtitle: "Không phải cơ chế nào cũng phù hợp với hàng đông lạnh và hàng khô.",
        bullets: [
          "1. Banded Pack / On-pack Gift (Mua 2 gói Mandu tặng 1 gói nhỏ hoặc chén/túi giữ nhiệt): Pass-through 100% tới tay người mua, không phá giá niêm yết trên thị trường, rất mạnh ở cả MT và GT.",
          "2. Tích lũy doanh số có điều kiện (Conditional Rebate): Chỉ thưởng khi NPP/Cửa hàng đạt đủ 2 điều kiện: Tăng trưởng +15% VÀ duy trì đủ 100% Core MSL (tránh việc NPP chỉ ôm 1 SKU bán chạy nhất).",
          "3. Tránh 'Chênh giá giữa MT và GT': Nếu siêu thị bán giảm giá 25% quá lâu, các chủ tiệm tạp hóa nhỏ và quán ăn vặt sẽ ra thẳng siêu thị gom hàng về bán lại → làm tê liệt hệ thống phân phối NPP GT.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "RGM Post-Evaluation Comparison",
        title: "So sánh P&L: Giảm giá 15% (Lỗ -66% ROI) vs Bundle + Display (+21% ROI)",
        subtitle: "Cùng một mức Baseline 400 triệu VND/tháng trên nhóm sản phẩm CJ.",
        table: {
          headers: ["Chỉ tiêu P&L (Triệu VND)", "CT A: Price-off 15% (GT/MT)", "CT B: Combo 2 Tặng 1 + Display", "Bài học RGM"],
          rows: [
            ["Promo Sales (Gross)", "520 (+30% Gross Lift)", "620 (+55% Gross Lift)", "Combo kích thích mua thêm đơn vị"],
            ["Trừ Cannibalization & Dip", "-45 tr (Tích trữ & ăn thịt)", "-20 tr (Chủ yếu tuyển khách mới)", "Price-off bị Pantry Loading nặng"],
            ["Net Incremental Sales", "75 triệu (thực tăng)", "200 triệu (thực tăng)", "Thực tăng của CT B gấp 2.67x"],
            ["Lợi nhuận gộp tăng thêm (35%)", "26.3 triệu", "70.0 triệu", "CT A không đủ bù chi phí KM"],
            ["Chi phí KM & Net ROI", "Chi phí 78 tr → ROI = -66%", "Chi phí 58 tr → ROI = +21%", "Loại bỏ Price-off, chuẩn hóa Combo"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Promo Approval Dilemma",
        title: "Tình huống: KAM xin duyệt giảm giá sốc 25% cuối tuần tại chuỗi siêu thị lớn",
        subtitle: "Quyết định cân bằng giữa áp lực doanh số của chuỗi MT và biên lợi nhuận công ty.",
        dilemma: {
          scenario:
            "KAM đề xuất tham gia 'Super Weekend' giảm giá 25% cho Bibigo Mandu 350g (biên lợi nhuận gộp 34%) tại một chuỗi MT lớn, kèm phí trưng bày đầu kệ 120 triệu, cam kết tăng doanh số tuần gấp đôi.",
          wrongMove:
            "Duyệt ngay vì thấy doanh số tuần tăng gấp đôi (+100%). Sau khi trừ 25% giảm giá (trên toàn bộ cả Baseline đáng lẽ bán được nguyên giá) + 120tr phí kệ + Post-promo dip 2 tuần sau, chương trình lỗ ròng hơn 200 triệu.",
          rightMove:
            "Đàm phán đổi cơ chế: Chỉ giảm giá nhẹ 10% khi mua Combo 2 gói (Mandu + Kimchi) hoặc tặng quà/sampling tại điểm bán để tăng tỷ lệ dùng thử (Trial) từ khách hàng mới, đồng thời giới hạn ngân sách cố định và đo Net ROI sau 21 ngày.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "Zero-Based Trade Calendar",
        title: "Kỷ luật Pre-Evaluation & Post-Evaluation cho mọi Trade Promo",
        subtitle: "Không có bảng tính ROI dự kiến → Không duyệt ngân sách.",
        roleActions: [
          {
            role: "Trade Marketing",
            action: "Chấm điểm toàn bộ lịch khuyến mãi năm ngoái (ROI Leaderboard); cắt bỏ ít nhất 30% chương trình có ROI âm (Value Destroyers).",
          },
          {
            role: "KAM",
            action: "Kiểm soát chênh lệch giá Promo MT so với giá sỉ GT tối đa không quá 8–10% để chặn đứng hiện tượng gom hàng siêu thị.",
          },
          {
            role: "ASM / SS",
            action: "Giám sát chặt việc trưng bày và quà tặng tại điểm bán GT đảm bảo quà/ưu đãi đến đúng tay Shopper.",
          },
        ],
      },
    ],
  },
  7: {
    sessionNumber: 7,
    sessionTitle: "Performance Decomposition & Variance Bridge (Kantar + DMS)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Ngành Thực phẩm VN",
        frameworkRef: "Kantar Worldpanel + DMS Bridge",
        title: "Phân biệt Suy giảm do 'Thương hiệu yếu' vs 'Thực thi Sales yếu'",
        subtitle:
          "Khi doanh số một vùng giảm -15%, Sales thường đổ lỗi cho 'Thị trường chậm / đối thủ giảm giá', còn Marketing lại đổ lỗi cho 'Sales không đi mở điểm bán'. Phân rã dữ liệu sẽ chấm dứt tranh cãi cảm tính.",
        bullets: [
          "Tách 2 lớp dữ liệu: Lớp Consumer (Kantar Panel: Penetration × Frequency × Volume/Trip) trả lời 'Người tiêu dùng có đang bỏ rơi nhãn hiệu mình không?'. Lớp RTM (DMS: AO × Strike Rate × Drop Size) trả lời 'Hệ thống phân phối có đang đưa hàng tới đúng điểm bán không?'.",
          "Ví dụ thực tế: Nếu Kantar báo Penetration vẫn tăng nhưng DMS báo AO giảm → Marketing đang làm tốt kéo cầu, nhưng đội Sales/NPP đang để đứt gãy độ phủ hoặc OOS.",
          "Ngược lại, nếu AO và OSA đều ≥ 95% nhưng Drop Size & Repeat Purchase giảm → Sản phẩm đang gặp vấn đề về giá bán, khẩu vị hoặc áp lực cạnh tranh trực tiếp trên kệ.",
        ],
      },
      {
        tag: "Slide 2/6 • Mô hình Khoa học & Công thức",
        frameworkRef: "Revenue Variance Bridge (Price – Volume – Mix – Distribution)",
        title: "Mô hình Cầu nối Biến động Doanh số (Revenue Variance Bridge)",
        subtitle: "Quy đổi từng % thay đổi của biến số vận hành thành giá trị tiền (VND) cụ thể.",
        formulaBox: {
          label: "Commercial Revenue Tree & Variance Bridge",
          formula: "ΔRevenue = ΔDistribution (AO) + ΔFrequency (Call Strike) + ΔDrop Size (Mix/Vol) + ΔNet Price",
          benchmark: "Quy tắc Pareto 80/20: Luôn khoanh vùng chính xác 1–2 biến số và Top 10–15 NPP/SKU đóng góp ≥ 70% mức chênh lệch",
        },
        bullets: [
          "Mix Effect (Tác động cơ cấu): Ngay cả khi tổng số gói bán ra không đổi, nếu khách chuyển từ Bibigo Mandu (giá cao) sang Mì gói/hàng giá thấp hơn, doanh thu và biên lợi nhuận vẫn sụt giảm.",
          "Cohort Analysis (Phân tích nhóm điểm bán): Tách doanh số từ Điểm bán cũ (Same-Store Sales Growth - SSSG) và Điểm bán mới mở để biết tăng trưởng có thực chất hay không.",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Thị Trường VN",
        frameworkRef: "Diagnostic Traps",
        title: "3 ảo giác số liệu khi làm Business Review hàng tháng",
        subtitle: "Những con số trung bình (Average) che giấu sự thật ngoài thị trường.",
        bullets: [
          "1. Ảo giác 'Trung bình cộng vùng': Vùng A tăng +20% bù cho Vùng B giảm -20% khiến tổng công ty nhìn vẫn 'phẳng 0%' — nếu không phân rã (Drill-down) theo tỉnh/NPP, bạn sẽ bỏ lỡ cuộc khủng hoảng đang âm ỉ ở Vùng B.",
          "2. Ảo giác 'Same-Store Sales âm nhưng Tổng doanh số tăng': Nhờ mở mới ồ ạt điểm bán, tổng số vẫn tăng +8%, nhưng các cửa hàng cũ lại đang giảm -12% (dấu hiệu mất sức hút hoặc đối thủ đang chiếm tủ đông).",
          "3. Đọc số chưa điều chỉnh ngày bán hàng (Trading Days): Tháng 28 ngày vs 31 ngày hoặc tháng có Tết Âm lịch lệch lịch dương luôn tạo độ lệch ±10–15% nếu không quy về 'Sales per Trading Day'.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Số Liệu CJ Foods VN",
        frameworkRef: "Vùng B Variance Bridge (-840 triệu MoM)",
        title: "Giải mã chính xác Vùng B hụt -840 triệu (-16.8% MoM) do đâu?",
        subtitle: "Đóng góp bằng tiền của từng nhánh trên Cây Logic Doanh thu.",
        table: {
          headers: ["Nhánh phân rã", "Kỳ trước", "Kỳ này", "Thay đổi %", "Đóng góp vào -840tr", "Nguyên nhân gốc thực tế"],
          rows: [
            ["Active Outlets (AO)", "1,000 CH", "980 CH", "-2.0%", "-100 triệu (12%)", "20 CH tạm ngưng (không phải lỗi chính)"],
            ["Frequency (Đơn/tháng)", "2.50 lần", "2.40 lần", "-4.0%", "-196 triệu (23%)", "Tuyến ngoại thành đi chậm lịch 2 ngày"],
            ["Drop Size (Triệu/đơn)", "2.00 tr", "1.77 tr", "-11.5%", "-544 triệu (65%)", "NGUYÊN NHÂN CHÍNH: OOS Mandu 350g & mất đơn gói lớn"],
            ["Tổng Doanh số Vùng B", "5.00 tỷ", "4.16 tỷ", "-16.8%", "-840 triệu (100%)", "Dồn 65% lực xử lý OOS & đẩy Combo tăng Drop Size"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Diagnostic Dilemma",
        title: "Tình huống: Tổng doanh số khu vực đạt 102% Target nhưng Lợi nhuận gộp hụt -8%",
        subtitle: "Nhận diện tác động của Mix Effect khi Sales chạy số lượng bằng SKU biên thấp.",
        dilemma: {
          scenario:
            "Cuối tháng, ASM báo cáo hoàn thành xuất sắc 102% Target doanh thu. Tuy nhiên phòng Tài chính báo biên lợi nhuận gộp vùng giảm từ 35% xuống còn 27% (-8 điểm %).",
          wrongMove:
            "Khen thưởng theo doanh thu thuần mà không kiểm tra cơ cấu sản phẩm (Product Mix) và mức độ sử dụng chiết khấu.",
          rightMove:
            "Dùng Mix-Price Variance Bridge: Phát hiện Sales dồn toàn lực bán hàng khuyến mãi giá rẻ/hàng khô biên thấp để đủ số doanh thu, trong khi các SKU chủ lực biên cao (Bibigo Mandu, Kimchi) lại bị hụt -18% do thiếu hàng. Điều chỉnh lại KPI kết hợp Target Doanh thu + Tỷ trọng Core MSL.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động theo Vai trò",
        frameworkRef: "Decision-Driven Reporting",
        title: "Cấu trúc Báo cáo 3 tầng (Daily – Weekly – Monthly)",
        subtitle: "Đúng thông tin, đúng thời điểm, đúng cấp ra quyết định.",
        roleActions: [
          {
            role: "SS / NVBH (Hằng ngày)",
            action: "Theo dõi Strike Rate, OOS tại Top 20% điểm bán Tier A và danh sách cửa hàng có nguy cơ ngưng mua.",
          },
          {
            role: "Trade / ASM (Hằng tuần)",
            action: "Đọc Variance Bridge theo Top 10 NPP để can thiệp ngay vào biến số (AO, Frequency, hoặc Drop Size) đang giảm > 5%.",
          },
          {
            role: "RSM / Management (MBR)",
            action: "Review Same-Store Sales Growth (SSSG), Product Mix Margin và Net Promo ROI để điều chỉnh ngân sách tháng tới.",
          },
        ],
      },
    ],
  },
  8: {
    sessionNumber: 8,
    sessionTitle: "Executive Data Storytelling (Minto Pyramid & MBR Decisions)",
    durationLabel: "3 giờ • 6 Slide Thực chiến Ngành Thực phẩm VN",
    slides: [
      {
        tag: "Slide 1/6 • Thực tế Phòng họp Ban Giám đốc",
        frameworkRef: "Barbara Minto Pyramid Principle • Cognitive Load",
        title: "Tại sao 80% Slide Báo cáo Trade bị sếp ngắt lời chỉ sau 2 phút?",
        subtitle:
          "Trong buổi họp Monthly Business Review (MBR), Commercial Director và RSM phải nghe báo cáo của nhiều vùng/kênh liên tiếp. Nếu bạn trình bày theo kiểu 'kể lại quá trình bạn phân tích Excel như thế nào', người nghe sẽ mất kiên nhẫn trước khi tới được kết luận.",
        bullets: [
          "Answer-First (Minto Pyramid): Đặt Kết luận & Đề xuất Quyết định (Decision Ask) lên ngay Slide đầu tiên và ngay trên Tiêu đề Slide (Action Title). Dữ liệu chi tiết chỉ là phần chứng minh bên dưới.",
          "Nguyên tắc MECE (Mutually Exclusive, Collectively Exhaustive): Chia vấn đề thành các nhánh không trùng lặp và đủ ý (VD: Doanh số = GT + MT + B2B; hoặc = AO × Frequency × Drop Size).",
          "Khung SCQA: Situation (Bối cảnh chung) → Complication (Rủi ro/Khoảng trống định lượng) → Question (Câu hỏi hành động) → Answer (Đề xuất ngân sách & KPI cam kết).",
        ],
      },
      {
        tag: "Slide 2/6 • Kiến trúc Slide Chuẩn Executive",
        frameworkRef: "Pre-attentive Visual Encoding",
        title: "Công thức 3 phần của 1 Slide Chuẩn McKinsey / RGM",
        subtitle: "Thiết kế để người xem nắm trọn thông điệp chỉ trong 5 giây liếc mắt.",
        formulaBox: {
          label: "Cấu trúc 1 Slide Ra Quyết Định",
          formula: "1 Action Title (Kết luận + Số liệu) + 1 Biểu đồ đúng ngữ cảnh (Pre-attentive Color) + 1 Hộp Action (Ai làm gì, khi nào)",
          benchmark: "Waterfall Chart cho Variance Bridge • Scatter Plot cho ND% vs ACV% • Tuyệt đối bỏ Pie Chart > 4 lát cắt và bảng số dày đặc chữ 9pt",
        },
        bullets: [
          "Pre-attentive Attributes: Dùng màu xám nhạt cho tất cả các cột bình thường, chỉ tô màu Xanh CJ (điểm sáng) hoặc Đỏ/Cam (điểm cảnh báo) vào đúng 1–2 cột cần sếp ra quyết định.",
          "Tiêu đề Slide KHÔNG bao giờ là danh từ ('Báo cáo Sell-out Q3'); tiêu đề phải là một câu nhận định đầy đủ chủ ngữ - vị ngữ - con số.",
        ],
      },
      {
        tag: "Slide 3/6 • Insight Ngầm Khi Trình bày Lãnh đạo",
        frameworkRef: "Executive Persuasion & Ownership",
        title: "3 điểm trừ khiến Đề xuất Ngân sách Trade bị trả về sửa lại",
        subtitle: "Những câu hỏi chắc chắn sẽ bị Ban Giám đốc chất vấn trong phòng họp MBR.",
        bullets: [
          "1. 'Vậy cuối cùng em muốn anh duyệt bao nhiêu tiền và thu về bao nhiêu?': Nêu vấn đề rất hay nhưng phần cuối lại thiếu con số ngân sách xin cấp, Net ROI dự kiến và cam kết KPI sau 14–30 ngày.",
          "2. 'Đổ lỗi một chiều không có phương án tự chủ': Chỉ báo cáo 'Do đối thủ giảm giá nên mình hụt số' mà không đưa ra phương án phản công trong khả năng kiểm soát của vùng.",
          "3. 'Dùng số liệu chưa đối khớp với Tài chính/ERP': Slide Trade lấy số thô chưa trừ trả hàng, lệch 5% so với số P&L của Finance → mất hoàn toàn độ tin cậy cho toàn bộ bài trình bày.",
        ],
      },
      {
        tag: "Slide 4/6 • Case Study Chuyển đổi Slide MBR",
        frameworkRef: "CJ Foods VN • Before vs After",
        title: "So sánh trực tiếp Slide kiểu cũ vs Slide Chuẩn Executive",
        subtitle: "Chuyển đổi báo cáo tình hình Bibigo Quý 3 cho cuộc họp Ban Giám đốc.",
        table: {
          headers: ["Thành phần Slide", "Cách làm cũ (Bị ngắt lời)", "Chuẩn Minto / RGM (Được duyệt ngay)"],
          rows: [
            ["Action Title", "Báo cáo doanh số Bibigo Quý 3 tại Miền Bắc", "Bibigo MB hụt 12% Plan (-2.1 tỷ) do tồn 38 ngày ở 12 NPP — Xin chuyển 250tr sang Pull Sell-out"],
            ["Visual chính", "Bảng Excel 14 cột x 25 dòng số nhỏ li ti", "Waterfall Bridge chỉ rõ 65% mức hụt do Drop Size + Biểu đồ tô đỏ 12 NPP tồn > 30 ngày"],
            ["Decision Ask", "Ghi chung: 'Cần đẩy mạnh bán hàng tháng tới'", "Duyệt 250tr Combo Mandu+Kimchi (Net ROI +22%) để hạ tồn về 20 ngày & thu 1.8 tỷ trong 14 ngày"],
          ],
        },
      },
      {
        tag: "Slide 5/6 • Tình huống Phản biện Thực chiến",
        frameworkRef: "Executive Q&A Handling",
        title: "Tình huống: Bạn chỉ có đúng 3 phút trình bày trước Tổng Giám đốc",
        subtitle: "Cách cấu trúc phần mở đầu SCQA để nắm quyền kiểm soát cuộc họp.",
        dilemma: {
          scenario:
            "Lịch họp MBR bị trễ giờ, Ban Giám đốc yêu cầu bạn tóm tắt toàn bộ phần phân tích 20 trang của vùng trong 3 phút để chốt ngân sách Quý 4.",
          wrongMove:
            "Lướt vội từ Slide 1 đến Slide 15 (bối cảnh thị trường, số liệu từng tuần) — hết 3 phút vẫn chưa nói tới phần đề xuất ngân sách.",
          rightMove:
            "Mở thẳng Slide Executive Summary theo SCQA: (S) Vùng đạt 92% Plan; (C) Hụt 8% tập trung ở 12 NPP tồn cao & OOS cuối tuần tại Top 50 CH; (A) Xin duyệt gói 250tr Combo Pull + tái phân bổ lịch châm hàng T6-CN để thu hồi 1.8 tỷ (ROI +22%). Sau đó chỉ mở slide chi tiết nếu sếp hỏi sâu.",
        },
      },
      {
        tag: "Slide 6/6 • Playbook Hành động & Hoàn thành Khóa",
        frameworkRef: "Full Commercial Pipeline",
        title: "Hoàn thiện toàn bộ chu trình: Data → KPI → Insight → Action",
        subtitle: "Sẵn sàng áp dụng ngay vào báo cáo MBR và thi lấy Chứng chỉ CJ Academy.",
        roleActions: [
          {
            role: "Bước 1 — Tải Playbook",
            action: "Tải khung chuẩn 08_Data_Storytelling_Outline_CJ.md ở tab Tài liệu để dùng cho bài trình bày MBR tiếp theo.",
          },
          {
            role: "Bước 2 — Thực hành Lab",
            action: "Mở tab 'Thực hành Lab' để lắp ghép một Executive Slide chuẩn SCQA và hoàn thành câu hỏi kiểm tra.",
          },
          {
            role: "Bước 3 — Thi Chứng chỉ",
            action: "Hoàn thành ≥ 80% các buổi học và làm bài Kiểm tra cuối khóa ở thanh bên trái để nhận Chứng chỉ CJ Academy.",
          },
        ],
      },
    ],
  },
};

interface TradeSlideDeckProps {
  lessonTitle: string;
  onOpenLab: () => void;
  onOpenAttachments: () => void;
  attachmentCount: number;
  onSlideChange?: (slideIndex: number, totalSlides: number) => void;
}

export function TradeSlideDeck({
  lessonTitle,
  onOpenLab,
  onOpenAttachments,
  attachmentCount,
  onSlideChange,
}: TradeSlideDeckProps) {
  const sessionNum = detectSessionNumber(lessonTitle);
  const deck = TRADE_SLIDE_DECKS[sessionNum] || TRADE_SLIDE_DECKS[1];
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = deck.slides[slideIdx] || deck.slides[0];
  const total = deck.slides.length;

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    setSlideIdx(clamped);
    onSlideChange?.(clamped, total);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      {/* Top Deck Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F2942] px-5 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0056D2] text-xs font-extrabold">
            B{deck.sessionNumber}
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-200">
              <Layers className="h-3.5 w-3.5" />
              <span>BÀI GIẢNG THỰC CHIẾN • {deck.durationLabel}</span>
            </div>
            <h3 className="text-sm font-bold text-white sm:text-base">{deck.sessionTitle}</h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-blue-100">
            Slide {slideIdx + 1} / {total}
          </span>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="min-h-[420px] bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#0056D2]">
            <BookOpen className="h-3.5 w-3.5" />
            {slide.tag}
          </span>
          {slide.frameworkRef && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <Award className="h-3 w-3 text-amber-600" />
              {slide.frameworkRef}
            </span>
          )}
        </div>

        <h4 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          {slide.title}
        </h4>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{slide.subtitle}</p>

        {/* Formula Box */}
        {slide.formulaBox && (
          <div className="mt-5 rounded-xl border border-blue-200 bg-[#0F2942] p-4 text-white shadow-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              {slide.formulaBox.label}
            </div>
            <div className="mt-1.5 font-mono text-xs font-bold text-white sm:text-sm">
              {slide.formulaBox.formula}
            </div>
            <div className="mt-2 border-t border-white/15 pt-2 text-xs text-blue-100">
              <span className="font-semibold text-emerald-300">Ngưỡng chuẩn:</span>{" "}
              {slide.formulaBox.benchmark}
            </div>
          </div>
        )}

        {/* Data Table */}
        {slide.table && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <tr>
                  {slide.table.headers.map((h) => (
                    <th key={h} className="px-3.5 py-2.5 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slide.table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-blue-50/40">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 ${
                          cIdx === 0 ? "font-bold text-slate-900" : "text-slate-700"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Field Dilemma Card */}
        {slide.dilemma && (
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F2942]">
                <Compass className="h-4 w-4 text-[#0056D2]" />
                Bối cảnh thực tế ngoài thị trường
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {slide.dilemma.scenario}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-800">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  Cách xử lý sai (Thường gặp)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-rose-900 sm:text-sm">
                  {slide.dilemma.wrongMove}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Quyết định chuẩn Trade / RGM
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-900 sm:text-sm">
                  {slide.dilemma.rightMove}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Role Playbook Cards */}
        {slide.roleActions && slide.roleActions.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {slide.roleActions.map((ra, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0056D2]">
                  <Briefcase className="h-3.5 w-3.5" />
                  {ra.role}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {ra.action}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Bullets */}
        {slide.bullets && slide.bullets.length > 0 && (
          <div className="mt-5 space-y-2.5">
            {slide.bullets.map((b, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-800 shadow-2xs"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
                <span className="leading-relaxed">{b}</span>
              </div>
            ))}
          </div>
        )}

        {/* Callout */}
        {slide.callout && (
          <div
            className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm ${
              slide.callout.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {slide.callout.type === "warning" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <div>
              <div className="font-bold">{slide.callout.title}</div>
              <p className="mt-0.5 leading-relaxed opacity-90">{slide.callout.text}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Controls + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => goToSlide(slideIdx - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Slide trước
          </button>

          <div className="hidden items-center gap-1.5 px-2 sm:flex">
            {deck.slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => goToSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx ? "w-6 bg-[#0056D2]" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={slideIdx === total - 1}
            onClick={() => goToSlide(slideIdx + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0056D2] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#00419E] disabled:opacity-40"
          >
            Slide tiếp <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAttachments}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5 text-[#0056D2]" />
            Tài liệu ({attachmentCount})
          </button>
          <button
            type="button"
            onClick={onOpenLab}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-[#0F2942] shadow-xs hover:bg-amber-400"
          >
            <Calculator className="h-3.5 w-3.5" />
            Thực hành Lab &amp; Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
