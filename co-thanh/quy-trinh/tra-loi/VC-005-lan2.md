## Đã thay đổi

- `src/terrain.mjs`, `src/scale.mjs` làm mượt đường mép qua nhiều ô trên lưới hình học 1 m. Tâm ô giữ đúng cao độ tầng. Trên đảo mới, 68,5% đoạn bờ và 68,8% đoạn mép tầng 2 cắt chéo đủ rõ, vượt ngưỡng 60%.
- `src/rules.mjs`, `src/world.js` sửa Shift + Nâng đất để nâng đúng các ô như nét thường, kể cả sát vách cũ, rồi vuốt dốc ở hai đầu nét và hai vai. Shift + Hạ đất vẫn nối hai tầng ở vách có sẵn. Đường bám mặt dốc và không sinh cầu thang tại các mối nối có ô dốc. Nhà, tường và tháp vẫn bị chặn trên ô dốc.
- `test/terrain.test.mjs`, `README.md` cập nhật kiểm tra hồi quy và hướng dẫn thao tác. Đã dựng lại `dist/index.html`.

## Cách kiểm tra

1. Mở `dist/index.html` ở 1440 × 900. So bờ đảo và mép tầng 2 với ảnh mặc định của PO.
2. Từ `co-thanh/`, tạo bản lưu bằng `node quy-trinh/canh-doc.mjs > /tmp/vc005-canh-doc.json`. Chạy `node quy-trinh/kiem-chung-canh.mjs VC-005-lan2 /tmp/vc005-canh-doc.json`. Xem hai vai dốc và chỗ đường vào, ra khỏi dốc. Thử Shift + Nâng đất sát vách, Shift + Hạ đất dọc vách và đặt nhà trên ô dốc. Kiểm tra cả ba cỡ cọ, móng nhà, chân tường, chân cầu, hoàn tác, làm lại và tải lại.
3. Trên MacBook Air M4, dựng lại lưới địa hình và tạo `BufferGeometry` sau nét cọ 16 m qua 274 ô mất **13,86 ms ở p95, tối đa 16,10 ms khi giữ Shift**. Nét thường mất 12,24 ms ở p95, tối đa 14,12 ms. Mỗi trường hợp đo 30 lượt sau 5 lượt làm nóng.

**Output `node --test test/*.test.mjs`**

```text
✔ catalog entries have measured bounds, three positive real dimensions and a fit axis (2.603417ms)
✔ uniform scaling matches the fit dimension and keeps the GLB aspect ratio (0.731333ms)
✔ horse, gate, tower ship, halberds and banyan meet their reference sizes (0.221667ms)
✔ only natural models with vary can change size by up to twenty percent (1.305542ms)
✔ footprints include intersected cells, rotate with the model and detect the map edge (0.491416ms)
✔ a footprint checks the whole surface and blocks models, buildings and water paths (3.621291ms)
✔ an entire model can be erased or invalidated from a non-anchor cell (5.738292ms)
✔ restoring a legacy fixed model keeps the anchor and ignores its old scale index (2.939458ms)
✔ the grid and terrain levels use metres (4.88725ms)
✔ the initial island has land, a plateau, seeded trees and a water border (10.313709ms)
✔ opposite cell centres are spaced four metres per grid step (0.356792ms)
✔ house ridge height depends on floor count and stays fixed as the footprint grows (0.262917ms)
✔ restore rejects saves with a different grid size (6.751834ms)
✔ the rendered island keeps each land cell centre at its saved elevation (79.716542ms)
✔ the shore and the upper terrace each have at least 60% diagonal fine-mesh segments (38.971041ms)
✔ a Shift raise creates continuous eight-metre ramps and open shoulders inside the brush (55.751417ms)
✔ a Shift raise beside an existing cliff raises the same cells and levels as a normal raise (5.3765ms)
✔ a Shift lower dragged along an existing cliff connects both levels without lowering either side (5.314583ms)
✔ a Shift lower joins the two levels and both cells survive save and restore (4.401083ms)
✔ the 4, 8 and 16 metre brushes cover a horizontal stroke and its round ends (4.210916ms)
✔ a normal stroke retains the previous levels, objects and stored cell shape (3.209367ms)
✔ restore keeps a true slope flag and strips malformed slope values (1.484792ms)
✔ construction cannot occupy a ramp and a road through either end never gets stairs (2.852708ms)
ℹ tests 23
ℹ suites 0
ℹ pass 23
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 372.686625
```

**Output `node build.mjs`**

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

## Chưa chắc / cần PO quyết

- Cần kiểm tra lại hình ảnh 1440 × 900, console, 60 fps headless và mốc 150 ms trên M1. Chrome headless không khởi động được trong phiên này, và quyền điều khiển Chrome qua giao diện bị từ chối. Số đo trên M4 chỉ bao gồm dựng lưới và `BufferGeometry`.
- Với nét mẫu dùng cọ 4 m, hai đầu dốc đạt đủ cao độ sau 8 m. Ở mặt cắt ngang hẹp, hai vai có thể gặp nhau trước khi mặt đất đạt cao độ tầng trên. Cần PO xác nhận cách xử lý này.