Dưới đây là đánh giá chi tiết đối chiếu kịch bản với `sim.js`, `main.js` và góc độ lịch sử, phân loại theo mức độ **Cao / Trung bình / Thấp**.

---

### 1. Đối chiếu mã (`sim.js`, `main.js`) với kịch bản

#### Mức độ Cao
1. **Sai hụt toàn bộ lực lượng đoạn hậu Ngô (90 bộ binh giáo) và kỵ binh Ngô tới trễ tại Mã An Sơn (`sim.js`)**
   - *Kịch bản (`t = 80s–90s`)*: 50 kỵ binh Ngô và 90 bộ binh giáo Ngô từ `C4–C5` tràn tới đánh phòng tuyến Phó Đồng tại `REAR (-270, +45)`.
   - *Mã*: 170 lính giáo Ngô chỉ tiến tới `x = -10..-150` (`C3–C4`) rồi dừng, không có cánh 90 lính giáo nào tới `REAR`. Trong khi 50 kỵ binh Ngô đi từ `PASS (140, 195)` qua `C3 -> C4 -> REAR` mất ~41s, tới `REAR` khoảng `t ≈ 95s` (lệch muộn so với cao trào `80–90s`).
2. **Thiếu nhân vật tướng lĩnh & đội hình thường trực ở `WU_HQ` (`sim.js`)**
   - *Kịch bản*: Lục Tốn đứng trên gò `(+460, +70)`; Lưu Bị cùng 40 kỵ binh rút lên Mã An Sơn lúc `68s` và rời đi lúc `92s`; Phó Đồng chỉ huy 60 lính từ `C6` lập trận lúc `78s`; cuối phim có Lục Tốn, Chu Nhiên, Phan Chương, Hàn Đương trên gò `(+40, +80)` cùng bộ binh giương cờ ăn mừng.
   - *Mã*: Không có model/đơn vị riêng cho Lục Tốn, Lưu Bị, Phó Đồng hay các tướng Ngô. Chú thích `// Ngô: bộ binh thường trực ở đại doanh...` ở cuối `sim.js` không có code cài đặt (440 quân Ngô đều dồn vào 5 toán xuất kích: 50+170+130+80+10).
   - Ngoài ra: Kỵ binh C5 (nhóm Lưu Bị) xuất phát từ `62–65s` (sớm hơn `68s`), giữ tới `82s` rồi rút về `EXIT` lúc `82s` (sớm hơn `92s` tới 10s). Nhóm `rear` gồm 40 lính từ `C6` + 20 lính từ `C5`, khởi hành lúc `52–56s` thay vì `78s`.
3. **Thuyền chiến Ngô xuất phát sai mốc và hướng mũi, chiến xa Ngô đứng im (`sim.js`, `main.js`)**
   - *Thuyền Ngô*: Kịch bản xuất phát lúc `t = 55s`, nhưng `sim.js` cho chèo từ `t = 30 + k*1.5`. Đồng thời `main.js` bỏ qua `b.yaw = -1.57` mà hardcode `PI / 2` cho `b.side === 1`, dễ làm thuyền quay sai hướng tiến về Tây (`-X`).
   - *Chiến xa Ngô (8 chiếc)*: Kịch bản `t = 68s` tiến qua tàn tích `C1–C2`, nhưng `sim.js` đưa vào `L.chariots` (vật thể tĩnh trong `updProps`), nên đứng im tại `WU_HQ - 70` suốt phim.
4. **Cung thủ bắn tay không, sai số đợt bắn và thiếu hiệu ứng tên lửa trên đầu cung (`sim.js`, `main.js`)**
   - `main.js` ẩn vũ khí tay phải của cung thủ (`if (xb) xb.visible = false;`), làm 130 cung thủ Ngô không có cung/nỏ hay đầu tên rực lửa khi `AIM`.
   - `sim.js`: Cung thủ Ngô xuất phát ở `x = 405..440` (kịch bản: `+360, +25`) và bắn tới **5 đợt** (`VOL = [34, 37, 40, 43, 46]`) thay vì 2 đợt (`34s`, `37s`).

