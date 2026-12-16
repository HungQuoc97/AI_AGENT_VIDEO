## Đã thay đổi

- [src/scale.mjs](/Users/hungdq/Downloads/AI%20sKILL%20QA%3AQC/AI%20AGENT/co-thanh/src/scale.mjs) — Đưa chiều cao nóc 5,5 / 8,5 / 11,5 m, kích thước tường tạm và thông số lấy toàn cảnh vào module tỉ lệ.
- [src/world.js](/Users/hungdq/Downloads/AI%20sKILL%20QA%3AQC/AI%20AGENT/co-thanh/src/world.js) — Chiều cao nhà và tháp độc lập với kích thước mặt bằng. Hiên nhà một tầng khoảng 3 m. Thân tường cao 10 m, dày 4 m, nối kín qua các ô, có răng cưa và tháp góc cao thêm 8 m. Chân vách dùng chung cạnh với nền thấp hoặc kéo xuống dưới mặt nước. Phép chiếu ở 1440 × 900 cho thấy đảo chiếm **79,7% chiều ngang**, với bờ xa nhất ở 406 m và sương bắt đầu ở 435 m tại góc mặc định.
- [test/scale.test.mjs](/Users/hungdq/Downloads/AI%20sKILL%20QA%3AQC/AI%20AGENT/co-thanh/test/scale.test.mjs) — Thêm kiểm tra chiều cao nóc cho nhà 1 × 1, 1 × 3 và 3 × 1 ở cả ba mức tầng.

## Cách kiểm tra

1. Mở `dist/index.html` ở 1440 × 900 và bấm nút đưa camera về mặc định. Kiểm tra trọn đường bờ, độ rõ của đảo, bóng khi zoom sát và sương khi zoom xa.
2. Dựng nhà 1 × 1 cạnh nhà 1 × 3 trên cùng cao độ. So chiều cao nóc ở cả ba mức tầng, rồi thử tháp độc lập.
3. Vẽ tường chữ L bốn ô. Xoay camera để kiểm tra các mối nối, răng cưa và tháp góc. Thử hoàn tác và làm lại.
4. Nâng một cụm ô từ tầng 1 lên tầng 2, cả trong đảo lẫn sát bờ. Hạ camera và kiểm tra chân vách từ nhiều phía.

Trong sandbox, cần bỏ `NODE_USE_SYSTEM_CA` cho tiến trình Node. Với Node v24.8.0, `node --test co-thanh/test/` trả `MODULE_NOT_FOUND` khi nhận đường dẫn thư mục. Lệnh dùng glob từ thư mục cha chạy đủ năm bài.

`env -u NODE_USE_SYSTEM_CA node --test 'co-thanh/test/*.test.mjs'`

```text
✔ the grid and terrain levels use metres (0.839042ms)
✔ the initial island has land, a plateau, seeded trees and a water border (4.847834ms)
✔ opposite cell centres are spaced four metres per grid step (0.112542ms)
✔ house ridge height depends on floor count and stays fixed as the footprint grows (0.096667ms)
✔ restore rejects saves with a different grid size (3.010292ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 56.682792
```

`env -u NODE_USE_SYSTEM_CA node co-thanh/build.mjs`

```text
Đã đóng gói 146 mẫu cho kho mô hình.
```

## Chưa chắc / cần PO quyết

Cần PO kiểm tra trực quan bốn lỗi trên bản build và đo FPS trong Chrome. Tỉ lệ 79,7% là kết quả phép chiếu hình học ở 1440 × 900.