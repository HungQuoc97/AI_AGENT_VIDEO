# Yêu cầu v2 · Vạn Cảnh: tỉ lệ thật, đổi màu công trình, lối chơi theo phim mẫu

Người giao việc: CTO kiêm PO dự án.
Người thực hiện: agent ChatGPT (code).
Mã nguồn: `co-thanh/src/`. Bản build: `co-thanh/dist/index.html`. Lệnh build: `node co-thanh/build.mjs` (chạy từ thư mục gốc workspace).
Ảnh tham chiếu: `game-mau-xay-dao/frames/` (21 khung, tên file là giây trong video) và `game-mau-xay-dao/BRIEF.md`.

Đọc hết tài liệu này, `co-thanh/README.md` và toàn bộ `co-thanh/src/` trước khi viết mã.

---

> Cập nhật 30/11/2026 (VC-002): đã gộp 6 tính năng P0 từ nghiên cứu Tiny Glade vào mục 4A, bổ sung kích thước vào bảng 2.2, sắp lại thứ tự làm ở mục 7.1 thành 14 bước.

## 0. Ba mục tiêu của bản v2

1. **Tỉ lệ thật.** 1 đơn vị trong thế giới = **1 mét**. Thành trì, nhà, cầu, thang, cây, người và thuyền đều đúng kích thước ngoài đời. Sai số cho phép là ±10%.
2. **Đổi màu công trình.** Người chơi đổi được màu từng phần của công trình: mái, thân tường, gỗ và cột, chân đá, chi tiết trang trí. Có sẵn bộ màu mẫu và có bảng chọn màu tự do.
3. **Lối chơi giống phim mẫu.** Đây là kiểu game xây dựng thư giãn: kéo chuột để vẽ, game tự sinh chi tiết, không có tài nguyên, không có điểm, không thua. Bối cảnh là thành trì Á Đông, không phải lâu đài châu Âu như trong video.

> **Ranh giới bản quyền.** Video mẫu quay một game thương mại có sẵn. Chỉ học **thể loại, cảm giác và cơ chế**. Không sao chép tên, logo, mô hình, texture, bố cục giao diện, biểu tượng hay âm thanh của game đó. Mọi tài sản trong game phải lấy từ kho hiện có (`catalog.mjs`) hoặc do code tự sinh.

---

## 1. Tổng hợp phim mẫu: phong cách và lối chơi cần đạt

### 1.1 Phong cách hình ảnh
| Yếu tố | Cách thể hiện trong phim mẫu | Áp dụng cho Vạn Cảnh |
|---|---|---|
| Khối hình | Low-poly mềm, cạnh vát tròn, không có góc sắc | Giữ low-poly. Vát cạnh tường, bậc và mái. |
| Màu | Pastel ấm, độ bão hòa vừa, ánh nắng vàng | Dùng các bộ màu ở mục 3.3. Không dùng màu neon. |
| Ánh sáng | Nắng xiên, bóng mềm, sương xa nhẹ | Bóng mềm (PCF soft), bóng phủ được toàn bộ khu thành (mục 2.6). |
| Nước | Trong, phản chiếu công trình, rong và lá súng ven bờ | Giữ shader nước hiện có, thêm phản chiếu hoặc giả phản chiếu. |
| Cỏ | Cỏ cao đung đưa theo gió, hoa nhỏ rải rác | Cỏ instanced có gió, mật độ giảm dần theo khoảng cách. |
| Tự trang trí | Dây leo, hoa, thùng, giỏ tự mọc quanh nhà và tường | Mục 4.3 |
| Ban đêm | Cửa sổ sáng vàng, trời tím xanh, cờ bay trên tháp | Mục 4.6 |
| Giao diện | Thanh công cụ nhỏ ở cạnh dưới, nút cài đặt góc phải, gần như không có chữ | Giữ giao diện tối giản. Chỉ hiện chữ gợi ý khi đổi công cụ. |

