# KHDL Mindmap — Nền tảng Học tập & Ôn thi Khoa học Dữ liệu Tương tác

Ứng dụng web tĩnh (**Static Web Application**) lấy **Mindmap làm trung tâm** dành cho sinh viên học và ôn thi học phần **Khoa học dữ liệu trong Kinh tế và Kinh doanh (Data Science)**. Hoạt động hoàn toàn trên trình duyệt (100% client-side, IndexedDB + LocalStorage, không yêu cầu backend hay API key) và triển khai trực tiếp trên **GitHub Pages**.

## Tính năng cốt lõi

- **Mindmap tương tác thực sự (Mindmap First):** Bố cục hai phía / trái–phải tự động không chồng chéo, đường nối cong SVG Bézier, Pan/Zoom mượt (chuột, cuộn, cảm ứng pinch-to-zoom), Fit to Screen, Mini Map, mở rộng/thu gọn nhánh, đường liên kết chéo (Tiên quyết & Liên quan), phím tắt (`+`, `-`, `0`, mũi tên, `Esc`).
- **7 chế độ xem Mindmap:** Tổng quan (`Overview`), Theo chương (`Chapter`), Trọng tâm thi (`Exam Focus`), Focus nhánh (`Focus`), Công thức (`Formula`), Code (`Code`) và Cần ôn lại (`Review`).
- **Đầy đủ 8 chương giáo trình (Tuần 1–13) + Nhánh Phân tích đề thi (274 node phân cấp 5 tầng Level 0–4):** Phủ trọn 72 chủ đề cốt lõi kèm các node con mở rộng trực tiếp trên sơ đồ (Định nghĩa, Công thức **KaTeX**, Thuật toán → Nguyên lý/Các bước/Code, Bảng đối chiếu, Lỗi hay gặp & Câu hỏi ôn tập), 14 công thức gốc, 5 thuật toán Học máy có giám sát, 38 đoạn code gốc và 12 sơ đồ SVG minh họa trực quan.
- **Khung đỏ trọng tâm có bằng chứng:** Các node thuộc Nhóm A xuất hiện lặp lại trong cả 3 bộ đề (`EXAM-01`, `EXAM-02`, `EXAM-03`) được đóng khung viền đỏ rõ ràng kèm danh sách câu hỏi thi đối chiếu.
- **Smart Auto-Highlight:** Bôi đen bất kỳ đoạn văn bản nào trên Mindmap hoặc bảng chi tiết để tự động tô sáng (6 màu học thuật), đổi màu, thêm ghi chú trực tiếp, Undo/Redo (`Ctrl+Z` / `Ctrl+Shift+Z`), lưu bền vững trong IndexedDB và quản lý trong Thư viện Highlight.
- **Code Typing Challenge (8 chế độ):** Đọc hiểu, Gõ lại theo từng ký tự (xanh/đỏ/thiếu/thừa + accuracy + thời gian), Gõ từ trí nhớ, Điền khuyết, Sửa lỗi, Đoán đầu ra, Giải thích dòng code và Tự viết code.
- **Ngân hàng 178 câu hỏi & Thi thử 60 phút:** Phân biệt rõ nguồn đề thi gốc (`EXAM-01`, `EXAM-02`, `EXAM-03`) và câu tự kiểm tra giáo trình, đồng hồ đếm ngược, phân tích điểm yếu và điều hướng thẳng về node Mindmap cần ôn lại.
- **Flashcard Active Recall & Spaced Repetition (SM-2):** 35 thẻ trọng tâm tự điều chỉnh lịch ôn tập.
- **Sao lưu / Khôi phục & Offline PWA:** Export/Import toàn bộ dữ liệu học tập bằng tệp JSON (hợp nhất hoặc ghi đè có kiểm định schema), hỗ trợ Service Worker truy cập offline.

## Lệnh phát triển cục bộ

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm run validate:content
npm run test
npm run build
npm run preview
```

## Hướng dẫn thêm / sửa kiến thức và đề thi

- **Cập nhật nội dung chương:** Chỉnh sửa tệp tương ứng trong `src/data/chapters/ch01.ts` .. `ch08.ts`. Giữ nguyên `id` của node và `contentBlocks` để bảo toàn highlight và tiến độ người dùng.
- **Bổ sung câu hỏi thi:** Thêm vào `src/data/questions/` và gắn `relatedNodeIds` hợp lệ. Ghi rõ `isOriginalQuestion` và `answerSource`.
- **Kiểm định dữ liệu:** Chạy `npm run validate:content` — script sẽ chặn build nếu phát hiện ID trùng, liên kết hỏng, thiếu công thức LaTeX hoặc node trọng tâm thiếu bằng chứng.

## Triển khai GitHub Pages

Repository đã cấu hình sẵn GitHub Actions tại `.github/workflows/ci.yml` và `.github/workflows/deploy.yml`:
1. Bật **Settings → Pages → Source: GitHub Actions** trên repository GitHub.
2. Mỗi lần push lên nhánh `main`, workflow tự động chạy `lint`, `typecheck`, `validate:content`, `test`, build với `VITE_BASE_PATH=/khoa-hoc-du-lieu/` và deploy lên:
   `https://kidounguyen25.github.io/khoa-hoc-du-lieu/`

## Quyền riêng tư & Dữ liệu nguồn

- Thư mục `.docs/` chứa tài liệu gốc đã được đưa vào `.gitignore` và không bao giờ commit lên repository.
- Toàn bộ highlight, ghi chú, bookmark và tiến độ học tập chỉ lưu trên trình duyệt của người học; sử dụng chức năng **Sao lưu / Khôi phục (JSON)** trong **Exam Center** khi cần chuyển giữa các thiết bị.
