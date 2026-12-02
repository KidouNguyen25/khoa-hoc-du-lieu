# Ánh xạ nguồn tài liệu (Source Mapping)

## 1. Kiểm kê tài liệu đầu vào (Document Inventory)

| STT | Tên tài liệu trong `.docs/` (được gitignore) | Loại file | Quy mô | Vai trò trong hệ thống |
|---|---|---|---|---|
| 1 | `GIÁO TRÌNH KHDL.docx` | Microsoft Word (.docx) | 8 chương, 73 mục kiến thức, 1.257 đoạn văn, 21 bảng | **Source of Truth** cho toàn bộ cấu trúc 8 chương, khái niệm, ví dụ, code mẫu, cảnh báo dễ nhầm và câu hỏi tự kiểm tra |
| 2 | `Services Marketing — Mindmap dọc A4 (15 chương).html` | HTML5 + CSS + Vanilla JS | 617 dòng, 211 KB | **Mindmap mẫu** định hình phong cách màu theo chương, phân nhánh cây + đường nối SVG cong Bézier, bảng so sánh, cơ chế Auto-Highlight khi bôi đen kèm thanh đổi màu nổi |
| 3 | `đề nhie gửi.pdf` | PDF (ảnh chụp phòng thi) | 40 trang, 114 ảnh | **EXAM-01**: Đề thi cuối kỳ máy tính thực tế (40 câu / 60 phút) |
| 4 | `đề stu tổng hợp.pdf` | PDF (tổng hợp đề & tóm tắt) | 81 trang | **EXAM-02**: Bộ đề cuối kỳ NPL, Kết thúc học phần, ôn cuối kỳ AEP & hệ thống công thức |
| 5 | `đề thịnh gửi tổng hợp_compressed.pdf` | PDF (tổng hợp học tập & đề thi) | 875 trang (461K ký tự text + ảnh) | **EXAM-03**: Đề GK1, Đề GK2 (40/40 đáp án), Đề 100c (kèm đáp án), OnthiEZ 40c, Đề leak mới nhất, ghi chú buổi học |

> **Quyền riêng tư tài liệu học thuật:** Thư mục `.docs/` đã được đưa vào `.gitignore` và tuyệt đối không commit các file giáo trình gốc hoặc ảnh chụp đề thi gốc lên repository công khai. Website chỉ đưa lên cấu trúc tri thức học thuật đã được hệ thống hóa và các câu hỏi ôn tập được biên soạn rõ nguồn.

## 2. Ánh xạ 8 Chương giáo trình — Tuần học — Node ID ổn định

| Chương | Mã chương | Tên chương (theo giáo trình gốc) | Tuần học | Số mục gốc | Màu nhận diện |
|---|---|---|---|---|---|
| Chương 1 | `ch01` | Giới thiệu Khoa học dữ liệu | Tuần 1–2 | 8 mục + Tóm tắt | `#2563eb` (Xanh dương) |
| Chương 2 | `ch02` | Giới thiệu ngôn ngữ Python | Tuần 3–4 | 8 mục + Tóm tắt | `#059669` (Xanh lá) |
| Chương 3 | `ch03` | NumPy và Pandas | Tuần 5–6 | 9 mục + Tóm tắt | `#7c3aed` (Tím) |
| Chương 4 | `ch04` | Nhập và lưu trữ dữ liệu | Tuần 7 | 8 mục + Tóm tắt | `#d97706` (Cam) |
| Chương 5 | `ch05` | Làm sạch và chuẩn bị dữ liệu | Tuần 8–9 | 10 mục + Tóm tắt | `#0891b2` (Cyan) |
| Chương 6 | `ch06` | Sắp xếp và biến đổi dữ liệu | Tuần 10 | 9 mục + Tóm tắt | `#4f46e5` (Indigo) |
| Chương 7 | `ch07` | Trực quan hóa dữ liệu | Tuần 11 | 8 mục + Tóm tắt | `#db2777` (Hồng) |
| Chương 8 | `ch08` | Các mô hình học máy có giám sát | Tuần 12–13 | 12 mục + Tóm tắt | `#0d9488` (Teal) |
| Tổng hợp | `ch-exam` | Phân tích đề thi & Chiến lược ôn tập | Ôn thi | 7 nhánh phân tích | `#dc2626` (Đỏ học thuật) |

## 3. Quy ước ID ổn định (Immutable IDs)

Để bảo vệ highlight, ghi chú và tiến độ học tập khi cập nhật nội dung:
- Chương: `ch01` .. `ch08`, `ch-exam`
- Chủ đề (Level 2): `ch01-t01` .. `ch08-t12`
- Đơn vị kiến thức (Level 3): `ch01-t01-k01`, ...
- Khối nội dung (Content Block): `<nodeId>-b01`, `<nodeId>-b02`, ...
- Câu hỏi thi: `EXAM-01-Q01`, `EXAM-02-Q01`, `EXAM-03-Q01`, câu tự kiểm tra giáo trình: `CURR-CH01-Q01`, câu luyện tập bổ sung: `PRAC-CH01-Q01`.