### 1.2 Lối chơi theo thứ tự trong phim
| Bước | Người chơi làm gì | Game tự làm gì | Khung tham chiếu |
|---|---|---|---|
| 1 | Kéo nâng hoặc hạ đất | Tạo tầng đất mới, vách đá tự sinh ở mép | `004s.jpg` |
| 2 | Bấm đặt một nhà | Nhà tự có cửa, cửa sổ, ống khói hoặc bếp, đồ vật quanh nhà | `011s.jpg` |
| 3 | Vẽ đường nối hai tầng | Cầu thang tự sinh, có lan can | `018s.jpg` |
| 4 | Vẽ đường băng qua nước | Cầu đá vòm tự sinh, số nhịp tăng theo độ dài | `025s.jpg` |
| 5 | Đặt nhiều nhà sát nhau | Mái tự nối, dây leo và hoa tự mọc | `032s.jpg`, `039s.jpg` |
| 6 | Vẽ đường đất hoặc đường lát đá | Mép đường có cỏ, đá vụn; có thể lát đá cuội | `046s.jpg`, `123s.jpg` |
| 7 | Vẽ tường thành | Có răng cưa và lối đi trên tường; góc gấp tự sinh tháp | `067s.jpg`, `074s.jpg` |
| 8 | Kéo ban công, nâng tháp, đổi màu mái | Công trình tự ghép lại thành một quần thể | `088s.jpg`–`116s.jpg` |
| 9 | Xoay vòng giờ sang đêm | Đèn sáng, trời đổi màu | `130s.jpg`–`144s.jpg` |

Nguyên tắc chung là **mỗi nét kéo chuột phải cho ra kết quả đẹp ngay**. Người chơi không phải chỉnh từng viên gạch.

---

## 2. Tỉ lệ thật (bắt buộc)

### 2.1 Quyết định kỹ thuật
- Tạo một module duy nhất `src/scale.mjs` chứa **mọi kích thước** (đơn vị mét). Không để số kích thước rải rác trong `world.js` hay `rules.mjs`.
- Ô lưới (`size`) đổi từ 1.7 thành **4 m**. Mỗi ô tương ứng một gian nhà.
- Bản đồ đổi từ 19 × 17 thành **80 × 72 ô**, tức 320 × 288 m. Đảo chiếm khoảng 70% bản đồ, phần còn lại là nước.
- Cao độ các tầng đất (`heights`): mặt nước 0, tầng 1 cao **+1.2 m**, tầng 2 **+4.2 m**, tầng 3 **+7.2 m** (mỗi bậc 3 m).
- Tường thành **không bị giới hạn bởi ô**. Tường là một đường gấp khúc đi qua tâm ô, có độ dày thật, chiếm mọi ô mà chân tường đè lên.
- Cầu thang tự tính chiều dài theo độ chênh cao: mỗi bậc cao 0.16 m, sâu 0.30 m. Thang lên 3 m cần khoảng 19 bậc, dài khoảng 5.6 m, chiếm 2 ô.
- Đồ vật nhỏ (vũ khí, vò, đèn, bao thóc) được đặt lệch trong ô, bước lưới 0.5 m. Một ô 4 m chứa được nhiều đồ vật.

### 2.2 Bảng kích thước chuẩn
Đây là số tham khảo cho thành trì Á Đông thời Hán đến Minh và nhà dân cùng thời, dùng làm giá trị mặc định. Agent không tự đổi các số này. Nếu cần đổi, đề xuất lại kèm lý do.

