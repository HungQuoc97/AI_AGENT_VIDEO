# Review Đạo Diễn — Phần 2 (P2: Đột kích trại chính, 22s)

---

## 1. Chấm checklist nghiệm thu

| Hạng mục | Kết quả | Lý do cụ thể từ mã & hiện trạng |
|---|---|---|
| **(1) Không có bộ binh đánh giáp lá cà 10s đầu** | **Đạt** | 0–10s chỉ có cung thủ chạy vào tuyến `x=292` (kéo cung từ `3.2s`, bắn `5s/7.5s/10s`), lính đuốc đứng hỗ trợ, lính trống đứng ở `x=322`. Xe cỏ xuất phát `9.5s`, kỵ binh `11.0s`, lính cầm cỏ `11.6s`. |
| **(2) Thấy rõ kéo cung + quỹ đạo 3 loạt tên lửa cùng khung với trại chính (lều, xe lương, kho lương)** | **Chưa đạt** | • **Lệch pha 3 loạt bắn (`5 / 7.5 / 10s`)**: Camera `4.51–7s` quay chân rào (`x=262`), `7.01–10.3s` quay sàn tháp (`y=10`), đến `10.31–12s` mới quay lại cung thủ (`x=290..301`) khi cả 3 loạt chính đã bắn xong.<br>• **Không cùng khung**: Cú `10.31s` quay chéo sang rìa Bắc (`z=-14`), không thấy trại chính phía Tây (`x~178..240`); cú `4.51s` quay lưng lại hàng cung thủ và quá thấp (`y=1.1`) nên bị rào che lều/kho lương. |
| **(3) Thấy rõ xe cỏ qua cổng và lính cầm cỏ châm lửa** | **Chưa đạt** | • **Lỗi toán học timeline xe cỏ**: `x0 = 316 + k*8.5`, `dep = 9.5`, `sp = 9.5`, cổng `257` ⇒ xe đầu chạm cổng lúc **`15.71s`** (không phải 13.5–15.2s), xe cuối (`k=5, x0=358.5`) tới cổng tận **`20.18s`** (lúc camera đã bay toàn cảnh `18.01s`).<br>• **Lính cầm cỏ bị trễ hoàn toàn khỏi phim**: Xuất phát `11.6–12.4s` từ `x~330`, chạy `6 m/s` tới `x=272` ⇒ **`u.t ~ 21.3–22.1s`** mới tới nơi và ném cỏ (`Math.max(u.t, 17.4)`), tức là xảy ra lúc phim kết thúc. Lều Đông (`8.2–13.2s`) và kho lương (`12.8–14.8s`) thậm chí cháy *trước* khi lính cầm cỏ tiếp cận. |
| **(4) Lửa / tàn lửa cùng một hướng gió** | **Không đủ thông tin** | Đoạn mã chỉ có thứ tự thời điểm bén lửa `ign` lan từ Đông sang Tây (trừ `granaries` cháy sớm hơn lều Tây), không có code hệ thống hạt lửa/khói/tàn lửa hay vector hướng gió để kiểm chứng. |

---

## 2. Nhịp phim 22s & Tốc độ ngựa/xe (`9.5 m/s`)

### Đánh giá nhịp hiện tại
- **0–4.5s (hơi loãng):** Gần 4.5s đầu chỉ để cung thủ di chuyển từ `304..312` vào `292` ở góc rất cao và xa (`[372, 24, -44]`). Nên nén phần áp sát còn **0–3.2s** để dành thời lượng cho kéo cung trước loạt 1 (`4.5s`).
- **4.5–12.0s (đứt mạch):** Cắt giữa chân rào → tháp canh → cung thủ bị ngược trình tự nhân-quả và trượt khỏi 3 loạt bắn (`5 / 7.5 / 10s`).
- **12.0–22.0s (dồn ứ & tràn sang đoạn kết):**
  - Xe cỏ qua cổng từ `15.71s` đến `20.18s`.
  - Kỵ binh (`x0 = 333 + rank*7.5`, `dep = 11.0s`) con đầu chạm cổng lúc **`18.47s`**, hàng cuối (`rank=14, x0=438`) tận **`29.53s`** mới tới cổng (hơn nửa đội kỵ binh không kịp vào trại trước 22s).
  - Lính cầm cỏ tới nơi lúc `~21.8s`, trùng hẳn vào nhịp toàn cảnh tổng công (`18–22s`).

