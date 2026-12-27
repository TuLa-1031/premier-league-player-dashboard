# Áp dụng thảo luận cải thiện của nhóm

Bản này làm lại dashboard theo các hướng cải thiện nhóm đã thảo luận.
Phần nào dữ liệu công khai không có thì **không bịa**, mà để sẵn trường
dữ liệu và ghi lại giới hạn trong docs.

## Đã áp dụng

- **Chú thích lớp dữ liệu:** legend có TRẬN NÀY (vòng vàng) cạnh 5 TRẬN
  TRƯỚC và PHẦN CÒN LẠI CỦA MÙA. Trạng thái trên/dưới/quanh TB và phần
  tự so sánh chỉ dùng ký hiệu mũi tên/gạch, không còn chữ.
- **Cỡ chấm = thời gian:** trận này 26px, còn lại mùa 11px; 5 trận trước
  15px khi chưa có `recency_rank`, hoặc giảm dần 24 → 21 → 18 → 15 → 12px
  khi có `recency_rank` 1–5 (1 = gần nhất). Legend dùng đúng cỡ mẫu, kèm
  dòng "Chấm càng lớn càng gần trận này". Không còn nhân cỡ theo
  `estimated_dot_count` hay nhãn ×2/×3.
- **Recovery Time:** thêm ghi chú "thấp hơn là tốt hơn · phải = tốt hơn"
  ngay dưới nhãn chỉ số.
- **Chống che khuất:** chấm trận hiện tại chuyển thành vòng vàng dày,
  tâm trong suốt ~16% để nhìn xuyên qua chấm đỏ/xám bên dưới; thứ tự vẽ
  xám → đỏ → vàng.
- **Thứ hạng dạng phân số:** Player Rank hiển thị `14/17`, Team Rank
  `3/21`; tiêu đề phụ đổi thành `of 17` / `of 21`, không còn `Match 17`
  gây nhầm với vòng đấu.
- **Đường trung bình rõ hơn:** nét đứt dày/sáng hơn ở giữa mỗi biểu đồ.
- **Nhóm chỉ số:** tách 11 dòng thành 3 nhóm — Quãng đường & chạy
  cường độ cao / Bứt tốc / Tăng-giảm tốc, tốc độ tối đa & hồi phục; giữa
  các nhóm có thêm khoảng cách 18px và đường kẻ.
- **Ngữ cảnh:** giữ tên cầu thủ, cặp đấu, tỷ số **7 - 0** (người dùng
  cung cấp cho bản demo) và ngày thi đấu ở hero; `metadata.score_label`
  đã điền.
- **Chi tiết chỉ số:** bấm từng chỉ số mở 3 biểu đồ — weighted strip plot
  (phân bố cả mùa, dải P25–P75 có trọng số), dumbbell (trận này so với
  trung vị 5 trận trước / còn lại mùa) và rank share (17 ô cho hạng cá
  nhân, 21 ô cho hạng đội). Nguồn: `data/chart_dots.csv`,
  `data/chart_ranks.csv` → payload `detail_charts`.
- **Mù màu:** Team Rank đổi từ xanh lá sang xanh dương/xanh ngọc, tách
  khỏi cặp đỏ–xanh lá; vẫn mã hoá kép bằng kích thước chấm và nhãn cột.

## Đã lược bỏ theo phản hồi

- Header: logo, nút chuyển EN/VI và nút tải CSV.
- Khối "Mang theo buổi họp", kể cả gợi ý câu hỏi trong bảng chi tiết chỉ số.
- Ghi chú dưới biểu đồ, mục "Đá dưới 70 phút" và footer.
- Toàn bộ phần "Thông tin thêm": "Cách đọc các chấm & giới hạn dữ liệu"
  và "Nguồn & ghi chú ẩn danh".
- Cụm chip ở hero: "Đủ ngưỡng 70+ phút", "95 phút", "Hồ sơ ẩn danh".
- Gợi ý "Chạm vào một chỉ số để xem chi tiết".
- Đoạn ghi chú ẩn danh ở hero ("Tên cầu thủ và cặp đấu là nhãn thay thế…").
- Dòng eyebrow "Báo cáo cá nhân · Sau trận" ở hero.
- Dòng eyebrow "11 chỉ số thể lực" và câu lede "Mỗi dòng kể một phần câu
  chuyện…" ở đầu mục chỉ số.
- Đoạn fine print cuối bảng chi tiết chỉ số ("Vị trí chấm được số hoá từ
  báo cáo gốc…").
- Câu so sánh "Trận này cao/thấp hơn đường trung bình… đơn vị chuẩn hoá"
  và toàn bộ số đọc theo đơn vị chuẩn hoá trong bảng chi tiết (Lệch…,
  Trung vị…, P25–P75…); chỉ còn biểu đồ vị trí tương đối.
- Chữ "Trên TB / Dưới TB / Quanh TB" (đổi sang ký hiệu mũi tên/gạch),
  nhãn "AVG" cùng hai mũi tên của thang đo.

## Chưa áp dụng được vì thiếu dữ liệu thật (đã để sẵn schema)

- **Vị trí/vai trò thi đấu:** không công khai. Trường
  `metadata.position_label` để `null`.
- **Mốc mean tuyệt đối** (ví dụ Avg: 11.4km): giá trị trung bình gốc
  từng chỉ số không công khai, chỉ biết vị trí chuẩn hoá. Trường
  `metadata.season_mean_by_metric` để `null`; giao diện chỉ báo khoảng
  cách chuẩn hoá tới đường AVG.
- **Thứ tự 5 chấm đỏ theo thời gian:** thứ tự thời gian không khôi phục
  được từ ảnh đã xuất bản. Cột `recency_rank` (1 = gần nhất … 5 = cách
  đây 5 trận) đã thêm sẵn (đang trống) trong
  `data/chart_dots.csv`; điền xong thì biểu đồ tự áp dụng cỡ giảm dần và
  gradient opacity.