| Hạng mục | Kích thước (m) |
|---|---|
| **Tường thành, loại "Gạch"** | cao 10, dày chân 12, mặt thành 8 (vát hai bên) |
| **Tường thành, loại "Đất nện"** | cao 8, dày chân 14, mặt thành 6, vát nhiều hơn |
| Nữ tường (răng cưa ngoài) | cao 1.9; răng rộng 1.5, khe 0.6; lỗ bắn 0.2 × 0.4 |
| Tường chắn phía trong mặt thành | cao 1.0 |
| Mã diện (ụ nhô ra) | nhô 10, rộng 12, cách nhau 60–80 dọc tường |
| Tháp góc | đế 14 × 14, cao hơn mặt thành 8–10 |
| Cổng thành, lối vòm | rộng 5, cao 6.5, sâu bằng chiều dày tường |
| Thành lâu trên cổng | 3–5 gian × 2 gian, 2 tầng, tổng cao 12 tính từ mặt thành |
| Ủng thành (thành bọc ngoài cổng) | 30 × 25, tường cao như tường chính |
| Hào nước | rộng 20, sâu 3, cách chân tường 10 |
| Cầu qua hào | rộng 6 |
| Đường lên mặt thành (dốc ngựa) | rộng 4, độ dốc ≤ 1:4 |
| **Nhà dân 1 tầng** | gian rộng 4, sâu 6–8; hiên cao 3; nóc cao 5.5 |
| Nhà 2 tầng | mỗi tầng 3.2; nóc cao 8.5 |
| Lầu, tháp gỗ | mỗi tầng 3.5, tối đa 5 tầng |
| Cửa đi đơn / đôi | 1.0 × 2.1 / 1.8 × 2.4 |
| Cửa sổ nhỏ / lớn | 0.9 × 1.0 / 1.2 × 1.2; bậu cao 0.9 tính từ sàn |
| Khung cửa / song cửa | khung dày 0.10; song tiết diện 0.03 |
| Tường nhà | dày 0.4 |
| Mái nhà | vươn ra khỏi tường 0.8–1.2; đầu đao cong lên 0.4–0.8; mái tầng trên nhỏ hơn mái dưới 15% |
| Cột gỗ / chân tảng / xà | đường kính 0.4 / chân tảng cao 0.5 / xà 0.3 × 0.3; khoảng cách trục cột 4 (bằng một ô) |
| Bậc thang | cao 0.16, sâu 0.30; lan can cao 1.05 |
| Đường đất / đường lát | rộng 2 (lối đi), 4 (mặc định, một ô), 6 (đường chính); viên đá lát 0.3–0.6; bó vỉa 0.2; mặt đường cao hơn nền 0.08 |
| Trang trí | đèn lồng 0.6, chum 0.8, vò 0.55, thùng gỗ 0.65, chậu cây 0.45, cờ 1.5 (cao) |
| Cầu đá vòm | mặt cầu rộng 5; mỗi nhịp 6–10; đỉnh vòm cao hơn mặt nước 3–4 |
| Người (mốc so sánh) | cao 1.7 |
| Ngựa | cao 1.55 tính tới vai, dài 2.4 |
| Xe bò, xe ngựa | dài 4–5, rộng 1.8 |
| Máy bắn đá kéo dây | cao 8–10, đế 5 × 4 |
| Cây | liễu cao 8–12, tre 6–10, đa 15–20, thông 10–15 |
| Thuyền nhẹ / lâu thuyền | dài 12–15 / 30–40 |
| Kích, giáo | dài 2.4–3.0 |

### 2.3 Mô hình GLB trong kho
- Mỗi mục trong `catalog.mjs` có thêm trường `real: { w, d, h }` tính bằng mét (rộng, sâu, cao). Bỏ cách scale theo `span` hiện tại.
- Loader scale **đồng đều** theo cạnh chính của mô hình để khớp với `real`. Không bóp méo theo từng trục, trừ những mục khai báo `stretch: true`.
- Bỏ lựa chọn cỡ 0.5–1.5 cho công trình, vũ khí, xe và thuyền. Chỉ cây, đá và núi được biến thiên ±20%, và chỉ khi mục đó khai báo `vary: 0.2`.
- Mẫu `thanh-tri-trung-hoa`: đo lại bằng mô hình gốc trong `citadel/` rồi đặt theo kích thước thật của bản dựng (không còn là span 11).
- Lưu mọi giá trị `real` trong `catalog.mjs`, kèm chú thích nguồn ước lượng nếu có.

### 2.4 Công cụ hiện có, đổi theo tỉ lệ thật
- **Nhà:** kéo theo ô 4 m. Chiều cao dùng số tầng 1, 2, 3 theo bảng 2.2, không dùng hệ số `variant` nữa. Nhà lớn hơn 2 × 3 ô tự chia gian và thêm cột hiên.
- **Tường:** chọn loại Gạch hoặc Đất nện trước khi vẽ. Góc gấp tự sinh tháp góc. Đoạn thẳng dài hơn 60 m tự sinh mã diện. Đường nối tường với đất phía trong thành tự sinh dốc ngựa.
- **Cổng:** đây là công cụ mới. Bấm lên một đoạn tường thẳng để khoét lối vòm và dựng thành lâu bên trên. Giữ Shift khi bấm để thêm ủng thành.
- **Hào:** đây là công cụ mới. Kéo để hạ đất xuống còn −3 m và tự đổ nước. Kéo đường băng qua hào sẽ sinh cầu.
- **Tháp:** bấm để dựng tháp độc lập, cao 2–5 tầng.

### 2.5 Mẫu dựng sẵn "Thành huyện"
Thêm nút **Mẫu → Thành huyện** để dựng sẵn một tòa thành đầy đủ, dùng làm cảnh kiểm thử tỉ lệ:
- Tường gạch bao quanh khu 120 × 100 m. Bốn tháp góc, một cổng phía nam có thành lâu và ủng thành, hai mã diện ở mỗi cạnh dài.
- Hào bao ngoài, có cầu đá trước cổng.
- Bên trong có khoảng 20 nhà dân và một công đường ở trung tâm.
- Đặt một hình người cao 1.7 m (khối đơn giản) cạnh cổng làm mốc so sánh. Phím **M** bật hoặc tắt hình này.