### Tốc độ `9.5 m/s` (~34 km/h) có đọc được cảnh húc cổng?
- **Có thể đọc được**, `9.5 m/s` với ngựa phi nước đại kéo xe không quá nhanh. Cảnh húc cổng bị khó đọc không phải vì `9.5 m/s`, mà vì **camera `12.01–14.6s` chạy lùi trước đầu xe** làm mất tương quan tốc độ, rồi **cắt đột ngột ở `14.61s`** (trước lúc va chạm `15.71s`) sang phía đối diện làm đứt nhịp đâm.
- **Đề xuất thông số tốc độ & thời điểm mới:**
  - **Xe cỏ (giảm còn 3–4 xe):** tốc độ **`8.5 m/s`**, `dep = 8.5s`, `x0 = 304 + k*7.5` ⇒ xe đầu húc cổng đúng **`14.03s`**, xe thứ 3 qua cổng lúc **`15.8s`** (trọn vẹn trong khung `13.5–16.5s`).
  - **Lính cầm cỏ tranh:** tốc độ **`7.2 m/s`**, `dep = 11.2s`, `x0 = 298 + rr(-3, 4)` chạy vào `x = 248..258` ⇒ tới điểm ném cỏ lúc **`16.8–17.6s`**, kịp thấy rõ động tác vung cỏ đốt lều trước khi cắt toàn cảnh `18.5s`.
  - **Kỵ binh Ngô:** tốc độ **`10.5 m/s`**, `dep = 10.5s`, `x0 = 306 + rank*5.2` (30 kỵ xếp 3 hàng ngang hoặc 2 hàng chặt hơn) ⇒ hàng đầu tràn qua cổng **`14.7s`** (ngay sau xe 1–2), hàng cuối qua cổng **`18.5s`** (kịp toàn bộ vào trại trước 22s).

### Phân nhịp cú máy đề xuất (tổng 22s)
- **0.0–3.2s (3.2s):** Phục kích áp sát (thấp sát đất, tối, ánh cam).
- **3.2–11.8s (8.6s):** Cận cung thủ châm đuốc/kéo dây (`1.6s`) → Trung-rộng từ sau lưng cung thủ thấy đủ 2 loạt đầu + trại chính (`3.2s`) → Cận tháp canh bắn gục lính (`2.0s`) → Toàn cảnh loạt 3 + lều Đông bắt lửa (`1.8s`).
- **11.8–18.4s (6.6s):** Theo xe cỏ lao tới (`1.8s`) → Góc thấp cố định ngay sát cổng đón cú húc bung cánh (`2.4s`, giữ nguyên góc qua khoảnh khắc nổ gỗ `14.0s`) → Lính cầm cỏ + kỵ binh tràn vào đốt lều gần cổng (`2.4s`).
- **18.4–22.0s (3.6s):** Bay cao toàn cảnh nửa Đông rực cháy, kỵ binh/bộ binh tràn sâu, hiệu lệnh tổng công.

---

## 3. So sánh camera với phim mẫu & Đề xuất cú máy mới

**Chẩn đoán lệch so với phim mẫu:**
1. **Độ cao quá an toàn:** Phim mẫu quay sát đất (`y = 0.4–0.9m`), còn P2 phần lớn ở `y = 2.8–10m` (trừ 2 cú `y=1.1` và `0.9` nhưng lại chĩa sai hướng/sai thời điểm).
2. **Thiếu cú cận mặt/vai cung thủ đúng lúc kéo dây (`3.5–5.0s`):** Cú `10.31s` xuất hiện khi 3 loạt chính đã bắn xong.
3. **Cú tháp canh (`7.01–10.3s`) dài 3.3s và đứng yên ở khoảng cách ~19m:** Khiến lính canh nhỏ xíu, thiếu kịch tính cắt nhanh.

**Danh sách cú máy mới đề xuất** *(giả lập cận/rộng bằng khoảng cách camera vì `CAM` không chỉnh riêng FOV; thêm rung cầm tay nhẹ ở các cú `y <= 1.2`)*:

