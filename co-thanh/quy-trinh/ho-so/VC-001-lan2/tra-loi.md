# **PHẦN SỬA ĐỔI – REVIEW LƯỢT 1 (PO)**

Chỉ cập nhật các mục I, F6, F và G theo phản hồi PO. Các mục khác của báo cáo được giữ nguyên.

## **1. Sửa mục I – Danh sách nguồn (URL đầy đủ)**

Các nguồn dưới đây được chuẩn hóa thành URL đầy đủ để thuận tiện sao chép. Những URL chưa đủ cơ sở xác nhận được đánh dấu rõ ràng.

```
1 | Tiny Glade – Steam Store | https://store.steampowered.com/app/2198150/Tiny_Glade/
2 | Tiny Glade – Steam News | https://steamcommunity.com/app/2198150/allnews
3 | Tiny Glade – Steam Announcements | https://steamcommunity.com/app/2198150/announcements/
4 | Tiny Glade – Steam Community | https://steamcommunity.com/app/2198150/
5 | 80 Level – Exclusive: Tiny Glade Developers Discuss Bevy, Proceduralism, Publishers & Cozy Games | https://80.lv/articles/exclusive-tiny-glade-developers-discuss-bevy-proceduralism-publishers-cozy-games/
6 | Graphics Programming Conference 2024 – Rendering Tiny Glades With Entirely Too Much Ray Marching | https://www.youtube.com/watch?v=jusWW2pPnA0
7 | Graphics Programming Conference – Archive 2024 | https://graphicsprogrammingconference.com/archive/2024/
8 | 80 Level – Procedural Windows in Tiny Glade | https://80.lv/articles/procedural-windows-in-pounce-light-s-tiny-glade-get-an-upgrade
9 | PC Gamer – Tiny Glade Review | https://www.pcgamer.com/games/city-builder/tiny-glade-review/
10 | Destructoid – After 10 Hours in the Tiny Glade Demo | https://www.destructoid.com/after-10-hours-in-the-tiny-glade-demo-im-still-not-bored/
11 | Planet Estefania – Tiny Glade First Look & Tutorial | https://www.youtube.com/watch?v=jweZssM1NA0
12 | It is Leon – Using the New Roof Tools | https://www.youtube.com/watch?v=BjgKyo19wfI
13 | Tiny Glade Basic Construction & Decoration Guide | https://gameplay.tips/guides/tiny-glade-basic-construction-decoration-function-guide.html
14 | Rendering Tiny Glades – Technical Resource | https://resources.proceduralpixels.com/resource/r1110/
15 | Tiny Glade – SteamDB Patch Notes | https://steamdb.info/patchnotes/25477972/
16 | README Vạn Cảnh – Đảo Thanh Khê | Nguồn nội bộ do PO cung cấp trong yêu cầu nghiên cứu
17 | YEU-CAU-v2 | Nguồn nội bộ do PO cung cấp trong yêu cầu nghiên cứu
```

Lưu ý: URL là đường dẫn tham chiếu được ghi nhận trong báo cáo trước; các nguồn video và nguồn tổng hợp thứ cấp cần được kiểm tra lại nội dung cụ thể trước khi dùng làm căn cứ nghiệm thu kỹ thuật. Không coi các đường dẫn này là xác nhận rằng mọi tính năng được mô tả đều đã được nhà phát triển công bố chính thức.

## **2. Sửa mục F6 – Thứ tự ưu tiên tổng thể**

### **F6.1. Phân loại theo trạng thái so với YEU-CAU-v2**

| Nhóm                | Mã                                                         | Số lượng | Ý nghĩa                                                                    |
| ------------------- | ---------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| P0 – Đã có trong v2 | F01, F02, F13, F19, F21, F25                               | 6        | Không tính là tính năng mới; cần bổ sung tiêu chí nghiệm thu và hoàn thiện |
| P0 – Mới so với v2  | F03, F04, F05, F10, F14, F15                               | 6        | Đề xuất bổ sung vào phạm vi v2 sau khi PO duyệt                            |
| P1 – v3             | F06, F07, F08, F09, F11, F12, F16, F17, F18, F20, F23, F24 | 12       | Chưa triển khai trong v2                                                   |
| P2 – Để sau         | F22                                                        | 1        | Mở rộng thời tiết và môi trường                                            |

Tổng cộng 25 đề xuất

### **F6.2. P0 đã có trong YEU-CAU-v2 – Bổ sung tiêu chí**

