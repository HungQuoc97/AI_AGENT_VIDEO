## Đã thay đổi

- `src/scale.mjs`, `src/terrain.mjs` — dùng lưới hình học 1 m ở mép tầng, bờ đảo và dốc. Bo mép bằng nhiễu theo seed cố định, giữ nguyên lưới lưu 4 m và cao độ tâm ô đất trên đảo mới.
- `src/rules.mjs` — thêm cọ 4 / 8 / 16 m và dốc 8 m khi giữ Shift. Lưu và khôi phục hướng dốc, chặn nhà, tường và tháp trên dốc, cho phép đường đi qua dốc liên tục.
- `src/world.js` — cho cỏ, đá, cây và đường bám bề mặt. Thêm phần đỡ dưới chân tường, móng nhà và đầu cầu ở nơi địa hình thấp hơn đáy công trình. Tô đỏ ô dốc khi xem trước vị trí dựng công trình.
- `src/main.js`, `src/index.html`, `README.md` — thêm bộ chọn bán kính mặc định 8 m, hướng dẫn phím Shift và cảnh báo khi đổi nền dưới công trình hoặc mô hình.
- `test/terrain.test.mjs` — thêm 8 ca kiểm tra địa hình, cọ, dốc, bản lưu và quy tắc đặt công trình.

## Cách kiểm tra

1. Mở `dist/index.html` với bản lưu mới. Quan sát bờ đảo và mép tầng 2 ở góc nhìn toàn cảnh, rồi phóng gần để xem các góc lồi và lõm.
2. Chọn **Nâng đất**, giữ **Shift** và kéo dọc mép tầng 1–2. Vẽ đường từ chân lên đỉnh dốc. Thử đặt nhà, tường và tháp trên cùng các ô để kiểm tra xem trước màu đỏ và thao tác dựng bị chặn.
3. Thử cọ **4 / 8 / 16 m** trên vùng bằng. Nâng hoặc hạ đất dưới một công trình đã đặt để kiểm tra cảnh báo. Quan sát chân tường, móng nhà và hai đầu cầu, rồi hoàn tác, làm lại và tải lại.
4. Từ `co-thanh/`, chạy `NODE_OPTIONS=--no-use-system-ca node --test test/*.test.mjs`, `NODE_OPTIONS=--no-use-system-ca node build.mjs` và `NODE_OPTIONS=--no-use-system-ca node quy-trinh/kiem-chung.mjs VC-005`.

Trên **MacBook Air M4**, đo 50 lượt dựng lại mesh và các đối tượng trên địa hình sau nét cọ 16 m phủ 220 ô. P95 là **38,28 ms** khi kéo thường và **16,48 ms** khi giữ Shift. Mức cao nhất lần lượt là **44,64 ms** và **25,59 ms**. Phép đo chạy trong Node và bao gồm dựng hình học Three.js trên CPU.

**Output test**

```text
✔ catalog entries have measured bounds, three positive real dimensions and a fit axis (2.148666ms)
✔ uniform scaling matches the fit dimension and keeps the GLB aspect ratio (0.353292ms)
✔ horse, gate, tower ship, halberds and banyan meet their reference sizes (0.090625ms)
✔ only natural models with vary can change size by up to twenty percent (1.244042ms)
✔ footprints include intersected cells, rotate with the model and detect the map edge (0.159583ms)
✔ a footprint checks the whole surface and blocks models, buildings and water paths (3.995541ms)
✔ an entire model can be erased or invalidated from a non-anchor cell (1.578666ms)
✔ restoring a legacy fixed model keeps the anchor and ignores its old scale index (1.480834ms)
✔ the grid and terrain levels use metres (4.329917ms)
✔ the initial island has land, a plateau, seeded trees and a water border (7.077708ms)
✔ opposite cell centres are spaced four metres per grid step (0.328292ms)
✔ house ridge height depends on floor count and keeps its proper scale (0.370164ms)
✔ restore rejects saves with a different grid size (4.371333ms)
✔ the rendered island keeps each land cell centre at its saved elevation (41.190459ms)
✔ a Shift raise creates continuous eight-metre ramps inside the brush (21.749625ms)
✔ Shift rounds an existing ledge without raising either terrace again (1.105667ms)
✔ a Shift lower joins the two levels and both cells survive save and restore (2.422208ms)
✔ the 4, 8 and 16 metre brushes cover a horizontal stroke and its round ends (0.599625ms)
✔ a normal stroke retains the previous levels, objects and stored cell shape (0.869959ms)
✔ restore keeps a true slope flag and strips malformed slope values (1.094041ms)
✔ construction cannot occupy a ramp, and its low to high path requires no stairs (0.968417ms)
ℹ tests 21
ℹ suites 0
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 162.741333
```

**Output build**

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

## Chưa chắc / cần PO quyết

- Chrome headless không khởi động được trong phiên này. Cần kiểm tra **60 fps**, lỗi console, hình ảnh thực tế và mốc **150 ms trên MacBook M1**.
- Cần kiểm tra dung sai **0,1 m** trên toàn bộ bề mặt ngoài vùng cọ, đặc biệt ở dải bo sát ranh. Ca kiểm tra hiện xác nhận các ô ngoài cọ giữ nguyên dữ liệu khi tạo dốc mới.
- Khi giữ Shift trên mép tầng có sẵn, dốc dùng hai cao độ tại mép đó. Trên nền phẳng, dốc hình thành ở mép trong của vùng chỉnh. Để chỉnh một dốc đã có, cọ cần phủ cả hai ô.