| Thời gian | Vị trí Cam `[x, y, z]` | Điểm nhìn `[tx, ty, tz]` | Cỡ cảnh / Mục đích (so với phim mẫu) |
|---|---|---|---|
| **0.00–3.20s** | `[310, 0.7, -14]` → `[298, 0.8, -11]` | `[286, 1.4, -6]` → `[275, 1.6, 4]` | **Cận thấp (cầm tay):** Lướt sát chân cung thủ & lính đuốc đang áp sát trong tối, hé rào chông phía trước. |
| **3.21–4.80s** | `[289.2, 1.45, -13.5]` → `[289.8, 1.5, -11.5]` | `[292.2, 1.6, -12.0]` | **Đặc tả/Cận cung thủ (1.6s):** Bắt cận mặt cung thủ, ánh đuốc cam tạt bên má, ngọn tên lửa cháy xèo và tay kéo căng dây chuẩn bị loạt 1 (`5.0s`). |
| **4.81–7.80s** | `[304, 3.2, -24]` → `[298, 3.8, -18]` | `[220, 6.5, 14]` | **Trung-Rộng qua vai cung thủ (3.0s):** Thấy hàng cung thủ kéo bắn loạt 1 (`5.0s`) & đầu loạt 2 (`7.5s`), **cùng khung** với quỹ đạo mưa tên lửa bay vồng vào lều, xe lương, kho lương trại C1. |
| **7.81–9.80s** | `[265.5, 8.7, 1.5]` → `[264.5, 8.9, 2.2]` | `[260.0, 10.1, 5.0]` | **Cận góc ngửa lên tháp Đông-Bắc (2.0s):** Cách tháp ~6.5m, thấy rõ mũi tên lửa bay chéo khung cắm trúng lính canh (`8.2s`) và lính ngã lăn xuống đất. |
| **9.81–11.80s** | `[278, 0.6, -18]` → `[273, 0.7, -14]` | `[256, 2.2, 6]` | **Rất thấp sát rào chông (2.0s):** Góc sát đất kiểu phim mẫu nhìn cọc nhọn, khiên gỗ, tên lửa loạt 3 (`10s`) cắm phập xuống đất/cọc và lều Đông bùng cháy. |
| **11.81–13.40s** | `[288, 1.1, 10.5]` → `[274, 1.0, 11.5]` | `[296, 1.8, 15.0]` → `[284, 1.8, 15.0]` | **Cận thấp đón đầu xe cỏ (1.6s):** Thấy 2 ngựa phi, bánh xe, cỏ bốc lửa sát mặt cam (tạo cảm giác tốc độ `8.5 m/s`). |
| **13.41–16.00s** | `[250, 1.3, 21.5]` → `[252, 1.6, 20.5]` | `[259, 2.5, 14.5]` | **Góc thấp từ trong cổng (2.6s):** Đứng **cố định gần cửa cổng**, đón khoảnh khắc xe cỏ húc tung 2 cánh cổng lúc `14.0s` (gỗ văng, rung cam) và kỵ binh đầu lao qua ngay sau đó. |
| **16.01–18.40s** | `[264, 1.4, 24.0]` → `[254, 1.8, 22.0]` | `[244, 1.8, 13.0]` | **Trung cận trong trại (2.4s):** Thấy rõ lính Ngô cầm nắm cỏ cháy chạy vượt qua khe cổng, vung tay ném vào lều/xe lương sát cạnh kỵ binh đâm giáo. |
| **18.41–22.00s** | `[274, 18, -44]` → `[258, 23, -40]` | `[222, 3, 14]` | **Toàn cảnh cao (3.6s):** Nửa Đông trại C1 rực cháy, quân Thục dồn chạy về Tây, kỵ binh & bộ binh tràn cổng tổng công. |

---

## 4. Cách dựng cảnh "tên bắn chết lính canh tháp" thấy rõ nhân–quả

Hiện tại hai sự kiện bị tách rời: `TGT` của `ARROWS` toàn rơi xuống mặt đất `x=182..228`, còn lính tháp (`x=260, y=9.15`) tự chết theo đồng hồ `8.2s`. Để thấy rõ **tên trúng → lính ngã**:

1. **Bắn mũi tên thật vào đúng tọa độ sàn tháp `(o.x, y=9.8, o.z)`:**
   - Mở rộng dữ liệu `ARROWS` thêm tham số `y1` (mặc định `0`, với lính tháp là `9.8`) và nội suy parabol theo độ cao đầu–cuối `y(p) = y0*(1-p) + y1*p + 4*h*p*(1-p)`.
   - Tạo 2–3 mũi tên riêng từ cung thủ hàng đầu (`x=292, z=-8`) có `t0 = 6.8s` và `7.4s`, `dur = 1.4s` (bay căng, ít vồng: `h = 14`), đích chính xác `[260, 9.8, 5]` (tháp Đông-Bắc).
