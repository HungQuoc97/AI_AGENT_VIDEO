*(Lưu ý: Không có file báo cáo vòng 1 và `KICH-BAN-gemini.md` đi kèm, nên đánh giá dưới đây dựa trực tiếp trên mã `sim.js`, `main.js`, mảng `CAPS` trong `sim.js` và đối chiếu lịch sử trận Di Lăng.)*

Dưới đây là danh sách các vấn đề cần xử lý, sắp xếp theo mức độ ưu tiên:

---

### Mức độ CAO (Bug logic nặng, sai kịch bản & nghẽn hiệu năng GPU/CPU)

1. **[1. Sót vòng 1 / 2. Logic] Toàn bộ lính Ngô thăm dò (`probe`) và bộ binh cầm đuốc (`170` quân) trễ giờ và bị nuốt mất trạng thái đánh (`ST.ATK`)**
   * **Đoạn mã (`sim.js`):**
     ```js
     // probe (50 quân): chạy 330 -> 236 mất ~17s, tới nơi lúc t ≈ 35–36.5s!
     u.hold(18 + rr(0, 1.5)); u.move(236 + rr(-3, 6), 15 + rr(-20, 20), 5.5, ST.RUN);
     u.hold(21 + rr(0, 1), ST.ATK); // NO-OP vì this.t ≈ 35 > 21!
     // bộ binh đuốc (170 quân): chạy 315 -> 212 mất ~19s, tới nơi lúc t ≈ 58–60s!
     u.hold(39 + rr(0, 2)); u.move(212 + rr(-18, 14), 15 + rr(-30, 30), 5.5, ST.RUN);
     u.hold(46 + rr(0, 2), ST.ATK); // NO-OP vì this.t ≈ 58 > 46!
     ```
   * **Hậu quả:** Trong hàm `B.hold(until)`, điều kiện `if (until <= this.t) return this;` làm cả hai lệnh `ST.ATK` biến mất.
     * Cảnh thăm dò (`t=18..26`): quân Ngô vẫn đang chạy giữa đồng trống (`x ≈ 300`), 8 lính chết ở `t=22..24` ngay trên bãi trống; `t=35` mới tới C1 rồi đi bộ ngược về xuyên qua tuyến cung & xe bò đang cháy.
     * Quân cầm đuốc (`170` người): không dừng lại đánh C1 mà đi bộ xuyên thẳng vào đất Thục từ `t ≈ 58`, còn 14 người chết ở `t=43..51` khi chưa chạm tới C1.
   * **Cách sửa:** Đặt vị trí xuất phát gần hơn hoặc dùng `u.hold(u.t + dur, ST.ATK)` (thời lượng tương đối thay vì mốc thời gian tuyệt đối):
     * `probe`: xuất phát gần C1 hơn (`x ≈ 275`), chạy tới `236` mất `~7s` (đến nơi `t ≈ 25`), hoặc xuất phát sớm từ `t=12` để giao chiến đúng khung `t=20..24`, rút lui trước `t=32`.
     * `170` quân đuốc: cho xuất phát từ `x ≈ 265` (sau tuyến cung `285` một chút hoặc ẩn hai bên) lúc `t=39`, hoặc đổi `u.hold(u.t + rr(5, 8), ST.ATK)` và dời `u.dead = u.t + rr(...)` sau khi tới C1.

2. **[2. Logic] Gió thổi làm rừng phía nam bốc cháy từ `t ≈ 27.7s` — TRƯỚC khi bắn hỏa tiễn (`t=34`) và thả xe lửa (`t=33.2`)**
   * **Đoạn mã (`sim.js`):**
     ```js
     // FIRE_PTS[0] = [260, 34]; cây rừng rải z đến 175
     return t0 + (t1 - t0) * u - 0.03 * (z - 15);
     // o.ign = fireT(o.x, o.z) + rr(-1.5, 2.5) ...
     ```
   * **Hậu quả:** Với cây ở bìa nam (`z = 175`, `x ≥ 260`), `fireT = 34 - 0.03*(175 - 15) = 29.2`, cộng `rr(-1.5, 2.5)` cho ra `o.ign` nhỏ tới **`27.7s`** (và trại phụ phía nam `cz ≈ 93` cháy từ `t ≈ 31.4s`). Lửa tự bùng lên giữa cảnh `t=27..33` lúc gió mới nổi và Ngô chưa bắn tên lửa.
   * **Cách sửa:** Chặn dưới `o.ign = Math.max(34.5 + rr(0, 1.5), fireT(...) + ...)` (hoặc chỉnh công thức `fireT` cộng thêm offset sao cho `min(fireT) >= 34.5` trên toàn vùng cây/trại).

