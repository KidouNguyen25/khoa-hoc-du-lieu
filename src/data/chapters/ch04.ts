import type { KnowledgeNode } from '@/types';

export const CH04_NODE: KnowledgeNode = {
  id: 'ch04',
  parentId: 'root',
  chapterId: 'ch04',
  weekIds: ['Tuần 7'],
  title: 'Chương 4: Nhập và lưu trữ dữ liệu',
  englishTerm: 'Data Loading, Storage & File Formats',
  type: 'ChapterNode',
  icon: 'database',
  summary:
    'Nhận diện định dạng nguồn, đọc/xuất CSV (sep, header, names, skiprows, nrows, index_col, na_values, to_csv), JSON, HTML/XML/RSS, Excel nhiều sheet (ExcelFile/ExcelWriter), HTTP API và SQLite.',
  contentBlocks: [
    {
      id: 'ch04-b01',
      kind: 'paragraph',
      title: 'Mục tiêu chương 4',
      text: 'Nhìn đúng bản chất nguồn dữ liệu để chọn hàm đọc và tham số chuẩn xác (CSV, JSON, HTML, XML, Excel, API, SQLite), kiểm tra bảng sau khi nạp và xuất bảng đúng định dạng.',
    },
  ],
  priority: 'critical',
  priorityReasons: [
    'Xuất hiện dày đặc trong 3/3 đề thi (trung bình 4–6 câu/đề về tham số read_csv, read_excel, read_html, requests và to_csv)',
  ],
  examReferences: ['EXAM-01-Q14', 'EXAM-01-Q15', 'EXAM-02-Q07', 'EXAM-03-Q23'],
  relatedNodeIds: ['ch01-t03', 'ch03', 'ch05'],
  prerequisiteIds: ['ch03'],
  sourceReferences: ['Giáo trình KHDL — Chương 4 (Tuần 7)'],
  exerciseIds: ['ex-ch04-read-csv', 'ex-ch04-sqlite'],
  flashcardIds: ['fc-ch04-01', 'fc-ch04-02', 'fc-ch04-03'],
  order: 4,
  contentVersion: 1,
  children: [
    {
      id: 'ch04-t01',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.1 Nhận diện nguồn trước khi đọc',
      englishTerm: 'Source Inspection Before Loading',
      type: 'TopicNode',
      icon: 'eye',
      summary:
        'Phần mở rộng tệp (.csv, .txt) chỉ là gợi ý — luôn kiểm tra nội dung thực tế, dấu phân cách, mã hóa (UTF-8), dòng tiêu đề và cấu trúc bên trong.',
      contentBlocks: [
        {
          id: 'ch04-t01-b01',
          kind: 'table',
          title: 'Bản đồ nguồn dữ liệu → Hàm đọc chuẩn trong Python/Pandas',
          headers: ['Nguồn / Định dạng', 'Đặc trưng nội dung', 'Hàm / Thư viện chuẩn'],
          rows: [
            ['CSV / TSV / Văn bản phân tách', 'Dữ liệu bảng phân tách bằng `,`, `;`, `\\t` hoặc khoảng trắng', 'pd.read_csv() / pd.read_table()'],
            ['Excel (.xlsx)', 'Sổ tính nhiều trang tính (sheets)', 'pd.read_excel(), pd.ExcelFile(), openpyxl'],
            ['JSON', 'Cặp key-value `{}`, mảng bản ghi `[{...}]`', 'json.loads(), pd.read_json(), pd.json_normalize()'],
            ['HTML / XML / RSS', 'Thẻ `<table>` trên web hoặc cặp thẻ lồng nhau `<item><title>`', 'pd.read_html(), xml.etree.ElementTree, BeautifulSoup'],
            ['Web API (HTTP)', 'Truy vấn URL + tham số trả JSON/XML', 'requests.get() → response.status_code → response.json()'],
            ['Cơ sở dữ liệu SQLite', 'Bảng quan hệ lưu tệp hoặc bộ nhớ', 'sqlite3, pd.read_sql_query()'],
          ],
        },
        {
          id: 'ch04-t01-b02',
          kind: 'warning',
          title: 'Cạm bẫy đuôi tệp giả',
          text: 'Một tệp đặt tên leads.csv nhưng bên trong là [{"kenh":"Email","don":12}] thực chất là định dạng JSON chứa mảng bản ghi, không phải CSV!',
        },
      ],
      priority: 'important',
      priorityReasons: ['Kiến thức nền để chọn đúng hàm đọc trong 3/3 đề thi'],
      examReferences: ['CURR-CH04-Q01'],
      relatedNodeIds: ['ch01-t03'],
      prerequisiteIds: ['ch01-t03'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.1: Nhận diện nguồn trước khi đọc'],
      exerciseIds: [],
      flashcardIds: [],
      order: 1,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t02',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.2 Đọc CSV: sep, header, names, skiprows, nrows, usecols',
      englishTerm: 'pd.read_csv Parameters Mastery',
      type: 'TopicNode',
      icon: 'file-text',
      summary:
        'Làm chủ trọn bộ tham số pd.read_csv(): mặc định sep="," và dòng đầu làm header; header=None giữ dòng đầu; names=[...] đặt tên cột; skiprows bỏ dòng đầu; nrows giới hạn số dòng đọc.',
      contentBlocks: [
        {
          id: 'ch04-t02-b01',
          kind: 'table',
          title: 'Bảng tham số pd.read_csv() xuất hiện liên tục trong 3 đề thi',
          headers: ['Tham số', 'Mặc định', 'Tác dụng chính xác', 'Ví dụ thi'],
          rows: [
            ['sep', "',' (read_table là '\\t')", 'Chỉ định ký tự phân tách cột', "sep=';' · sep='\\t' · sep=r'\\s+' (nhiều khoảng trắng)"],
            ['header', '0 (dòng đầu tiên)', 'Chọn dòng làm tên cột; header=None khi file KHÔNG có dòng tiêu đề', "pd.read_csv('f.csv', header=None)"],
            ['names', 'None', 'Tự đặt danh sách tên cột mới', "names=['kenh', 'don'] (kết hợp header=None)"],
            ['skiprows', 'None', 'Bỏ qua n dòng đầu hoặc danh sách vị trí dòng cụ thể', 'skiprows=2 hoặc skiprows=[1, 2] (giữ dòng 0 làm tiêu đề!)'],
            ['nrows', 'None', 'Chỉ đọc tối đa n dòng dữ liệu đầu tiên để xem trước', "pd.read_csv('report.csv', nrows=100)"],
            ['usecols / dtype', 'None', 'Chỉ đọc một số cột / ép kiểu chuỗi để giữ số 0 ở đầu (VD "0012")', "dtype={'ma': str}"],
          ],
        },
        {
          id: 'ch04-t02-b02',
          kind: 'code',
          title: 'Đọc tệp CSV phân tách chấm phẩy không có tiêu đề',
          codeSpec: {
            language: 'python',
            goal: 'Đọc chuỗi CSV dùng dấu ; không có header và đặt tên cột kenh, don.',
            inputDescription: "Văn bản 'Email;12\\nTìm kiếm;20'",
            expectedOutput: '[12, 20]',
            code: `from io import StringIO
import pandas as pd
text = StringIO('Email;12\\nTìm kiếm;20')
df = pd.read_csv(text, sep=';', header=None, names=['kenh', 'don'])
print(df['don'].tolist())`,
            lineExplanations: [
              { line: "sep=';'", explanation: 'Nếu đọc file phân cách ; mà quên khai báo sep (hoặc khai báo sai sep), toàn bộ dữ liệu bị dồn thành 1 cột duy nhất!' },
              { line: "header=None, names=['kenh', 'don']", explanation: 'Giữ dòng đầu làm dữ liệu thay vì bị lấy làm tên cột, đồng thời gán tên cột.' },
            ],
            keySyntax: ["sep=';'", "sep=r'\\s+'", 'header=None', 'names=[...]', 'skiprows=[1, 2]', 'nrows=100'],
            librariesAndFunctions: ['pd.read_csv', 'pd.read_table'],
            commonMistakes: [
              'Dùng head=100 hoặc read=100 thay vì nrows=100',
              'Dùng columns=[...] thay vì names=[...] trong read_csv',
              'Dùng skiprows=2 khi dòng 0 là tiêu đề và dòng 1,2 là mô tả → mất tiêu đề (đúng phải là skiprows=[1, 2])',
            ],
            exerciseId: 'ex-ch04-read-csv',
          },
        },
      ],
      priority: 'critical',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (mặc định header=0, header=None + names, skiprows, nrows, sep=r"\\s+", nguyên nhân DataFrame chỉ có 1 cột)',
      ],
      examReferences: ['EXAM-01-Q14', 'EXAM-02-Q07', 'EXAM-03-Q23', 'CURR-CH04-Q02'],
      relatedNodeIds: ['ch04-t03'],
      prerequisiteIds: ['ch04-t01'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.2: Đọc CSV và xác định tiêu đề'],
      exerciseIds: ['ex-ch04-read-csv'],
      flashcardIds: ['fc-ch04-01'],
      order: 2,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t03',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.3 Chỉ số (index_col), Ô trống (na_values) & Xuất tệp (to_csv)',
      englishTerm: 'Index Column, NA Markers & Exporting CSV',
      type: 'TopicNode',
      icon: 'table',
      summary:
        'index_col chọn cột làm nhãn hàng khi đọc; na_values khai báo ký hiệu thiếu đặc biệt (như "?"); to_csv("file.csv", index=False) xuất bảng mà không ghi cột chỉ số tự sinh.',
      contentBlocks: [
        {
          id: 'ch04-t03-b01',
          kind: 'code',
          title: 'Đọc bảng với index_col và xuất không kèm chỉ số',
          codeSpec: {
            language: 'python',
            goal: 'Biến cột ma thành index ngay khi đọc CSV và tra trực tiếp bằng .loc.',
            inputDescription: "CSV gồm cột ma và don ('M01,12', 'M02,20').",
            expectedOutput: '20',
            code: `from io import StringIO
import pandas as pd
text = StringIO('ma,don\\nM01,12\\nM02,20')
df = pd.read_csv(text, index_col='ma')
print(df.loc['M02', 'don'])`,
            lineExplanations: [
              { line: "index_col='ma'", explanation: 'Đặt cột ma làm nhãn hàng (Index) thay vì 0, 1 mặc định.' },
              { line: "na_values=['?']", explanation: 'Khai báo thêm dấu "?" là giá trị thiếu (NaN) để isna() nhận diện đúng mà không nhầm với số 0.' },
              { line: "df.to_csv('out.csv', index=False)", explanation: 'Xuất ra tệp CSV bỏ qua cột chỉ số 0,1,2... không cần thiết.' },
            ],
            keySyntax: ["index_col='ma'", "na_values=['?']", 'to_csv(..., index=False)'],
            librariesAndFunctions: ['pd.read_csv', 'DataFrame.to_csv'],
            commonMistakes: ['Gọi save_csv() (không tồn tại) thay vì to_csv()', 'Quên index=False khiến lần đọc sau sinh thêm cột Unnamed: 0'],
          },
        },
      ],
      priority: 'critical',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (index_col, to_csv(index=False), na_values)',
      ],
      examReferences: ['EXAM-03-Q24', 'CURR-CH04-Q03'],
      relatedNodeIds: ['ch04-t02', 'ch05-t02'],
      prerequisiteIds: ['ch04-t02'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.3: Chỉ số, ô trống và xuất bảng'],
      exerciseIds: [],
      flashcardIds: [],
      order: 3,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t04',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.4 JSON & Dữ liệu lồng nhau',
      englishTerm: 'JSON Parsing & Nested Records',
      type: 'TopicNode',
      icon: 'code-2',
      summary:
        'JSON dùng cặp key-value với dấu nháy kép và true/false/null. Dùng json.loads(), pd.read_json(), pd.DataFrame(rows) hoặc pd.json_normalize() để phẳng hóa dữ liệu lồng nhau; bản ghi thiếu khóa tự thành NaN.',
      contentBlocks: [
        {
          id: 'ch04-t04-b01',
          kind: 'code',
          title: 'Giải mã JSON và kiểm tra khóa bị thiếu (NaN)',
          codeSpec: {
            language: 'python',
            goal: 'Chuyển chuỗi mảng JSON sang DataFrame; nhận diện bản ghi thiếu khóa thành NaN.',
            inputDescription: 'Mảng 2 đối tượng JSON trong đó phần tử thứ 2 không có khóa "kenh".',
            expectedOutput: '[False, True]',
            code: `import json
import pandas as pd
rows = json.loads('[{"ma": 1, "kenh": "Email"}, {"ma": 2}]')
df = pd.DataFrame(rows)
print(df['kenh'].isna().tolist())`,
            lineExplanations: [
              { line: 'json.loads(...)', explanation: 'Đọc từ chuỗi JSON (có chữ s = string); json.load() đọc từ tệp đã mở.' },
              { line: 'pd.DataFrame(rows)', explanation: 'Mỗi đối tượng dict trong danh sách thành 1 hàng; khóa bị thiếu ở hàng 2 tự nhận NaN.' },
            ],
            keySyntax: ['json.loads()', 'pd.DataFrame(sales)', 'pd.read_json()', 'pd.json_normalize()'],
            librariesAndFunctions: ['json.loads', 'json.load', 'pd.DataFrame', 'pd.json_normalize'],
            commonMistakes: ['Dùng pd.make_dataframe() hoặc pd.to_frame() (không tồn tại) để tạo DataFrame từ danh sách JSON'],
          },
        },
      ],
      priority: 'important',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (JSON key-value, pd.DataFrame(sales), khóa bị thiếu trong JSON thành NaN)',
      ],
      examReferences: ['EXAM-01-Q15', 'CURR-CH04-Q04'],
      relatedNodeIds: ['ch01-t03', 'ch04-t07'],
      prerequisiteIds: ['ch04-t01'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.4: JSON và dữ liệu lồng nhau'],
      exerciseIds: [],
      flashcardIds: ['fc-ch04-02'],
      order: 4,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t05',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.5 Bảng HTML (read_html), XML & RSS',
      englishTerm: 'HTML Tables, XML & RSS Feeds',
      type: 'TopicNode',
      icon: 'network',
      summary:
        'pd.read_html(url) LUÔN trả về DANH SÁCH (list) các DataFrame — lấy bảng đầu tiên bằng tables[0]. XML/RSS dùng thẻ lồng nhau, phân tích bằng ElementTree hoặc BeautifulSoup.',
      contentBlocks: [
        {
          id: 'ch04-t05-b01',
          kind: 'code',
          title: 'Đọc bảng HTML và trích tiêu đề mục tin RSS bằng ElementTree',
          codeSpec: {
            language: 'python',
            goal: 'Lấy bảng đầu từ pd.read_html và đọc thẻ <title> trong cấu trúc XML/RSS.',
            inputDescription: 'Chuỗi RSS XML mẫu.',
            expectedOutput: 'Xu hướng mua sắm',
            code: `from xml.etree import ElementTree as ET
xml = '<rss><channel><item><title>Xu hướng mua sắm</title></item></channel></rss>'
root = ET.fromstring(xml)
print(root.findtext('channel/item/title'))`,
            lineExplanations: [
              { line: 'tables = pd.read_html(url); df = tables[0]', explanation: 'read_html luôn trả về list DataFrame kể cả khi trang chỉ có 1 bảng.' },
              { line: "root.findtext('channel/item/title')", explanation: 'Tìm theo đường dẫn thẻ XML lồng nhau.' },
            ],
            keySyntax: ['tables = pd.read_html(url)', 'df = tables[0]', 'ElementTree', 'BeautifulSoup'],
            librariesAndFunctions: ['pd.read_html', 'xml.etree.ElementTree'],
            commonMistakes: ['Dùng tables.first() hoặc tables["1"] thay vì tables[0]', 'Web scraping chỉ dùng khi trang web KHÔNG hỗ trợ API công khai'],
          },
        },
      ],
      priority: 'critical',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (tables = pd.read_html(url) → tables[0], web scraping khi không có API, XML/RSS)',
      ],
      examReferences: ['EXAM-01-Q16', 'CURR-CH04-Q05'],
      relatedNodeIds: ['ch04-t07'],
      prerequisiteIds: ['ch04-t01'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.5: Bảng HTML, XML và RSS'],
      exerciseIds: [],
      flashcardIds: [],
      order: 5,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t06',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.6 Excel nhiều sheet: read_excel, ExcelFile & ExcelWriter',
      englishTerm: 'Multi-Sheet Excel Operations',
      type: 'TopicNode',
      icon: 'table',
      summary:
        'pd.read_excel() mặc định đọc trang tính đầu tiên (sheet_name=0); sheet_name=1 đọc sheet thứ hai; sheet_name=None đọc toàn bộ thành dict. Dùng pd.ExcelFile() + .parse() để đọc nhiều sheet không mở lại tệp; dùng pd.ExcelWriter() để ghi nhiều DataFrame vào nhiều sheet; thư viện phụ trợ là openpyxl.',
      contentBlocks: [
        {
          id: 'ch04-t06-b01',
          kind: 'table',
          title: 'Tất cả tình huống Excel hay ra thi',
          headers: ['Nhu cầu', 'Cú pháp chính xác', 'Giải thích'],
          rows: [
            ['Đọc mặc định', "pd.read_excel('file.xlsx')", 'Trả về trang tính ĐẦU TIÊN (vị trí 0)'],
            ['Đọc sheet thứ 2 theo vị trí', "pd.read_excel('orders.xlsx', sheet_name=1)", 'Chỉ số bắt đầu từ 0 nên sheet thứ 2 là số nguyên 1 (KHÔNG phải chuỗi "1")'],
            ['Đọc theo tên cố định', "pd.read_excel('orders.xlsx', sheet_name='Chi phí')", 'An toàn ngay cả khi đồng nghiệp kéo đổi vị trí tab'],
            ['Đọc nhiều sheet từ file lớn', "xf = pd.ExcelFile('f.xlsx'); xf.parse('Sheet1')", 'Tải file 1 lần duy nhất rồi phân tích nhiều sheet hiệu quả hơn'],
            ['Ghi 2 DataFrame vào 2 sheet', "with pd.ExcelWriter('out.xlsx') as w: df1.to_excel(w, sheet_name='S1'); df2.to_excel(w, sheet_name='S2')", 'Tránh việc ghi đè file khi gọi to_excel() rời từng lần'],
          ],
        },
        {
          id: 'ch04-t06-b02',
          kind: 'code',
          title: 'Đọc nhiều sheet bằng ExcelFile và ghi nhiều sheet bằng ExcelWriter',
          codeSpec: {
            language: 'python',
            goal: 'Mở tệp Excel một lần để đọc nhiều sheet và xuất 2 bảng vào cùng tệp Excel.',
            inputDescription: 'Tệp orders.xlsx gồm 2 sheet DoanhThu và ChiPhi.',
            expectedOutput: 'Đọc thành công 2 DataFrame và ghi ra bao_cao.xlsx gồm 2 sheet.',
            code: `import pandas as pd
xfile = pd.ExcelFile('orders.xlsx')
df_rev = xfile.parse('DoanhThu')
df_cost = xfile.parse('ChiPhi')
with pd.ExcelWriter('bao_cao.xlsx') as writer:
    df_rev.to_excel(writer, sheet_name='DoanhThu', index=False)
    df_cost.to_excel(writer, sheet_name='ChiPhi', index=False)`,
            lineExplanations: [
              { line: "xfile = pd.ExcelFile('orders.xlsx')", explanation: 'Tải tệp Excel 1 lần vào bộ nhớ.' },
              { line: "xfile.parse('DoanhThu')", explanation: 'Phân tích từng sheet cần thiết nhanh chóng.' },
              { line: "with pd.ExcelWriter('bao_cao.xlsx') as writer:", explanation: 'Ghi nhiều bảng vào các sheet khác nhau trong cùng một tệp .xlsx.' },
            ],
            keySyntax: ['sheet_name=1', 'pd.ExcelFile', '.parse()', 'pd.ExcelWriter', 'openpyxl'],
            librariesAndFunctions: ['pd.read_excel', 'pd.ExcelFile', 'pd.ExcelWriter', 'openpyxl'],
            commonMistakes: ['Dùng sheet=1 hoặc sheet_id=2 thay vì sheet_name=1', 'Nhầm thư viện đọc .xlsx là seabornxls (đúng là openpyxl)'],
          },
        },
      ],
      priority: 'critical',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (sheet_name=1, mặc định đọc sheet đầu tiên, ưu điểm pd.ExcelFile, ExcelWriter ghi nhiều sheet, thư viện openpyxl)',
      ],
      examReferences: ['EXAM-01-Q17', 'EXAM-02-Q08', 'EXAM-03-Q25', 'CURR-CH04-Q06'],
      relatedNodeIds: ['ch04-t02'],
      prerequisiteIds: ['ch04-t01'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.6: Excel có nhiều sheet'],
      exerciseIds: [],
      flashcardIds: ['fc-ch04-03'],
      order: 6,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t07',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.7 Đọc dữ liệu qua HTTP API (requests)',
      englishTerm: 'Web APIs, HTTP Status & Pagination',
      type: 'TopicNode',
      icon: 'workflow',
      summary:
        'Gửi HTTP GET bằng requests.get(url, params=..., timeout=...), kiểm tra response.status_code == 200 hoặc raise_for_status(), giải mã JSON bằng response.json() và xử lý phân trang (pagination).',
      contentBlocks: [
        {
          id: 'ch04-t07-b01',
          kind: 'list',
          title: 'Quy trình 4 bước gọi API chuẩn',
          items: [
            '1. Gửi yêu cầu: response = requests.get(url, params={"date": "2026-06-01"}, timeout=10).',
            '2. Kiểm tra thành công: response.status_code == 200 (hoặc response.raise_for_status()).',
            '3. Giải mã trực tiếp JSON thành dict/list Python: data = response.json().',
            '4. Xử lý phân trang (pagination): nếu phản hồi có next_page, phải gọi lần lượt các trang cho đến hết rồi gộp kết quả trước khi dựng DataFrame.',
          ],
        },
      ],
      priority: 'critical',
      priorityReasons: [
        'Xuất hiện trong 3/3 đề thi (response.status_code == 200, response.json(), xử lý phân trang next_page)',
      ],
      examReferences: ['EXAM-02-Q09', 'CURR-CH04-Q07'],
      relatedNodeIds: ['ch04-t04', 'ch01-t05'],
      prerequisiteIds: ['ch04-t04'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.7: Đọc dữ liệu qua API'],
      exerciseIds: [],
      flashcardIds: [],
      order: 7,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-t08',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: '4.8 SQLite & Truy vấn bằng SQL',
      englishTerm: 'SQLite3 & SQL Queries in Python',
      type: 'CodeNode',
      icon: 'database',
      summary:
        'Kết nối CSDL quan hệ nhẹ bằng sqlite3.connect(), thực thi truy vấn tham số hóa SELECT ... FROM ... WHERE ..., đọc kết quả hoặc nạp trực tiếp thành DataFrame với pd.read_sql_query().',
      contentBlocks: [
        {
          id: 'ch04-t08-b01',
          kind: 'code',
          title: 'Tạo bảng SQLite trong bộ nhớ và lọc kênh có từ 10 đơn trở lên',
          codeSpec: {
            language: 'python',
            goal: 'Mở kết nối sqlite3, chèn dữ liệu, truy vấn SELECT ... WHERE có tham số và đóng kết nối.',
            inputDescription: 'Bảng campaign gồm Email (12 đơn) và Mạng xã hội (8 đơn).',
            expectedOutput: "[('Email',)]",
            code: `import sqlite3
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE campaign (kenh TEXT, don INTEGER)')
con.executemany('INSERT INTO campaign VALUES (?, ?)', [('Email', 12), ('Mạng xã hội', 8)])
con.commit()
rows = con.execute('SELECT kenh FROM campaign WHERE don >= ?', (10,)).fetchall()
print(rows)
con.close()`,
            lineExplanations: [
              { line: "sqlite3.connect(':memory:')", explanation: 'Tạo CSDL SQLite tạm trên RAM.' },
              { line: 'WHERE don >= ?', explanation: 'Dùng placeholder ? để truyền tham số an toàn, tránh lỗi/tiêm SQL.' },
              { line: 'pd.read_sql_query(sql, con)', explanation: 'Chuyển trực tiếp kết quả SELECT thành Pandas DataFrame.' },
            ],
            keySyntax: ['sqlite3.connect()', 'SELECT ... FROM ... WHERE ...', 'con.commit()', 'pd.read_sql_query()'],
            librariesAndFunctions: ['sqlite3', 'pd.read_sql_query'],
            commonMistakes: ['Lọc bằng > thay vì >= khi đề yêu cầu "ít nhất 25 đơn"'],
            exerciseId: 'ex-ch04-sqlite',
          },
        },
      ],
      priority: 'important',
      priorityReasons: ['Kiến thức cốt lõi trong giáo trình và bộ câu hỏi SQL'],
      examReferences: ['CURR-CH04-Q08'],
      relatedNodeIds: ['ch01-t03'],
      prerequisiteIds: ['ch04-t01'],
      sourceReferences: ['Giáo trình KHDL — Mục 4.8: SQLite và truy vấn bằng SQL'],
      exerciseIds: ['ex-ch04-sqlite'],
      flashcardIds: [],
      order: 8,
      contentVersion: 1,
      children: [],
    },
    {
      id: 'ch04-sum',
      parentId: 'ch04',
      chapterId: 'ch04',
      weekIds: ['Tuần 7'],
      title: 'Tóm tắt Chương 4',
      type: 'SummaryNode',
      icon: 'check-circle-2',
      summary: 'Chốt các hàm nhập/xuất dữ liệu bắt buộc thuộc lòng.',
      contentBlocks: [
        {
          id: 'ch04-sum-b01',
          kind: 'list',
          title: 'Điểm chốt Chương 4',
          items: [
            'read_csv mặc định lấy dòng 0 làm tên cột; dùng header=None + names khi không có tiêu đề, skiprows bỏ dòng, nrows giới hạn dòng.',
            'to_csv(..., index=False) bỏ chỉ số tự sinh; index_col chọn cột làm nhãn hàng.',
            'read_html trả về list DataFrame (tables[0]); Excel nhiều sheet dùng sheet_name, ExcelFile.parse và ExcelWriter.',
            'API kiểm tra response.status_code == 200, đọc bằng response.json() và duyệt đủ pagination.',
          ],
        },
      ],
      priority: 'foundation',
      priorityReasons: [],
      examReferences: [],
      relatedNodeIds: ['ch04-t02', 'ch04-t06'],
      prerequisiteIds: [],
      sourceReferences: ['Giáo trình KHDL — Tóm tắt Chương 4'],
      exerciseIds: [],
      flashcardIds: [],
      order: 9,
      contentVersion: 1,
      children: [],
    },
  ],
};