| Mã  | Tính năng                 | Trạng thái              | Hướng xử lý                                                 |
| --- | ------------------------- | ----------------------- | ----------------------------------------------------------- |
| F01 | Tường thành tự hoàn thiện | Đã có trong v2          | Bổ sung tiêu chí chất lượng hình học, góc nối và mesh       |
| F02 | Cổng thành tự sinh        | Đã có trong v2          | Bổ sung tiêu chí kết nối với tường và lối đi                |
| F13 | Cầu đá vòm tự thích nghi  | Đã có trong v2          | Bổ sung tiêu chí xử lý độ cao và kết nối hai bờ             |
| F19 | Bộ phong cách kiến trúc   | Đã có một phần trong v2 | Giữ 6 bộ màu đã chốt; phong cách kiến trúc đầy đủ chuyển P1 |
| F21 | Ánh sáng ngày đêm         | Đã có trong v2          | Bổ sung lưu giờ theo bản đồ                                 |
| F25 | Phản hồi thao tác         | Đã có trong v2          | Bổ sung tiêu chí preview, hiệu ứng và âm thanh              |

### **F6.3. P0 mới – Thứ tự thực hiện**

| Thứ tự | Mã  | Tính năng                        | Lý do ưu tiên                                                     |
| ------ | --- | -------------------------------- | ----------------------------------------------------------------- |
| 1      | F03 | Mái lầu Á Đông tự sinh           | Tạo bản sắc kiến trúc, tác động trực tiếp đến hình ảnh công trình |
| 2      | F04 | Cột và xà tự sinh                | Giải quyết tính hợp lý kết cấu khi nâng công trình                |
| 3      | F05 | Cửa và cửa sổ tự sinh            | Hoàn thiện kiến trúc, giảm thao tác đặt mô hình thủ công          |
| 4      | F10 | Địa hình chuyển tiếp mượt        | Cải thiện chất lượng nền đất và khả năng kết nối công trình       |
| 5      | F14 | Đường lát đá cổ tự sinh          | Tăng chất lượng cảnh quan, tận dụng công cụ Đường hiện tại        |
| 6      | F15 | Trang trí tự sinh theo kiến trúc | Tạo cảm giác sống động, giảm công việc trang trí thủ công         |

**Thứ tự phụ thuộc kỹ thuật:** F03 và F04 cần dùng chung hệ dữ liệu công trình; F05 phụ thuộc hệ thống phân đoạn tường; F10 nên được hoàn thiện trước khi mở rộng các công trình gắn với địa hình.

## **3. Sửa mục G – Đặc tả 6 tính năng P0 mới**

Thay thế G1, G2 và G5 cũ bằng các đặc tả dưới đây. Giữ lại G3 (F03) và G4 (F04), đồng thời chuẩn hóa theo quyết định PO về tỷ lệ thật và 5 vùng màu.

**Quy ước màu dùng chung**

| Vùng màu | Phạm vi                               |
| -------- | ------------------------------------- |
| `roof`   | Ngói, mái, bờ nóc, đầu đao            |
| `wall`   | Thân tường, vách, gạch                |
| `timber` | Cột, xà, cửa, khung gỗ, lan can       |
| `base`   | Chân đá, móng, nền công trình         |
| `trim`   | Diềm mái, hoa văn, chi tiết trang trí |

Các kích thước dưới đây là thông số thiết kế đề xuất để nghiệm thu, không phải tuyên bố về quy chuẩn lịch sử áp dụng cho mọi công trình.

### **G1. F03 – Mái lầu Á Đông tự sinh**