#### Mức độ Trung bình
5. **Lệch tọa độ Camera cảnh `54s–64s` và cách cắt cảnh ở `26–27s`, `64–65s`, `85–86s` (`sim.js`)**
   - *Cảnh `54s–64s`*: Kịch bản `pos = (+110, 9, +155) -> (-10, 12, +80)`, `target = (-20, 5, +15)`. Mã lại đặt `[150, 9, 178] -> [20, 14, 150]`, `target = [100, 4, 110] -> [-30, 4, 50]`.
   - *Chuyển cảnh*: Các mốc `9.01`, `18.01`, `34.01`, `41.01`, `54.01`, `76.01`, `96.01` cắt tức thì (`0.01s`), nhưng `26 -> 27`, `64 -> 65`, `85 -> 86` lại cách nhau `1.0s` khiến camera bị trượt ngang qua bản đồ trong 1 giây thay vì cắt dứt khoát.
6. **Sai số lượng chiến xa đoạn hậu & tỷ lệ thương vong ở `C1` (`sim.js`)**
   - Kịch bản ghi **4 chiến xa Thục** tại `REAR (-270, +45)`; mã chỉ đặt `[A.REAR[0], A.REAR[1], 3]` (**3 chiếc**).
   - Kịch bản ghi `t = 44s` có 20% quân Thục tại `C1` chết; mã đặt `DEATH[0] = 0.6` (60% chết rải từ `t ≈ 41.5s–58.5s`). Lều chỉ huy `C1` cũng bắt đầu xẹp sau `ign + burn` (`≈ 56.5–74.5s`) thay vì sập lúc `t = 44s`.
7. **Thiếu hiệu ứng đặc thù ở Trống trận, Cờ gió Đông Nam, Đuốc cầm tay (`main.js`)**
   - *Trống trận (`t = 27s`)*: `L.drums` là `static`, không có animation dùi trống, sóng âm hay bụi rung.
   - *Cờ hiệu (`t = 12s`)*: Cờ chỉ lắc nhẹ quanh trục `rz` (`sw = Math.sin(...) * wind`) với `yaw = 0`, không xoay hướng bay theo vector gió `WIND = [-0.82, -0.57]`, và áp dụng giống nhau cho cả cờ Thục lẫn cờ Ngô.
   - *Đuốc lính giáo (`t = 39s`)*: Không có đốm lửa/đuốc trên tay 170 lính giáo xung kích Ngô.

#### Mức độ Thấp
8. **Lệch nhỏ ở thời điểm fade-out & chồng tiêu đề mở đầu (`main.js`, `sim.js`)**
   - Fade-to-black bắt đầu từ `109.2s` (`(t - 109.2) / 0.8`) sớm hơn kịch bản (`109.5s–110s`); `CAPS` dòng cuối kết thúc ở `109.5s`.
   - Từ `t = 0.2s–5s`, `titleEl` hiển thị cùng lúc với phụ đề `0s–6s` (`capEl`).

---

### 2. Lỗi logic, bug và hiệu năng trong mã

#### Mức độ Cao
1. **Bug tọa độ xuất phát của tên cung thủ Thục tại `C1` (`sim.js`)**
   - *Đoạn mã*: `const u = U.find(q => q.side === 0 && q.camp === 0 && q.type === 'bow' && !q._s && (q._s = 1)); ... x0: u.x, z0: u.z`
   - *Lỗi*: Đoạn code này chạy **sau** vòng lặp xây dựng toàn bộ lộ trình `for (let c = 0; c < 6; c++)`, nên `u.x, u.z` lúc đó là vị trí cuối cùng của lính (`inCamp(1)` ở `C2` hoặc `A.EXIT = [-590, -40]`), KHÔNG phải vị trí tại `C1` lúc `t = 20.5s`. Kết quả: tên phòng thủ `C1` bay từ `C2` hoặc mép Tây bản đồ về `C1`.
   - *Cách sửa*: Dùng hàm lấy vị trí theo thời gian `u.at(vt)` (hoặc lưu tọa độ ban đầu lúc `t = 20.5s` trước khi chạy `move` tháo chạy).
