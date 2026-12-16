## Đã thay đổi

- `src/colors.mjs` khai báo sáu bộ màu đúng mục 3.3, năm vùng màu và thứ tự ưu tiên giữa màu sơn, bộ mẫu và Ngói son.
- `src/rules.mjs` chuyển `roof` cũ sang `preset`, giữ hình tháp tròn bằng `shape`, lọc riêng mã màu hỏng và xử lý sơn theo khối nhà, cụm nối liền hoặc mô hình kho.
- `src/world.js`, `src/world-colors.js`, `src/scale.mjs` gán màu theo vùng, giữ vân và độ sáng gốc, cập nhật vật liệu tại chỗ khi sơn tường. Các ô nhà cùng màu mái có thể nhập mái và vẫn giữ màu các vùng khác theo từng ô.
- `src/catalog.mjs` ưu tiên ánh xạ `slots` và suy ra vùng từ tên material hoặc mesh.
- `src/main.js`, `src/index.html`, `src/game.css` thêm sáu ô bộ màu, công cụ **Sơn** (`C`), năm vùng, bảng màu tự do, màu gợi ý và tô sáng ô đang rê chuột.
- `test/colors.test.mjs` bao phủ bảng màu, độ sáng HSL, chuyển bản lưu, gộp mái, sơn cụm và tô màu mô hình kho.

## Cách kiểm tra

Chạy `node --test --test-reporter=dot test/*.test.mjs` và `node build.mjs` từ `co-thanh/`. Cả hai lệnh trả mã thoát 0. Trong sandbox, tôi bỏ biến `NODE_USE_SYSTEM_CA` cho hai lệnh cục bộ và chạy build trong bản sao tạm để giữ nguyên `dist/` hiện có.

**Output test**

```text
....................
.............
```

**Output build**

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

1. Dựng Nhà, Tường và Tháp với cả sáu bộ màu. Kiểm tra vân và tông màu ở ban ngày lẫn ban đêm.
2. Dựng nhà 2 × 2 cạnh một nhà khác màu mái. Nhấn `C`, chọn **Mái** rồi bấm một ô trong khối. Cần kiểm tra cả khối đổi màu và nhà bên cạnh giữ màu. Sơn cho hai mái trùng màu, rồi kiểm tra mái nhập và màu tường từng ô vẫn đúng.
3. Vẽ vòng tường 40 ô. Shift + bấm để sơn cả vòng, Alt + bấm để hút màu. Đo độ trễ dưới 100 ms, kiểm tra 60 fps headless và lỗi console.
4. Đặt mẫu **Nhà đất nện** từ kho, sơn vùng **Gỗ** và kiểm tra vân cửa. Hoàn tác, làm lại, tải lại trang, rồi mở bản lưu cũ có tháp `roof: 'stone'` để kiểm tra màu và hình tròn.

## Chưa chắc / cần PO quyết

- Cần kiểm tra hình ảnh WebGL, màu theo từng ô dưới mái gộp, độ trễ khi sơn vòng tường và fps trên trình duyệt.
- Mô hình kho giữ màu gốc ở vùng chưa sơn. Khi hút màu ở vùng đó, bút lấy màu Ngói son của vùng tương ứng.