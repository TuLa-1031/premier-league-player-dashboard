# Dữ liệu: nguồn gốc và giới hạn

## Dashboard này từ đâu?

Đây là ví dụ ở Chapter 11, "Premier League Player Performance Metrics",
trong *The Big Book of Dashboards* (Wexler, Shaffer & Cotgreave, Wiley
2017), do Andy Kirk thiết kế cho một câu lạc bộ Premier League.

Theo O'Reilly, số liệu là dữ liệu trận đấu thật của một cầu thủ Premier
League ẩn danh trong mùa 2015–16. Tên "Andy Singleton" không phải tên
cầu thủ thật và dữ liệu không đến từ trận Liverpool gặp Manchester
United; cả hai chỉ là nhãn thay thế để ẩn danh. Trang chính thức của
cuốn sách cung cấp dashboard này dưới dạng Tableau packaged workbook
(Chapter 11).

## Phần dữ liệu nào là số gốc?

`data/metrics.csv` chứa đúng các số hiển thị trên dashboard đã xuất bản:

| Cột | Ý nghĩa |
|---|---|
| `metric_id` | Mã chỉ số, dùng để nối với vị trí chấm |
| `label_en` / `label_vi` | Nhãn chỉ số tiếng Anh / tiếng Việt |
| `unit` | Đơn vị: `m`, `count`, `m/s`, `s` |
| `match_total` | Tổng của trận hiện tại (95 phút) |
| `display_value` | Chuỗi hiển thị như trên dashboard gốc |
| `player_rank` | Hạng của trận này trong các trận của cầu thủ (Match 17) |
| `team_rank` | Hạng của trận này trong các trận của đội (Match 21) |

## Phần dữ liệu nào được số hoá?

Giá trị gốc của từng trận trước **không được công khai**. Vì vậy vị trí
các chấm trong `data/dots.json` / `data/observations.csv` được số hoá
từ ảnh dashboard đã xuất bản bằng `scripts/extract_dots.py`:

| Cột | Ý nghĩa |
|---|---|
| `metric_id` | Chỉ số của hàng |
| `group` | `current` (vàng), `previous_5` (đỏ), `rest_of_season` (xám) |
| `normalised_position` | Vị trí so với đường trung bình: `-1` dưới nhiều, `0` bằng trung bình, `+1` trên nhiều |
| `estimated_dot_count` | Số chấm ước lượng trong một cụm chồng lấp |
| `image_x_fraction` / `image_y_fraction` | Toạ độ tâm cụm trên ảnh gốc (0–1) |
| `component_pixels` | Diện tích cụm màu đo được trên ảnh |

Giới hạn cần biết:

- Chấm chồng lên nhau sẽ dính thành một cụm; `estimated_dot_count` là
  ước lượng theo diện tích, không phải số trận chắc chắn.
- Chấm bị chấm khác che hoàn toàn thì không khôi phục được từ ảnh.
- `normalised_position` chỉ là vị trí tương đối trên thang của
  dashboard, **không** phải giá trị gốc (ví dụ không suy ra được số mét
  của một trận trước cụ thể).

## Dữ liệu cho ba biểu đồ chi tiết

- `data/chart_dots.csv`: `metric_id, group, normalised_position, estimated_dot_count, recency_rank`
  — nguồn cho weighted strip plot và dumbbell chart. Với `group=previous_5`,
  điền `recency_rank` 1–5 (1 = trận gần nhất trong 5 trận trước, 5 = xa
  nhất); hiện cột này để trống nên cả nhóm dùng chung cỡ 15px.
- `data/chart_ranks.csv`: `metric_id, player_rank, player_rank_of, team_rank, team_rank_of`
  — nguồn cho rank share (17 ô cho hạng cá nhân, 21 ô cho hạng đội).

`scripts/build_data.py` đọc hai bảng này và ghi vào payload `detail_charts`
của `data/dashboard.json` / `src/data.js`. Các percentile P25–P75 và trung
vị của biểu đồ phân bố được tính có trọng số theo `estimated_dot_count`.

## Nguồn

- https://www.oreilly.com/library/view/the-big-book/9781119282716/c11.xhtml
- https://BigBookOfDashboards.com/dashboards.html
