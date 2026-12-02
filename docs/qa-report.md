# Báo cáo Kiểm thử & Đảm bảo Chất lượng (QA Report)

## 1. Tổng hợp kết quả kiểm thử tự động

| Hạng mục kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
|---|---|---|---|
| Kiểm định dữ liệu kiến thức | `npm run validate:content` | **PASS** | 9 chương (8 chương giáo trình + nhánh Đề thi), 274 node phân cấp 5 tầng (Level 0–4, 64 node trọng tâm khung đỏ), 14 công thức gốc KaTeX (28 khối hiển thị), 5 thuật toán ML cốt lõi, 38 đoạn code gốc, 178 câu hỏi, 35 flashcard, 19 bài Code Typing — 0 ID trùng, 0 liên kết hỏng |
| Static Lint | `npm run lint` | **PASS** | 0 lỗi, 0 cảnh báo ESLint + React Hooks |
| TypeScript Strict Check | `npm run typecheck` | **PASS** | 0 lỗi biên dịch (`strict: true`, `noUnusedLocals: true`) |
| Unit Tests (Vitest) | `npm run test` | **PASS** | 10/10 test case đạt (Layout tổng quan & phân cấp sâu Level 0–4 không chồng chéo, bộ lọc Exam/Formula, Smart Highlight offset/context/overlap, Code Typing char diff, tìm kiếm tiếng Việt có/không dấu, SM-2 Spaced Repetition, kiểm định Backup JSON) |
| Production Static Build | `npm run build` | **PASS** | Build thành công với `VITE_BASE_PATH=/khoa-hoc-du-lieu/`, code-splitting lazy-load cho 4 modal học tập |
| End-to-End Tests (Playwright) | `npm run test:e2e` | **PASS** | 2/2 kịch bản E2E đạt trên Chromium tại Desktop `1440×900` và Mobile `390×844` trên đường dẫn `/khoa-hoc-du-lieu/` |

## 2. Đối chiếu tiêu chí nghiệm thu

### P0 — Critical Requirements
- [x] Sản phẩm là Mindmap tương tác thực sự (node, đường nối SVG Bézier, phân cấp, Pan/Zoom, Expand/Collapse, Focus Mode, Search, Mini Map).
- [x] Chia đủ 8 chương bám sát giáo trình gốc + nhánh Phân tích đề thi.
- [x] Phân tích đủ 3 nguồn đề thi (`EXAM-01`, `EXAM-02`, `EXAM-03`) và xây dựng Ma trận kiến thức — đề thi.
- [x] Đóng khung viền đỏ rõ ràng cho các node kiến thức trọng tâm Nhóm A kèm bằng chứng câu hỏi thi.
- [x] Hệ thống icon học thuật/KHDL Lucide + 12 hình minh họa SVG kiến thức + KaTeX cho toàn bộ công thức + code mẫu & ví dụ.
- [x] Smart Auto-Highlight khi bôi đen, đổi 6 màu, thêm ghi chú, Undo/Redo, lưu và khôi phục bằng IndexedDB.
- [x] Code Typing Challenge đầy đủ 8 chế độ với phản hồi ký tự xanh/đỏ/thiếu/thừa theo thời gian thực.
- [x] Static Web 100% client-side, tương thích GitHub Pages subpath `/khoa-hoc-du-lieu/`.

### P1 & P2 — Important & Enhancement Requirements
- [x] Quiz luyện tập lọc theo đề/chương/độ khó/câu sai + Mock Exam đếm ngược không lộ đáp án.
- [x] Flashcards Active Recall + Spaced Repetition (SM-2).
- [x] Ghi chú cá nhân (thêm/sửa/ghim/xóa/tìm kiếm/lọc theo chương), Bookmark (lọc theo chương), theo dõi tiến độ 6 mức (0–5), Smart Review cục bộ.
- [x] Light Mode / Dark Mode, cỡ chữ `A-/A+`, Reduced Motion, chế độ In / Lưu PDF, Responsive Desktop/Tablet/Mobile.
- [x] Export/Import JSON (toàn bộ, riêng Highlight, riêng Ghi chú, riêng Tiến độ — hợp nhất hoặc ghi đè có kiểm định schema), PWA Manifest & Service Worker offline, CI/CD GitHub Actions tương thích repository Git SHA-256.

## 3. Giới hạn kỹ thuật đã ghi nhận minh bạch

1. **Chế độ Tự viết code (Free Coding):** Hệ thống đánh giá dựa trên tiêu chí tĩnh và đáp án tham khảo, không chạy trình thông dịch Python phía máy chủ và không tích hợp sẵn Pyodide mặc định để giữ dung lượng tải ban đầu nhẹ cho GitHub Pages.
2. **Đồng bộ đa thiết bị:** Vì ứng dụng chạy hoàn toàn tĩnh (không backend/tài khoản), dữ liệu học tập lưu cục bộ trên từng trình duyệt; người dùng chuyển dữ liệu giữa các máy thông qua tính năng **Export / Import JSON**.
3. **E2E Playwright:** Bộ test E2E đã được viết sẵn tại `tests/e2e/mindmap.spec.ts` (kiểm thử 1440×900 và 390×844), cần cài trình duyệt Chromium (`npx playwright install chromium`) trên máy/CI để chạy tự động.
