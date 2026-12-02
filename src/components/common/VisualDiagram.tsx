import type { VisualizationId } from '@/types';

interface VisualDiagramProps {
  id: VisualizationId;
}

export function VisualDiagram({ id }: VisualDiagramProps) {
  switch (id) {
    case 'ds-3-pillars':
      return (
        <svg viewBox="0 0 560 220" className="edu-svg" role="img" aria-label="Sơ đồ ba trụ cột Khoa học dữ liệu">
          <rect x="0" y="0" width="560" height="220" rx="10" fill="var(--surface-muted)" />
          <circle cx="220" cy="95" r="68" fill="#2563eb" fillOpacity="0.16" stroke="#2563eb" strokeWidth="2.2" />
          <circle cx="340" cy="95" r="68" fill="#059669" fillOpacity="0.16" stroke="#059669" strokeWidth="2.2" />
          <circle cx="280" cy="148" r="62" fill="#d97706" fillOpacity="0.18" stroke="#d97706" strokeWidth="2.2" />
          <text x="175" y="74" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">Toán &amp; Thống kê</text>
          <text x="175" y="90" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Đo độ chắc chắn</text>
          <text x="385" y="74" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">Khoa học máy tính</text>
          <text x="385" y="90" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Lưu &amp; xử lý lớn</text>
          <text x="280" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b45309">Kiến thức chuyên ngành</text>
          <text x="280" y="197" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Đặt câu hỏi &amp; diễn giải kinh doanh</text>
          <circle cx="280" cy="112" r="28" fill="#dc2626" />
          <text x="280" y="110" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">KHDL</text>
          <text x="280" y="122" textAnchor="middle" fontSize="8.5" fill="#fee2e2">Data Science</text>
        </svg>
      );

    case 'ds-7-steps': {
      const steps = [
        '1. Bài toán',
        '2. Thu thập',
        '3. Khám phá',
        '4. Xử lý',
        '5. Mô hình',
        '6. Đánh giá',
        '7. Triển khai',
      ];
      return (
        <svg viewBox="0 0 640 130" className="edu-svg" role="img" aria-label="Chu trình 7 bước dự án dữ liệu">
          <rect x="0" y="0" width="640" height="130" rx="10" fill="var(--surface-muted)" />
          {steps.map((label, idx) => {
            const x = 14 + idx * 89;
            const highlight = idx === 0 || idx === 3 || idx === 6;
            return (
              <g key={label}>
                <rect
                  x={x}
                  y="30"
                  width="78"
                  height="44"
                  rx="8"
                  fill={highlight ? '#2563eb' : 'var(--surface)'}
                  stroke={idx === 0 ? '#dc2626' : '#2563eb'}
                  strokeWidth={idx === 0 ? '2.5' : '1.6'}
                />
                <text
                  x={x + 39}
                  y="56"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill={highlight ? '#ffffff' : 'var(--text-primary)'}
                >
                  {label}
                </text>
                {idx < steps.length - 1 && (
                  <path d={`M ${x + 78} 52 L ${x + 88} 52`} stroke="#2563eb" strokeWidth="2" markerEnd="url(#arr)" />
                )}
              </g>
            );
          })}
          <path d="M 498 74 C 498 112, 142 112, 142 78" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="320" y="116" textAnchor="middle" fontSize="10" fontWeight="600" fill="#dc2626">
            Nếu đánh giá chưa đạt → quay lại bổ sung / làm sạch dữ liệu
          </text>
          <defs>
            <marker id="arr" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#2563eb" />
            </marker>
          </defs>
        </svg>
      );
    }

    case 'python-indexing': {
      const chars = ['P', 'y', 't', 'h', 'o', 'n'];
      return (
        <svg viewBox="0 0 560 150" className="edu-svg" role="img" aria-label="Chỉ số dương, âm và slicing Python">
          <rect x="0" y="0" width="560" height="150" rx="10" fill="var(--surface-muted)" />
          <text x="280" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
            s = &quot;Python&quot;  →  s[2:5] = &quot;tho&quot; (dừng trước stop = 5) · s[-1] = &quot;n&quot;
          </text>
          {chars.map((ch, i) => {
            const x = 90 + i * 64;
            const inSlice = i >= 2 && i < 5;
            return (
              <g key={ch + i}>
                <text x={x + 26} y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">{i}</text>
                <rect
                  x={x}
                  y="54"
                  width="54"
                  height="42"
                  rx="7"
                  fill={inSlice ? '#dcfce7' : 'var(--surface)'}
                  stroke={inSlice ? '#059669' : '#94a3b8'}
                  strokeWidth={inSlice ? '2.4' : '1.4'}
                />
                <text x={x + 27} y="80" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--text-primary)">{ch}</text>
                <text x={x + 26} y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">{i - 6}</text>
              </g>
            );
          })}
          <text x="48" y="46" fontSize="10" fill="#059669">Index +</text>
          <text x="48" y="114" fontSize="10" fill="#dc2626">Index −</text>
          <text x="280" y="138" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
            Vùng tô xanh: chỉ số 2, 3, 4 tương ứng s[2:5]
          </text>
        </svg>
      );
    }

    case 'numpy-axes':
      return (
        <svg viewBox="0 0 560 175" className="edu-svg" role="img" aria-label="Minh họa hướng cộng axis=0 và axis=1 trong NumPy">
          <rect x="0" y="0" width="560" height="175" rx="10" fill="var(--surface-muted)" />
          <text x="200" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#7c3aed">Ma trận a (2 hàng × 3 cột)</text>
          {[
            [1, 2, 3],
            [4, 5, 6],
          ].map((row, r) =>
            row.map((val, c) => (
              <g key={`${r}-${c}`}>
                <rect x={95 + c * 68} y={36 + r * 42} width="60" height="36" rx="6" fill="var(--surface)" stroke="#7c3aed" strokeWidth="1.5" />
                <text x={125 + c * 68} y={59 + r * 42} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">{val}</text>
              </g>
            ))
          )}
          {/* axis=1 */}
          <line x1="305" y1="54" x2="345" y2="54" stroke="#059669" strokeWidth="2.2" />
          <line x1="305" y1="96" x2="345" y2="96" stroke="#059669" strokeWidth="2.2" />
          <rect x="352" y="36" width="186" height="36" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="445" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">Hàng 0: 1+2+3 = 6</text>
          <rect x="352" y="78" width="186" height="36" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="445" y="101" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">Hàng 1: 4+5+6 = 15</text>
          <text x="445" y="24" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#047857">axis=1 → tính NGANG (từng hàng)</text>
          {/* axis=0 */}
          {[5, 7, 9].map((sum, c) => (
            <g key={sum}>
              <line x1={125 + c * 68} y1="116" x2={125 + c * 68} y2="132" stroke="#dc2626" strokeWidth="2.2" />
              <rect x={95 + c * 68} y="134" width="60" height="30" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.8" />
              <text x={125 + c * 68} y="153" textAnchor="middle" fontSize="13" fontWeight="800" fill="#b91c1c">{sum}</text>
            </g>
          ))}
          <text x="445" y="153" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b91c1c">
            axis=0 ↓ tính DỌC (từng cột: [5, 7, 9])
          </text>
        </svg>
      );

    case 'mean-vs-median':
      return (
        <svg viewBox="0 0 560 155" className="edu-svg" role="img" aria-label="Ảnh hưởng của giá trị ngoại lai đến Mean và Median">
          <rect x="0" y="0" width="560" height="155" rx="10" fill="var(--surface-muted)" />
          <text x="280" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
            5 đơn hàng: [100, 120, 150, 180, 10.000] nghìn đồng
          </text>
          <line x1="40" y1="86" x2="520" y2="86" stroke="#94a3b8" strokeWidth="2" />
          {[65, 85, 110, 135].map((cx, i) => (
            <circle key={i} cx={cx} cy="86" r="7" fill="#2563eb" />
          ))}
          <circle cx="495" cy="86" r="9" fill="#dc2626" />
          <text x="495" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#dc2626">Outlier: 10.000</text>
          <line x1="110" y1="45" x2="110" y2="120" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 3" />
          <text x="110" y="138" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">Median = 150 (ổn định!)</text>
          <line x1="305" y1="45" x2="305" y2="120" stroke="#d97706" strokeWidth="2.2" strokeDasharray="4 3" />
          <text x="305" y="138" textAnchor="middle" fontSize="11" fontWeight="800" fill="#b45309">Mean = 2.110 (bị kéo lệch mạnh!)</text>
        </svg>
      );

    case 'pandas-merge': {
      const joins = [
        { name: 'inner', desc: 'Chỉ phần chung {A}', leftFill: 'none', rightFill: 'none', midFill: '#4f46e5' },
        { name: 'left', desc: 'Mọi hàng Trái {A, B}', leftFill: '#4f46e5', rightFill: 'none', midFill: '#4f46e5' },
        { name: 'right', desc: 'Mọi hàng Phải {A, C}', leftFill: 'none', rightFill: '#4f46e5', midFill: '#4f46e5' },
        { name: 'outer', desc: 'Tất cả {A, B, C}', leftFill: '#4f46e5', rightFill: '#4f46e5', midFill: '#4f46e5' },
      ];
      return (
        <svg viewBox="0 0 600 135" className="edu-svg" role="img" aria-label="4 kiểu ghép bảng pd.merge">
          <rect x="0" y="0" width="600" height="135" rx="10" fill="var(--surface-muted)" />
          {joins.map((j, idx) => {
            const ox = 16 + idx * 145;
            return (
              <g key={j.name}>
                <rect x={ox} y="12" width="134" height="110" rx="8" fill="var(--surface)" stroke="#cbd5e1" />
                <text x={ox + 67} y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f46e5">how=&apos;{j.name}&apos;</text>
                <circle cx={ox + 50} cy="66" r="24" fill={j.leftFill} fillOpacity="0.28" stroke="#4f46e5" strokeWidth="1.8" />
                <circle cx={ox + 84} cy="66" r="24" fill={j.rightFill} fillOpacity="0.28" stroke="#0891b2" strokeWidth="1.8" />
                <ellipse cx={ox + 67} cy="66" rx="10" ry="18" fill={j.midFill} fillOpacity="0.55" />
                <text x={ox + 42} y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">B</text>
                <text x={ox + 67} y="70" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">A</text>
                <text x={ox + 92} y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">C</text>
                <text x={ox + 67} y="110" textAnchor="middle" fontSize="10" fill="var(--text-muted)">{j.desc}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wide-to-long':
      return (
        <svg viewBox="0 0 580 150" className="edu-svg" role="img" aria-label="Chuyển đổi bảng Rộng sang Dài với melt và pivot">
          <rect x="0" y="0" width="580" height="150" rx="10" fill="var(--surface-muted)" />
          <rect x="18" y="28" width="195" height="92" rx="8" fill="var(--surface)" stroke="#4f46e5" strokeWidth="1.8" />
          <text x="115" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f46e5">Bảng Rộng (Wide)</text>
          <text x="48" y="54" fontSize="11" fontWeight="700" fill="var(--text-primary)">Kênh</text>
          <text x="112" y="54" fontSize="11" fontWeight="700" fill="#0891b2">T1</text>
          <text x="166" y="54" fontSize="11" fontWeight="700" fill="#0891b2">T2</text>
          <line x1="26" y1="64" x2="205" y2="64" stroke="#cbd5e1" />
          <text x="48" y="92" fontSize="11" fill="var(--text-primary)">Email</text>
          <text x="112" y="92" fontSize="11" fontWeight="700" fill="var(--text-primary)">10</text>
          <text x="166" y="92" fontSize="11" fontWeight="700" fill="var(--text-primary)">25</text>

          <path d="M 225 58 L 325 58" stroke="#dc2626" strokeWidth="2.4" />
          <text x="275" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626">melt() →</text>
          <path d="M 325 95 L 225 95" stroke="#059669" strokeWidth="2.4" />
          <text x="275" y="114" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">← pivot / pivot_table()</text>

          <rect x="340" y="28" width="222" height="106" rx="8" fill="var(--surface)" stroke="#059669" strokeWidth="1.8" />
          <text x="451" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">Bảng Dài (Long)</text>
          <text x="366" y="52" fontSize="11" fontWeight="700" fill="var(--text-primary)">Kênh</text>
          <text x="438" y="52" fontSize="11" fontWeight="700" fill="#0891b2">Tháng</text>
          <text x="512" y="52" fontSize="11" fontWeight="700" fill="#059669">Thu</text>
          <line x1="348" y1="62" x2="554" y2="62" stroke="#cbd5e1" />
          <text x="366" y="86" fontSize="11" fill="var(--text-primary)">Email</text>
          <text x="438" y="86" fontSize="11" fill="var(--text-primary)">T1</text>
          <text x="512" y="86" fontSize="11" fontWeight="700" fill="var(--text-primary)">10</text>
          <text x="366" y="114" fontSize="11" fill="var(--text-primary)">Email</text>
          <text x="438" y="114" fontSize="11" fill="var(--text-primary)">T2</text>
          <text x="512" y="114" fontSize="11" fontWeight="700" fill="var(--text-primary)">25</text>
        </svg>
      );

    case 'boxplot-iqr':
      return (
        <svg viewBox="0 0 580 155" className="edu-svg" role="img" aria-label="Cấu trúc Boxplot và ngưỡng ngoại lai 1.5 IQR">
          <rect x="0" y="0" width="580" height="155" rx="10" fill="var(--surface-muted)" />
          <line x1="80" y1="75" x2="200" y2="75" stroke="#db2777" strokeWidth="2.4" />
          <line x1="80" y1="55" x2="80" y2="95" stroke="#db2777" strokeWidth="2.4" />
          <rect x="200" y="45" width="160" height="60" rx="6" fill="#fce7f3" stroke="#db2777" strokeWidth="2.4" />
          <line x1="275" y1="45" x2="275" y2="105" stroke="#9d174d" strokeWidth="3.2" />
          <line x1="360" y1="75" x2="465" y2="75" stroke="#db2777" strokeWidth="2.4" />
          <line x1="465" y1="55" x2="465" y2="95" stroke="#db2777" strokeWidth="2.4" />
          <circle cx="525" cy="75" r="7" fill="#dc2626" />
          <text x="80" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-muted)">Q1 − 1.5×IQR</text>
          <text x="200" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#db2777">Q1</text>
          <text x="275" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#9d174d">Median (Q2)</text>
          <text x="360" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#db2777">Q3</text>
          <text x="465" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-muted)">Q3 + 1.5×IQR</text>
          <text x="525" y="56" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#dc2626">Outlier!</text>
          <text x="280" y="144" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">
            IQR = Q3 − Q1 (chứa 50% dữ liệu ở giữa)
          </text>
        </svg>
      );

    case 'y-axis-truncation':
      return (
        <svg viewBox="0 0 580 165" className="edu-svg" role="img" aria-label="So sánh trục y gốc 0 vs trục cắt ở 95 phần trăm">
          <rect x="0" y="0" width="580" height="165" rx="10" fill="var(--surface-muted)" />
          {/* Good chart */}
          <text x="145" y="22" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">ĐÚNG: Trục gốc 0% (trung thực)</text>
          <line x1="60" y1="36" x2="60" y2="132" stroke="#64748b" strokeWidth="1.5" />
          <line x1="60" y1="132" x2="235" y2="132" stroke="#64748b" strokeWidth="1.5" />
          <rect x="92" y="42" width="44" height="90" fill="#059669" rx="4" />
          <rect x="164" y="40" width="44" height="92" fill="#0d9488" rx="4" />
          <text x="114" y="148" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">A (98%)</text>
          <text x="186" y="148" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">B (100%)</text>
          <text x="48" y="134" textAnchor="end" fontSize="10" fill="var(--text-muted)">0%</text>
          <text x="48" y="44" textAnchor="end" fontSize="10" fill="var(--text-muted)">100%</text>

          {/* Misleading chart */}
          <text x="435" y="22" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#dc2626">GÂY HIỂU NHẦM: Cắt trục ở 95%</text>
          <line x1="350" y1="36" x2="350" y2="132" stroke="#dc2626" strokeWidth="1.5" />
          <line x1="350" y1="132" x2="525" y2="132" stroke="#dc2626" strokeWidth="1.5" />
          <rect x="382" y="77" width="44" height="55" fill="#f87171" rx="4" />
          <rect x="454" y="40" width="44" height="92" fill="#dc2626" rx="4" />
          <text x="404" y="148" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">A (98%)</text>
          <text x="476" y="148" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">B (100%)</text>
          <text x="338" y="134" textAnchor="end" fontSize="10" fontWeight="700" fill="#dc2626">95%</text>
          <text x="338" y="44" textAnchor="end" fontSize="10" fill="var(--text-muted)">100%</text>
        </svg>
      );

    case 'train-val-test':
      return (
        <svg viewBox="0 0 600 130" className="edu-svg" role="img" aria-label="Chia tập Train Validation Test theo thời gian">
          <rect x="0" y="0" width="600" height="130" rx="10" fill="var(--surface-muted)" />
          <rect x="24" y="34" width="330" height="48" rx="8" fill="#0d9488" />
          <text x="189" y="56" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#ffffff">TRAIN (Tháng 1–9 · ~70%)</text>
          <text x="189" y="72" textAnchor="middle" fontSize="10" fill="#ccfbf1">Học mô hình &amp; fit Scaler/Imputer tại đây</text>
          <rect x="364" y="34" width="112" height="48" rx="8" fill="#d97706" />
          <text x="420" y="56" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">VAL (T10–11)</text>
          <text x="420" y="72" textAnchor="middle" fontSize="9.5" fill="#fef3c7">Chọn K, max_depth</text>
          <rect x="486" y="34" width="90" height="48" rx="8" fill="#dc2626" />
          <text x="531" y="56" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">TEST (T12)</text>
          <text x="531" y="72" textAnchor="middle" fontSize="9.5" fill="#fee2e2">Chấm cuối 1 lần</text>
          <text x="300" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">
            Chống Data Leakage: KHÔNG bao giờ fit chuẩn hóa/điền thiếu trên toàn bộ dữ liệu trước khi chia!
          </text>
        </svg>
      );

    case 'overfit-underfit':
      return (
        <svg viewBox="0 0 580 175" className="edu-svg" role="img" aria-label="Đường cong lỗi Overfitting và Underfitting">
          <rect x="0" y="0" width="580" height="175" rx="10" fill="var(--surface-muted)" />
          <line x1="64" y1="22" x2="64" y2="142" stroke="#64748b" strokeWidth="1.6" />
          <line x1="64" y1="142" x2="540" y2="142" stroke="#64748b" strokeWidth="1.6" />
          <text x="26" y="84" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)" transform="rotate(-90 26 84)">Sai số (Error)</text>
          <text x="300" y="162" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">Độ phức tạp mô hình (VD: độ sâu cây max_depth) →</text>
          {/* Train error */}
          <path d="M 85 44 C 190 95, 330 124, 515 134" fill="none" stroke="#2563eb" strokeWidth="2.8" />
          {/* Val error */}
          <path d="M 85 38 C 190 98, 290 104, 345 90 C 415 72, 470 50, 515 36" fill="none" stroke="#dc2626" strokeWidth="2.8" />
          <line x1="295" y1="28" x2="295" y2="142" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 4" />
          <text x="145" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">Underfitting</text>
          <text x="295" y="22" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">Good Fit</text>
          <text x="455" y="114" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626">Overfitting</text>
          <text x="498" y="128" fontSize="10" fontWeight="700" fill="#2563eb">Train error</text>
          <text x="488" y="28" fontSize="10" fontWeight="700" fill="#dc2626">Test error</text>
        </svg>
      );

    case 'confusion-roc':
      return (
        <svg viewBox="0 0 600 175" className="edu-svg" role="img" aria-label="Ma trận nhầm lẫn và đường cong ROC AUC">
          <rect x="0" y="0" width="600" height="175" rx="10" fill="var(--surface-muted)" />
          {/* Confusion Matrix */}
          <text x="155" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-primary)">Ma trận nhầm lẫn</text>
          <rect x="44" y="34" width="108" height="56" rx="6" fill="#dcfce7" stroke="#059669" strokeWidth="1.8" />
          <text x="98" y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">TP</text>
          <text x="98" y="76" textAnchor="middle" fontSize="9.5" fill="#065f46">Phát hiện đúng</text>

          <rect x="160" y="34" width="108" height="56" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
          <text x="214" y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#b91c1c">FP</text>
          <text x="214" y="76" textAnchor="middle" fontSize="9.5" fill="#991b1b">Báo nhầm (↓Prec)</text>

          <rect x="44" y="98" width="108" height="56" rx="6" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.8" />
          <text x="98" y="122" textAnchor="middle" fontSize="13" fontWeight="800" fill="#c2410c">FN</text>
          <text x="98" y="140" textAnchor="middle" fontSize="9.5" fill="#9a3412">Bỏ sót (↓Recall)</text>

          <rect x="160" y="98" width="108" height="56" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
          <text x="214" y="122" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d4ed8">TN</text>
          <text x="214" y="140" textAnchor="middle" fontSize="9.5" fill="#1e40af">Đoán âm đúng</text>

          {/* ROC Curve */}
          <text x="455" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text-primary)">Đường cong ROC (AUC)</text>
          <rect x="355" y="34" width="200" height="114" fill="var(--surface)" stroke="#94a3b8" />
          <line x1="355" y1="148" x2="555" y2="34" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.4" />
          <path d="M 355 148 Q 375 48, 555 34 L 555 148 Z" fill="#0d9488" fillOpacity="0.16" />
          <path d="M 355 148 Q 375 48, 555 34" fill="none" stroke="#0d9488" strokeWidth="2.8" />
          <text x="470" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f766e">AUC ≈ 0.84</text>
          <text x="455" y="164" textAnchor="middle" fontSize="10" fill="var(--text-muted)">FPR = FP / (FP + TN) →</text>
          <text x="342" y="92" textAnchor="middle" fontSize="10" fill="var(--text-muted)" transform="rotate(-90 342 92)">TPR (Recall)</text>
        </svg>
      );
  }
}