[丰乐亭-快懂百科](https://images.openai.com/static-rsc-4/Ssx_9RBD3IQCWa9yvaem-RIWoLjySXqfO9lWnTgz1jBz_QXeR5DGmV0SzwRWgPdvhBdDcFahWSG3p01c73YaTKz9E6kVhBndeM8ejOyBqhGbQjHJSVrFXigle44xyuUZ2oCq5AfzJ2Tn7NRX_EWnxqCm4a8Uq96Q0W2eOINMd_Y?purpose=inline)

[中国古建筑飞檐艺术的时代演变_屋顶_传统_汉代](https://images.openai.com/static-rsc-4/l3Dp4g76TnA64PhLHwnwvndpV1Fi1rR6w9a7tAZP0JKdIDQlMcx59AGJU5DYdFn5f6UifbnFohXWsbBwZXajiacK7NJfcHS8pvZCZYKKCqi4BpDD5Tjjn9FKFDxvGsVnJMPbblWzCAj32lMZNtKO_1mpPBFVpBMo_jLTWpqQZOI?purpose=inline)

[�������ú�԰��������֮�ٷ��š������ϰ������š�](https://images.openai.com/static-rsc-4/OUfQAGa9HaNgDUk7zFHtlcyJMReSa4ZrAt14qy4QNgSKvb5F2xkhfdzyBDxUAZXSgzmaqigztlmJAl2zuiuJnzRokhH46CilBSFBZqDx-lZ7sWsgiXZED94AErkdH23DYAQQ1UHjR1GUWi4NPLdcHs0Ff3Vymgs2BlUQifcqp0I?purpose=inline)

16

**Mục tiêu**

Khi người chơi dựng nhà hoặc lầu, hệ thống tự tạo mái ngói Á Đông có độ vươn, độ cong, đầu đao và bờ nóc. Không cần đặt từng chi tiết mái riêng lẻ.

**1. Thao tác người chơi**

- Chọn công cụ Nhà.
- Kéo hình chữ nhật để xác định diện tích công trình.
- Chọn kiểu mái: một tầng hoặc hai tầng.
- Chọn màu mái từ 6 bộ màu đã chốt trong v2.
- Xác nhận công trình.
- Khi chọn công trình đã dựng, có thể chọn riêng mái để chỉnh sửa.

**2. Game tự làm gì**

- Tính kích thước mái dựa trên kích thước nhà.
- Tạo phần mái vươn ra ngoài tường.
- Tạo mặt mái theo độ dốc.
- Tạo đường cong tại bốn góc mái.
- Sinh đầu đao, diềm mái và bờ nóc.
- Sinh ngói theo bề mặt mái.
- Tự xử lý các điểm giao giữa hai mặt mái.
- Khi thay đổi chiều dài hoặc chiều rộng nhà, tự cập nhật mái.
- Khi thay đổi màu mái, không tính lại các bộ phận không liên quan.

**3. Kích thước thật**

| Thành phần          | Kích thước đề xuất      |
| ------------------- | ----------------------- |
| Độ vươn mái         | 0,8–1,2 m               |
| Độ cao cong đầu đao | 0,4–0,8 m               |
| Độ dày kết cấu mái  | 0,15–0,30 m             |
| Độ dày ngói         | 0,03–0,06 m             |
| Mái tầng trên       | Nhỏ hơn mái dưới 10–20% |

Đơn vị: mét, với 1 unit = 1 m.

**4. Vùng màu liên quan**

- `roof`: màu ngói và mặt mái.
- `wall`: màu thân tường tại vị trí tiếp giáp mái.
- `timber`: xà và kết cấu gỗ dưới mái.
- `base`: không bắt buộc thay đổi.
- `trim`: diềm mái, đầu đao và bờ nóc.

**5. Tiêu chí nghiệm thu**

- Dựng nhà kích thước 8 × 12 m, mái phải bao phủ toàn bộ phần thân nhà.
- Độ vươn mái nằm trong khoảng 0,8–1,2 m.
- Bốn góc mái có đầu đao cong, không bị gãy đoạn.
- Không xuất hiện khe hở giữa các mặt mái.
- Không có ngói xuyên qua mặt mái.
- Thay đổi kích thước nhà, mái phải cập nhật tương ứng.
- Đổi riêng màu `roof` không làm thay đổi màu `wall`, `timber`, `base`, `trim`.
- Mái hai tầng phải có hai cấp mái tách biệt, không giao cắt bất hợp lý.
- Khi kích thước vượt phạm vi thiết kế chuẩn, hiển thị cảnh báo nhẹ, không cấm dựng.

### **G2. F04 – Cột và xà tự sinh khi nâng công trình**

[Comprehensive Evaluation Method of Historical Timber Structural Building Taking Fujiu Zhou House as an Example](https://images.openai.com/static-rsc-4/S9fcwj0lCsEDWQPx9QhnExYArvWKjDm4I3p2n-tRek6C9IaKNdnF2DS803OwqHaz5ajiBEoMGO8osgEWL4XVFFjhCQ7834OlTrlE8YJeO4GLywfA9JlaIVtnfZA5wkrPUQilbuAMyajuNSvcaWluhDKk0iwHwR8ivUO6qT2v7rA?purpose=inline)

[“墙倒屋不塌”——看中国古建筑结构的神奇奥秘_榫卯](https://images.openai.com/static-rsc-4/WkQrPKfIrV-n_SzhNXIn2mN3hFDtcoVGROV61cIM6rrT2u8f_gNLsy1rGhKnh6GouPuRC8JNGdxBl7cerH6hXGm44yzmznxMAcWV2xjBo4jxAdKGXmbsCewQWRH8vMmnkQiNNRZCDcSZz-AstM7vrFwk6Ya8LGmmXdsx0USu_JM?purpose=inline)

[Pavilions](https://images.openai.com/static-rsc-4/6ePeIGRxFgWSpUtVlWVlE0lMGY7KgZVx102bDR0V5HQF-O7cUHrejo9Gk55p7G0UBAv2LVBtUYgsR7wa74Le0SDBHQiaB2ZmNKXNbd0DBSwAX-aVhPw63AUgM1acuUqlJ8SpRvxowDf417sUX2qz2YQM396EF7iXLeRoLr4PeYrNq0YeuXz1n5mQxRiypEXQ?purpose=inline)

15

**Mục tiêu**

Khi người chơi nâng nhà hoặc lầu lên khỏi mặt đất, game tự sinh hệ thống cột, xà và chân đá. Công trình không còn cảm giác lơ lửng.

**1. Thao tác người chơi**

- Dựng nhà hoặc lầu.
- Chọn công trình.
- Nâng công trình lên cao.
- Xác nhận.
- Có thể chọn riêng cột hoặc xà để chỉnh sửa.

**2. Game tự làm gì**

- Xác định cao độ sàn.
- Kiểm tra khoảng cách từ sàn đến địa hình.
- Tự bố trí cột theo góc nhà và trục kết cấu.
- Tạo chân đá dưới cột.
- Tạo xà ngang liên kết các cột.
- Tự điều chỉnh chiều dài cột khi thay đổi độ cao.
- Khi thay đổi kích thước nhà, tính lại vị trí cột.
- Không sinh cột ở vị trí giao với tường hoặc vật cản không hợp lệ.
- Nếu nền đất không bằng phẳng, tính chiều dài từng cột theo cao độ nền tại vị trí đó.

**3. Kích thước thật**

| Thành phần           | Kích thước đề xuất |
| -------------------- | ------------------ |
| Đường kính cột       | 0,30–0,50 m        |
| Chiều cao tầng       | 3,0–4,2 m          |
| Chân đá              | 0,4–0,7 m          |
| Khoảng cách trục cột | 3–4 m              |
| Tiết diện xà         | 0,20–0,35 m        |

**4. Vùng màu liên quan**

- `roof`: không bắt buộc thay đổi.
- `wall`: màu thân tường tại điểm kết nối.
- `timber`: cột, xà và các kết cấu gỗ.
- `base`: chân đá và móng.
- `trim`: chi tiết trang trí tại đầu cột và nút giao xà.

**5. Tiêu chí nghiệm thu**

- Nâng nhà 1,2 m: cột tự sinh đúng chiều cao.
- Nâng nhà 4,2 m: hệ cột và xà vẫn liên kết.
- Thay đổi chiều dài nhà: cột tự bố trí lại theo khoảng cách trục 3–4 m.
- Không có cột lơ lửng hoặc xuyên qua mặt đất.
- Chân đá tiếp xúc với nền tại từng vị trí cột.
- Không tạo cột thừa khi công trình nằm trực tiếp trên nền đất.
- Đổi riêng màu `timber` không làm thay đổi màu `base`.
- Khi hạ công trình xuống nền, cột thừa được tự động loại bỏ hoặc điều chỉnh.
- Khi người chơi chỉnh sửa riêng cột, hệ thống không tự ghi đè lựa chọn đó trong các lần cập nhật không liên quan.

### **G3. F05 – Cửa và cửa sổ tự sinh**

[Windows of ancient Chinese architecture](https://images.openai.com/static-rsc-4/7KZ48hhiIH4M45x0PV4sRyHKDUXRkubab7qqJdN1vh26egPxR2E29swlJ3D_AWl6irpjxc0XPrmhYaoPS0JMS56dCYR4qtrsxbJ2JlxDRRgULJ-1s1ZYhl26chJxiGBKPPtKiZ0S29iF9Yv8D-zpWjQXwMK1TlRz7_VvKPa8FThxjNYuRsEd5GAl66mcrGer?purpose=inline)

[【杨柳村“九十九间半”（朱家大院）摄影图片】风光摄影整组浏览_太平洋科技摄影部落](https://images.openai.com/static-rsc-4/kWNxrjrEui60fevoDxDVxbSTjx_7qlUzxwO8oT7xozt8lWa3W4qZw6WeMlS_xOdDvYjywXn8tXro2p-uaELXlZpIm8fxX6JDEOe_yTwNjctRpQR5vvsq2jHWedhQB9YpYaVer1qArTjL11MdmUQsuU_foCo-lu9sDlp1FgIo67k?purpose=inline)

[Chinese Traditional Residence](https://images.openai.com/static-rsc-4/zySkm3d4QYiUMrlfDCeTkikS6nWKbnzDMhpgumuvJITvt2JQmNCll34l2GDyelb6BIRLJk9Im9bR5V-mG0Vzn0ePN-vIIIE73CEspJnSI-dhtVMu2Geq3ooz0RBgAYJQ1bFXC4JzUJS0mZX5reIcwDzz9Vd6ZtmB44zlqlcsiU4Y6Se5t3SwGU_K8EWltbl-?purpose=inline)

16

**Mục tiêu**

Người chơi có thể tạo cửa và cửa sổ trực tiếp trên tường. Hệ thống tự cắt tường và sinh khung gỗ, cánh cửa, song cửa phù hợp.

**1. Thao tác người chơi**

- Chọn công trình.
- Chọn công cụ Cửa hoặc Cửa sổ.
- Click lên vị trí trên mặt tường.
- Kéo để điều chỉnh kích thước.
- Xác nhận.
- Khi chọn cửa đã tạo, có thể chỉnh riêng cánh cửa, khung hoặc song cửa.

**2. Game tự làm gì**

- Xác định mặt tường và hướng pháp tuyến.
- Kiểm tra vùng đặt có đủ diện tích không.
- Cắt phần tường tại vị trí cửa.
- Sinh khung bao bằng gỗ.
- Sinh cánh cửa hoặc song cửa.
- Tự căn chỉnh theo trục đứng.
- Tự điều chỉnh theo độ dày tường.
- Kiểm tra khoảng cách với cột và các cửa khác.
- Nếu người chơi di chuyển cửa, khôi phục vùng tường cũ và tạo lỗ mới.
- Khi thay đổi kích thước tường, cập nhật cửa tương ứng.

**3. Kích thước thật**

| Thành phần | Kích thước đề xuất               |
| ---------- | -------------------------------- |
| Cửa đi đơn | 0,9 × 2,1 m                      |
| Cửa đi đôi | 1,8 × 2,4 m                      |
| Cửa sổ     | 1,2 × 1,2 m                      |
| Bậu cửa    | Cao 0,9 m so với sàn             |
| Khung gỗ   | Dày 0,08–0,12 m                  |
| Song cửa   | Đường kính/tiết diện 0,02–0,04 m |

**4. Vùng màu liên quan**

- `roof`: không thay đổi.
- `wall`: phần tường xung quanh cửa.
- `timber`: khung, cánh cửa, song cửa.
- `base`: không thay đổi.
- `trim`: hoa văn, viền và chi tiết trang trí.

**5. Tiêu chí nghiệm thu**

- Tạo cửa 0,9 × 2,1 m trên tường dày 0,5 m: không còn mặt tường chắn lối đi.
- Tạo cửa sổ 1,2 × 1,2 m: có đầy đủ khung và song cửa.
- Không xuất hiện mesh hở quanh khung.
- Không đặt cửa xuyên qua cột.
- Cửa nằm đúng trên mặt tường, không bị lệch khỏi bề mặt.
- Khi di chuyển cửa, vùng tường cũ được phục hồi.
- Đổi màu `timber` không ảnh hưởng màu `wall`.
- Camera đi bộ có thể đi qua cửa nếu kích thước thông thủy cho phép.
- Cảnh báo nhẹ nếu kích thước vượt ngưỡng chuẩn; không cấm người chơi.

### **G4. F10 – Địa hình chuyển tiếp mượt**

[Southern Great Wall, Phoenix Southern Great Wall Guide](https://images.openai.com/static-rsc-4/r5iluXq0MM_PzhWu4ckRSoMVboy2oqmVSBqg9YdUUyTh2_9ajds-dB66K8ofHj6m8iYke34ezMZVIet0ZIraclFgWRDmNLuiVLJ10cLptl8F_0HNef3x35yfKwq-UbaxJbIlHfiskzCP0VBv0NQ6mcO0EY-7UVRpahlqT5YOcOs?purpose=inline)

[南京江苏园博园游玩攻略简介,南京江苏园博园门票/地址/图片/开放时间/照片/门票价格【携程攻略】](https://images.openai.com/static-rsc-4/E9L1WeTB0noXM6gylMR2SB2frKZw2iAVumsQrQTNKaijKgPhHyUhMcNcCzUdsTZirHqJzcmVHSHFu6G-VO0bVeYcIPDgf67YSDpL2qx0g5SnKY-JS6OxdFCmOdehFuHLD-_RObS5A98LHuYspEQ4KP78mP6g8jjMUkHZ6Qv0yQw?purpose=inline)

[中国古建筑台州府城墙，看明清高超的筑城技术_防御](https://images.openai.com/static-rsc-4/DJYfDmZR48kVgkP-uCKyI5hLgkSyloZ5PVG5U15f0gD2fSAW0a9Lc6wkowHWCiEbfSJoMfnATzZjfHQ21Gp1rjLzrGhCi73y1s4gjoNSvdZHmvSUO9Hem3ngvWGiRPD-HxRf5Ut5OeSxRrurI4bI5M2je6c53llz7DmG3INhiCA?purpose=inline)

13

**Mục tiêu**

Khi nâng hoặc hạ đất, địa hình chuyển tiếp tự nhiên, không xuất hiện những vách đất sắc cạnh không mong muốn.

**1. Thao tác người chơi**

- Chọn Nâng đất hoặc Hạ đất.
- Chọn bán kính tác động.
- Kéo chuột trên địa hình.
- Có thể giữ Alt để tắt snap 4 m tạm thời.
- Xác nhận thay đổi.

**2. Game tự làm gì**

- Lấy dữ liệu độ cao hiện tại.
- Tính vùng ảnh hưởng của nét kéo.
- Nội suy độ cao giữa vùng trung tâm và vùng biên.
- Làm mượt bề mặt địa hình.
- Giữ nguyên cao độ ngoài vùng tác động.
- Cập nhật các công trình chịu ảnh hưởng.
- Kiểm tra chân tường, móng và cầu có bị hở.
- Không làm biến dạng các công trình đã khóa chỉnh sửa.
- Giữ đúng chênh cao giữa các tầng đã được quy định.

**3. Kích thước thật**

| Thành phần                  | Giá trị              |
| --------------------------- | -------------------- |
| Ô lưới                      | 4 × 4 m              |
| Bán kính ảnh hưởng mặc định | 8 m                  |
| Bán kính mở rộng            | 4–16 m               |
| Độ cao tầng đất hiện có     | +1,2 / +4,2 / +7,2 m |
| Độ chuyển tiếp đề xuất      | 2–8 m                |
| Đơn vị                      | 1 unit = 1 m         |

**4. Vùng màu liên quan**

- `roof`: không áp dụng.
- `wall`: không tự đổi màu.
- `timber`: không tự đổi màu.
- `base`: áp dụng cho bề mặt đất, đá và phần móng tiếp xúc địa hình.
- `trim`: không áp dụng.

Lưu ý: Địa hình là lớp vật liệu riêng, không bắt buộc dùng chung hệ thống 5 vùng màu của công trình. `base` ở đây chỉ là vùng màu liên quan gần nhất.

**5. Tiêu chí nghiệm thu**

- Nâng đất tại một ô 4 × 4 m: vùng ảnh hưởng chuyển tiếp liên tục.
- Bán kính 8 m: cao độ ngoài vùng ảnh hưởng không thay đổi.
- Không có bước nhảy cao độ bất thường giữa hai vertex liền kề.
- Không xuất hiện khe hở giữa nền và chân công trình.
- Công trình nằm trên địa hình không bị trôi vị trí.
- Giữ nguyên các mốc cao độ +1,2 / +4,2 / +7,2 m khi không có thao tác thay đổi tầng.
- Undo/Redo khôi phục đúng địa hình trước đó.
- Độ mượt không làm thay đổi quá 0,1 m tại các vùng ngoài phạm vi chỉnh sửa.
- Không giảm FPS dưới 50 trong bài test bản đồ chuẩn trên MacBook M1.

### **G5. F14 – Đường lát đá cổ tự sinh**

[ancient Chinese architecture](https://images.openai.com/static-rsc-4/nggylaPU7JkzVoFOaVFB814BI4hUKBpROfaPI5G7SWZkJThmeBk2OkcV9E_I9XAw_MQkWB8FAPCoPlm0_BCim9EsCw3S2vVhoEvJ2wlW4XT4ZRO6ZnVT3Wr2bXsFPCBx1kprhuxCw30UBmPD23SUh6i1YM96VCi42py2q-uIgPe8ZsjGxZd5uLXtyoAD6Wxm?purpose=inline)

[沧浪亭图片素材下载-建筑摄影素材下的景观园林图片素材-汇图网](https://images.openai.com/static-rsc-4/ScOHuLZhd9olmovbDV47fxz-nPCHni9-SQVUh4ygDSjpSOz2EkLaTBPeqx-uyRNC0tJMSfSdHNAs1zuhPUw8_WKkD5LyA9Fg0wcJadkNBorBUlKy23iUZYd669ONuL4PpL46sBqW8cII8jK2Lbnx0RaSvZuQTgkhDs5LoFG2S3c?purpose=inline)

[明明南宋杭州就有硬化路面，却为何中国古代一直没有推广？\_排水](https://images.openai.com/static-rsc-4/9cFPCSCoP6J2p3UrVZ7Sup6edNe3RzySL-wUaUVY1WqoDdkIAwfCv7ZFQ-IEApyS42XOYRz5S2FxbqC6VSwdpZW4d_u9ftk-Os2DtWj6yyKieidzZyCzJitzyjgNAmwHtHmporOzIEuiqLUOA7dMSSK7CVbs6yAQOFF1pXuSCQw?purpose=inline)

18

**Mục tiêu**

Chuyển đường hiện tại từ một dải bề mặt đơn giản thành đường lát đá cổ có bó vỉa, mép đường và các viên đá tự sinh.

**1. Thao tác người chơi**

- Chọn công cụ Đường.
- Chọn kiểu đường lát đá.
- Kéo chuột để vẽ đường.
- Có thể vẽ đường thẳng hoặc đường cong.
- Chọn chiều rộng đường.
- Xác nhận.

**2. Game tự làm gì**

- Làm mượt đường tim.
- Tính chiều dài và hướng từng đoạn.
- Tự tạo bề rộng đường.
- Sinh đá lát theo đường đi.
- Tự điều chỉnh kích thước đá ở đoạn cong.
- Tạo bó vỉa hai bên nếu đường có bó vỉa.
- Xử lý điểm giao với đường khác.
- Tự điều chỉnh cao độ theo địa hình.
- Kiểm tra kết nối với cầu, cổng và nền công trình.
- Không để đá lát xuyên qua mặt đất.

**3. Kích thước thật**

| Thành phần                  | Kích thước đề xuất |
| --------------------------- | ------------------ |
| Đường đi bộ                 | 1,5–2,0 m          |
| Đường nội thành             | 3–4 m              |
| Đường chính                 | 4–6 m              |
| Viên đá lát                 | 0,3–0,6 m          |
| Bó vỉa                      | Rộng 0,15–0,25 m   |
| Chênh cao mặt đường với nền | 0,05–0,10 m        |

**4. Vùng màu liên quan**

- `roof`: không áp dụng.
- `wall`: không áp dụng.
- `timber`: không áp dụng.
- `base`: đá lát, nền đường và bó vỉa.
- `trim`: đường viền hoặc họa tiết trang trí trên mặt đường.

**5. Tiêu chí nghiệm thu**

- Vẽ đường thẳng 40 m: không xuất hiện khoảng trống giữa các viên đá.
- Vẽ đường cong: viên đá tự điều chỉnh hướng theo đường tim.
- Chiều rộng đường giữ ổn định theo thông số đã chọn.
- Tại giao lộ, không xuất hiện các viên đá chồng lấn bất thường.
- Đường thích nghi với cao độ địa hình.
- Đầu đường kết nối được với nền cổng và cầu.
- Đổi riêng màu `base` không làm thay đổi vật liệu công trình.
- Không có mặt đá bị xuyên qua địa hình.
- Đường được lưu và khôi phục chính xác bằng Undo/Redo.

### **G6. F15 – Trang trí tự sinh theo kiến trúc**

[为什么有些农村庭院里要摆放大水缸？有什么用途和寓意吗？\_水瓮_民居_司马光](https://images.openai.com/static-rsc-4/Pm3CmP0Z_tcXQ6WElKW3HYkxPiwaeBPpquqcXkfznVdzg-CWyxw4bufUA6vzuk27RSjxxV1A_TRYGBZxuxNrnlgDTDRquTvGENKIH92QWX9zitb7qc8drsH2glLIw0juDxuM_muxn5XqVbqvsSG7YdDKZnEwReFAQbE7YkFNNwA?purpose=inline)

[2026蔚盛长门票,平遥蔚盛长游玩攻略,蔚盛长游览攻略路线/地址/门票价格-【去哪儿攻略】](https://images.openai.com/static-rsc-4/wjWWwqAQokWmkK6ND94GqDo-7dEH9sJQEDoTqV1I6XHtgpqO_n3iYe-5DpdEa7sFm3e774sald0sCUB5ngOpg305mDEDeKqLfBewy0fV552qsiGPzRe7hm6uIeSrjwIzBi0VnyCzSToGP8cnUE9G5rYaRFOfmKMJK80GwbWCT4Y?purpose=inline)

[Qiao Family Compound: What to see & Tips](https://images.openai.com/static-rsc-4/BHcIfMwC7JAX9oybmSUk6xHWukuMx7Z17vldXfjFVmDsiiYVkgYQOhWA9NMCy2FevmmhCYhYqdNWDoJz01aSjYsSWd2q5lAR4MFCkHTaBKfb7jBG8TMusUxU5KWFJpihuHh6Lwkp86X6xKTh2KywMhW_t8Uz8uzrnv3JwQfqAaw?purpose=inline)

15

**Mục tiêu**

Tự sinh các vật dụng trang trí phù hợp với loại công trình, vị trí và không gian xung quanh. Giảm việc người chơi phải đặt từng mô hình GLB bằng tay.

**1. Thao tác người chơi**

- Dựng công trình.
- Hệ thống tự tạo trang trí ở mức mặc định.
- Khi chọn công trình, người chơi có thể:
  - Tắt toàn bộ trang trí tự sinh.
  - Chọn mật độ thấp, vừa hoặc cao.
  - Chọn hoặc bỏ chọn từng nhóm vật dụng.
  - Di chuyển hoặc xóa vật dụng riêng lẻ.

**2. Game tự làm gì**

- Phân loại công trình: cổng, lầu, nhà, sân, tường thành.
- Xác định các vị trí trang trí phù hợp.
- Sinh đèn lồng ở mái hiên hoặc cổng.
- Sinh chum, vò và thùng tại sân hoặc góc nhà.
- Sinh chậu cây ở vị trí có mặt nền.
- Sinh cờ trên các điểm gắn hợp lý.
- Kiểm tra va chạm với cửa, đường và lối đi.
- Giữ khoảng trống tối thiểu cho người đi bộ.
- Không sinh vật dụng chồng lấn.
- Khi công trình thay đổi, chỉ cập nhật các vật dụng chưa bị người chơi chỉnh sửa thủ công.

**3. Kích thước thật**

| Vật dụng  | Kích thước đề xuất |
| --------- | ------------------ |
| Đèn lồng  | Cao 0,4–0,8 m      |
| Chum nước | Cao 0,6–1,0 m      |
| Vò        | Cao 0,4–0,7 m      |
| Thùng gỗ  | Cao 0,5–0,8 m      |
| Chậu cây  | Cao 0,3–0,6 m      |
| Cờ        | Cao 1,0–2,0 m      |

**4. Vùng màu liên quan**

- `roof`: không tự đổi màu mái.
- `wall`: không tự đổi màu tường.
- `timber`: khung treo đèn, cờ, thùng và vật dụng gỗ.
- `base`: chân chậu, chum, vật dụng tiếp xúc nền.
- `trim`: hoa văn, viền trang trí, họa tiết vật dụng.

Các vật dụng GLB độc lập vẫn giữ vật liệu riêng nếu không thuộc hệ thống sơn công trình.

**5. Tiêu chí nghiệm thu**

- Dựng một nhà 8 × 12 m: hệ thống tự sinh trang trí phù hợp.
- Không xuất hiện vật dụng chắn cửa hoặc lối đi.
- Không có vật dụng lơ lửng.
- Mật độ mặc định ở mức vừa phải.
- Nút tắt phải loại bỏ toàn bộ trang trí tự sinh của công trình.
- Khi bật lại, trang trí được phục hồi mà không sinh thêm bản sao.
- Di chuyển vật dụng thủ công: vị trí được giữ nguyên khi cập nhật công trình không liên quan.
- Không có hai vật dụng cùng chiếm một vị trí không hợp lệ.
- Vật dụng không được vượt kích thước catalog đã khai báo.
- Hiệu năng không giảm dưới 50 FPS trong cảnh kiểm thử chuẩn trên MacBook M1.

## **4. Cập nhật mục H3 – Quyết định PO**

Thay thế phần trả lời H3 cũ bằng bảng quyết định chính thức sau:

| Mã  | Quyết định PO                  | Quy tắc áp dụng                                                                                    |
| --- | ------------------------------ | -------------------------------------------------------------------------------------------------- |
| Q01 | Theo kích thước chuẩn mặc định | Cho phép vượt kích thước chuẩn nhưng hiển thị cảnh báo nhẹ, không cấm.                             |
| Q02 | Cho chỉnh sửa từng bộ phận     | Mặc định tự sinh; khi chọn công trình có thể chỉnh riêng mái, cột, xà, cửa và các thành phần khác. |
| Q03 | Snap 4 m bật mặc định          | Giữ Alt để tắt Snap tạm thời khi thao tác.                                                         |
| Q04 | Cổng phải nằm trên tường thành | Không hỗ trợ dựng cổng thành độc lập ngoài hệ thống tường thành.                                   |
| Q05 | Có trang trí tự sinh           | Mật độ mặc định vừa phải; có nút tắt trang trí tự sinh.                                            |
| Q06 | Không làm NPC trong v2         | Không phát triển người dân hoặc NPC trong phạm vi v2.                                              |
| Q07 | Lưu giờ theo bản đồ            | Mỗi bản đồ có trạng thái thời gian riêng; tải lại phải khôi phục đúng giờ đã lưu.                  |
| Q08 | Chia sẻ bản lưu ở v3           | v2 chưa cần hệ thống chia sẻ dữ liệu công trình.                                                   |
| Q09 | Giữ 6 bộ màu trong v2          | Phong cách kiến trúc Thành cổ, Cung đình, Làng cổ chuyển sang P1.                                  |
| Q10 | Theo kích thước chuẩn mặc định | Cho phép vượt kích thước nhưng cảnh báo nhẹ, không khóa thao tác.                                  |

### **Hệ quả đối với phạm vi phát triển**

1. F19 không được hiểu là phải bổ sung ba phong cách kiến trúc mới trong v2. Chỉ hoàn thiện 6 bộ màu đã chốt.
2. F15 phải có cơ chế bật/tắt trang trí và mật độ mặc định vừa phải.
3. F03, F04, F05 phải cho phép chỉnh sửa riêng từng bộ phận sau khi tự sinh.
4. Tất cả công cụ dựng áp dụng Snap 4 m mặc định; giữ Alt để tắt tạm thời.
5. F02 chỉ được tạo trên một đoạn tường thành hợp lệ.
6. F21 phải lưu trạng thái giờ riêng theo từng bản đồ.
7. Kích thước vượt chuẩn chỉ tạo cảnh báo nhẹ, không ngăn người chơi xây dựng.

**Trạng thái sau Review lượt 1**

Đã cập nhật theo PO

- 25 đề xuất được phân loại lại, không còn nhầm giữa tính năng đã có trong v2 và tính năng mới.
- Có 6 P0 mới, xếp thứ tự triển khai.
- Có 6 P0 đã nằm trong v2, chỉ cần bổ sung tiêu chí nghiệm thu.
- Mục G có 6 đặc tả, mỗi đặc tả có thao tác, xử lý tự động, kích thước thật, vùng màu và tiêu chí nghiệm thu.
- Các quyết định Q01–Q10 đã được cập nhật vào định hướng thiết kế.

**Kiến nghị:** Chốt 6 P0 mới thành backlog bổ sung cho `YEU-CAU-v2.md`, sau đó mới bắt đầu phân rã thành task kỹ thuật Three.js. Chưa viết code trong giai đoạn này.