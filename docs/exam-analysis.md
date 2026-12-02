# Phân tích xu hướng 3 đề thi — Khoa học dữ liệu

## 1. Danh mục 3 nguồn đề thi đầu vào

| Mã đề | Mô tả nguồn | Cấu trúc & Quy mô | Trạng thái phân tích |
|---|---|---|---|
| **EXAM-01** | Đề thi cuối kỳ máy tính (bộ ảnh chụp ca thi thực tế 40 câu / 60 phút) | 40 trang ảnh chụp màn hình phòng thi (nhiều mã đề 40 câu trắc nghiệm bao phủ đủ 8 chương) | Đã đối chiếu trực tiếp toàn bộ ảnh chụp đề thi |
| **EXAM-02** | Bộ đề tổng hợp cuối kỳ học phần KHDL trong Kinh tế & Kinh doanh | 81 trang gồm đề Final Exam NPL, đề Kết thúc học phần (có thang điểm), đề ôn cuối kỳ AEP và ngân hàng trắc nghiệm | Đã phân tích đầy đủ các nhóm câu hỏi & sơ đồ công thức |
| **EXAM-03** | Bộ tổng hợp đề giữa kỳ, cuối kỳ, ngân hàng 100 câu và ghi chú lớp học | 875 trang gồm Đề GK1 (40c), Đề GK2 (40c kèm đáp án chuẩn), Đề 100c (kèm đáp án), OnthiEZ 40c, đề cuối kỳ các ca gần nhất và ghi chú bài giảng | Đã trích xuất text, phân loại và đối chiếu đáp án |

> **Lưu ý phương pháp luận:** Tần suất xuất hiện trong 3 bộ đề là bằng chứng thực nghiệm để ưu tiên ôn tập, **không** được diễn giải thành xác suất tuyệt đối của đề thi tương lai. Mọi chương và tuần học trong giáo trình vẫn được giữ đầy đủ.

## 2. Ma trận Kiến thức — 3 Đề thi