2. **Bug tên lửa từ thuyền Ngô bắn ra từ khoảng không cố định (`sim.js`)**
   - *Đoạn mã*: `for (const b of L.boats) ... const p = b.tr[2]; const x = p[1] + (t - 60) * -3, z = -195;`
   - *Lỗi*: `b.tr[2]` là tọa độ đích tại `t = 100` (`x ≈ -120`), cộng thêm `(t - 60) * -3` làm `x <= -120` và bị `Math.max(-130, ...)` kẹp chết quanh `-130` suốt `t = 60..100`, tách rời khỏi vị trí thuyền đang chèo từ `+380` về `-120`. Ngoài ra `z = -195` không khớp 3 làn `z` thực của thuyền (`-209, -200, -191`).
   - *Cách sửa*: Nội suy vị trí `(x, z)` thực tế của thuyền `b.tr` tại thời điểm `t` (giống logic trong `updProps`), đồng bộ mốc bắt đầu bắn với lúc thuyền xuất phát.
3. **Nút cổ chai hiệu năng: Gọi hàm địa hình `G(x, z)` hàng nghìn lần mỗi frame (`main.js`)**
   - *Đoạn mã*: Trong `updProps(t)` (~549 lần/frame), `updFire(t, gale)` (lên tới ~4.200 lần/frame trong vòng lặp lửa, khói và `2400` tàn lửa `EMB`), và `updArrows(t)` (7 lần cho mỗi mũi tên lửa trong `at(w)`).
   - *Lỗi*: Mỗi lần `G(x, z)` tính 3 hàm `vn()` (value noise) và 2 hàm `Math.exp()`, dù tọa độ của cây, lều, xe, đạn đạo là tĩnh/xác định trước.
   - *Cách sửa*: Tính và lưu `o.y = G(o.x, o.z)` một lần trên mỗi item trong `flam`/`sets`, và lưu `y0 = G(a.x0, a.z0)`, `y1 = G(a.x1, a.z1)` trên mỗi phần tử `ARROWS` lúc khởi tạo.
4. **Bug `cut(u, t)` gây đứng yên nhưng vẫn chạy animation đi bộ (`sim.js`)**
   - *Đoạn mã*: `const cut = (u, t) => { u.tr = u.tr.filter(f => f[0] < t); const l = u.tr[u.tr.length - 1]; if (l) { u.x = l[1]; u.z = l[2]; } u.t = t; return u; };`
   - *Lỗi*: Trong `wander`, `u.move` đẩy keyframe `[this.t, x, z, ST.WALK]` **trước** khi tăng `this.t`. Khi `cut` xóa keyframe đích có `t >= cut_t`, keyframe cuối `l` còn lại mang trạng thái `ST.WALK` nhưng tọa độ không đổi từ `l[0]` đến `t`, làm lính dậm chân tại chỗ.
   - *Cách sửa*: Sau khi `filter`, đẩy thêm keyframe `[t, u.x, u.z, ST.IDLE]` nếu `l[0] < t` (hoặc nội suy chính xác vị trí trên đoạn bị cắt tại `t`).

#### Mức độ Trung bình
5. **Bug hướng quay `u.face` và `u._yaw` khi tua thanh trượt `#seek` (`sim.js`, `main.js`)**
   - *Lỗi 1 (`sim.js`)*: `hold(until, st, face)` ghi đè thuộc tính `this.face = face` cho toàn bộ đơn vị, khiến lính `rear` (`hold(78, ST.IDLE, 0)`) hay kỵ binh cánh 2 (`hold(100, ST.IDLE, Math.PI)`) bị sai hướng đứng ngay từ `t = 0`.
   - *Lỗi 2 (`main.js`)*: `u._yaw` được gán trực tiếp lên `u` trong `updUnits`. Nếu người dùng tua ngược thời gian (`#seek` về `t = 0`), `u._yaw` vẫn giữ hướng của tương lai nếu đoạn đầu đang đứng yên (`sp <= 0.3`).
   - *Cách sửa*: Lưu `face` vào từng keyframe trong `u.tr`, và tính `yaw` thuần túy từ `sample(u, t)` (hoặc tìm vector vận tốc gần nhất trước `t` trong `u.tr`) thay vì lưu state `u._yaw` theo lịch sử render.