3. **[2. Hiệu năng] Rừng `2010` cây + `281` vật thể đều là nút lửa (`flam.length = 2291`): quá tải GPU Fillrate/Overdraw và lãng phí upload buffer**
   * **Đoạn mã (`main.js`):**
     * `FL = mkPts(26000, true), SMK = mkPts(14000, false), EMB = mkPts(2600, true), ARW = mkPts(3000, true)`
     * `updFire`: duyệt toàn bộ `2,291` phần tử `flam`; khói tồn tại tới `o.burn + 30` (50–68 giây). Giai đoạn `t=65..85`, gần `~2,000` vật thể cháy/bốc khói cùng lúc → `~5,000` hạt lửa + `~4,600` hạt khói (size tới `28`, `gl_PointSize` tối đa `96x96 px`, không `depthWrite`) chồng lấp lên nhau gây nghẽn fragment shader (overdraw) nặng và cháy trắng (additive saturation) trên màn hình.
     * `mkPts.end()`: `for (let i = this.k; i < this.n; i++) this.sz[i] = 0;` ghi `0` và upload toàn bộ `45,600` hạt (`~1.5 MB/frame`) dù thực dùng ít hơn nhiều.
     * `updProps(t)`: lặp lại tất cả `2,390+` instance (kể cả `2,010` cây chưa cháy/đã cháy xong, `19` núi `peaks`, `10` trống `drums` tĩnh hoàn toàn), tính lại `Quaternion + Matrix4` và bật `needsUpdate = true` mỗi khung hình.
   * **Cách sửa cụ thể:**
     1. **Tách hạt theo cụm / giảm mật độ hạt trên cây:** Giảm số hạt mỗi cây (`nF = 1..2`, khói `1` hoặc chỉ sinh khói/lửa cho `~35–40%` số cây bằng `(id % 3 === 0)` với kích thước hạt vừa phải `size` nhỏ hơn ở vùng rừng), hoặc gom khói đại cảnh theo cụm ô lưới thay vì `2,010` nguồn khói độc lập.
     2. **Dùng `setDrawRange` cho `mkPts`:** Thay vòng `for (i = this.k; i < this.n; i++) this.sz[i] = 0` bằng `this.g.setDrawRange(0, this.k)` (giống `arrowLines`) và giảm cap `FL` xuống `~10000`, `SMK` xuống `~6000` (hoặc tùy mật độ sau khi cắt giảm).
     3. **Ngừng cập nhật ma trận tĩnh trong `updProps`:** Chỉ gọi `setMatrixAt`/`needsUpdate` một lần lúc khởi tạo cho `peaks`, `drums`, và trong vòng lặp chỉ cập nhật các nhóm động (`banner`, `ox`, `boats`) hoặc các vật thể đang trong khoảng `t >= o.ign && t <= o.ign + o.burn + 10` (nên gom riêng mảng động).

