# Vạn Cảnh · Đảo Thanh Khê

Mở `dist/index.html` trong Chrome, Edge hoặc Firefox có hỗ trợ WebGL 2. Bản chơi mở trực tiếp từ đĩa. Khi di chuyển bản chơi, giữ cả thư mục `dist` để `index.html` và thư mục `models` ở cạnh nhau. Tiến độ lưu bằng bộ nhớ của trình duyệt đang dùng.

- Chọn **Nhà** rồi bấm một ô hoặc kéo thành hình chữ nhật. Các ô nhà cùng cao độ, màu mái và số tầng sẽ dùng chung một mái nếu tạo thành một khối chữ nhật.
- Chọn **Kho mô hình** hoặc nhấn **0** rồi tìm theo tên hoặc nhóm. Chọn mẫu, dùng **R** để xoay rồi bấm để đặt. Cây, đá và núi có thể chỉnh cỡ ±20% nếu mẫu hỗ trợ. Các ô dưới chân mẫu phải đúng loại nền và đủ chỗ trống. Thuyền đặt trên nước. Mô hình có thể đặt cùng đường trên đất. Dùng **Tẩy** ở bất kỳ ô nào dưới chân để xóa cả mẫu.
- Chọn **Nâng đất**, **Hạ đất**, **Tường** hoặc **Đường** rồi kéo trên bản đồ. Nâng hoặc hạ đất dùng cọ 4, 8 hoặc 16 m. Giữ Shift để tạo dốc dài 8 m giữa hai tầng đất. Khi cọ phủ mép tầng có sẵn, dốc dùng hai cao độ tại mép đó. Phủ cọ lên cả hai ô để sửa dốc đã có. Đường bám theo dốc và sinh cầu thang ở vách giữa các tầng. Để sinh cầu vòm, kéo một nét thẳng qua nước, bắt đầu và kết thúc trên đất.
- Chuột phải kéo để xoay. Chuột giữa kéo để dời góc nhìn. Với các bút khác Nâng đất và Hạ đất, cũng có thể dùng Shift + kéo. Cuộn để thu phóng. Phím **V** bật chế độ camera và **P** bật chế độ ảnh.
- Ctrl/⌘ + Z hoàn tác. Ctrl/⌘ + Shift + Z làm lại. Thanh **Ánh sáng** đổi giờ, và công cụ chụp ảnh lưu ảnh PNG.

Mã nguồn nằm trong `src/`. Dựng lại bằng `node co-thanh/build.mjs` từ thư mục gốc của workspace. Bản build lấy Three.js và esbuild từ `sortie/node_modules`, lấy danh sách và nguồn từng mẫu từ `src/catalog.mjs`. Build đóng gói các mẫu vào `dist/models`. Trình duyệt chỉ đọc gói khi cần dựng một mẫu. Khi thêm mẫu hoặc thay GLB, chạy `node co-thanh/tools/do-glb.mjs` từ thư mục gốc để cập nhật số đo trước khi build.

## Phạm vi thư viện

Kho có công trình và thành lũy từ Polyfork và Sortie, bản dựng Thành Trì, máy công thành, xe ngựa, vũ khí trưng bày, cảnh quan và tàu thuyền Bạch Đằng. Ưu tiên bản GLB dành cho web khi cùng mẫu xuất hiện ở nhiều thư mục. Tên nhóm và đường dẫn nguồn của từng mẫu nằm trong `src/catalog.mjs`. Tìm **cây bộ 9** để thấy tám cây tách từ cụm gốc và một cây đa có sẵn. Các tệp GLB riêng nằm trong `assets/trees/`.

## Bàn giao chơi thử cho Claude

Thực hiện trên bản build `co-thanh/dist/index.html`. Bộ khung hình tham chiếu nằm trong `game-mau-xay-dao/frames/`.

1. Dùng bút **Nâng đất** kéo qua vài ô gần trung tâm. Vẽ đường từ tầng thấp lên tầng mới và kiểm tra cầu thang.
2. Dùng **Nhà** kéo thành hình chữ nhật 2 × 2. Dựng thêm một nhà sát cạnh và thử đổi màu mái.
3. Dùng **Đường** kéo ngang qua vịnh trước đảo, bắt đầu và kết thúc trên đất. Kiểm tra cầu vòm nối hai bờ.
4. Vẽ tường chữ L. Kiểm tra tháp tròn ở góc, sau đó hoàn tác và làm lại.
5. Chuyển ánh sáng sang 22:00. Kiểm tra đèn, xoay camera xuống thấp, rồi chụp ảnh.
6. Tải lại để kiểm tra công trình và giờ được lưu.
7. Ghi lại bước tái hiện và ảnh cho mỗi lỗi quan sát được. Nếu một bước bị chặn bởi trình duyệt, ghi rõ hiện tượng và mức độ kiểm tra thực tế.