6. **Bug trạng thái `ST.ATK` và `dead` trong `updUnits` (`main.js`)**
   - *Đoạn mã*: `if (st === ST.ATK) { if (sp > 1.5) { anim = u.type === 'cav' ? 'Run' : 'Run'; } ... }` và khối `if (dead) { ... anim = 'Idle'; }` nằm **sau** `const o = P[anim]` và tiếp tục tính `fr` theo `t`.
   - *Lỗi*: Quân đánh cận chiến đứng yên (`sp <= 1.5`) không có anim chém/đâm mà chạy `Idle`; người chết ngã xuống đất vẫn lắc nhẹ theo chu kỳ frame `Idle` (`fr`). `anim = u.type === 'cav' ? 'Run' : 'Run'` là biểu thức dư.
   - *Cách sửa*: Khóa `fr = 0` khi `dead`; thêm pose/animation tấn công (hoặc dùng đoạn giữa của `Walk`/`Run` + `lunge`) khi `st === ST.ATK`.
7. **Cấp phát rác bộ nhớ (GC) mỗi frame & upload GPU thừa (`main.js`)**
   - `updEnv` gọi `tint(...)` 4 lần và `.lerp(new THREE.Color(0xff5a10), ...)` mỗi frame → tạo mới 9 đối tượng `THREE.Color` ở 60fps. Nên dùng `Color` tái sử dụng (`_c0, _c1`).
   - `Pool.end()` gán `instanceMatrix.needsUpdate = true` cho tất cả ~168 `InstancedMesh` kể cả khi `m.count === 0`. Nên kiểm tra `if (m.count > 0)` mới cập nhật buffer.
8. **Vùng bóng đổ (`sun.shadow.camera`) quá hẹp cho cảnh quay rộng (`main.js`)**
   - `left/right/top/bottom` chỉ là `±130m` quanh `camTgt`, nên trong các cảnh toàn cảnh (`0–9s`, `41–54s`, `65–76s`, `103–110s`), bóng đổ bị cắt ranh giới rõ rệt.
   - *Cách sửa*: Mở rộng frustum bóng đổ theo khoảng cách camera (`camera.position.distanceTo(tg)`).
9. **Không giới hạn `gl_PointSize` trong `spriteMat` (`main.js`)**
   - `gl_PointSize = size * sc / -mv.z;` có thể vượt giới hạn điểm tối đa của GPU khi camera bay sát lửa/khói, gây mất hạt hoặc cắt hình vuông trên một số trình duyệt/driver. Nên `clamp(..., 1.0, 128.0)`.

#### Mức độ Thấp
10. **Code thừa & vòng lặp chạy ngầm khi hết phim (`main.js`, `sim.js`)**
    - Tham số `drums` trong `updUnits(t, drums)`, biến `dtFix`, `_Mq`, `ALARM` (import trong `main.js`), `alive` (export trong `sim.js`), và `const o = P[anim]` (trong `updUnits`) đều không được sử dụng.
    - Dòng `if (type === 'bow') u.tr.length && (u.tr[u.tr.length - 1][3] = ST.RUN);` trong `sim.js` thừa vì dòng trên đã truyền `ST.RUN`.
    - Khi `T` chạm `T_END` (`110s`), `loop` vẫn tiếp tục `renderer.render()` liên tục dù màn hình đã phủ đen hoàn toàn (`fadeEl.opacity = 1`). Nên dừng `playing = false` khi `T >= T_END` (hoặc bỏ qua render nếu không đổi `T` và không ở chế độ `free`).

---

### 3. Độ chính xác lịch sử của kịch bản & phụ đề (Chính sử vs Diễn nghĩa)

#### Mức độ Cao
1. **Phụ đề `0s–6s` gây hiểu nhầm mốc dựng trại và thời điểm tổng tấn công**
   - *Kịch bản*: *"Tháng Sáu nhuận năm 222 — Lưu Bị dựng hơn bốn mươi doanh trại nối liền từ Vu Hiệp tới Di Lăng."*
   - *Chính sử (Tam Quốc chí – Tiên chủ truyện, Lục Tốn truyện)*: Lưu Bị tiến quân và dựng hơn 40 doanh trại liên tiếp từ **tháng Giêng–Hai đến mùa hạ năm 222** (lính mệt mỏi vì nắng nóng nên dời trại vào rừng sâu *"xá chu tựu lâm"*). **Tháng Sáu nhuận năm 222** là thời điểm **Lục Tốn tổng phản công hỏa công**, không phải lúc Lưu Bị mới bắt đầu dựng trại.