4. **[1. Sót vòng 1 / 2. Logic] Góc xoay `oxMesh` (14 xe bò lửa) và `L.ox` lệch thời gian kịch bản**
   * **Đoạn mã (`main.js` & `sim.js`):**
     ```js
     // main.js:
     o.yaw = Math.atan2(b[1] - a[1], b[2] - a[2]);
     oxMesh.setMatrixAt(i, matr(..., o.yaw + PI / 2 * 0, ...)); // stub "+ PI/2 * 0" sót lại
     ```
     ```js
     // sim.js: comment ghi (t=34→41), nhưng thực tế:
     // x0=345 -> tx=205 (C1) hoặc 125 (C2), sp = 9..11 m/s => mất 14–22s => tới nơi lúc t = 47..58s!
     ```
   * **Hậu quả:**
     1. Khi đứng chờ (`t < tg`, `a` và `b` cùng tọa độ) và khi vừa đâm vào trại (`t > tg + dd/sp`, `a` và `b` cùng tọa độ), `Math.atan2(0, 0) = 0` khiến cả 14 xe bò **giật xoay ngang 90° quay mặt về hướng Nam (`+Z`)** trước lúc xuất phát và ngay khi vừa tới đích!
     2. Xe đến C1/C2 trễ (`t=47..58`) sau khi camera `CAM` đã rời khỏi C1 từ `t=41`.
   * **Cách sửa:** Giữ hướng di chuyển cho mọi đoạn (`const dx = tx - x0, dz = tz - z0; o.yaw = Math.atan2(dx, dz)` tính một lần khi tạo `L.ox`), bỏ `+ PI / 2 * 0` (hoặc chỉnh offset góc cố định theo trục đầu mô hình `oxcart` thực tế). Tăng tốc/đặt `x0` gần hơn (ví dụ `x0 = 285` hoặc `sp ≈ 18..22`) nếu muốn xe lao vào C1/C2 đúng nhịp `t=34..42`.

5. **[3. Kịch bản] C6 trống rỗng trước khi bị đánh, đại doanh Ngô (`LU_HILL`, `WU_HQ`) không một bóng lính**
   * **Đoạn mã (`sim.js`):**
     * `C6` chỉ có `40` thương binh (`BOW[5]=0, CAV[5]=0`), và `wantRear = type === 'spear' && ((c === 5) || ...)` rút **100% quân C6** về đoạn hậu từ `t=52..56`. Từ `t=56` trở đi C6 bỏ không, biến `ALARM[5] = 86` thành vô nghĩa.
     * Comment `// Ngô: bộ binh thường trực ở đại doanh (không xung trận)...` không có code bên dưới; không có mô hình/đơn vị nào đứng ở `LU_HILL` hay `WU_HQ`.
   * **Hậu quả:** Từ `t=9.01` đến `18` (`9` giây), camera quay cận cảnh đồi Lục Tốn (`LU_HILL`) với phụ đề *"Lục Tốn cố thủ suốt nửa năm..."* nhưng trên đồi chỉ có **1 cái lều trống trơn**.
   * **Cách sửa:** Giữ lại một phần quân ở C6 (ví dụ `c === 5 && k < 20` đi đoạn hậu, `20` người ở lại C6 tới `ALARM[5]`); bổ sung 1 nhóm cận vệ/chỉ huy Ngô đứng đội hình ở `WU_HQ` và trên đồi `LU_HILL`.

---

### Mức độ TRUNG BÌNH (Lệch đồng bộ hoạt ảnh, lỗi khung hình chụp & camera)

6. **[2. Logic / 3. Kịch bản] Cung thủ Ngô (`130` quân) lệch pha animation bắn với thời điểm tên bay, và một số cung thủ bắn khi chưa chạy tới vị trí**
   * **Đoạn mã (`sim.js`):**
     ```js
     u.hold(22.5 + rr(0, 1)); u.move(x, z, 5.5, ST.RUN); u.hold(32.5, ST.IDLE, Math.PI * 1.5);
     VOL.forEach((vt, vi) => {
       u.hold(vt + j - 1.6, ST.AIM, Math.PI * 1.5);
       u.hold(vt + j + 0.7, ST.ATK);
       ARROWS.push({ t0: vt + j, ... });
     });
     ```
   * **Vấn đề:**
     * Một số cung thủ ở xa (`d ≈ 75m`) chạy mất `13.6s` → tới tuyến lúc `t ≈ 37s`, nhưng `ARROWS.push` vẫn phóng mũi tên loạt 1 (`t0=34`) và loạt 2 (`t0=36.5`) từ `(x, z)` trước khi lính chạy tới.
     * Trong `hold(until, st)`, `st` có hiệu lực *trước* `until`. Vì vậy `ST.ATK` bắt đầu từ `vt + j - 1.6` (nên chớp lửa đầu nỏ `if (ag < 0.3)` trong `main.js` xảy ra sớm `1.6s` trước khi mũi tên thực sự rời dây ở `t0 = vt + j`).
     * Tương tự với `rear` (đoạn hậu): `u.hold(82..86, ST.ATK)` kết thúc lúc `t=86`, đứng `ST.IDLE` trong khi kỵ binh Ngô tới đánh ở `t ≈ 89..96`.
   * **Cách sửa:** Đặt điểm xuất phát cung thủ gần `WU_LINE` hơn để tất cả ổn định đội hình trước `t=31`; đẩy `hold(..., ST.AIM)` kết thúc tại `vt + j` và `hold(..., ST.ATK)` từ `vt + j` đến `vt + j + 0.7` để khớp `s.t0 == t0` của tên. Kéo dài `ST.ATK` của `rear` tới `t=96`.

