# Kiến trúc hệ thống — KHDL Mindmap

## 1. Tổng quan sản phẩm

- **Tên dự án:** KHDL Mindmap (Interactive Learning Mindmap Platform)
- **Học phần:** Khoa học dữ liệu trong Kinh tế và Kinh doanh (Data Science)
- **Kiến trúc:** Static Web Application (SPA, 100% client-side, không yêu cầu backend / database server / API key)
- **Triển khai:** GitHub Pages (`https://kidounguyen25.github.io/khoa-hoc-du-lieu/`)
- **Định hướng cốt lõi:** Mindmap First — Knowledge Accuracy — Exam Focused — Active Learning — Offline First

## 2. Công nghệ sử dụng

| Lớp | Công nghệ | Mục đích |
|---|---|---|
| Build & Bundler | Vite 6 + TypeScript 5 | Build tĩnh nhanh, hỗ trợ base path `/khoa-hoc-du-lieu/`, code splitting |
| UI Framework | React 19 | Quản lý trạng thái Mindmap, panel chi tiết, các chế độ học tập |
| Biểu đồ & Layout | Custom Deterministic Tree/Radial Layout + SVG Cubic Bézier | Layout ổn định, không chồng chéo node, đường nối cập nhật chính xác |
| Công thức toán học | KaTeX | Render công thức Toán/Thống kê/ML sắc nét, không hiển thị LaTeX thô |
| Trình soạn thảo code | Custom Syntax-Highlighted Code Typing Engine | So sánh từng ký tự theo thời gian thực (đúng/sai/thiếu/thừa), hỗ trợ Tab/Auto-indent, nhẹ và tải tức thì |
| Biểu tượng | Lucide React | Bộ icon học thuật & Khoa học dữ liệu nhất quán, sắc nét |
| Lưu trữ dữ liệu | IndexedDB (`idb`) + LocalStorage | Lưu highlight, ghi chú, bookmark, tiến độ, kết quả Quiz/Code/Flashcard bền vững và có migration |
| Kiểm thử | Vitest + Playwright | Unit test cho layout/highlight/storage/validation và E2E regression test |
| Offline | Web App Manifest + Service Worker | Truy cập học tập offline trên GitHub Pages |

## 3. Cấu trúc mã nguồn

```text
khoa-hoc-du-lieu/
├── .github/workflows/          # CI (lint, typecheck, validate, test, build) & GitHub Pages Deploy
├── public/                     # favicon.svg, manifest.webmanifest, sw.js
├── scripts/
│   └── validate-content/validate.ts # Kiểm tra toàn vẹn dữ liệu kiến thức, ID, liên kết, câu hỏi
├── docs/                       # Tài liệu kiến trúc, phân tích đề thi, phủ kiến thức, QA
├── src/
│   ├── types/                  # TypeScript schema cho Mindmap, ContentBlock, Exam, Storage
│   ├── data/                   # Dữ liệu tách biệt hoàn toàn khỏi UI
│   │   ├── enrichTree.ts       # Mở rộng cấu trúc phân cấp 5 tầng (Level 0–4) ổn định ID
│   │   ├── chapters/           # 8 chương giáo trình (ch01..ch08) + nhánh phân tích đề thi
│   │   ├── exams/              # Dữ liệu 3 đề thi gốc (EXAM-01..03) & ma trận xu hướng
│   │   ├── questions/          # Ngân hàng câu hỏi gốc & luyện tập (phân biệt rõ nguồn)
│   │   ├── flashcards/         # Bộ flashcard Active Recall & Spaced Repetition
│   │   ├── exercises/          # Bài tập Code Typing Challenge (Python, NumPy, Pandas, SQL, ML)
│   │   └── metadata/           # Cấu hình chương, tuần học, màu sắc, phân nhóm ưu tiên
│   ├── features/
│   │   ├── mindmap-engine/     # Deterministic layout engine, pan/zoom, viewport, search navigation
│   │   ├── highlight/          # Smart Auto-Highlight engine (offset + context persistence, undo/redo)
│   │   ├── search/             # Tìm kiếm tiếng Việt có dấu / không dấu toàn diện
│   │   ├── code-typing/        # 8 chế độ luyện code + thống kê chính xác từng ký tự
│   │   ├── quiz/               # Luyện đề, thi thử có đồng hồ, phân tích điểm yếu
│   │   ├── flashcards/         # Flashcard + Active Recall + Spaced Repetition (SM-2)
│   │   ├── exam-analysis/      # Trung tâm phân tích 3 đề thi & hệ thống bằng chứng
│   │   └── progress/           # Quản lý mức độ thành thạo (0..5) & Smart Review engine
│   ├── storage/                # IndexedDB wrapper (schema versioned), LocalStorage, Backup Export/Import
│   ├── components/             # MindmapCanvas, MindmapNode, DetailPanel, FloatingToolbar, Header, ...
│   └── styles/                 # Design tokens (Light/Dark), màu 8 chương, khung đỏ trọng tâm
└── tests/                      # Unit tests & Playwright E2E tests
```

