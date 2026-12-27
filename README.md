# Premier League Player Performance Dashboard

**Demo:** https://premier-league-player-dashboard-dun.vercel.app

Bản tái hiện hoàn chỉnh của dashboard hiệu suất thể lực cầu thủ trong
Chapter 11 của *The Big Book of Dashboards*: 11 chỉ số, chấm vàng cho trận
hiện tại, chấm đỏ cho 5 trận trước, chấm xám cho phần còn lại của mùa,
kèm Match Total, Player Rank và Team Rank.

> **Lưu ý dữ liệu:** Số liệu là dữ liệu trận đấu Premier League mùa
> 2015–16 thật của một cầu thủ **ẩn danh**. "Andy Singleton" và
> "Liverpool vs Manchester Utd, 18 May 2016" chỉ là nhãn thay thế,
> không phải cầu thủ/trận đấu thật. Xem `docs/DATA.md`.

## Chạy dashboard

Không cần cài thêm thư viện. Mở trực tiếp file:

```text
src/index.html
```

hoặc chạy server tĩnh:

```bash
python3 -m http.server 8000 --directory src
# mở http://localhost:8000
```

Tính năng: bấm từng chỉ số để xem chi tiết — weighted strip plot, dumbbell
chart, rank share — và bật/tắt lớp "5 trận trước" / "phần còn lại của mùa".

## Bản cải thiện theo thảo luận của nhóm

Legend có TRẬN NÀY, chấm vàng dạng vòng trong suốt chống che khuất,
11 chỉ số tách 3 nhóm, thứ hạng dạng phân số `14/17` và `3/21`, ghi chú
hướng đọc cho Recovery Time, đường AVG rõ hơn, dải ngữ cảnh trận đấu,
chế độ "Chi tiết mở rộng" (progressive disclosure), và Team Rank đổi
sang xanh dương tránh cặp đỏ–xanh lá.
Tỷ số 7 - 0 do người dùng cung cấp cho bản demo. Vị trí, mean tuyệt đối
và thứ tự thời gian của 5 chấm đỏ không có trong dữ liệu công khai nên
không bịa; schema đã để sẵn các trường này. Chi tiết:
`docs/IMPROVEMENTS.md`.

Theo phản hồi, đã lược bỏ header (logo, nút chuyển EN/VI, nút tải CSV),
khối "Mang theo buổi họp" (kể cả gợi ý câu hỏi trong bảng chi tiết chỉ
số), ghi chú dưới biểu đồ, mục "Đá dưới 70 phút", footer, toàn bộ
phần "Thông tin thêm" (Cách đọc các chấm & giới hạn dữ liệu; Nguồn &
ghi chú ẩn danh), cụm chip ở hero (Đủ ngưỡng 70+ phút, 95 phút, Hồ sơ
ẩn danh), gợi ý "Chạm vào một chỉ số để xem chi tiết", đoạn ghi chú ẩn
danh ở hero, dòng eyebrow "Báo cáo cá nhân · Sau trận", dòng eyebrow
"11 chỉ số thể lực", câu lede ở đầu mục chỉ số và đoạn fine print cuối
bảng chi tiết chỉ số. Các nhãn Trên/Dưới/Quanh TB đổi sang ký hiệu
mũi tên/gạch; bỏ nhãn AVG và hai mũi tên của thang đo. Cỡ chấm biểu
diễn thời gian (trận này 26px > 5 trận trước 15px > còn lại mùa 11px);
mọi chấm cùng nhóm có cùng cỡ, legend dùng swatch đúng cỡ kèm câu "Chấm
càng lớn càng gần trận này".

## Cấu trúc project

```text
.
├── data/
│   ├── metrics.csv        # 11 chỉ số: tổng trận + hạng cầu thủ/đội (dữ liệu gốc để sửa)
│   ├── dots.json          # vị trí chấm số hoá từ ảnh dashboard đã xuất bản
│   ├── dashboard.json     # dữ liệu đầy đủ cho web (generated)
│   ├── observations.csv   # từng chấm dạng bảng (generated)
│   ├── chart_dots.csv     # nguồn weighted strip + dumbbell cho bảng chi tiết
│   └── chart_ranks.csv    # nguồn rank share cho bảng chi tiết
├── src/
│   ├── index.html
│   ├── styles.css
│   ├── app.js             # logic render, tương tác
│   └── data.js            # dữ liệu nhúng cho web (generated)
├── scripts/
│   ├── extract_dots.py    # số hoá vị trí chấm từ ảnh dashboard
│   └── build_data.py      # metrics.csv + dots.json -> dashboard.json/observations.csv/data.js
├── tests/
│   └── test_data.py
└── docs/
    └── DATA.md            # nguồn gốc, ý nghĩa cột, giới hạn dữ liệu
```

## Sửa dữ liệu / dùng dữ liệu của bạn

1. Sửa `data/metrics.csv` (tổng và thứ hạng từng chỉ số).
2. Nếu có ảnh dashboard khác, số hoá lại vị trí chấm:

   ```bash
   python3 scripts/extract_dots.py path/to/dashboard.png data/dots.json
   ```

   Script cần `Pillow` và `numpy` (`pip install pillow numpy`).
3. Build lại dữ liệu cho web:

   ```bash
   python3 scripts/build_data.py
   ```

Muốn thay bằng dữ liệu trận đấu thật của riêng bạn: giữ nguyên
`metric_id`, cập nhật `metrics.csv`, và ghi vị trí chấm vào
`data/dots.json` theo thang chuẩn hoá `-1` (dưới trung bình nhiều) đến
`+1` (trên trung bình nhiều), `0` là đường trung bình.

## Kiểm tra

```bash
python3 scripts/build_data.py
python3 -m unittest discover -s tests -v
node --check src/app.js   # nếu có Node.js
```

## Nguồn

- O'Reilly, *The Big Book of Dashboards*, Chapter 11 —
  "Premier League Player Performance Metrics":
  https://www.oreilly.com/library/view/the-big-book/9781119282716/c11.xhtml
- Trang chính thức của sách, nơi cung cấp dashboard Chapter 11 dạng
  Tableau packaged workbook:
  https://BigBookOfDashboards.com/dashboards.html
