import type { CodeTypingExercise } from '@/types';

export const CODE_EXERCISES: CodeTypingExercise[] = [
  {
    id: 'ex-ch01-cost-per-order',
    chapterId: 'ch01',
    nodeId: 'ch01-t01',
    title: 'Tính và so sánh Chi phí trên mỗi đơn hàng (CPA)',
    language: 'python',
    priority: 'important',
    goal: 'Gõ thành thạo phép chia chuẩn và f-string để so sánh hiệu quả chi phí hai kênh tiếp thị.',
    inputDescription: 'Email: 120.000đ / 12 đơn; Social: 210.000đ / 30 đơn.',
    expectedOutput: 'Email: 10000.0 đ/đơn\nSocial: 7000.0 đ/đơn',
    referenceCode: `email_cpo = 120_000 / 12
social_cpo = 210_000 / 30
print(f"Email: {email_cpo} đ/đơn")
print(f"Social: {social_cpo} đ/đơn")`,
    explanationLines: [
      { line: 'email_cpo = 120_000 / 12', explanation: 'Tính chi phí trung bình trên 1 đơn hàng của Email (= 10000.0).' },
      { line: 'social_cpo = 210_000 / 30', explanation: 'Tính chi phí trung bình trên 1 đơn hàng của Mạng xã hội (= 7000.0).' },
      { line: 'print(f"Email: {email_cpo} đ/đơn")', explanation: 'In chuỗi định dạng bằng f-string.' },
    ],
    fillBlankTemplate: `email_cpo = 120_000 ___ 12
social_cpo = 210_000 / 30
print(___"Social: {social_cpo} đ/đơn")`,
    fillBlankAnswers: ['/', 'f'],
    buggyCode: `email_cpo = 120_000 // 12
social_cpo = 210_000 / 0
print("Social: {social_cpo} đ/đơn")`,
    bugHint: 'Chú ý chia cho 0 gây ZeroDivisionError, phép chia / trả float và thiếu chữ f trước chuỗi.',
    outputQuestion: 'Đoạn mã tham chiếu in ra số chi phí của kênh Social là bao nhiêu?',
    outputAnswer: '7000.0',
    explainTargetLine: 'email_cpo = 120_000 / 12',
    explainReference: 'Gán kết quả phép chia thực (float) 120000 cho 12 vào biến email_cpo; dấu gạch dưới _ chỉ để dễ đọc số lớn.',
    freeCodingPrompt: 'Viết đoạn mã tính CPA cho kênh A (200_000đ, 20 đơn) và kênh B (1_000_000đ, 50 đơn), sau đó in tên kênh có CPA thấp hơn.',
    staticCriteria: ['Tính thương chi phí / số đơn cho cả 2 kênh', 'Sử dụng câu lệnh so sánh if để in kênh hiệu quả hơn'],
    examReferences: ['CURR-CH01-Q01'],
  },
  {
    id: 'ex-ch02-operators',
    chapterId: 'ch02',
    nodeId: 'ch02-t02',
    title: 'Toán tử //, %, / và chuyển đổi kiểu int()',
    language: 'python',
    priority: 'critical',
    goal: 'Ghi nhớ sự khác nhau giữa chia nguyên //, chia dư % và chia thực / trong Python.',
    inputDescription: "Chuỗi '17' và kích thước mỗi gói là 5.",
    expectedOutput: '3 2 3.4',
    referenceCode: `n = int('17')
print(n // 5, n % 5, n / 5)`,
    explanationLines: [
      { line: "n = int('17')", explanation: 'Chuyển chuỗi chữ số sang số nguyên int.' },
      { line: 'print(n // 5, n % 5, n / 5)', explanation: 'In lần lượt phần nguyên (3), phần dư (2) và thương thực (3.4).' },
    ],
    fillBlankTemplate: `n = ___('17')
print(n ___ 5, n ___ 5, n / 5)`,
    fillBlankAnswers: ['int', '//', '%'],
    buggyCode: `n = '17'
print(n // 5, n % 5, n / 5)`,
    bugHint: 'Biến n đang là chuỗi str nên không thể chia cho số nguyên → TypeError. Cần ép kiểu bằng int().',
    outputQuestion: 'Với n = 27, giá trị của (n // 6, n % 6) là gì?',
    outputAnswer: '4 và 3',
    explainTargetLine: 'print(n // 5, n % 5, n / 5)',
    explainReference: '// lấy thương làm tròn xuống, % lấy phần dư, / luôn trả về số thực float.',
    freeCodingPrompt: 'Viết mã chuyển chuỗi "27" thành số nguyên rồi in số hộp đầy (6 món/hộp) và số món còn dư.',
    staticCriteria: ['Dùng int() để ép kiểu chuỗi', 'Dùng // cho số hộp đầy và % cho số món dư'],
    examReferences: ['EXAM-03-Q09', 'CURR-CH02-Q02'],
  },
  {
    id: 'ex-ch02-structures',
    chapterId: 'ch02',
    nodeId: 'ch02-t04',
    title: 'Loại trùng bằng set() và tra cứu an toàn dict.get()',
    language: 'python',
    priority: 'critical',
    goal: 'Thành thạo thao tác loại trùng lặp với set() và tránh KeyError bằng dict.get(key, default).',
    inputDescription: "codes = ['A', 'A', 'B'], revenue = {'Tìm kiếm': 120}",
    expectedOutput: '2 0',
    referenceCode: `codes = ['A', 'A', 'B']
revenue = {'Tìm kiếm': 120}
print(len(set(codes)), revenue.get('Mạng xã hội', 0))`,
    explanationLines: [
      { line: 'len(set(codes))', explanation: 'Chuyển list sang set loại trùng còn 2 phần tử duy nhất.' },
      { line: "revenue.get('Mạng xã hội', 0)", explanation: 'Trả về 0 thay vì báo KeyError khi khóa không tồn tại.' },
    ],
    fillBlankTemplate: `codes = ['A', 'A', 'B']
revenue = {'Tìm kiếm': 120}
print(len(___(codes)), revenue.___('Mạng xã hội', 0))`,
    fillBlankAnswers: ['set', 'get'],
    buggyCode: `codes = ['A', 'A', 'B']
revenue = {'Tìm kiếm': 120}
print(len(set(codes)), revenue['Mạng xã hội'])`,
    bugHint: "Truy cập trực tiếp revenue['Mạng xã hội'] gây KeyError vì khóa chưa có. Thay bằng revenue.get('Mạng xã hội', 0).",
    outputQuestion: "Cho person = {'name': 'Minh'}; print(person.get('job', 'Lecturer')) in ra gì?",
    outputAnswer: 'Lecturer',
    explainTargetLine: "revenue.get('Mạng xã hội', 0)",
    explainReference: 'Phương thức .get(key, default) tìm khóa trong dict và trả giá trị dự phòng 0 nếu không thấy.',
    freeCodingPrompt: 'Cho danh sách email có trùng lặp, đếm số email duy nhất bằng set() và tra doanh thu kênh "Email" mặc định 0.',
    staticCriteria: ['Sử dụng set() kết hợp len()', 'Sử dụng .get(key, 0)'],
    examReferences: ['EXAM-03-Q10', 'CURR-CH02-Q04'],
  },
  {
    id: 'ex-ch02-comprehension',
    chapterId: 'ch02',
    nodeId: 'ch02-t06',
    title: 'Lọc danh sách bằng List Comprehension',
    language: 'python',
    priority: 'critical',
    goal: 'Gõ chuẩn cú pháp [expr for x in seq if condition] không nhầm vị trí if và for.',
    inputDescription: 'orders = [40, 120, 80], ngưỡng >= 60.',
    expectedOutput: '[120, 80]',
    referenceCode: `orders = [40, 120, 80]
large = [value for value in orders if value >= 60]
print(large)`,
    explanationLines: [
      { line: 'orders = [40, 120, 80]', explanation: 'Khởi tạo danh sách giá trị đơn hàng.' },
      { line: '[value for value in orders if value >= 60]', explanation: 'Duyệt từng phần tử và chỉ giữ lại giá trị ≥ 60.' },
    ],
    fillBlankTemplate: `orders = [40, 120, 80]
large = [value ___ value in orders ___ value >= 60]
print(large)`,
    fillBlankAnswers: ['for', 'if'],
    buggyCode: `orders = [40, 120, 80]
large = [value if value >= 60 for value in orders]
print(large)`,
    bugHint: 'Khi chỉ lọc (không có else), mệnh đề if PHẢI đứng SAU vòng lặp for.',
    outputQuestion: 'Với numbers = [1, 2, 3, 4, 5], [x**2 for x in numbers if x % 2 != 0] trả về gì?',
    outputAnswer: '[1, 9, 25]',
    explainTargetLine: 'large = [value for value in orders if value >= 60]',
    explainReference: 'List comprehension lặp qua orders, lọc các giá trị từ 60 trở lên và tạo list mới giữ nguyên thứ tự.',
    freeCodingPrompt: 'Dùng List Comprehension lấy tất cả số chẵn trong nums = [1, 2, 3, 4, 5, 6].',
    staticCriteria: ['Cú pháp [x for x in nums if x % 2 == 0]'],
    examReferences: ['EXAM-03-Q13', 'CURR-CH02-Q06'],
  },
  {
    id: 'ex-ch02-function',
    chapterId: 'ch02',
    nodeId: 'ch02-t07',
    title: 'Định nghĩa hàm với tham số mặc định và return',
    language: 'python',
    priority: 'important',
    goal: 'Ghi nhớ từ khóa def, dấu hai chấm, tham số mặc định và từ khóa return.',
    inputDescription: 'total=200, discount mặc định 0.10 hoặc truyền 0.25.',
    expectedOutput: '180.0 150.0',
    referenceCode: `def net_sales(total, discount=0.10):
    return total * (1 - discount)

print(net_sales(200), net_sales(200, 0.25))`,
    explanationLines: [
      { line: 'def net_sales(total, discount=0.10):', explanation: 'Khai báo hàm với giá trị mặc định discount=0.10.' },
      { line: '    return total * (1 - discount)', explanation: 'Trả về doanh thu sau chiết khấu để dùng tiếp.' },
    ],
    fillBlankTemplate: `___ net_sales(total, discount=0.10):
    ___ total * (1 - discount)

print(net_sales(200), net_sales(200, 0.25))`,
    fillBlankAnswers: ['def', 'return'],
    buggyCode: `def net_sales(total, discount=0.10)
    print(total * (1 - discount))`,
    bugHint: 'Thiếu dấu hai chấm (:) cuối dòng def và dùng print() thay vì return nên hàm trả về None.',
    outputQuestion: 'Nếu hàm chỉ gọi print(15000) mà không có return, biến x = ham() có giá trị gì?',
    outputAnswer: 'None',
    explainTargetLine: '    return total * (1 - discount)',
    explainReference: 'Trả kết quả tính toán về nơi gọi hàm; khác hoàn toàn với print() chỉ hiển thị ra màn hình.',
    freeCodingPrompt: 'Viết hàm delivery_fee(km, rate=5000) trả về phí giao hàng km * rate.',
    staticCriteria: ['Dùng def với tham số mặc định', 'Dùng return trả về tích'],
    examReferences: ['EXAM-03-Q14', 'CURR-CH02-Q07'],
  },
  {
    id: 'ex-ch03-numpy-axis',
    chapterId: 'ch03',
    nodeId: 'ch03-t04',
    title: 'Tính tổng NumPy theo axis=0 (cột) và axis=1 (hàng)',
    language: 'python',
    priority: 'critical',
    goal: 'Khắc sâu hướng giảm trục của axis=0 và axis=1 trên mảng 2 chiều.',
    inputDescription: 'a = np.array([[10, 20], [30, 40]])',
    expectedOutput: '[40, 60]\n[30, 70]',
    referenceCode: `import numpy as np
a = np.array([[10, 20], [30, 40]])
print(a.sum(axis=0).tolist())
print(a.sum(axis=1).tolist())`,
    explanationLines: [
      { line: 'a.sum(axis=0)', explanation: 'Cộng dọc xuống theo từng cột → [40, 60].' },
      { line: 'a.sum(axis=1)', explanation: 'Cộng ngang sang theo từng hàng → [30, 70].' },
    ],
    fillBlankTemplate: `import numpy as np
a = np.array([[10, 20], [30, 40]])
print(a.sum(axis=___).tolist())
print(a.sum(axis=___).tolist())`,
    fillBlankAnswers: ['0', '1'],
    buggyCode: `import numpy as np
a = np.array([[10, 20], [30, 40]])
print(a.sum(axis=2))`,
    bugHint: 'Mảng 2 chiều chỉ có axis=0 (cột) và axis=1 (hàng); axis=2 gây AxisError.',
    outputQuestion: 'Với A = np.arange(1, 7).reshape(2, 3), A.sum(axis=0) trả về gì?',
    outputAnswer: '[5 7 9]',
    explainTargetLine: 'print(a.sum(axis=0).tolist())',
    explainReference: 'axis=0 cộng dọc qua các hàng để cho ra tổng riêng của từng cột.',
    freeCodingPrompt: 'Tạo mảng 2×3 từ 1 đến 6 rồi in trung bình từng hàng bằng .mean(axis=1).',
    staticCriteria: ['Sử dụng np.arange hoặc np.array', 'Gọi .mean(axis=1)'],
    examReferences: ['EXAM-01-Q10', 'EXAM-03-Q18', 'CURR-CH03-Q04'],
  },
  {
    id: 'ex-ch03-mask-where',
    chapterId: 'ch03',
    nodeId: 'ch03-t05',
    title: 'Điều kiện vector hóa với np.where, any() và all()',
    language: 'python',
    priority: 'critical',
    goal: 'Luyện gõ np.where(condition, x, y) và kiểm tra điều kiện trên mảng Boolean.',
    inputDescription: 'clicks = np.array([12, 25]), ngưỡng 20.',
    expectedOutput: "['Thiếu', 'Đạt']\nTrue False",
    referenceCode: `import numpy as np
clicks = np.array([12, 25])
passed = clicks >= 20
print(np.where(passed, 'Đạt', 'Thiếu').tolist())
print(passed.any(), passed.all())`,
    explanationLines: [
      { line: 'passed = clicks >= 20', explanation: 'Tạo mảng Boolean [False, True].' },
      { line: "np.where(passed, 'Đạt', 'Thiếu')", explanation: 'Chọn "Đạt" tại vị trí True và "Thiếu" tại vị trí False.' },
      { line: 'passed.any(), passed.all()', explanation: 'any() trả True (có ít nhất 1 True), all() trả False.' },
    ],
    fillBlankTemplate: `import numpy as np
clicks = np.array([12, 25])
passed = clicks >= 20
print(np.___(passed, 'Đạt', 'Thiếu').tolist())
print(passed.___(), passed.all())`,
    fillBlankAnswers: ['where', 'any'],
    buggyCode: `import numpy as np
clicks = np.array([12, 25])
passed = clicks >= 20
print(np.where(passed, 'Thiếu', 'Đạt'))`,
    bugHint: 'Đối số thứ 2 của np.where là giá trị khi ĐÚNG (True), đối số thứ 3 là giá trị khi SAI (False) — đang bị đảo ngược!',
    outputQuestion: 'Với orders = np.array([8, 15, 21]); dat = orders >= 15, biểu thức nào đếm số ngày đạt mục tiêu?',
    outputAnswer: 'dat.sum()',
    explainTargetLine: "print(np.where(passed, 'Đạt', 'Thiếu').tolist())",
    explainReference: 'np.where là phiên bản vector hóa của biểu thức điều kiện (x if cond else y).',
    freeCodingPrompt: 'Dùng np.where gán nhãn "Cao" nếu giá >= 100 ngược lại "Thấp" cho mảng [80, 120, 150].',
    staticCriteria: ['Tạo np.array', 'Gọi np.where với 3 đối số'],
    examReferences: ['EXAM-03-Q19', 'CURR-CH03-Q05'],
  },
  {
    id: 'ex-ch03-pandas-loc',
    chapterId: 'ch03',
    nodeId: 'ch03-t09',
    title: 'Phân biệt truy xuất .loc (nhãn) và .iloc (vị trí)',
    language: 'python',
    priority: 'critical',
    goal: 'Gõ thành thạo .loc và .iloc khi DataFrame có nhãn hàng tùy chỉnh [10, 20].',
    inputDescription: "df = pd.DataFrame({'don': [4, 7]}, index=[10, 20])",
    expectedOutput: '7 4',
    referenceCode: `import pandas as pd
df = pd.DataFrame({'don': [4, 7]}, index=[10, 20])
print(df.loc[20, 'don'], df.iloc[0, 0])`,
    explanationLines: [
      { line: "df.loc[20, 'don']", explanation: 'Truy xuất theo NHÃN hàng 20 và tên cột "don" → 7.' },
      { line: 'df.iloc[0, 0]', explanation: 'Truy xuất theo VỊ TRÍ hàng 0, cột 0 → 4.' },
    ],
    fillBlankTemplate: `import pandas as pd
df = pd.DataFrame({'don': [4, 7]}, index=[10, 20])
print(df.___[20, 'don'], df.___[0, 0])`,
    fillBlankAnswers: ['loc', 'iloc'],
    buggyCode: `import pandas as pd
df = pd.DataFrame({'don': [4, 7]}, index=[10, 20])
print(df.iloc[20, 'don'])`,
    bugHint: '.iloc chỉ nhận chỉ số nguyên vị trí (0, 1...), không nhận nhãn 20 hay tên cột "don". Phải dùng .loc.',
    outputQuestion: 'Với df có nhãn hàng [2, 0, 1] và cột don = [6, 18, 9], df.loc[0, "don"] và df.iloc[0, 0] lần lượt là bao nhiêu?',
    outputAnswer: '18 và 6',
    explainTargetLine: "print(df.loc[20, 'don'], df.iloc[0, 0])",
    explainReference: '.loc tìm hàng có label bằng 20; .iloc tìm hàng ở vị trí đầu tiên (index 0).',
    freeCodingPrompt: 'Tạo DataFrame gồm 2 cột A, B rồi lọc các hàng có A > 2 và B < 5 bằng toán tử &.',
    staticCriteria: ['Sử dụng dấu ngoặc quanh từng điều kiện', 'Sử dụng toán tử & (không dùng and)'],
    examReferences: ['EXAM-01-Q13', 'EXAM-03-Q22', 'CURR-CH03-Q09'],
  },
  {
    id: 'ex-ch04-read-csv',
    chapterId: 'ch04',
    nodeId: 'ch04-t02',
    title: 'Đọc CSV phân tách chấm phẩy không tiêu đề bằng pd.read_csv',
    language: 'python',
    priority: 'critical',
    goal: 'Thuộc lòng bộ tham số sep, header=None, names=[...] của pd.read_csv().',
    inputDescription: "Văn bản 'Email;12\\nTìm kiếm;20'",
    expectedOutput: '[12, 20]',
    referenceCode: `from io import StringIO
import pandas as pd
text = StringIO('Email;12\\nTìm kiếm;20')
df = pd.read_csv(text, sep=';', header=None, names=['kenh', 'don'])
print(df['don'].tolist())`,
    explanationLines: [
      { line: "sep=';'", explanation: 'Chỉ định dấu phân tách cột là dấu chấm phẩy.' },
      { line: "header=None, names=['kenh', 'don']", explanation: 'Không lấy dòng đầu làm tiêu đề và tự đặt tên 2 cột.' },
    ],
    fillBlankTemplate: `df = pd.read_csv(text, ___=';', ___=None, ___=['kenh', 'don'])`,
    fillBlankAnswers: ['sep', 'header', 'names'],
    buggyCode: `df = pd.read_csv(text, sep=';', header=0, columns=['kenh', 'don'])`,
    bugHint: 'read_csv dùng names=[...] (không có tham số columns) và cần header=None để không mất dòng đầu tiên.',
    outputQuestion: 'Tham số nào của pd.read_csv() chỉ đọc 100 dòng đầu tiên để xem trước dữ liệu?',
    outputAnswer: 'nrows=100',
    explainTargetLine: "df = pd.read_csv(text, sep=';', header=None, names=['kenh', 'don'])",
    explainReference: 'Đọc dữ liệu phân tách bằng dấu chấm phẩy, giữ dòng đầu làm dữ liệu và gán nhãn cột mới.',
    freeCodingPrompt: 'Viết lệnh đọc file "data.csv" có dòng 0 là tiêu đề, bỏ qua 2 dòng mô tả (vị trí 1 và 2) rồi xuất ra "clean.csv" không kèm index.',
    staticCriteria: ['Dùng skiprows=[1, 2]', 'Dùng to_csv("clean.csv", index=False)'],
    examReferences: ['EXAM-01-Q14', 'EXAM-02-Q07', 'EXAM-03-Q23'],
  },
  {
    id: 'ex-ch04-sqlite',
    chapterId: 'ch04',
    nodeId: 'ch04-t08',
    title: 'Truy vấn SQLite tham số hóa trong Python',
    language: 'python',
    priority: 'important',
    goal: 'Ghi nhớ luồng sqlite3: connect → execute (SELECT ... WHERE ?) → fetchall → close.',
    inputDescription: 'Bảng campaign gồm Email (12) và Mạng xã hội (8).',
    expectedOutput: "[('Email',)]",
    referenceCode: `import sqlite3
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE campaign (kenh TEXT, don INTEGER)')
con.executemany('INSERT INTO campaign VALUES (?, ?)', [('Email', 12), ('Mạng xã hội', 8)])
con.commit()
rows = con.execute('SELECT kenh FROM campaign WHERE don >= ?', (10,)).fetchall()
print(rows)
con.close()`,
    explanationLines: [
      { line: "sqlite3.connect(':memory:')", explanation: 'Mở kết nối cơ sở dữ liệu SQLite trong RAM.' },
      { line: 'SELECT kenh FROM campaign WHERE don >= ?', explanation: 'Chọn cột kenh và lọc hàng đạt từ 10 đơn trở lên.' },
    ],
    fillBlankTemplate: `rows = con.execute('___ kenh ___ campaign ___ don >= ?', (10,)).fetchall()`,
    fillBlankAnswers: ['SELECT', 'FROM', 'WHERE'],
    buggyCode: `rows = con.execute('SELECT kenh FROM campaign WHERE don > 10').fetchall()`,
    bugHint: 'Đề yêu cầu "từ 10 đơn trở lên" (ít nhất 10) nên cần dùng >= thay vì >.',
    outputQuestion: 'Truy vấn lấy tên các kênh có ít nhất 25 đơn từ bảng campaign là gì?',
    outputAnswer: 'SELECT kenh FROM campaign WHERE don >= 25',
    explainTargetLine: "rows = con.execute('SELECT kenh FROM campaign WHERE don >= ?', (10,)).fetchall()",
    explainReference: 'Thực thi truy vấn SELECT có tham số hóa (?) để lọc các kênh có ít nhất 10 đơn và lấy toàn bộ dòng kết quả.',
    freeCodingPrompt: 'Viết câu lệnh pd.read_sql_query lấy toàn bộ cột từ bảng campaign có don >= 25 qua kết nối con.',
    staticCriteria: ['Sử dụng pd.read_sql_query', 'Câu SQL có SELECT ... FROM campaign WHERE don >= 25'],
    examReferences: ['CURR-CH04-Q08'],
  },
  {
    id: 'ex-ch05-missing',
    chapterId: 'ch05',
    nodeId: 'ch05-t04',
    title: 'Xử lý giá trị thiếu với dropna(subset) và fillna(median)',
    language: 'python',
    priority: 'critical',
    goal: 'Gõ chuẩn cú pháp bỏ dòng thiếu theo cột cụ thể và điền khuyết bằng trung vị.',
    inputDescription: 'DataFrame 3 chiến dịch A, B, C với cột spend và email.',
    expectedOutput: "['A', 'C']",
    referenceCode: `import pandas as pd
df = pd.DataFrame({
    'id': ['A', 'B', 'C'],
    'spend': [20, None, 45],
    'email': [None, 'b@ex.com', 'c@ex.com']
})
print(df.dropna(subset=['spend'])['id'].tolist())`,
    explanationLines: [
      { line: "df.dropna(subset=['spend'])", explanation: 'Chỉ bỏ dòng bị thiếu ở cột spend, vẫn giữ dòng A dù thiếu email.' },
    ],
    fillBlankTemplate: `print(df.___(___=['spend'])['id'].tolist())`,
    fillBlankAnswers: ['dropna', 'subset'],
    buggyCode: `print(df.dropna()['id'].tolist())`,
    bugHint: 'Gọi dropna() không có subset sẽ xóa cả dòng A vì dòng A bị thiếu email!',
    outputQuestion: 'Lệnh df.dropna(axis=1) thực hiện công việc gì?',
    outputAnswer: 'Loại bỏ tất cả các cột có chứa giá trị thiếu',
    explainTargetLine: "print(df.dropna(subset=['spend'])['id'].tolist())",
    explainReference: 'Chỉ lọc bỏ các hàng có NaN tại cột spend rồi trích danh sách mã id còn lại.',
    freeCodingPrompt: 'Viết lệnh điền giá trị trung vị của cột Age vào các ô thiếu trong cột Age của DataFrame df.',
    staticCriteria: ['Dùng fillna()', 'Truyền df["Age"].median()'],
    examReferences: ['EXAM-03-Q28', 'EXAM-03-Q30', 'CURR-CH05-Q04'],
  },
  {
    id: 'ex-ch05-regex',
    chapterId: 'ch05',
    nodeId: 'ch05-t08',
    title: 'Kiểm tra mẫu mã chiến dịch bằng Regex trong Pandas',
    language: 'python',
    priority: 'important',
    goal: 'Thuộc các ký hiệu Regex: ^, $, \\d{3}, \\. và tiền tố raw string r"...".',
    inputDescription: "s = pd.Series(['CAM-007', 'XCAM-007', 'CAM-0079'])",
    expectedOutput: '[True, False, False]',
    referenceCode: `import pandas as pd
s = pd.Series(['CAM-007', 'XCAM-007', 'CAM-0079'])
print(s.str.contains(r'^CAM-\\d{3}$', na=False).tolist())`,
    explanationLines: [
      { line: "r'^CAM-\\d{3}$'", explanation: 'Neo đầu ^, tiền tố CAM-, đúng 3 chữ số \\d{3}, neo cuối $.' },
    ],
    fillBlankTemplate: `print(s.___.contains(r'___CAM-\\d{3}___', na=False).tolist())`,
    fillBlankAnswers: ['str', '^', '$'],
    buggyCode: `print(s.str.contains(r'CAM-\\d{3}', na=False).tolist())`,
    bugHint: 'Thiếu ^ và $ nên mẫu sẽ khớp nhầm cả XCAM-007 và CAM-0079!',
    outputQuestion: "Mẫu Regex nào chỉ khớp đúng 'sale.vn' và loại 'saleXvn' lẫn 'sale.vn.vn'?",
    outputAnswer: "r'^sale\\.vn$'",
    explainTargetLine: "print(s.str.contains(r'^CAM-\\d{3}$', na=False).tolist())",
    explainReference: 'Tạo mặt nạ Boolean kiểm tra từng chuỗi có khớp toàn bộ với định dạng CAM- kèm đúng 3 chữ số không.',
    freeCodingPrompt: 'Chuẩn hóa Series kênh có khoảng trắng và chữ hoa về chữ thường không khoảng trắng, rồi lấy danh sách nhãn duy nhất.',
    staticCriteria: ['Dùng .str.strip().str.lower()', 'Dùng .unique()'],
    examReferences: ['CURR-CH05-Q08'],
  },
  {
    id: 'ex-ch05-scaling',
    chapterId: 'ch05',
    nodeId: 'ch05-t10',
    title: 'Chuẩn hóa thang đo MinMaxScaler chuẩn không rò rỉ dữ liệu',
    language: 'python',
    priority: 'critical',
    goal: 'Ghi nhớ nguyên tắc fit trên tập train và transform trên tập test.',
    inputDescription: 'Train [[10], [30]], Test [[15]].',
    expectedOutput: '[[0.25]]',
    referenceCode: `from sklearn.preprocessing import MinMaxScaler
scaler = MinMaxScaler()
scaler.fit([[10], [30]])
print(scaler.transform([[15]]).tolist())`,
    explanationLines: [
      { line: 'scaler.fit([[10], [30]])', explanation: 'Chỉ học min=10, max=30 trên tập huấn luyện.' },
      { line: 'scaler.transform([[15]])', explanation: 'Áp dụng (15 − 10)/(30 − 10) = 0.25 cho dữ liệu test.' },
    ],
    fillBlankTemplate: `from sklearn.preprocessing import MinMaxScaler
scaler = MinMaxScaler()
scaler.___([[10], [30]])
print(scaler.___([[15]]).tolist())`,
    fillBlankAnswers: ['fit', 'transform'],
    buggyCode: `scaler = MinMaxScaler()
scaler.fit_transform([[10], [30]])
print(scaler.fit_transform([[15]]))`,
    bugHint: 'Gọi lại fit_transform() trên tập test sẽ học lại min/max của test và trả về [[0.0]] — sai nghiêm trọng!',
    outputQuestion: 'Sau khi chuẩn hóa Z-score (StandardScaler), giá trị mean và std của biến mới là bao nhiêu?',
    outputAnswer: 'mean = 0, std = 1',
    explainTargetLine: 'print(scaler.transform([[15]]).tolist())',
    explainReference: 'Dùng tham số min và max đã học từ tập train để biến đổi dữ liệu mới mà không gây rò rỉ.',
    freeCodingPrompt: 'Khởi tạo RobustScaler (chống ngoại lai cho giá nhà), fit trên X_train và transform cho cả X_train lẫn X_test.',
    staticCriteria: ['Import RobustScaler', 'fit trên X_train và transform trên X_test'],
    examReferences: ['EXAM-01-Q21', 'EXAM-02-Q14', 'EXAM-03-Q32'],
  },
  {
    id: 'ex-ch06-groupby-merge',
    chapterId: 'ch06',
    nodeId: 'ch06-t04',
    title: 'Tổng hợp groupby và ghép bảng pd.merge',
    language: 'python',
    priority: 'critical',
    goal: 'Gõ thành thạo chuỗi lệnh groupby + sum/mean + sort_values thường xuất hiện trong EXAM-01.',
    inputDescription: 'Bảng giao dịch theo kênh Search và Email.',
    expectedOutput: "{'Email': 80, 'Search': 300}",
    referenceCode: `import pandas as pd
df = pd.DataFrame({
    'kenh': ['Search', 'Search', 'Email'],
    'thu': [100, 200, 80]
})
print(df.groupby('kenh')['thu'].sum().to_dict())`,
    explanationLines: [
      { line: "df.groupby('kenh')['thu'].sum()", explanation: 'Gom nhóm theo kenh và cộng tổng cột thu.' },
    ],
    fillBlankTemplate: `print(df.___('kenh')['thu'].___().to_dict())`,
    fillBlankAnswers: ['groupby', 'sum'],
    buggyCode: `print(df.group_by('kenh')['thu'].sum())`,
    bugHint: 'Tên phương thức đúng trong Pandas là groupby (viết liền, không có dấu gạch dưới).',
    outputQuestion: 'Để giữ toàn bộ sản phẩm của SanPham trong pd.merge(GiaBan, SanPham, on="ma_sp", how=?), cần chọn how bằng gì?',
    outputAnswer: 'right',
    explainTargetLine: "print(df.groupby('kenh')['thu'].sum().to_dict())",
    explainReference: 'Chia DataFrame theo từng giá trị duy nhất của cột kenh rồi tính tổng doanh thu mỗi kênh.',
    freeCodingPrompt: 'Viết lệnh ghép GiaBan và SanPham theo cột ma_sp sao cho giữ toàn bộ sản phẩm của SanPham (đứng bên phải).',
    staticCriteria: ['Gọi pd.merge(GiaBan, SanPham, ...)', 'on="ma_sp"', 'how="right"'],
    examReferences: ['EXAM-01-Q24', 'EXAM-01-Q25', 'CURR-CH06-Q04'],
  },
  {
    id: 'ex-ch06-melt-pivot',
    chapterId: 'ch06',
    nodeId: 'ch06-t08',
    title: 'Đổi bảng Rộng sang Dài bằng melt()',
    language: 'python',
    priority: 'critical',
    goal: 'Thuộc chính xác id_vars, var_name, value_name khi chuyển Wide → Long.',
    inputDescription: "wide = pd.DataFrame({'kenh': ['Email'], 'T1': [10], 'T2': [25]})",
    expectedOutput: "[['T1', 10], ['T2', 25]]",
    referenceCode: `import pandas as pd
wide = pd.DataFrame({'kenh': ['Email'], 'T1': [10], 'T2': [25]})
long = wide.melt(id_vars='kenh', var_name='thang', value_name='thu')
print(long[['thang', 'thu']].values.tolist())`,
    explanationLines: [
      { line: "wide.melt(id_vars='kenh', var_name='thang', value_name='thu')", explanation: 'Giữ kenh làm định danh, chuyển T1 và T2 thành các dòng.' },
    ],
    fillBlankTemplate: `long = wide.___(___='kenh', var_name='thang', value_name='thu')`,
    fillBlankAnswers: ['melt', 'id_vars'],
    buggyCode: `long = wide.pivot(id_vars='kenh', var_name='thang', value_name='thu')`,
    bugHint: 'pivot() chuyển Dài → Rộng; chuyển Rộng → Dài phải dùng melt()!',
    outputQuestion: 'Khi mỗi sản phẩm có nhiều giao dịch trong cùng một tháng và cần xoay thành bảng rộng tính TỔNG doanh số, dùng hàm nào?',
    outputAnswer: "pivot_table(..., aggfunc='sum')",
    explainTargetLine: "long = wide.melt(id_vars='kenh', var_name='thang', value_name='thu')",
    explainReference: 'Gom các cột tháng T1, T2 thành một cột biến thang và cột giá trị thu (dạng dài).',
    freeCodingPrompt: 'Viết lệnh pivot_table trên bảng df với index="san_pham", columns="thang", values="doanh_thu", aggfunc="sum".',
    staticCriteria: ['Dùng df.pivot_table', 'Chỉ rõ aggfunc="sum"'],
    examReferences: ['EXAM-01-Q27', 'EXAM-02-Q16', 'EXAM-03-Q36'],
  },
  {
    id: 'ex-ch07-subplots',
    chapterId: 'ch07',
    nodeId: 'ch07-t06',
    title: 'Tạo bố cục 2 ô vẽ dùng chung trục y với plt.subplots',
    language: 'python',
    priority: 'critical',
    goal: 'Thuộc cú pháp plt.subplots(rows, cols, figsize=..., sharey=True) và thao tác trên axes.',
    inputDescription: 'Hai kênh Email và Search trong T1, T2.',
    expectedOutput: 'Khung hình 1 hàng × 2 biểu đồ cột chung thang đo trục y.',
    referenceCode: `import matplotlib.pyplot as plt
fig, axes = plt.subplots(1, 2, figsize=(8, 4), sharey=True)
axes[0].bar(['T1', 'T2'], [40, 55], color='steelblue')
axes[1].bar(['T1', 'T2'], [65, 80], color='teal')
axes[0].set_title('Email')
axes[1].set_title('Search')`,
    explanationLines: [
      { line: 'fig, axes = plt.subplots(1, 2, figsize=(8, 4), sharey=True)', explanation: 'Tạo 1 hàng, 2 cột ô vẽ dùng chung trục tung để so chiều cao cột trung thực.' },
    ],
    fillBlankTemplate: `fig, axes = plt.___(1, 2, figsize=(8, 4), ___=True)`,
    fillBlankAnswers: ['subplots', 'sharey'],
    buggyCode: `fig, axes = plt.subplots(2, 1, sharex=True)`,
    bugHint: 'Đề yêu cầu đặt cạnh nhau trên 1 hàng (1, 2) và dùng chung trục dọc (sharey=True).',
    outputQuestion: 'Để vẽ đường bán trong suốt 50% và độ dày bằng 3 trong Matplotlib, dùng tham số nào?',
    outputAnswer: 'alpha=0.5, linewidth=3',
    explainTargetLine: 'fig, axes = plt.subplots(1, 2, figsize=(8, 4), sharey=True)',
    explainReference: 'Khởi tạo đối tượng Figure và mảng 2 đối tượng Axes trên 1 hàng có chung tỷ lệ trục y.',
    freeCodingPrompt: 'Tạo lưới 2 hàng × 3 cột bằng plt.subplots và bật lưới grid() trên ô đầu tiên.',
    staticCriteria: ['plt.subplots(2, 3)', 'Gọi .grid()'],
    examReferences: ['EXAM-01-Q31', 'EXAM-02-Q19', 'CURR-CH07-Q06'],
  },
  {
    id: 'ex-ch07-seaborn-bar',
    chapterId: 'ch07',
    nodeId: 'ch07-t08',
    title: 'Vẽ biểu đồ cột Pandas (rot=45) & Phân biệt Seaborn barplot',
    language: 'python',
    priority: 'important',
    goal: 'Ghi nhớ chính xác tham số color, rot, width của df.plot.bar và bản chất tính mean của sns.barplot.',
    inputDescription: 'Bảng giao dịch 3 đơn của Search và Email.',
    expectedOutput: 'Biểu đồ cột màu xanh, xoay nhãn 45°, rộng 0.8.',
    referenceCode: `import pandas as pd
import seaborn as sns
df = pd.DataFrame({'kenh': ['Search', 'Search', 'Email'], 'don': [90, 10, 60]})
df.groupby('kenh')['don'].sum().plot.bar(color='blue', rot=45, width=0.8)
sns.barplot(data=df, x='kenh', y='don')`,
    explanationLines: [
      { line: "plot.bar(color='blue', rot=45, width=0.8)", explanation: 'Cú pháp chính xác từ EXAM-01 & EXAM-02.' },
      { line: "sns.barplot(data=df, x='kenh', y='don')", explanation: 'Mặc định tính trung bình → Email (60) cao hơn Search (50).' },
    ],
    fillBlankTemplate: `df.groupby('kenh')['don'].sum().plot.bar(color='blue', ___=45, ___=0.8)`,
    fillBlankAnswers: ['rot', 'width'],
    buggyCode: `df.plot.bar(c='b', rotation=0.8, width=45)`,
    bugHint: 'Trong Pandas plot.bar, tham số xoay nhãn là rot=45 và độ rộng cột là width=0.8 (đang bị tráo giá trị và sai tên tham số!).',
    outputQuestion: 'Trên bảng có Search [90, 10] và Email [60], sns.barplot() mặc định vẽ cột nào cao hơn?',
    outputAnswer: 'Email (60 > 50)',
    explainTargetLine: "df.groupby('kenh')['don'].sum().plot.bar(color='blue', rot=45, width=0.8)",
    explainReference: 'Tính tổng đơn theo kênh trước rồi vẽ cột xanh dương, xoay nhãn trục x góc 45° và bề rộng cột 0.8.',
    freeCodingPrompt: 'Viết lệnh vẽ biểu đồ cột từ DataFrame df với màu xanh dương, xoay nhãn trục x 45 độ và chiều rộng cột 0.8.',
    staticCriteria: ['df.plot.bar(...)', "color='blue'", 'rot=45', 'width=0.8'],
    examReferences: ['EXAM-01-Q33', 'CURR-CH07-Q08'],
  },
  {
    id: 'ex-ch08-linear-fit',
    chapterId: 'ch08',
    nodeId: 'ch08-t08',
    title: 'Huấn luyện & Dự đoán LinearRegression (.fit & .predict 2D)',
    language: 'python',
    priority: 'critical',
    goal: 'Gõ thành thạo quy trình khởi tạo → fit → predict với mảng 2 chiều [[...]] của Scikit-learn.',
    inputDescription: 'Train: X=[[1], [2]], y=[24, 28]; dự đoán cho x=3.',
    expectedOutput: '32',
    referenceCode: `from sklearn.linear_model import LinearRegression
model = LinearRegression()
model.fit([[1], [2]], [24, 28])
print(round(float(model.predict([[3]])[0])))`,
    explanationLines: [
      { line: 'model = LinearRegression()', explanation: 'Khởi tạo mô hình hồi quy tuyến tính.' },
      { line: 'model.fit([[1], [2]], [24, 28])', explanation: 'Huấn luyện tìm phương trình ŷ = 20 + 4x.' },
      { line: 'model.predict([[3]])', explanation: 'Truyền đầu vào 2 chiều [[3]] cho 1 quan sát mới → [32.0].' },
    ],
    fillBlankTemplate: `from sklearn.linear_model import LinearRegression
model = LinearRegression()
model.___([[1], [2]], [24, 28])
print(round(float(model.___([[3]])[0])))`,
    fillBlankAnswers: ['fit', 'predict'],
    buggyCode: `model = LinearRegression()
model.fit([[1], [2]], [24, 28])
print(model.predict([3]))`,
    bugHint: 'model.predict() yêu cầu mảng 2 chiều (n_samples, n_features) → phải truyền [[3]], không phải [3].',
    outputQuestion: 'Mô hình đã fit 2 đặc trưng (lượt xem, thêm giỏ). Truyền khách mới (2 lượt xem, 1 thêm giỏ) bằng lệnh nào?',
    outputAnswer: 'model.predict([[2, 1]])',
    explainTargetLine: 'model.fit([[1], [2]], [24, 28])',
    explainReference: 'Cho mô hình học tham số hệ số chặn và độ dốc từ cặp dữ liệu đặc trưng X (2D) và nhãn y.',
    freeCodingPrompt: 'Viết đoạn mã khởi tạo KNeighborsClassifier(n_neighbors=3), fit trên (X_train, y_train) và dự đoán trên X_test.',
    staticCriteria: ['KNeighborsClassifier(n_neighbors=3)', '.fit(X_train, y_train)', '.predict(X_test)'],
    examReferences: ['CURR-CH08-Q08'],
  },
  {
    id: 'ex-ch08-metrics',
    chapterId: 'ch08',
    nodeId: 'ch08-t11',
    title: 'Đánh giá phân loại với Precision, Recall và F1-Score',
    language: 'python',
    priority: 'critical',
    goal: 'Ghi nhớ chính xác thứ tự đối số (y_true, y_pred) trong sklearn.metrics.',
    inputDescription: 'y_true = [1, 1, 0, 1, 0], y_pred = [1, 0, 0, 1, 1]',
    expectedOutput: '0.67 0.67',
    referenceCode: `from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
y_true = [1, 1, 0, 1, 0]
y_pred = [1, 0, 0, 1, 1]
print(round(precision_score(y_true, y_pred), 2), round(recall_score(y_true, y_pred), 2))`,
    explanationLines: [
      { line: 'precision_score(y_true, y_pred)', explanation: 'Tính TP / (TP + FP) với y_true đứng trước, y_pred đứng sau.' },
      { line: 'recall_score(y_true, y_pred)', explanation: 'Tính TP / (TP + FN) — chỉ số ưu tiên khi không được phép bỏ sót (FN).' },
    ],
    fillBlankTemplate: `from sklearn.metrics import precision_score, recall_score
print(___(y_true, y_pred), ___(y_true, y_pred))`,
    fillBlankAnswers: ['precision_score', 'recall_score'],
    buggyCode: `print(precision_score(y_pred, y_true))`,
    bugHint: 'Thứ tự chuẩn của scikit-learn luôn là (y_true, y_pred); đảo ngược sẽ tính nhầm Recall thành Precision!',
    outputQuestion: 'Mô hình báo nguy cơ cho 25 khách, trong đó 15 người thực sự rời bỏ (tổng thực tế 40 người rời bỏ). Recall bằng bao nhiêu?',
    outputAnswer: '15 / 40 = 37.5%',
    explainTargetLine: 'print(round(precision_score(y_true, y_pred), 2), round(recall_score(y_true, y_pred), 2))',
    explainReference: 'Tính Precision (độ chuẩn khi báo dương) và Recall (tỷ lệ phát hiện đúng dương thật) làm tròn 2 chữ số.',
    freeCodingPrompt: 'Import f1_score từ sklearn.metrics và tính F1-Score giữa y_true và y_pred.',
    staticCriteria: ['from sklearn.metrics import f1_score', 'f1_score(y_true, y_pred)'],
    examReferences: ['EXAM-01-Q41', 'EXAM-02-Q24', 'CURR-CH08-Q11'],
  },
];