### 2.6 Camera, ánh sáng, hiệu năng ở tỉ lệ mới
- Khoảng zoom từ **3 m** (sát đất) tới **600 m** (nhìn toàn đảo). Chế độ đi bộ (phím V) đặt mắt ở độ cao 1.6 m.
- Camera near = 0.1, far = 2000. Sương bắt đầu ở 250 m, đặc hẳn ở 900 m.
- Bóng: shadow camera bám theo vùng đang nhìn, không cố phủ cả đảo, để giữ độ nét.
- Cỏ, hoa và đá vụn dùng InstancedMesh, chỉ sinh trong bán kính 150 m quanh camera. Mật độ giảm dần theo khoảng cách.
- Mục tiêu: **≥ 50 fps** trên MacBook M1 (Chrome, 1440p) khi mở mẫu Thành huyện; thời gian tải lần đầu ≤ 5 giây.

---

## 3. Đổi màu công trình (bắt buộc)

### 3.1 Mô hình dữ liệu
Mỗi công trình có **5 vùng màu**:

| Vùng | Khóa | Áp lên |
|---|---|---|
| Mái | `roof` | ngói, nóc, đầu đao |
| Thân tường | `wall` | tường nhà, thân tường thành, thân tháp |
| Gỗ, cột | `timber` | cột, xà, cửa, lan can, khung cửa sổ |
| Chân đá | `base` | móng, bậc, nền, chân tường thành |
| Trang trí | `trim` | cờ, rèm, đèn lồng, viền |

- Dữ liệu lưu trong ô: `colors: { roof?: '#rrggbb', wall?: ..., ... }`. Vùng nào để trống thì dùng màu của bộ mẫu.
- Mô hình do code tự sinh (nhà, tường, tháp, cổng): mỗi vùng là một material riêng hoặc một nhóm vertex color riêng.
- Mô hình GLB: trong `catalog.mjs` thêm trường `slots`, ánh xạ tên material hoặc mesh sang vùng màu, ví dụ `slots: { roof: ['Roof', 'Tile'], timber: ['Wood'] }`. Nếu mục không khai báo `slots`, tự nhận theo từ khóa trong tên (roof, tile, wood, stone, brick, cloth). Nếu vẫn không nhận được, tô cả mô hình bằng vùng `wall`, nhân màu (multiply) với màu gốc để giữ chi tiết texture.
- Đổi màu không được làm mất vân texture. Dùng phép multiply hoặc pha theo độ sáng như hàm `coloredHouse` đang làm, không tô phẳng.

### 3.2 Giao diện
- **Bộ màu mẫu:** chọn trước khi dựng. Công trình mới lấy màu theo bộ đang chọn.
- **Công cụ Sơn (phím C):** bấm lên một công trình để sơn vùng đang chọn bằng màu đang chọn. Kéo để sơn nhiều công trình. Alt + bấm để hút màu từ công trình.
- **Bảng màu:** 5 ô vùng màu, mỗi ô mở bảng chọn màu HSL kèm hàng màu gợi ý của bộ mẫu.
- **Sơn cả khối:** Shift + bấm để sơn mọi công trình cùng loại nối liền nhau, ví dụ cả một vòng tường thành.
- Đổi màu có thể hoàn tác và làm lại, và được lưu khi tải lại trang.

### 3.3 Các bộ màu mẫu
PO chọn hướng màu theo phong cách pastel ấm của phim mẫu, nhưng là màu kiến trúc Á Đông. Các bộ màu dưới đây là bản chốt.

| Bộ | Mái | Thân tường | Gỗ, cột | Chân đá | Trang trí | Dùng cho |
|---|---|---|---|---|---|---|
| **Ngói son** *(mặc định)* | `#A4553F` | `#EDE3CC` | `#6E4630` | `#9A9286` | `#C9473A` | nhà dân, phố |
| **Lưu ly lục** | `#4F8A6A` | `#E4D6B8` | `#9C3A2A` | `#A39C8E` | `#D8A645` | đình, công đường, chùa |
| **Hoàng cung** | `#E6B94E` | `#8E2F25` | `#6B241B` | `#D2CBBB` | `#3F6E8C` | cung điện, thành lâu |
| **Thành gạch xám** | `#55585E` | `#A29E96` | `#5E4232` | `#7E7A73` | `#B23A2F` | tường thành gạch |
| **Thành đất nện** | `#6A5240` | `#C29E70` | `#5A3D2A` | `#8F7A60` | `#A8432F` | tường đất, doanh trại |
| **Hoài cổ** | `#7D6E66` | `#D8D0C2` | `#5B5048` | `#8D877E` | `#9C7F5B` | công trình hoang phế |