7. **[1. Sót vòng 1 / 2. Logic] Gán `u.torch` bằng hằng số `u.id` giòn dễ vỡ & tắt đuốc giữa đường (`t < 75`)**
   * **Đoạn mã (`sim.js` & `main.js`):**
     * `sim.js`: `if (u.side === 1 && u.type === 'spear' && u.id >= 50 + 380 + 120 + 60 && u.tr.length) u.torch = true;` — cộng tay tổng quân số các nhóm trước đó; chỉ cần thêm/bớt 1 lính ở bất kỳ nhóm nào là gán nhầm đuốc (hoặc gán luôn cho bộ binh đại doanh Ngô nếu thêm vào cuối).
     * `main.js`: `t > 39 && t < 75` — bộ binh đuốc đi bộ tiếp tới `t > 100`, đến `t=75` đuốc đồng loạt tắt phụt giữa đường.
   * **Cách sửa:** Gán trực tiếp `u.torch = true` ngay trong vòng lặp `for (let k = 0; k < 170; k++)` tại `sim.js`, và bỏ/nới mốc `t < 75` (hoặc giảm dần độ sáng sau `t=85`).

8. **[2. Logic] `updEnv` đọc `burnList.length` bị trễ 1 frame — sai ánh sáng khi nhảy thời gian (`__setT`)**
   * **Đoạn mã (`main.js`):**
     ```js
     function render(t) {
       const gale = updEnv(t, burnList.length); // đọc burnList của frame trước!
       ...
       const nb = updFire(t, gale); // mới cập nhật burnList ở đây
     ```
   * **Hậu quả:** Khi gọi `window.__setT(70)` (chế độ `?t=` hoặc `?cap` chụp ảnh), `burnList.length` bằng `0` nên màu trời/sương mù/phản chiếu mặt nước không có ánh lửa cam.
   * **Cách sửa:** Tách tính toán `gale` lên trước, chạy `updFire(t, gale)` (hoặc tính nhanh `nb`) trước `updEnv(t, nb)`.

9. **[3. Kịch bản / Camera] Chuyển cảnh camera `1 giây` bay xuyên địa hình & kỵ binh Ngô "ăn mừng" quá sớm (`t=58`)**
   * **Đoạn mã (`sim.js`):**
     * `CAM`: Các cặp `[26 -> 27]`, `[64 -> 65]` (bay `425m` xuyên từ nam ra sông bắc trong `1s` ở độ cao thấp!), `[85 -> 86]` chuyển tiếp `1s` gây giật/xuyên cây, trong khi các cảnh khác đều dùng cắt cứng `.01s` (`9.01`, `18.01`, `34.01`, `41.01`, `54.01`, `76.01`, `96.01`).
     * Kỵ binh ăn mừng (`for (let k = 0; k < 10; k++)`): xuất phát từ `WU_HQ` lúc **`t = 58..62`** lao thẳng vào `A.EPI = [40, 80]` khi trại Thục mới cháy nửa chừng và trận đánh ở C4–C6 chưa kết thúc.
     * Kỵ binh C5 (`40` quân) rút lên `MAAN` từ `t=62` (trước khi `ALARM[4]=66` và trước cảnh Lưu Bị rút `t=76..86`), và thiếu nhân vật/cờ Lưu Bị rõ nét trên Mã An Sơn.
   * **Cách sửa:** Đổi các mốc chuyển cảnh `27`, `65`, `86` thành cắt cứng (`26.99/27`, `64.01`, `85.01`); dời nhóm tướng/thân binh Ngô lên gò ăn mừng sang `t ≈ 92..96`; đồng bộ kỵ binh C5 rút về `MAAN` quanh mốc `t=72..82`.

