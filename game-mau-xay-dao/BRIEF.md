# Brief: game xây đảo thành thị trấn – lâu đài (cozy builder, sandbox)

Nguồn tham khảo: reel Facebook "Biến một hòn đảo thành một thành phố!" (Ngỗng Review Game, 2:28).
Ảnh mẫu nằm trong `frames/`, tên file = giây trong video.

> **Lưu ý cho agent:** video quay một game thương mại có sẵn. Chỉ lấy **thể loại và cơ chế**
> (xây tự do, không có mục tiêu, không có tài nguyên). Tên game, mô hình, texture, UI, âm thanh
> phải **tự làm mới**, không sao chép game gốc.

## Cảm giác chung
- Thư giãn, không thua, không tiền, không timer. Mở game là có một hòn đảo để vẽ lên.
- Mọi thứ **tự sinh theo nét vẽ** (procedural): người chơi kéo chuột, game tự đặt gạch, mái, cửa sổ, dây leo, hoa.
- Phong cách: low-poly mềm, màu pastel ấm, ánh nắng vàng, bóng mềm, nước phản chiếu, cỏ đung đưa (xem `004s.jpg`, `088s.jpg`).

## Vòng chơi theo video (đúng thứ tự)
| Giây | Thao tác | Ảnh |
|---|---|---|
| 0–10 | Kéo địa hình lên/xuống tạo **2 tầng** (lớp trên – lớp dưới), vách đá tự sinh | `004s.jpg` |
| 11 | Đặt 1 **nhà** → nhà tự có ống khói, cửa, cửa sổ, thùng gỗ | `011s.jpg` |
| 18–25 | Vẽ **cầu thang** lên tầng trên; vẽ **cầu đá vòm** qua sông | `018s.jpg`, `025s.jpg` |
| 32–46 | Đặt nhiều nhà sát nhau → mái tự nối, dây leo/hoa tự mọc | `032s.jpg`, `039s.jpg` |
| 46–60 | Vẽ **đường đất**, rải đồ trang trí (giỏ, thùng, chậu hoa); nhân vật nhỏ đi lại | `046s.jpg`, `053s.jpg`, `060s.jpg` |
| 67–81 | Vẽ **tường thành** theo đường kéo, có lỗ châu mai; tháp tròn tự sinh ở góc | `067s.jpg`, `074s.jpg`, `081s.jpg` |
| 88–116 | Ghép thành **lâu đài**: tháp nhọn, ban công kéo ra, đổi màu mái | `088s.jpg`–`116s.jpg` |
| 123 | Lát **đá cuội** trong sân, cổng vòm | `123s.jpg` |
| 130–144 | Chỉnh **giờ trong ngày** (vòng xoay mặt trời) → đêm có đèn cửa sổ; cờ bay trên tháp | `130s.jpg`, `137s.jpg`, `144s.jpg` |

## Tính năng cần có (MVP)
1. **Địa hình**: kéo nâng/hạ theo bậc (2–3 tầng), vách đá tự sinh ở mép; nước bao quanh đảo.
2. **Bút nhà**: click đặt, kéo để dài/rộng; mái tự nối khi các nhà chạm nhau; mũi tên ↑↓ chỉnh chiều cao (thấy ở `004s.jpg` trước khi bị che).
3. **Bút tường**: vẽ polyline → tường có châu mai; góc tự thành tháp tròn.
4. **Tháp**: tròn, mái nhọn hoặc bằng có châu mai, cao chỉnh được.
5. **Đường / cầu thang / cầu**: vẽ đường tự sinh đường đất hoặc lát đá; nối hai tầng tự thành cầu thang; qua nước tự thành cầu vòm.
6. **Trang trí tự sinh**: dây leo, hoa, cỏ cao, thùng, giỏ quanh nhà.
7. **Thời gian trong ngày**: vòng xoay chỉnh mặt trời; đêm bật đèn cửa sổ.
8. **Camera**: xoay/zoom/pan tự do, góc thấp sát đất được.
9. **Thanh công cụ đáy**: ~10 biểu tượng tròn nhỏ (nhà, tường, tháp, đường, địa hình, cây, nước, trang trí, chụp ảnh, xóa).
10. **Hoàn tác/làm lại**, chế độ chụp ảnh ẩn UI.

## Gợi ý kỹ thuật
- Web: Three.js (hoặc Godot/Unity nếu cần bản desktop).
- Hình học sinh bằng code (extrude theo spline cho tường, ghép module cho nhà/mái), không cần file mô hình ngoài cho bản đầu.
- Hiệu ứng: bóng mềm, fog nhẹ, nước có phản chiếu, cỏ instanced có gió.