Mọi bộ màu phải dễ nhìn cả ban ngày lẫn ban đêm: mái và tường chênh độ sáng ít nhất 25% (theo L trong HSL).

---

## 4. Lối chơi bổ sung để giống phim mẫu

1. **Hiệu ứng khi dựng:** công trình mới mọc lên trong 0.35 giây (scale từ 0.9 lên 1, kèm bụi nhẹ). Khi xóa thì công trình lún xuống và mờ dần.
2. **Xem trước khi kéo:** trong lúc kéo, hiện bóng mờ của công trình sẽ sinh, kèm kích thước thật, ví dụ "Tường 84 m · cao 10 m".
3. **Trang trí tự sinh:** xem P0-6 ở mục 4A (thay thế mục này).
4. **Mái tự nối:** giữ cơ chế hiện có. Nhà liền kề cùng màu mái thì mái nối với nhau. Nếu khác màu mái thì tách mái nhưng không được để hở khe.
5. **Cầu thang và cầu:** giữ cơ chế vẽ đường nối hai tầng hoặc vẽ qua nước, nhưng dùng kích thước theo bảng 2.2.
6. **Ban đêm:** cửa sổ phát sáng ngẫu nhiên (70% số cửa), đèn lồng trên thành lâu, đuốc trên mặt thành cách nhau 20 m.
7. **Cờ:** tháp góc và thành lâu có cờ bay theo gió. Màu cờ là vùng `trim`.
8. **Âm thanh (nếu kịp làm):** tiếng đặt gạch hoặc gỗ khi dựng, gió và chim ban ngày, côn trùng ban đêm. Âm thanh phải tự tổng hợp bằng WebAudio, không dùng file của người khác.

---

## 4A. Tính năng P0 bổ sung từ nghiên cứu Tiny Glade (VC-001)

Nguồn: `quy-trinh/tra-loi/VC-001-lan1.md` (báo cáo đầy đủ) và `quy-trinh/tra-loi/VC-001-lan2.md` (đặc tả G1–G6). Mọi kích thước dưới đây đã được đưa vào bảng 2.2. Nếu đặc tả của ChatGPT lệch với mục này, **làm theo mục này**.

### Quyết định PO áp dụng cho cả mục 4A
- **Tự sinh trước, chỉnh sau.** Công trình dựng ra đã đầy đủ chi tiết. Bấm chọn công trình mới hiện tùy chọn chỉnh riêng mái, cột, cửa, trang trí. Bộ phận người chơi đã chỉnh tay thì đánh dấu `locked` và không bị tự sinh ghi đè.
- **Vượt chuẩn thì cảnh báo, không cấm.** Kích thước ngoài khoảng chuẩn hiện viền vàng kèm dòng chữ nhỏ, ví dụ "Mái vươn 1.6 m, chuẩn là 0.8–1.2 m". Vẫn cho dựng.
- **Snap 4 m bật mặc định.** Giữ Alt khi kéo để tắt snap. Riêng công cụ Sơn, Alt + bấm vẫn là hút màu.
- Cổng chỉ đặt được trên tường thành. Không làm NPC. Giờ trong ngày lưu theo bản đồ. Chưa làm chia sẻ bản lưu (để v3). Giữ 6 bộ màu đã chốt; phong cách kiến trúc riêng (thành cổ, cung đình, làng cổ) để P1.

