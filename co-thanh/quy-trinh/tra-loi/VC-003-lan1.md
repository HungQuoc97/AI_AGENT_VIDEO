## Đã thay đổi

- [src/scale.mjs](/Users/hungdq/Downloads/AI%20sKILL%20QA%3AQC/AI%20AGENT/co-thanh/src/scale.mjs) — Tập trung kích thước chuẩn mục 2.2, lưới 4 m, cao độ tầng và thông số camera, sương, bóng. Chọn mặt nước −0,15 m để tách khỏi mốc cao độ 0.
- `src/rules.mjs` — Bản đồ 80 × 72 ô, tương ứng 320 × 288 m. Đảo có 67,2% ô đất, viền nước, vịnh phía nam, vùng tầng 2 phía đông bắc và 40 cây theo seed cố định. `restore()` từ chối bản lưu có số ô khác.
- `src/world.js` — Camera mặc định ở 580 m, zoom 3–600 m, sương 250–900 m và vùng bóng bám tâm nhìn. Công trình tự sinh dùng tỉ lệ tạm có chú thích `// TẠM VC-003`. Cỏ và đá có trần lần lượt 4.800 và 320 instance. Cây dùng instancing theo loại.
- `src/main.js` — Dùng khóa lưu `van-canh-v2`.
- `test/scale.test.mjs` — Thêm bốn ca kiểm tra lưới, đảo, khoảng cách và bản lưu.

## Cách kiểm tra

Từ thư mục cha của `co-thanh/`, chạy:

```sh
node --test 'co-thanh/test/*.test.mjs'
node co-thanh/build.mjs
```

Trong sandbox, cả hai lệnh ban đầu báo `ERROR: SecItemCopyMatching failed -50`. Sau khi đặt `NODE_OPTIONS='--use-bundled-ca --no-use-system-ca'`, Node 24.8 vẫn trả `MODULE_NOT_FOUND` với đối số `co-thanh/test/`. Lệnh dùng glob và lệnh build cho kết quả:

```text
✔ the grid and terrain levels use metres (0.584125ms)
✔ the initial island has land, a plateau, seeded trees and a water border (4.286ms)
✔ opposite cell centres are spaced four metres per grid step (0.111292ms)
✔ restore rejects saves with a different grid size (3.020416ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 54.981125
```

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

Cần kiểm tra trên `co-thanh/dist/index.html`:

1. Mở bản đồ, xem toàn đảo ở góc mặc định và kiểm tra console. Zoom về 3 m cạnh một công trình để xem bóng, rồi ra 600 m để xem sương và mép khung hình.
2. Dựng Nhà 2 × 2, Tường chữ L và Tháp. Nâng và hạ đất, vẽ Đường qua hai cao độ để sinh cầu thang và kéo một nét thẳng qua vịnh để sinh cầu.
3. Đặt Cây và Trang trí, dùng Tẩy, thử hoàn tác và làm lại, rồi tải lại trang để kiểm tra tiến độ lưu.

## Chưa chắc / cần PO quyết

- Chưa chạy kiểm tra trong trình duyệt. Claude cần xác nhận hình ảnh, thao tác và mức ≥50 fps ở góc toàn đảo.
- Phím **V** giữ chế độ camera xoay hiện tại. `scale.mjs` có mốc mắt 1,6 m theo đặc tả. PO cần chốt vé triển khai chế độ đi bộ.