| Chủ đề | Chương | Tuần học | Đề 1 (EXAM-01) | Đề 2 (EXAM-02) | Đề 3 (EXAM-03) | Số đề xuất hiện | Mức ưu tiên |
|---|---|---|---|---|---|---|---|
| Ba trụ cột KHDL, 7 bước quy trình dự án, vai trò nhóm dữ liệu | Chương 1 | Tuần 1–2 | Có (Q12, Q13, Q32, Q40) | Có (Q02, Q17, Q20) | Có (GK1-Q20, Q26; GK2-Q01, Q15) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Phân loại dữ liệu (Có cấu trúc, Bán cấu trúc JSON/XML, Phi cấu trúc) & Thông tin bất cân xứng | Chương 1 | Tuần 1–2 | Có (Q10) | Có (Tóm tắt + AEP-Q23) | Có (EZ-Q10, Q29; Leak-Q01, Q04) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Kiểu dữ liệu Python, toán tử (`//`, `%`, `/`, `**`), `is` vs `==`, đặt tên biến | Chương 2 | Tuần 3–4 | Có (Q16, Q21, Q38, Q39) | Có (Q03, Q16, AEP) | Có (Py100; GK1-Q19, Q25, Q30, Q33; GK2-Q02, Q06, Q07) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| List, Tuple (bất biến), Set, Dict (`get`, key-value), Indexing/Slicing & Comprehension | Chương 2 | Tuần 3–4 | Có (Q05, Q09, Q15, Q18, Q20) | Có (AEP-Q03, Q11) | Có (GK1-Q01, Q03, Q10, Q32, Q34; EZ-Q01, Q30, Q36) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| NumPy `ndarray` (`shape`, `ndim`, `size`, `dtype`), Slicing (view vs copy), Boolean Masking, `axis=0/1`, `np.where` | Chương 3 | Tuần 5–6 | Có (Q33, Q36, Q37) | Có (Q08, Q14, NPL-Q30, Q34) | Có (GK1-Q12, Q13, Q22, Q27, Q35; EZ-Q06, Q20, Q25, Q37) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Pandas Series, DataFrame (`head`, `pop`, `loc` vs `iloc`, căn chỉnh theo nhãn) | Chương 3 | Tuần 5–6 | Có (Q07, Q08, Q23, Q38, Q39) | Có (NPL-Q33; AEP-Q22, Q24) | Có (GK1-Q04, Q11; EZ-Q02, Q07, Q15, Q33, Q38, Q39) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Đọc/xuất CSV (`sep`, `header=None`, `names`, `skiprows`, `nrows`, `index_col`, `to_csv(index=False)`), Excel (`sheet_name`, `ExcelFile`, `ExcelWriter`), HTML (`read_html`), JSON & API (`requests`, `status_code`, `.json()`) | Chương 4 | Tuần 7 | Có (Q03, Q04, Q08, Q14, Q19, Q24, Q30, Q34, Q38) | Có (Q19, NPL-Q10, Q11, Q29, Q37) | Có (GK1-Q05, Q09, Q15, Q21, Q37, Q40; AEP-Q10, Q12) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Giá trị thiếu (`isna`, `dropna(axis, subset, thresh)`, `fillna(mean/median/ffill)`), MCAR/MAR/MNAR & Trùng lặp (`duplicated`, `drop_duplicates`) | Chương 5 | Tuần 8–9 | Có (Q13, Q31, Q36) | Có (Q13, NPL-Q04, Q12, Q32) | Có (GK1-Q02, Q06, Q07, Q14, Q16, Q23, Q28, Q31; EZ-Q16) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Mã hóa biến phân loại (`LabelEncoder` vs `OneHotEncoder`), Chuẩn hóa thang đo (`MinMaxScaler`, `StandardScaler` Z-score, `RobustScaler` IQR), Chuỗi & Regex | Chương 5 | Tuần 8–9 | Có (Q06, Q09, Q12, Q27, Q39) | Có (NPL-Q31, Q36; AEP-Q02, Q22) | Có (EZ-Q09; Leak-Q13, Q16; AEP) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| MultiIndex (`set_index`, `reset_index`, `xs(level)`, `sort_index(level)`, `swaplevel`), `groupby` & `sort_values` | Chương 6 | Tuần 10 | Có (Q10, Q11, Q24, Q29) | Có (NPL-Q05; AEP) | Có (GK1-Q17, Q18, Q24, Q29, Q36, Q39; EZ-Q04) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Ghép bảng `merge` (`how='inner/left/right/outer'`, `right_index`), `concat(axis=0/1)`, Đổi dạng `melt` / `pivot` / `pivot_table` / `stack` / `unstack` | Chương 6 | Tuần 10 | Có (Q10, Q15, Q21, Q25, Q28, Q37, Q38) | Có (Q09, NPL-Q01; AEP-Q05, Q06) | Có (EZ-Q14, Q19, Q35; Leak-Q16; AEP) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Chọn loại biểu đồ theo mục tiêu (Boxplot ngoại lai, Scatterplot tương quan, Heatmap 2 chiều, Bar/Line/Pie/Histogram) & Nguyên tắc thiết kế (gốc trục 0, tránh 3D) | Chương 7 | Tuần 11 | Có (Q01, Q02, Q05, Q09) | Có (NPL-Q08, Q35; AEP-Q18) | Có (EZ-Q03, Q27; AEP-Q05, Q15, Q18) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Matplotlib (`Figure`, `Axes`, `subplots`, `add_subplot`, `sharey`, `xticks`, `grid`, `legend`, `savefig`, `alpha`, `linewidth`), Pandas `.plot` & Seaborn | Chương 7 | Tuần 11 | Có (Q06, Q16, Q18, Q25, Q27, Q40) | Có (Q10, NPL-Q07, Q13) | Có (EZ-Q11, Q22; AEP-Q04, Q06, Q17) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Học có giám sát vs Không giám sát, Chia `Train/Val/Test` & Rò rỉ dữ liệu (`Data Leakage`), Overfitting vs Underfitting | Chương 8 | Tuần 12–13 | Có (Q11, Q14, Q26, Q29, Q35) | Có (Q11, Q12, Q15; AEP-Q20) | Có (EZ-Q05, Q12; Leak-Q05, Q06, Q10) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| 5 mô hình học máy có giám sát (Linear Regression, Logistic Regression + Ngưỡng, KNN + Scaling, Decision Tree + Gini, Random Forest) | Chương 8 | Tuần 12–13 | Có (Q07, Q12, Q19, Q20, Q25, Q30, Q31) | Có (Q15, Q18; AEP-Q09) | Có (EZ-Q08, Q18; Leak-Q15, Q16) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Chỉ số đánh giá: MAE, MSE, RMSE, $R^2$ và Confusion Matrix (Accuracy, Precision, Recall, $F_1$, ROC-AUC) | Chương 8 | Tuần 12–13 | Có (Q08, Q18) | Có (NPL-Q06 + ghi chú công thức tay) | Có (Leak-Q15; Tổng hợp cuối kỳ) | **3/3 đề** | **Nhóm A — Trọng tâm** |
| Xử lý chuỗi nâng cao (`.str.strip()`, `.str.lower()`, Regex `^...$`, `\.`) & SQLite (`sqlite3`, `SELECT ... WHERE`) | Chương 4–5 | Tuần 7–9 | Ít (1–2 câu lẻ) | Có trong bộ 120c & tóm tắt | Có trong đề ôn chương 4–5 | **2/3 đề** | **Nhóm B — Quan trọng** |
| Kiểm thử A/B, Nhân quả vs Tương quan, Xử lý luồng vs lô, ETL vs ELT, Push vs Pull | Chương 1 | Tuần 1–2 | Có (Q32 Streaming) | Có (Tóm tắt Ch1) | Có (Đề ôn chương 1) | **3/3 đề** | **Nhóm B — Quan trọng** |
| Đại số tuyến tính NumPy (`@`, `np.dot`, `np.linalg`), `default_rng(seed)`, lưu `.npy`/`.npz`, `rank(method)` | Chương 3 | Tuần 5–6 | Có (rải rác) | Có trong tóm tắt | Có (GK1-Q08, Q11, Q38) | **2/3 đề** | **Nhóm B — Quan trọng** |
| Thống kê nâng cao (KDE, Violin plot, Treemap, `subplots_adjust`, `rcParams`, `DataOps`) | Chương 1, 7 | Tuần 1, 11 | Xuất hiện rải rác | Có đề cập | Có trong đề leak | **2/3 đề** | **Nhóm C — Nền tảng** |
| Học tăng cường (RL), Kiến thức mở rộng hệ sinh thái (PySpark, TensorFlow/PyTorch, RSS/XML ElementTree) | Chương 1, 4, 8 | Tuần 1, 7, 12 | Xuất hiện nhẹ | Có đề cập | Có (GK2-Q12, Q13) | **2/3 đề** | **Nhóm D — Mở rộng** |