### P0-1 · F03 Mái lầu Á Đông tự sinh
- **Thao tác:** dựng nhà như hiện tại. Khi chọn nhà, chọn kiểu mái: **Một cấp** (mái hiên) hoặc **Hai cấp** (mái chồng diêm).
- **Game tự làm:** tính mái theo kích thước nhà; mái vươn khỏi tường, độ dốc cong lõm, bốn góc có đầu đao cong lên; bờ nóc và diềm mái. Ngói sinh theo mặt mái bằng geometry instanced, không dùng texture phẳng. Nhà ghép khối dùng chung mái như cơ chế hiện có. Chỗ hai mái giao nhau phải kín.
- **Vùng màu:** `roof` cho ngói và mặt mái; `trim` cho bờ nóc, đầu đao và diềm; `timber` cho xà và rui lộ dưới mái.
- **Nghiệm thu:** nhà 8 × 12 m có mái phủ kín thân nhà và vươn ra 0.8–1.2 m; bốn đầu đao liền mạch, không gãy; không khe hở hay ngói xuyên mặt mái; đổi kích thước nhà thì mái cập nhật theo; đổi màu `roof` không ảnh hưởng các vùng khác; mái hai cấp tách thành hai tầng mái, không cắt nhau.

### P0-2 · F04 Cột và xà tự sinh
- **Thao tác:** khi chọn nhà, chọn **Nền**: Trên đất (mặc định), Nhà sàn, hoặc Hiên cột. Nhà sàn có thanh trượt độ cao sàn 1.2–4.2 m.
- **Game tự làm:** đặt cột ở góc nhà và dọc mỗi trục 4 m; dưới mỗi cột có chân tảng đá; xà nối đầu cột. Chiều dài từng cột tính theo cao độ đất ngay dưới cột, kể cả trên dốc. Nhà đặt trên đất bằng thì không sinh cột thừa, trừ hàng cột hiên khi chọn Hiên cột. Nếu đặt nhà hai tầng ở mép tầng đất thì tự sinh cột chống phía thấp.
- **Vùng màu:** `timber` cho cột và xà; `base` cho chân tảng; `trim` cho đầu cột.
- **Nghiệm thu:** nhà sàn cao 1.2 m và 4.2 m đều có cột chạm chân tảng, chân tảng chạm đất, không cột nào lơ lửng hay xuyên đất; kéo dài nhà thì cột tự chia lại theo trục 4 m; hạ nhà về Trên đất thì cột biến mất; đổi màu `timber` không ảnh hưởng màu `base`.

### P0-3 · F05 Cửa và cửa sổ tự sinh
- **Mặc định:** nhà mới tự có một cửa đi ở mặt hướng ra đường gần nhất (nếu không có đường thì ở mặt dài) và cửa sổ cách nhau mỗi gian 4 m.
- **Thao tác:** công cụ mới **Cửa** (phím D). Bấm lên mặt tường nhà để thêm cửa sổ, Shift + bấm để thêm cửa đi. Kéo cửa để dời, bấm Tẩy để xóa. Vẽ **đường xuyên qua tường nhà** cũng tự tạo cửa đi.
- **Game tự làm:** khoét tường (cắt mặt tường trong code sinh hình, không dùng CSG lúc chạy), dựng khung gỗ và cánh cửa hoặc song cửa. Hai cửa sổ cạnh nhau trong một gian thì gộp thành một cửa sổ lớn 1.2 × 1.2. Cửa cách cột và cách cửa khác ít nhất 0.4 m. Dời cửa thì tường cũ được lấp lại.
- **Vùng màu:** `timber` cho khung, cánh cửa, song cửa; `trim` cho viền trang trí. Mảng tường quanh cửa vẫn là `wall`.
- **Nghiệm thu:** cửa đi 1.0 × 2.1 trên tường dày 0.4 không còn mặt tường chắn lối; chế độ đi bộ (V) đi qua được cửa đi; cửa sổ có đủ khung và song; không hở quanh khung; không đặt được cửa đè lên cột; đổi màu `timber` không ảnh hưởng `wall`.

### P0-4 · F10 Địa hình chuyển tiếp mượt
- **Giữ:** 3 tầng đất (+1.2 / +4.2 / +7.2 m) và vách đá ở mép tầng là mặc định, vì đây là hình ảnh đặc trưng trong phim mẫu (`004s.jpg`).
- **Thêm:**
  - Mép tầng đất và bờ nước được bo tròn, có nhiễu nhẹ, không còn thẳng theo cạnh ô 4 m.
  - Giữ **Shift** khi Nâng đất hoặc Hạ đất thì tạo **dốc thoải** dài 8 m (2 ô) thay vì vách đá.
  - Bán kính cọ 4 / 8 / 16 m, mặc định 8 m.