2. **Khớp chính xác thời điểm chết (`u.dead = t0 + dur`):**
   - Gán `u.dead = 8.2` cho lính 1 (khớp `6.8 + 1.4`) và `8.8` cho lính 2 (`7.4 + 1.4`), thay vì dùng `rr(0, 2.2)`.
3. **Animation rơi khỏi tháp + cắm tên vào thân/lan can:**
   - Ngay khi `t >= u.dead`, chuyển lính từ `elev = 9.15` sang trạng thái ngã bật ra mép sàn (`x += 1.2`) rồi rơi tự do `y = 9.15 - 4.9*(t - u.dead)^2` (chạm đất sau `~1.36s`, kẹp `y >= 0`) kết hợp xoay thân 90–140°.
   - Kèm 2 mũi tên `L.stuck` găm vào lan can/thân tháp ngay tại `t0 = 8.0s` và `8.4s` trong cùng cú máy cận `[265.5, 8.7, 1.5]` (cách tháp 6.5m) để khán giả đọc trọn vẹn: *vệt lửa xé gió → trúng người/lan can → ngã nhào khỏi tháp*.

---

## 5. Độ hợp lý lịch sử & điện ảnh của các chi tiết P2

| Chi tiết | Lịch sử / Thực chiến (Di Lăng 222) | Điện ảnh & Điều chỉnh đề xuất |
|---|---|---|
| **Lính cầm nắm cỏ tranh** | **Rất sát sử**: *Tam quốc chí* (Lục Tốn truyện) ghi Lục Tốn hạ lệnh mỗi binh sĩ Ngô mang một bó cỏ tranh (mao) hỏa công liên doanh Thục. | **Rất đắt giá**: Cần đưa vào giữa hành động (`16.5–17.8s`) và cho ném bó cỏ châm lều ngay trước camera thay vì bị cắt mất ở `21.8s`. |
| **Rào chông cọc nhọn + khiên gỗ nhỏ** | **Hợp lý**: Quân Thục giữ trại nhiều tháng dùng cọc gỗ/lộc giác và chắn gỗ phòng tuyến. | **Hiệu quả cao**: Rất ăn ánh sáng cam và làm nổi bật tên lửa cắm ngập cọc (`L.stuck`). |
| **87 đuốc & hàng đuốc cong sau lưng** | **Hơi phi lý về chiến thuật**: Tập kích đêm trước khi nổ súng mà thắp 87 đuốc rực sáng phía sau dễ làm quân Thục phát hiện từ xa. | **Rất đẹp về điện ảnh** (tạo rim-light cam cho cung thủ). **Khắc phục**: cho 80% đuốc tắt/ủ tối ở `0–2.5s`, đồng loạt bùng sáng từ `2.8–3.5s` ngay trước loạt tên đầu. |
| **Xe cỏ cháy ngựa kéo húc cổng** | **Hư cấu hoàn toàn** (xe chở cỏ đang cháy ngựa sẽ hoảng loạn bất kham, địa hình Di Lăng hẹp khó dùng chiến xa húc). | **Chấp nhận được theo định hướng hư cấu điện ảnh**, nhưng chỉ nên dùng **3 xe tiên phong** (tránh xếp hàng dài) và cho cỏ bén cháy mạnh từ `12.5s` (gần cổng) thay vì cháy quá sớm. |
| **Kỵ binh Ngô tràn qua cổng ngay P2** | **Kém hợp lý về địa hình**: Trại rừng núi hẹp, đang hỏa công, kỵ binh khó xung kích xuyên qua lều cháy và đống gỗ đổ. | **Giữ theo yêu cầu nhà sản xuất**, nhưng cho kỵ binh vào **sau xe cỏ (`14.7–18.5s`)** chạy đúng trục giữa trại, né va vào lều/cọc hai bên. |

---

## 6. Tối đa 10 việc nên sửa tiếp (theo thứ tự ưu tiên)

