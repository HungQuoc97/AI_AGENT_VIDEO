## Đã thay đổi

- `tools/do-glb.mjs`, `tools/read-glb.mjs`, `tools/kich-thuoc-glb.json` và `build.mjs` đo và đóng gói khung bao của 146 mẫu, tính cả transform của node. Mẫu Thành trì Trung Hoa dùng GLB nhúng trong `citadel/preview-assets/scene.js`.
- `src/catalog.mjs`, `src/catalog-entries.mjs` và `src/scale.mjs` khai báo `real`, `fit` và mốc kích thước theo mét. Đã bỏ `span` và `height` cũ. Hai cạnh còn lại được suy từ khung bao gốc.
- `src/world.js`, `src/model-bounds.mjs` và `src/wagon.mjs` áp cùng một hệ số scale cho cả ba trục. Số đo được nhúng vào bundle để kiểm tra ô chiếm ngay cả khi GLB trong bản lưu còn đang tải.
- `src/rules.mjs` kiểm tra toàn bộ khung chân sau khi xoay, tô đỏ vùng đặt sai và cho phép tẩy cả mẫu từ một ô ngoài tâm. Ô chiếm được suy từ từng trạng thái bản đồ nên đi theo hoàn tác và làm lại. Mẫu cố định trong bản lưu cũ trở về 100%.
- `src/main.js`, `src/index.html` và `README.md` giới hạn bộ chọn cỡ ở các mẫu có `vary`, từ 80% đến 120%. Năm chỉ số cũ của mẫu có `vary` được ánh xạ theo thứ tự sang năm mức mới.
- `test/catalog.test.mjs` bổ sung ca kiểm tra kích thước, tỉ lệ, hướng xoay, va chạm, tẩy và bản lưu cũ. Mẫu 9 × 5 m chiếm 9 ô ở cả hai hướng vì tâm mẫu trùng tâm ô và mọi ô giao với khung chân đều được tính.

## Cách kiểm tra

Từ thư mục cha của `co-thanh`, chạy các lệnh sau. Trong phiên này, bỏ `NODE_USE_SYSTEM_CA` để Node chạy được trong sandbox.

```sh
env -u NODE_USE_SYSTEM_CA node --test 'co-thanh/test/*.test.mjs'
env -u NODE_USE_SYSTEM_CA node co-thanh/build.mjs
```

**Output test**

```text
✔ catalog entries have measured bounds, three positive real dimensions and a fit axis (1.112875ms)
✔ uniform scaling matches the fit dimension and keeps the GLB aspect ratio (0.255375ms)
✔ horse, gate, tower ship, halberds and banyan meet their reference sizes (0.09775ms)
✔ only natural models with vary can change size by up to twenty percent (0.446208ms)
✔ footprints include intersected cells, rotate with the model and detect the map edge (0.157708ms)
✔ a footprint checks the whole surface and blocks models, buildings and water paths (1.441334ms)
✔ an entire model can be erased or invalidated from a non-anchor cell (1.36375ms)
✔ restoring a legacy fixed model keeps the anchor and ignores its old scale index (1.224167ms)
✔ the grid and terrain levels use metres (1.201334ms)
✔ the initial island has land, a plateau, seeded trees and a water border (5.234667ms)
✔ opposite cell centres are spaced four metres per grid step (0.147456ms)
✔ house ridge height depends on floor count and stays fixed as the footprint grows (0.093209ms)
✔ restore rejects saves with a different grid size (2.989833ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 58.591375
```

**Output build**

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

**Cần kiểm tra trên bản chơi**

1. Mở `co-thanh/dist/index.html`. Đặt chiến mã cao tổng 2,11 m cạnh hiên nhà 3 m. Đặt cổng rộng 16 m, cao 18,54 m cạnh tường 10 m để so phần thân cổng và thành lâu.
2. Đặt lâu thuyền 35 m ngoài khơi rồi rê sát bờ. Thử xoay bằng **R**, lấn một ô đất và đặt chồng lên mẫu khác. Vùng đặt sai phải chuyển đỏ.
3. Tẩy mẫu từ một ô ngoài tâm rồi hoàn tác, làm lại và tải lại. Kiểm tra cây đa có bộ chọn 80–120%, còn cổng, kích, xe và thuyền chỉ có nút xoay.
4. Cần kiểm tra console và mốc 60 fps headless với khoảng 20 mẫu lớn. Chrome headless trong phiên này đóng trước khi mở được bản chơi.

## Chưa chắc / cần PO quyết

**Thành trì Trung Hoa** có khung bao 1.180 × 1.100 m do gồm cả địa hình. Giữ tỉ lệ gốc khiến mẫu vượt bản đồ 320 × 288 m và bị chặn đặt mới. Đây là mẫu duy nhất trong 145 mẫu công khai thiếu vị trí hợp lệ ở hướng 0 trên đảo mới. PO cần chọn dùng bản dựng này như một cảnh riêng hay cung cấp một GLB thành trì vừa bản đồ.

| Mẫu | Cạnh chốt | Căn cứ ước lượng |
|---|---:|---|
| Tường thành Bình Dao | Rộng 33,64 m | Suy từ mốc cao 8 m cho đoạn minh họa. [Hồ sơ UNESCO](https://whc.unesco.org/document/154342) |
| Tháp Phật | Cao 17,5 m | Dùng mốc năm tầng gỗ theo mục 2.2. |
| Cung điện nhỏ | Sâu 20 m | Ước năm nhịp cột dọc trục dài. |
| Cụm phố cổ Trung Hoa | Cao 8,5 m | Dùng mốc nóc nhà hai tầng cho cả cụm. |
| Kiến trúc cổ phong 02 | Rộng 20 m | Quy đổi mặt tiền hư cấu theo năm gian. |
| Kiến trúc cổ phong 03 | Cao 14 m | Quy đổi theo bốn tầng gỗ. |
| Kiến trúc cổ phong 06 | Rộng 24 m | Quy đổi toàn cụm theo sáu gian. |
| Tháp hiệu | Cao 12 m | Ước theo hình dáng tháp canh nhiều tầng thời Đông Hán. [The Met](https://www.metmuseum.org/art/collection/search/49519?pg=2) |
| Trụ khuyết | Cao 6 m | Ước theo dạng trụ cổng thời Đông Hán. [The Met](https://resources.metmuseum.org/resources/metpublications/pdf/The_Arts_of_Ancient_China_The_Metropolitan_Museum_of_Art_Bulletin_v_32_no_2_1973-74.pdf) |
| Bộ sưu tập máy bắn đá | Rộng 18 m | Ước theo chỗ trưng bày nhiều máy trong cùng GLB. |
| Núi đá vôi | Cao 40 m | Chọn mốc cho một tháp karst nhỏ, tham chiếu dạng địa hình Quế Lâm. [UNESCO](https://whc.unesco.org/en/list/1248) |
| Cây 01 · Cổ thụ cao | Cao 21 m | Ước theo dáng cây trưởng thành. Loài cây chưa được định danh. |
| Kho thóc | Rộng 8 m | Ước hai gian dựa trên mẫu kho thời Hán. [The Met](https://www.metmuseum.org/art/collection/search/51229) |