- **Game tự làm:** chân tường, móng và chân cầu bám theo đất mới, không hở. Công trình đã khóa không bị biến dạng; nếu đất dưới chúng bị đổi, game hiện cảnh báo.
- **Nghiệm thu:** độ cao các điểm ngoài vùng cọ thay đổi không quá 0.1 m; không có bậc nhảy bất thường giữa hai đỉnh lưới liền kề trên dốc thoải; không có khe giữa đất và chân công trình; hoàn tác và làm lại khôi phục đúng địa hình; vẫn đạt ≥ 50 fps.

### P0-5 · F14 Đường lát đá cổ tự sinh
- **Thao tác:** công cụ Đường có thêm tùy chọn **Kiểu**: Đất, Lát đá, Lát đá có bó vỉa; và **Rộng**: 2 / 4 / 6 m. Nét kéo vẫn đi qua tâm ô (snap 4 m). Giữ Alt để vẽ tự do.
- **Game tự làm:** làm mịn nét kéo thành đường cong (Catmull-Rom); rải viên đá dọc theo đường tim, viên ở khúc cong xoay theo hướng đường; ngã ba và ngã tư dùng mẫu lát riêng, không để viên đá chồng lên nhau; mặt đường bám theo cao độ đất; đường nối liền với nền cổng, đầu cầu và bậc thang.
- **Vùng màu:** `base` cho đá lát và bó vỉa; `trim` cho viền hoa văn (chỉ có ở kiểu đường rộng 6 m).
- **Nghiệm thu:** đường thẳng 40 m không hở giữa các viên đá; đường cong có viên đá xoay theo đường; ngã tư không chồng viên; không có viên đá chìm xuống đất; hoàn tác và làm lại khôi phục đúng.

### P0-6 · F15 Trang trí tự sinh theo kiến trúc
Gộp và thay thế mục 4.3.
- **Game tự làm**, theo từng loại công trình:
  - Nhà: chum, vò, thùng ở góc sân; chậu cây ở bậc cửa; dây leo trên khoảng 30% số mặt tường.
  - Cổng và thành lâu: đèn lồng ở hiên; cờ trên mái và tháp.
  - Tường thành: dây leo, hoa ở chân tường, đuốc cách nhau 20 m.
  - Sân lát: chậu cây và vò.
  - Mọi trang trí tránh cửa, đường và lối đi, chừa lối rộng ít nhất 1.2 m. Trang trí sinh theo seed cố định của công trình.
- **Thao tác:** khi chọn công trình có các tùy chọn Mật độ (Tắt / Thấp / Vừa / Cao, mặc định Vừa) và bật tắt từng nhóm (đèn, chum vò, cây, cờ). Có thể kéo dời hoặc xóa từng món; món đã đụng tay thì `locked`. Ở bảng cài đặt có một công tắc tắt trang trí tự sinh trên toàn bản đồ.
- **Vùng màu:** `timber` cho khung treo, thùng gỗ, cán cờ; `trim` cho vải cờ và đèn lồng; `base` cho chum, vò, chậu.
- **Nghiệm thu:** nhà 8 × 12 m có trang trí ở mức Vừa; không món nào chắn cửa hay lối đi, không món nào lơ lửng; Tắt thì xóa sạch, bật lại không sinh bản sao; món đã dời tay giữ nguyên vị trí khi sửa phần khác của nhà; vẫn đạt ≥ 50 fps.

---

## 5. Dữ liệu lưu và chuyển đổi bản lưu cũ
- Khóa lưu mới là `van-canh-v2`. Khi mở, nếu chỉ có bản lưu v1 thì chuyển đổi: mỗi ô cũ trải thành ô mới theo tỉ lệ, `roof: jade|clay|stone` đổi sang bộ màu Lưu ly lục, Ngói son hoặc Thành gạch xám. Sau khi chuyển đổi, hiện thông báo một lần.
- `restore()` phải kiểm tra các trường mới (`colors` đúng dạng hex 6 ký tự, `wallType`, `gate`, `moat`). Dữ liệu hỏng thì bỏ qua ô đó, không làm hỏng cả bản lưu.
- Thêm nút **Xuất / Nhập** bản lưu dạng tệp `.json`.

---

## 6. Ngoài phạm vi v2
Không làm trong bản này: nhân vật đi lại có AI, kinh tế và tài nguyên, chiến đấu, chơi nhiều người, bản cho điện thoại.

---

## 7. Cách làm và bàn giao