10. **[3. Lịch sử] Chi tiết "14 xe hỏa ngưu" và "chiến xa đoạn hậu trong rừng"**
    * **Hỏa ngưu (`L.ox`):** Chiến thuật thả trâu/bò buộc cỏ cháy lao vào trại địch là điển tích **Hỏa ngưu trận của Điền Đan (nước Tề, năm 279 TCN)**, **không có** trong trận Di Lăng (cả *Tam Quốc chí* lẫn *Tam Quốc diễn nghĩa* Lục Tốn đều dùng bộ binh mang bó cỏ khô/ống lửa phóng hỏa). Ngoài ra xe bò lao xuyên qua rừng rậm gần `2,000` cây cũng thiếu thực tế. Nếu giữ để tăng kịch tính thì nên cân nhắc đổi thành toán bộ binh/kỵ binh phóng hỏa hoặc ghi chú rõ tính hư cấu.
    * **Chiến xa (`L.chariots`):** Địa hình Di Lăng nhiều rừng núi hẹp (Lục Tốn chọn dùng hỏa công chính vì quân Thục đóng sâu trong rừng), việc Phó Đồng dùng `14` chiến xa dàn trận đoạn hậu ít phù hợp địa hình (thường dùng hàng rào gỗ/chông *lộc giác*, khiên lớn). *(Ghi nhận thêm: hướng sông Trường Giang phía bắc, núi phía nam, Thục rút từ đông sang tây, và ghi chú rõ nguồn Diễn nghĩa cho gió Đông Nam / thăm dò trong `CAPS` đều hợp lý).*

---

### Mức độ THẤP (Code thừa & tối ưu nhỏ)

11. **[2. Logic / Dọn code] Mã chết và phép tính thừa**
    * `sim.js`:
      * `const d2 = inCamp(5);` trong nhánh rút lui Thục (`c < 5`) sinh ra tọa độ nhưng **không dùng**, làm tiêu tốn RNG vô ích; đồng thời cung thủ C1 bắn trả tại `u.x0, u.z0` ban đầu thay vì vị trí đang `wander` lúc `t=20.5` và không kích hoạt tư thế `ST.AIM/ST.ATK`.
      * `if (type === 'bow') u.tr.length && (u.tr[u.tr.length - 1][3] = ST.RUN);` dư thừa vì lệnh `u.move(..., ST.RUN)` ngay trước đó đã đặt `ST.RUN`.
      * `L.boats` lưu trường `yaw` (`0` / `-1.57`) và keyframe thứ 4 (`0`/`1`) nhưng `main.js` bỏ qua hoàn toàn.
    * `main.js`:
      * `if (key === 'crossbow') { const xb = u.obj.getObjectByName('attach-righthand'); }` là khối code rỗng.
      * `updEnv` gọi `tint(...)` tạo `new THREE.Color()` mới 6 lần mỗi frame — nên dùng 1–2 biến màu scratch tái sử dụng như `_C`.
      * `for (const o of flam) o.h = ...` ghi đè `o.h = 4.5` của `L.ox` thành `3.2`.

---

### Thứ tự đề xuất sửa nhanh
1. Sửa mốc `hold` tương đối cho `probe`, `170` lính đuốc, `VOL` cung thủ và `rear` + gán `u.torch` trực tiếp trong vòng lặp.
2. Chặn ngưỡng `fireT >= 34.5` để rừng không cháy trước loạt hỏa tiễn đầu tiên.
3. Sửa hướng `oxMesh` (`yaw` cố định theo vector đi), cắt giảm mật độ hạt rừng + dùng `setDrawRange` cho `mkPts` + tách lưới tĩnh khỏi `updProps`.
4. Sửa thứ tự `updFire` trước `updEnv`, thêm quân Ngô ở `LU_HILL`/`WU_HQ`, giữ một phần quân ở `C6`, và đổi các mốc `CAM` bay `1s` thành cắt cảnh.