## 3. Phân tích cấu trúc đề thi chuẩn (40 câu / 60 phút)

- **Tỷ trọng Lý thuyết & Nhận biết khái niệm:** ~38% (Trụ cột KHDL, 7 bước, dữ liệu bán/phi cấu trúc, loại biểu đồ, phân loại ML, Overfitting/Underfitting, cơ chế thiếu MCAR/MAR/MNAR).
- **Tỷ trọng Đọc hiểu & Dự đoán đầu ra Code:** ~27% (Python slicing/vòng lặp/dict/is, NumPy indexing/axis/broadcasting, Pandas Series alignment/`loc`/`iloc`/`merge`/`melt`/`pivot_table`).
- **Tỷ trọng Tham số & Cú pháp thư viện:** ~23% (`read_csv`, `read_excel`, `read_html`, `dropna`, `fillna`, `sort_index`, `xs`, `subplots`, `xticks`, `savefig`).
- **Tỷ trọng Tính toán & Vận dụng tình huống kinh doanh:** ~12% (KNN K=3, Gini, Linear Regression $\hat{y}=a+bx$, Min-Max, Z-score, IQR outlier, Confusion Matrix Precision/Recall/F1, chọn mô hình/ngưỡng theo chi phí sai).

## 4. Phân nhóm kiến thức trọng tâm (A / B / C / D)

- **Nhóm A — Trọng tâm ôn thi (Đóng khung đỏ trên Mindmap):** Các đơn vị kiến thức xuất hiện ở cả **3/3 đề**, có tính phân loại điểm cao hoặc là nền tảng giải nhiều câu hỏi. Mọi node Nhóm A trên Mindmap đều kèm bằng chứng mã câu hỏi thi (`EXAM-01`, `EXAM-02`, `EXAM-03`).
- **Nhóm B — Quan trọng:** Kiến thức xuất hiện 2/3 đề hoặc là kiến thức tiên quyết bắt buộc để hiểu Nhóm A.
- **Nhóm C — Nền tảng:** Kiến thức chuẩn trong giáo trình giúp hoàn thiện hệ thống tư duy nhưng ít hỏi trực tiếp trong 3 bộ đề.
- **Nhóm D — Mở rộng:** Các phần bổ trợ trong phạm vi môn học (hệ sinh thái Big Data/Deep Learning, RSS/XML, Reinforcement Learning).