### 7.1 Thứ tự làm (mỗi bước là một commit riêng)
1. `scale.mjs`, đổi lưới, đổi cao độ tầng, chỉnh camera, sương và bóng.
2. Trường `real` cho toàn bộ catalog và loader scale đồng đều.
3. Địa hình chuyển tiếp mượt (P0-4): bo mép, dốc thoải, cọ có bán kính.
4. Hệ vùng màu, công cụ Sơn, bộ màu mẫu. Làm sớm vì các bước sau đều cần gán vùng màu.
5. Dữ liệu công trình có bộ phận và cờ `locked`, cùng giao diện chọn công trình để chỉnh từng bộ phận. Đây là nền chung cho P0-1, P0-2, P0-3 và P0-6.
6. Mái lầu Á Đông tự sinh (P0-1).
7. Cột và xà tự sinh (P0-2).
8. Cửa và cửa sổ tự sinh (P0-3).
9. Tường thành theo đường gấp khúc có độ dày thật, tháp góc, mã diện, dốc ngựa.
10. Công cụ Cổng và Hào.
11. Đường lát đá cổ (P0-5), cầu thang và cầu theo kích thước thật.
12. Trang trí tự sinh theo kiến trúc (P0-6), hiệu ứng dựng, ban đêm, cờ.
13. Mẫu Thành huyện và hình người làm mốc.
14. Chuyển đổi bản lưu, Xuất / Nhập.

### 7.2 Kiểm thử bắt buộc
- **Kiểm thử đơn vị** (Node, không cần trình duyệt), viết trong `co-thanh/test/`:
  - Mỗi mục trong catalog có `real` và bounding box sau khi scale lệch không quá 10% so với `real`.
  - Chiều dài thang do code sinh ra bằng độ chênh cao chia 0.16, nhân 0.30.
  - Tường gạch do code sinh ra có chiều cao 10 m ±0.1 và nữ tường 1.9 m ±0.1.
  - `restore()` nhận bản lưu v1 mẫu và trả về bản v2 hợp lệ. Bản lưu hỏng không làm sập game.
  - Mọi màu trong bộ mẫu đạt chênh độ sáng tối thiểu nêu ở 3.3.
- **Kiểm thử trình duyệt** bằng puppeteer-core có sẵn trong `sortie/node_modules`: mở `dist/index.html`, dựng mẫu Thành huyện, chụp 6 góc cố định gồm toàn cảnh, cổng ngang tầm mắt, mặt thành, phố trong thành, ban đêm và cận cảnh hình người cạnh cổng. Lưu ảnh vào `co-thanh/kiem-tra/`. Đo fps trung bình 10 giây và ghi vào báo cáo.
- Console không được có lỗi.

### 7.3 Tiêu chí nghiệm thu (PO duyệt)
- [ ] Hình người 1.7 m đứng cạnh cổng: lối vòm cao khoảng 4 lần người, tường cao khoảng 6 lần người.
- [ ] Đi bộ (V) trên mặt thành: nữ tường che tới khoảng ngực, nhìn qua khe răng cưa thấy được bên ngoài.
- [ ] Cửa nhà cao hơn người khoảng một cái đầu. Thang có bậc vừa bước chân.
- [ ] Đổi màu mái của một nhà không ảnh hưởng nhà bên cạnh. Shift + Sơn đổi được cả vòng tường. Hoàn tác được.
- [ ] Sáu bộ màu mẫu đều áp được, tải lại trang vẫn giữ màu.
- [ ] So 6 ảnh kiểm thử với các khung trong `game-mau-xay-dao/frames/`: cùng cảm giác về ánh sáng, cỏ, nước và độ mềm của khối hình, nhưng không giống hệt game gốc.
- [ ] fps ≥ 50 với mẫu Thành huyện.
- [ ] Bản lưu v1 cũ mở được.
- [ ] Đạt toàn bộ tiêu chí nghiệm thu của P0-1 đến P0-6 ở mục 4A.
- [ ] Trong mẫu Thành huyện, nhà dân tự có mái cong, cửa, cửa sổ và trang trí mà không phải thao tác thêm.
- [ ] Bộ phận đã chỉnh tay (`locked`) không bị đổi khi sửa phần khác của công trình.

### 7.4 Báo cáo khi bàn giao
Gửi lại: danh sách commit, kết quả chạy kiểm thử (dán nguyên output), 6 ảnh kiểm thử, số fps, những điểm chưa làm hoặc làm khác yêu cầu và lý do. Không ghi "đã xong" nếu chưa chạy kiểm thử.

Nếu một yêu cầu mâu thuẫn với mã hiện có hoặc không làm được trong trình duyệt, **dừng lại hỏi PO** trước khi tự chọn cách khác.