2. **Mô-típ "Chờ gió Đông Nam nổi lên mới tổng lực hỏa công" thiên về *Diễn nghĩa***
   - *Kịch bản (`7–17s`, `27–33s`)*: Nhấn mạnh Lục Tốn *"chờ một cơn gió đổi chiều"* và *"Gió Đông Nam đã nổi — Tổng lực Hỏa công!"*.
   - *Chính sử (Lục Tốn truyện)*: Lục Tốn không ngồi chờ gió như điển tích Xích Bích. Ông lợi dụng thời tiết mùa hè khô hanh, quân Thục đóng sâu trong rừng cây rậm rạp, rồi lệnh cho quân mang bó cỏ/đuốc đánh **tập kích đốt phá đồng loạt vào ban đêm**, lấy yếu tố bất ngờ và địa hình rừng nối liền làm chủ đạo. Yếu tố "gió Đông Nam thổi lớn giúp lửa" được tô đậm nhiều hơn trong *Tam Quốc diễn nghĩa* (hồi 84).

#### Mức độ Trung bình
3. **Chi tiết chiến xa đoạn hậu của Phó Đồng là sáng tạo kịch tính hóa**
   - *Chính sử (Quý Hán Phụ thần tán / Phó Đồng truyện)*: Phó Đồng đích thực là tướng đoạn hậu bảo vệ Lưu Bị rút về Bạch Đế, bị vây chặt và tử chiến đến chết không hàng (chi tiết này rất chuẩn xác). Tuy nhiên, việc dùng **4 chiến xa lập tường lửa đoạn hậu** không có trong chính sử; địa hình hẻm núi rừng rậm Vu Hiệp – Di Lăng cũng không thuận lợi cho chiến xa tác chiến.
4. **Quy mô kỵ binh Đông Ngô (`80/440 ≈ 18%`) đánh tạt sườn qua khe núi**
   - *Chính sử*: Quân Đông Ngô mạnh về thủy quân và bộ binh sơn cước, rất thiếu kỵ binh; địa hình rừng rậm Hào Đình cũng hạn chế kỵ binh giáp nặng xung phong. Trong thực tế, Lục Tốn dùng bộ binh kết hợp thủy quân khóa sông (trong đó Chu Nhiên chặn đường rút khiến Lưu Bị suýt bị bắt ở Mã An Sơn). Hình ảnh kỵ binh mặc giáp ngựa càn quét khe núi mang tính điện ảnh / *Diễn nghĩa* nhiều hơn.
5. **Khung thời gian buổi chiều tối (`17:45–18:15`) nén tiến trình trận đánh**
   - *Chính sử*: Pha đánh thăm dò tiền doanh và pha hỏa công tổng lực cách nhau (lần thăm dò là ban ngày để thử phản ứng và tìm cách phá trại; đợt hỏa công quyết định diễn ra ban đêm). Kịch bản nén thành một chuỗi liên hoàn trong 30 phút hoàng hôn là hợp lý cho nhịp phim ngắn, nhưng khác trình tự thời gian thực tế.

#### Mức độ Thấp
6. **Vị trí Hoàng Quyền ở bờ bắc Trường Giang & mục tiêu chiến dịch**
   - *Điểm rất chuẩn sử*: Hoàng Quyền đóng thuyền quân ở giang bắc (bờ bắc), khi quân Thục tan vỡ và đường sông bị quân Ngô cắt đứt đã không thể về Thục nên dẫn quân hàng Tào Ngụy.
   - *Điểm chỉnh nhẹ về câu chữ (`104–110s`)*: *"thiêu rụi giấc mộng Trung Nguyên"* — mục tiêu trực tiếp của chiến dịch Di Lăng năm 221–222 là **báo thù Quan Vũ và đoạt lại Kinh Châu** từ Đông Ngô (tạo bàn đạp để sau này mới tính chuyện Trung Nguyên). Giữ "giấc mộng Kinh Châu / khôi phục Hán thất" sẽ chuẩn xác hơn về mặt sử liệu.