1. **[CAO] Đồng bộ lại thời điểm & khoảng cách xe cỏ (`L.ox`)**
   - Sửa còn 4 xe (hoặc 3 xe): `x0 = 304 + k * 7.5`, `dep = 8.5`, `sp = 8.5` ⇒ xe đầu húc cổng đúng `14.03s`, cả đoàn qua cổng gọn trong `14.0–16.7s`. Cập nhật hằng số `IMPACT = 14.03`.
2. **[CAO] Sửa timeline lính cầm cỏ tranh để kịp hiện lên hình**
   - Đổi `x0 = 298 + rr(-3, 4)`, `dep = 11.2 + rr(0, 0.5)`, `sp = 7.2`, đích `x = 250..258` ⇒ tới cổng lúc `~16.6–17.5s`, ném cỏ (`ARROWS` tầm ngắn `h=5, dur=0.7`) vào lều Đông lúc `17.0–17.8s`.
3. **[CAO] Đồng bộ thời điểm cháy (`ign`) với nguyên nhân gây cháy**
   - Lều gần cổng (`x > 230`) cháy sau khi trúng tên/cỏ: `10.8 + rr(0, 2.5)` (loạt tên 3) hoặc `17.2 + rr(0, 1.2)` (lính cỏ). Lùi `granaries` từ `12.8s` sang `15.5 + rr(0, 2.5)` để không cháy trước khi húc cổng.
4. **[CAO] Thay toàn bộ mảng `CAM` theo kịch bản 9 cú máy mới ở Mục 3**
   - Đảm bảo có cú **cận cung thủ (`3.2–4.8s`)**, cú **qua vai thấy cả cung thủ + 3 loạt quỹ đạo + trại chính (`4.8–7.8s`)**, cú **đón cố định húc cổng (`13.4–16.0s`)**, và cú **lính ném cỏ (`16.0–18.4s`)**.
5. **[CAO] Bắn tên thật trúng lính canh tháp Đông-Bắc để khớp nhân–quả**
   - Thêm thuộc tính `y1 = 9.8` vào `ARROWS`, tạo 2 mũi tên nhắm thẳng `[260, 5]` xuất phát `t0 = 6.8s` & `7.4s`, `dur = 1.4s`, `h = 14`; đặt `u.dead = 8.2` & `8.8` + keyframe rơi khỏi `elev = 9.15` xuống `0`.
6. **[TRUNG BÌNH] Đẩy kỵ binh Ngô (`30` con) vào sớm hơn để không lỡ khung 22s**
   - Đổi `x0 = 306 + (i/3|0)*5.2` (xếp 3 làn `lane = -2.2, 0, +2.2`), `dep = 10.5`, `sp = 10.5` ⇒ hàng đầu qua cổng lúc `14.7s`, hàng cuối qua cổng `18.5s`.
7. **[TRUNG BÌNH] Thêm `VOL` và điều chỉnh nhịp cung thủ ở `3.2–11.5s`**
   - Cho cung thủ chạy sớm hơn (`hold(0.1..0.4)`, `sp = 6.5`) để toàn bộ vào vị trí trước `3.2s`, đồng loạt kéo căng dây trong cú cận `3.2–4.8s`, bắn 3 loạt chính ở `4.8 / 7.3 / 9.8s`.
8. **[TRUNG BÌNH] Điều chỉnh ánh sáng đuốc ban đầu để giữ yếu tố bất ngờ**
   - Với 26 lính đuốc & hàng đuốc cong, giảm cường độ/bán kính sáng lúc `0–2.8s` (hoặc kích hoạt `torchT = [2.8, T_END]`) rồi bùng sáng cam từ `2.8s` ngay trước khi cung thủ xuất hiện ở cú cận.
9. **[THẤP] Thêm rung camera cầm tay nhẹ cho các cú thấp (`y <= 1.6m`)**
   - Thêm nhiễu Sin/Perlin biên độ nhỏ (`±0.03m` vị trí, `±0.02m` target) ở các cú `0–4.8s`, `9.8–13.4s`, `16.0–18.4s` để sát cảm giác máy cầm tay trong phim mẫu.
10. **[THẤP] Kiểm tra & thống nhất vector hướng gió cho hạt lửa/khói/tàn lửa**
    - Khai báo một hằng số `WIND = [-2.5, 0.4, 0.8]` (từ Đông sang Tây-Nam, khớp hướng lửa lan về phía Tây) dùng chung cho mọi particle lửa, khói và tàn lửa của lều, xe cỏ và đuốc.