## 4. Kiến trúc Mindmap Engine

1. **Mindmap First:** Canvas Mindmap chiếm không gian trung tâm toàn màn hình với pan (chuột/cảm ứng), zoom (wheel/pinch/nút), Fit to Screen, Center Map, Mini Map, và phím tắt điều hướng.
2. **7 chế độ xem Mindmap:**
   - `Overview`: Toàn cảnh Root -> 8 Chương -> Chủ đề -> Kiến thức -> Chi tiết -> Thực hành.
   - `Chapter`: Tập trung 1 chương theo bố cục hai phía (lấy cảm hứng từ Mindmap mẫu với đường nối Bézier cong mượt và phân cấp rõ ràng).
   - `Focus`: Chỉ hiển thị nhánh đang học và các node liên quan.
   - `Exam Focus`: Lọc chỉ còn kiến thức trọng tâm (viền đỏ) cùng các node cha giữ nguyên phân cấp.
   - `Formula`: Tập hợp mọi node chứa công thức toán học theo chương.
   - `Code`: Tập hợp các node chứa code và bài tập Code Typing.
   - `Review`: Tập trung các node chưa học, cần ôn lại hoặc có lỗi sai từ Quiz/Code/Flashcard.
3. **Khung đỏ trọng tâm:** Node thuộc Nhóm A (`priority: 'critical'`) có viền đỏ `2.5px` rõ ràng, nền đỏ rất nhẹ và icon mục tiêu nhỏ, vẫn giữ màu nhận diện chương ở thanh nhấn/đường nối.
4. **Phân tách Pan vs Selection:** Kéo trên nền canvas để Pan; bôi đen chữ bên trong nội dung node hoặc Detail Panel kích hoạt Smart Auto-Highlight mà không xung đột thao tác kéo.

## 5. Kiến trúc Smart Highlight & Lưu trữ Client-Side

- **Auto Highlight:** Lắng nghe `mouseup` / `touchend` trong vùng nội dung học tập (`[data-hl-block]`), bỏ qua hoàn toàn input/search/code editor/toolbar. Khi bật Auto Highlight, đoạn bôi đen tự động được tô màu mặc định (Vàng — hoặc màu đang chọn trong 6 màu học tập) và hiển thị thanh công cụ nhanh để đổi màu, thêm ghi chú hoặc xóa.
- **Lưu trữ ổn định:** Lưu theo `highlightId`, `nodeId`, `blockId`, `selectedText`, `startOffset`, `endOffset`, `prefixContext`, `suffixContext`, `color`, `note`, `createdAt`, `updatedAt`. Khôi phục bằng offset kết hợp đối chiếu ngữ cảnh văn bản; nếu nội dung thay đổi không khớp, đánh dấu trạng thái `needsReview` thay vì gắn sai vị trí.
- **IndexedDB + Migration:** CSDL `khdl_mindmap_db` (version 1) với các object store: `highlights`, `notes`, `bookmarks`, `progress`, `quizAttempts`, `codeAttempts`, `flashcardStates`, `studySessions`. Hỗ trợ Export/Import JSON (ghi đè hoặc hợp nhất) có kiểm định schema chặt chẽ.

## 6. Tương thích GitHub Pages & Bảo mật tĩnh

- Dùng hash routing (`#/chapter/...`, `#/node/...`) để refresh và deep link không bao giờ gặp lỗi 404 trên GitHub Pages.
- Toàn bộ tài nguyên sử dụng đường dẫn tương đối dựa trên `import.meta.env.BASE_URL`.
- Không sử dụng `eval`, không chèn HTML chưa được kiểm soát từ đầu vào người dùng, không gửi dữ liệu học tập ra ngoài trình duyệt.
- Thư mục `.docs/` chứa tài liệu nguồn thô được loại trừ hoàn toàn khỏi Git qua `.gitignore`.
