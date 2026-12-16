Nghiên cứu Tiny Glade cho Vạn Cảnh
Báo cáo nghiên cứu game design · Góc nhìn CTO / Product Owner · Ngày 30/11/2026

Phạm vi nghiên cứu: Phân tích Tiny Glade của Pounce Light, tập trung vào cơ chế dựng công trình, procedural generation, phản hồi tương tác, môi trường và trải nghiệm thư giãn. Các đề xuất được chuyển hóa thành kiến trúc thành trì Á Đông, có kích thước thực tế và phù hợp với nền tảng Three.js.

Nguyên tắc đánh giá nguồn:
- Ưu tiên Steam và thông tin do Pounce Light công bố.
- Dùng bài review và video gameplay để kiểm chứng hành vi thực tế.
- Phân biệt tính năng đã xác minh với tính năng chỉ được đề cập trong nguồn thứ cấp.
- Những kỹ thuật nội bộ không được nhà phát triển công bố đầy đủ sẽ được đánh dấu là suy luận kỹ thuật, không coi là thông tin chính thức.
A. Tóm tắt
1. Tiny Glade là game xây dựng tự do phát hành ngày 23/09/2024, không có chiến đấu, kinh tế hay điều kiện thắng thua.
2. Điểm mạnh nhất là Gridless Building Chemistry: người chơi vẽ hình khối đơn giản, game tự ghép thành tường, nhà, mái, cửa và các chi tiết kiến trúc.
3. Những thao tác đơn giản có thể tạo ra kết quả phức tạp: vẽ đường xuyên tường tạo cửa vòm, nâng công trình tạo cột và dầm chống đỡ.
4. Cảnh quan tự hoàn thiện bằng cây cỏ, dây leo, hoa, động vật, ánh sáng và các chi tiết trang trí theo ngữ cảnh.
5. Game tạo cảm giác dễ chịu nhờ giảm số quyết định kỹ thuật người chơi phải tự xử lý, đồng thời cho phép sửa đổi công trình liên tục.
6. Về kỹ thuật, Pounce Light có nhiều giải pháp rendering chuyên sâu. Tuy nhiên, Vạn Cảnh không cần sao chép toàn bộ pipeline đó; có thể chọn giải pháp procedural geometry, instancing, shader và LOD phù hợp với Three.js.
7. Vạn Cảnh đã có nền tảng dựng nhà, đất, tường, đường, cầu, mô hình, camera và ánh sáng. Hướng phát triển nên tập trung vào tự hoàn thiện công trình, phản hồi thao tác và tính nhất quán kiến trúc Á Đông.
8. Khuyến nghị ưu tiên P0 là biến thao tác vẽ thành một trải nghiệm có kết quả đẹp ngay, thay vì chỉ bổ sung thêm nhiều loại công trình.
Nguồn nền tảng: Steam – Tiny Glade, PC Gamer Review, Pounce Light – Steam News.
B. Danh sách tính năng Tiny Glade
Lưu ý về phiên bản: Bảng dưới đây tổng hợp tính năng có bằng chứng công khai tại thời điểm nghiên cứu, bao gồm cả những nội dung được bổ sung qua cập nhật. Không đồng nghĩa tất cả đều có mặt trong phiên bản Tiny Glade đầu tiên năm 2024.
B1. Công cụ dựng công trình
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Nhà	Dựng nhà bằng nét vẽ	Vẽ khối chữ nhật, điều chỉnh kích thước và chiều cao; game tự sinh hình học công trình.	Steam
Nhà	Nhà ghép khối	Các khối công trình có thể kết hợp thành kiến trúc phức tạp hơn.	PC Gamer
Tường	Tường đá	Vẽ tường theo đường tự do, game tự ghép chi tiết đá.	Steam
Tường	Tường gỗ	Có tường gỗ ghép ván ngang, ván dọc.	Steam News
Tường	Tường có chân đá	Kết hợp phần móng đá với phần thân gỗ.	Steam News
Tháp	Tháp tròn	Tạo khối kiến trúc tròn, có thể kết hợp với tường và nhà.	Gameplay hướng dẫn
Tháp	Điều chỉnh tháp	Có thao tác xoay, điều chỉnh hình dạng và vị trí tháp.	Gameplay cập nhật
Mái	Mái nhà tự sinh	Mái được tạo và điều chỉnh theo hình dạng công trình.	Steam
Mái	Điều chỉnh độ cao mái	Cho phép tạo hình mái thấp, mái nhô và phần mái có độ cao khác nhau.	Gameplay cập nhật
Cửa	Cửa tự sinh	Vẽ đường đi xuyên qua tường có thể tạo cửa hoặc cổng vòm.	Steam, PC Gamer
Cửa sổ	Cửa sổ tự sinh	Đặt cửa sổ lên tường; các cửa sổ gần nhau có thể tự kết hợp thành cửa sổ lớn hơn.	PC Gamer
Cửa sổ	Trang trí quanh cửa sổ	Các chi tiết trang trí được sinh theo vị trí cửa sổ, có thể xuất hiện bệ, chậu hoa và vật dụng.	PC Gamer
Cầu	Cầu và cấu trúc nâng cao	Hệ thống nâng công trình được phát triển từ nhu cầu xây cầu của người chơi.	Phỏng vấn Pounce Light
Cầu	Cầu dây	Có cầu dây với nhiều kiểu lan can và cách xử lý theo độ dốc.	Steam News
Đường	Đường đi tự do	Vẽ đường, đường lát đá theo nét kéo, không bắt buộc theo lưới ô vuông.	Steam
Hàng rào	Hàng rào gỗ	Hàng rào được sinh theo nét vẽ; có thể thay đổi vật liệu và kiểu dáng.	Steam News
Cầu thang	Cầu thang tự sinh	Sinh cầu thang theo chênh lệch cao độ và hình dạng công trình.	PC Gamer, Steam News
Trang trí	Đèn lồng	Có thể đặt đèn, treo đèn trên dây và thay đổi màu ánh sáng.	Steam News
Trang trí	Vật dụng trang trí	Có các vật thể nhỏ tự sinh hoặc được di chuyển, chỉnh sửa riêng.	Steam News

B2. Địa hình và nước
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Địa hình	Nâng đất	Kéo để nâng cao địa hình, tạo đồi và nền công trình.	Gameplay hướng dẫn
Địa hình	Hạ đất	Hạ địa hình để tạo vùng trũng, thung lũng và cảnh quan.	Gameplay hướng dẫn
Địa hình	Địa hình dốc	Công trình và cầu thang thích nghi với địa hình không bằng phẳng.	PC Gamer
Nước	Hồ và ao	Có công cụ tạo vùng nước bằng thao tác vẽ lên địa hình.	Gameplay hướng dẫn
Nước	Sông, vùng nước kéo dài	Có thể vẽ vùng nước theo nét, kết hợp địa hình để tạo cảnh quan.	Steam News
Nước	Bờ nước và mặt nước	Có xử lý chuyển tiếp giữa nước và địa hình; các bản cập nhật tiếp tục sửa lỗi rendering nước.	Steam News
Nước	Gợn nước	Nước có hiệu ứng gợn, đặc biệt khi có vịt tương tác.	Steam News

Lưu ý: Chưa xác minh được thông số độ sâu nước, độ rộng sông hoặc hệ thống mô phỏng thủy lực thực tế. Không nên coi đây là hệ thống mô phỏng dòng chảy vật lý.
B3. Chi tiết tự sinh và sinh vật
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Thực vật	Dây leo	Dây leo tự phát triển, bao phủ một phần công trình.	Steam
Thực vật	Cỏ	Cỏ được sinh trên nền đất, có mật độ và chi tiết thay đổi theo khoảng cách quan sát.	Steam News
Thực vật	Hoa	Có thể vẽ hoa lên đồng cỏ, tô chồng để tăng độ dày bụi hoa.	Steam News
Thực vật	Cây trồng đồng cỏ	Có các loại cây và thực vật dạng ngũ cốc.	Steam News
Thực vật	Cây bụi và vật trang trí	Có hệ thống vật dụng nhỏ, cây cỏ và chi tiết trang trí theo ngữ cảnh.	Steam News
Động vật	Cừu	Cừu đi lại trong khu vực xây dựng, có thể tương tác.	Steam
Động vật	Vịt	Vịt xuất hiện trong hệ sinh thái cảnh quan nước.	Steam News
Động vật	Chim	Chim có thể đậu trên cừu hoặc xuất hiện ở những chi tiết cảnh quan.	PC Gamer
Sinh vật	Đom đóm	Xuất hiện và phát sáng vào ban đêm.	Steam
Tương tác	Vuốt ve động vật	Người chơi có thể tương tác với cừu; hành vi của chúng thay đổi theo tương tác.	Destructoid

Về con người: Chưa xác minh được hệ thống NPC người dân có hoạt động tự do trong gameplay gốc. Không nên đưa người dân đi lại, sinh hoạt vào danh sách tính năng đã có của Tiny Glade.
B4. Màu sắc và tùy biến
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Màu sắc	Bộ màu công trình	Có nhiều bảng màu cho công trình, tạo phong cách tổng thể khác nhau.	PC Gamer
Vật liệu	Đá và gỗ	Có thể chuyển đổi vật liệu giữa các kiểu công trình tương ứng.	Steam News
Màu sắc	Tùy chỉnh màu từng thành phần	Có thể thay đổi màu các bộ phận công trình, hàng rào, cầu thang, cửa sổ.	Steam News
Sao chép kiểu	Style Picker	Sao chép phong cách từ công trình này sang công trình khác.	Steam News
Trang trí	Tùy chỉnh vật dụng	Một số vật dụng nhỏ có thể được lựa chọn và di chuyển riêng.	Steam News

B5. Ánh sáng, thời gian và thời tiết
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Ánh sáng	Điều chỉnh giờ	Thay đổi thời gian trong ngày, điều chỉnh vị trí ánh sáng mặt trời.	PC Gamer
Ánh sáng	Chu kỳ ngày đêm	Có thể điều chỉnh thời gian hoặc để thời gian trôi tự nhiên.	PC Gamer
Ánh sáng	Đèn tự phát sáng	Đèn lồng và đèn trang trí phát sáng vào ban đêm.	Destructoid
Ánh sáng	Bóng đổ	Bóng đổ thay đổi theo góc chiếu sáng và camera.	Hội thảo kỹ thuật GPC 2024
Thời tiết	Sương mù	Điều chỉnh mật độ, chiều cao và mức độ sương bám mặt đất.	Steam News
Mùa	Các chủ đề mùa	Có năm chủ đề mùa khác nhau, ảnh hưởng đến phong cách cảnh quan và âm nhạc.	PC Gamer
Mùa	Tuyết	Có điều khiển tuyết trong môi trường mùa đông.	Steam News

B6. Camera và chế độ chụp ảnh
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Camera	Camera tự do	Xoay, di chuyển và zoom quanh công trình.	Gameplay hướng dẫn
Camera	Camera góc nhìn thứ nhất	Cho phép đi vào không gian công trình và quan sát ở tầm mắt người chơi.	Steam, PC Gamer
Camera	Góc nhìn toàn cảnh	Có thể chuyển đổi góc quan sát giữa góc nhìn toàn cảnh và góc nhìn tự do.	Hướng dẫn gameplay
Chụp ảnh	Photo Mode	Có chế độ chụp ảnh chuyên dụng.	Gameplay hướng dẫn
Chụp ảnh	Điều chỉnh độ sâu trường ảnh	Tạo hiệu ứng lấy nét, làm mờ hậu cảnh.	Hội thảo kỹ thuật GPC 2024
Chụp ảnh	Bộ lọc hình ảnh	Có các bộ lọc màu và hiệu ứng hình ảnh.	Hướng dẫn gameplay
Chụp ảnh	Điều chỉnh ánh sáng	Có thể thay đổi góc mặt trời để tìm bố cục và ánh sáng đẹp.	PC Gamer

B7. Giao diện và phản hồi thao tác
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Giao diện	Toolbar công cụ	Chia các công cụ theo nhóm xây dựng, tùy chỉnh và cảnh quan.	Gameplay hướng dẫn
Giao diện	Gợi ý phím tắt	Hiển thị gợi ý điều khiển theo công cụ đang sử dụng.	Steam News
Thao tác	Snap và tắt Snap	Có hỗ trợ snapping; người chơi có thể tắt snapping tạm thời.	Steam News
Thao tác	Xóa nhanh	Có thể tạm chuyển sang thao tác xóa khi đang sử dụng công cụ vẽ.	Steam News
Thao tác	Chọn nhiều đối tượng	Có thể nhóm nhiều công trình để di chuyển, xoay và nâng hạ cùng lúc.	Steam News
Thao tác	Âm thanh tương tác	Có âm thanh riêng khi thao tác với các vật liệu và vật dụng khác nhau.	Steam News
Thao tác	Tự thích nghi hình học	Các chi tiết được tái cấu trúc khi công trình thay đổi.	Steam

Rung phản hồi (haptic): Chưa xác minh được Tiny Glade có hệ thống rung riêng dành cho thao tác chuột hoặc tay cầm. Không đưa vào danh sách tính năng đã xác nhận.
B8. Lưu, chia sẻ và chế độ chơi
Nhóm	Tính năng	Mô tả ngắn	Nguồn (link)
Chế độ chơi	Sandbox	Không có mục tiêu bắt buộc, kinh tế, chiến đấu hay điều kiện thất bại.	Steam
Lưu trữ	Lưu công trình	Có thể lưu và tải lại các cảnh đã xây dựng.	Steam News
Lưu trữ	Tự động lưu	Nhà phát triển mô tả hệ thống lưu nền liên tục, không yêu cầu người chơi tự lưu thủ công.	Steam News
Lưu trữ	Steam Cloud	Hỗ trợ lưu trữ qua Steam Cloud.	Steam
Chia sẻ	Chia sẻ ảnh	Người chơi có thể tạo ảnh công trình để chia sẻ cộng đồng.	PC Gamer
Cộng đồng	Steam Workshop	Hỗ trợ chia sẻ mod và vật dụng tùy chỉnh.	Steam News
Chế độ chơi	Chơi đơn	Trò chơi hỗ trợ Single-player.	Steam
Cộng đồng	Chủ đề xây dựng	Có các chủ đề gợi ý để người chơi sáng tạo và chia sẻ tác phẩm.	PC Gamer

Kết luận B: Tiny Glade không mạnh vì có hàng trăm công cụ riêng lẻ. Điểm khác biệt nằm ở khả năng kết hợp công cụ và quy tắc tự sinh. Một công cụ có thể tạo ra nhiều kết quả tùy theo vị trí, hình dạng, vật liệu và các đối tượng xung quanh.

C. Nguyên tắc thiết kế rút ra
Đây là phần quan trọng nhất khi chuyển hóa Tiny Glade thành trải nghiệm Vạn Cảnh. Không nên sao chép cách dựng nhà châu Âu, mà nên học cách game giảm thao tác và tự hoàn thiện kết quả.
1. Một thao tác, nhiều kết quả có ích
Người chơi chỉ cần kéo một đường qua tường, hệ thống tự nhận biết vị trí giao nhau để tạo cửa.

Áp dụng Vạn Cảnh:
- Vẽ đường xuyên qua tường thành: tự tạo cổng đi qua.
- Vẽ đường lên thành: tự sinh đường dốc hoặc cầu thang.
- Vẽ đường qua hào: tự tạo cầu phù hợp với khoảng cách.
- Đặt công trình sát tường: tự kiểm tra và xử lý điểm giao nhau.
Không bắt người chơi phải tự tạo từng bộ phận nhỏ.
2. Hình học phải có quy tắc kiến trúc
Không sinh hình học ngẫu nhiên hoàn toàn. Mỗi công trình cần một bộ quy tắc kiến trúc.

Ví dụ với lầu gác Á Đông:
- Mái có đầu đao cong.
- Cột đỡ nằm dưới xà.
- Mái phải có độ vươn.
- Lan can nằm ở mép sàn.
- Cửa sổ phải nằm trong khoảng hợp lý giữa hai cột.
Kết quả luôn phải trông như một công trình có thể tồn tại ngoài đời.
3. Snap thông minh, không ép buộc
Snap giúp người chơi tạo bố cục ngay ngắn, nhưng không nên khiến họ cảm thấy bị giới hạn.

Đề xuất:
- Snap theo ô 4 m cho các công trình lớn.
- Snap theo trục tường cho cửa, cổng và cột.
- Snap theo cao độ địa hình.
- Có chế độ tắt Snap để chỉnh sửa chi tiết.
- Khi gần điểm giao nhau, tự đề xuất điểm kết nối.
4. Làm mịn nét vẽ
Đường kéo chuột thường không đều. Nếu lấy trực tiếp từng điểm chuột để dựng hình học, kết quả sẽ bị gãy khúc và thiếu tự nhiên.

Đề xuất:
- Lọc nhiễu điểm đầu vào.
- Nội suy đường cong.
- Làm mượt góc chuyển tiếp.
- Tự loại bỏ đoạn quá ngắn.
- Giữ nguyên ý định tổng thể của nét vẽ.
Không làm mượt đến mức thay đổi hình dạng mà người chơi mong muốn.
5. Hệ thống tự sửa lỗi hình học
Khi người chơi thay đổi một thành phần, các thành phần liên quan phải được tính toán lại.

Ví dụ:
- Nâng tầng nhà: cột đỡ tự kéo dài.
- Hạ nền: chân cột tự điều chỉnh.
- Tường gặp đường: xử lý điểm giao.
- Mái gặp tường: tự đóng các mặt hở.
- Cầu nối hai bờ: tự điều chỉnh độ cao hai đầu cầu.
Không để công trình xuất hiện các khe hở hoặc bộ phận lơ lửng vô lý.
6. Tự sinh chi tiết theo ngữ cảnh
Không sinh hoa, cây, đèn và vật dụng một cách ngẫu nhiên không có ý nghĩa.

Ví dụ:
- Cửa sổ: có thể xuất hiện song cửa, bậu cửa.
- Mái: có ngói, diềm mái và đầu đao.
- Chân tường: có đá tảng.
- Bờ nước: có lau sậy, đá và cỏ.
- Cổng thành: có đèn lồng, cờ và biển hiệu.
Mỗi loại kiến trúc có bộ chi tiết riêng.
7. Kết quả đẹp ngay từ lần đầu
Đây là nguyên tắc quan trọng nhất.

Người chơi không cần hiểu cấu trúc kỹ thuật của mái, cột, xà hay kết cấu cầu. Game tự chọn cấu hình hợp lý.

Ví dụ: kéo một hình chữ nhật 12 × 8 m, hệ thống có thể tự sinh:
- Nền công trình.
- Hệ cột.
- Khung xà.
- Mái.
- Các chi tiết trang trí phù hợp.
Người chơi chỉ cần điều chỉnh thêm nếu muốn.
8. Phản hồi tức thời và có cảm giác vật lý
Thao tác phải được phản hồi ngay:
- Đang kéo: hiển thị hình xem trước.
- Thả chuột: công trình hoàn thiện.
- Dựng công trình: hiệu ứng mọc lên.
- Di chuyển vật thể: có hiệu ứng và âm thanh phù hợp.
- Xóa công trình: biến mất nhẹ nhàng, không đột ngột.
Tránh hiệu ứng quá mạnh làm mất chất thư giãn.
9. Sửa đổi không gây sợ hãi
Người chơi cần cảm thấy có thể thử nghiệm.

Đề xuất:
- Undo/Redo.
- Xóa nhanh.
- Di chuyển nhóm.
- Sao chép phong cách.
- Thay đổi vật liệu mà không phá hình học.
- Không phạt khi xây dựng sai.
10. Môi trường phải sống nhưng không gây áp lực
Một hòn đảo đẹp không chỉ có kiến trúc.

Có thể thêm:
- Chim bay qua thành.
- Gà, vịt đi quanh sân.
- Cá bơi dưới hào.
- Cỏ lay theo gió.
- Cờ bay.
- Đèn lồng sáng khi trời tối.
Các chuyển động nên nhẹ, tự nhiên, không cần tạo nhiệm vụ cho người chơi.
11. Camera là một phần của trải nghiệm sáng tạo
Camera không đơn thuần để quan sát.

Cần phục vụ ba mục đích:
- Xây dựng: nhìn rõ toàn bộ bố cục.
- Khám phá: đi bộ ở tầm mắt người.
- Thưởng thức: tạo ảnh kiến trúc đẹp.
Các góc nhìn cần chuyển đổi mượt mà.
12. Giới hạn hợp lý tốt hơn quá nhiều tùy chọn
PC Gamer nhận xét bộ công cụ Tiny Glade khá gọn và có những giới hạn nhất định. Đây cũng là một lưu ý quan trọng: tự do không có nghĩa là phải cung cấp vô hạn thông số.

PC Gamer – Tiny Glade Review

Nguyên tắc áp dụng: Mỗi công cụ nên có ít thao tác nhất để tạo ra kết quả tốt. Các tùy chỉnh nâng cao chỉ xuất hiện khi người chơi thực sự cần.

D. Kỹ thuật và khả năng làm bằng Three.js
D1. Phân tích kỹ thuật
Pounce Light sử dụng engine riêng dựa trên Rust và Bevy, không phải Three.js. Những thông tin về rendering dưới đây được tổng hợp từ bài trình bày của Tomasz Stachowiak tại Graphics Programming Conference 2024.

Nguồn chính: Rendering Tiny Glades With Entirely Too Much Ray Marching – GPC 2024.
Kỹ thuật	Tiny Glade làm gì	Cách làm trên web	Độ khó
Procedural geometry	Tạo hình học công trình từ các nét vẽ và quy tắc kết hợp.	Dùng BufferGeometry, tính toán vertex/index theo đường vẽ và tham số công trình.	Cao
Wall generation	Sinh tường với các chi tiết đá, gạch và phần giao nhau.	Chia đường thành các đoạn, dựng mesh theo tiết diện, bổ sung module kiến trúc.	Cao
Building adaptation	Công trình tự thích nghi khi nâng cao, thay đổi kích thước hoặc giao nhau.	Xây dựng hệ thống dependency giữa các đối tượng, tính lại mesh liên quan.	Cao
Procedural windows	Tạo cửa sổ và xử lý các vùng giao với tường.	Dùng CSG hoặc polygon clipping để tạo lỗ, khung và chi tiết cửa.	Cao
Roof generation	Mái thích nghi với hình dạng công trình.	Tạo mái bằng polygon triangulation, extrusion, spline và các module mái.	Cao
Terrain deformation	Nâng hạ địa hình.	Heightmap hoặc lưới địa hình có thể cập nhật vertex theo vùng tác động.	Vừa
Vegetation	Cỏ và thực vật có mật độ cao, thay đổi chi tiết theo khoảng cách.	InstancedMesh, GPU instancing, shader và LOD.	Cao
GPU-driven rendering	Giảm chi phí xử lý và vẽ lượng lớn đối tượng.	Instancing, frustum culling, batching; WebGPU compute nếu hỗ trợ.	Cao
Water rendering	Nước có phản xạ, khúc xạ và gợn sóng.	ShaderMaterial, Fresnel, normal map, reflection render target.	Cao
Global illumination	Tính ánh sáng gián tiếp để tạo chiều sâu.	Environment maps, baked lightmaps, probe hoặc giải pháp GI đơn giản.	Cao
Shadow rendering	Bóng đổ ổn định khi thay đổi vị trí mặt trời và camera.	DirectionalLight, shadow map, cascaded shadow maps hoặc VSM.	Cao
Contact shadows	Tạo bóng tiếp xúc giữa vật thể và mặt đất.	Screen-space contact shadow hoặc bổ sung ambient occlusion.	Cao
Fog / Volumetrics	Sương mù có chiều cao, mật độ và tương tác với đèn.	Fog shader, depth-based fog, volumetric ray marching hoặc froxel approximation.	Cao
Depth of Field	Tạo vùng nét và vùng mờ trong ảnh.	EffectComposer và depth-of-field postprocessing.	Vừa
Color grading	Tạo phong cách màu nhất quán.	Tone mapping, color grading shader và LUT.	Vừa
LOD	Giảm độ phức tạp hình học ở xa.	Thay đổi mesh, shader detail, vật liệu và mật độ instancing theo camera.	Cao
Procedural animation	Cỏ, cây, cờ và vật dụng có chuyển động tự nhiên.	Shader vertex animation, sine wave và animation theo thời gian.	Vừa

D2. Giải thích các kỹ thuật quan trọng
1. Sinh hình học công trình

Một điểm đáng chú ý từ phỏng vấn Pounce Light: Tiny Glade bắt đầu từ một dự án thử nghiệm sinh tường theo thủ tục, sau đó mới phát triển thành game.

Nhà phát triển cũng cho biết những tính năng tưởng đơn giản như đặt cửa riêng lẻ có thể gây ảnh hưởng lớn đến toàn bộ hệ thống procedural bên dưới.

80 Level – Interview with Pounce Light

Đối với Vạn Cảnh, nên xây dựng theo hướng:
- Dữ liệu công trình độc lập với mesh.
- Mỗi công trình có thông số kích thước, vật liệu và cao độ.
- Mesh được tạo từ dữ liệu đó.
- Khi dữ liệu thay đổi, chỉ tính lại những thành phần liên quan.
Ví dụ dữ liệu một đoạn tường thành:
Thuộc tính	Giá trị mẫu
Chiều dài	24 m
Chiều cao	10 m
Bề rộng chân	12 m
Vật liệu	Gạch
Cao độ nền	0 m
Loại đỉnh	Nữ tường

Đây là ví dụ minh họa theo quy chuẩn Vạn Cảnh, không phải thông số của Tiny Glade.

2. Sinh tường và chi tiết kiến trúc

Đề xuất pipeline:

Nét vẽ của người chơi
        |
        v
Lọc và làm mượt tọa độ
        |
        v
Tạo đường tim công trình
        |
        v
Tính chiều dài, hướng và điểm giao
        |
        v
Áp dụng quy tắc kiến trúc
        |
        v
Sinh mesh thân tường
        |
        v
Sinh chi tiết gạch, đá, đỉnh tường
        |
        v
Kiểm tra khe hở và va chạm
        |
        v
Cập nhật công trình lên scene



Với kiến trúc Á Đông, nên chia mesh thành các thành phần:
- Chân tường.
- Thân tường.
- Đỉnh tường.
- Nữ tường.
- Mái che.
- Cột và xà.
- Chi tiết trang trí.
Không nên tạo mỗi đoạn tường thành một khối hộp độc lập vì sẽ xuất hiện đường nối và khe hở khi ghép.

3. Ánh sáng và bóng

Trong buổi trình bày GPC 2024, Pounce Light đề cập:
- GPU-driven culling.
- Shadow PCSS và lọc temporal.
- Global illumination bằng cấu trúc BVH và spherical harmonics.
- Screen-space effects.
Đây là các kỹ thuật chuyên sâu, không cần triển khai nguyên bản cho Vạn Cảnh.

Đề xuất cho Three.js:
- Một DirectionalLight đại diện mặt trời.
- Shadow map với phạm vi phù hợp.
- AmbientLight hoặc HemisphereLight.
- Baked lighting cho công trình tĩnh nếu cần.
- SSAO hoặc contact shadow nhẹ.
- Đèn PointLight/SpotLight cho đuốc và đèn lồng.
4. Cỏ và thực vật

Pounce Light cho biết hệ thống cỏ được phát triển lại vì giải pháp cũ không mở rộng tốt khi muốn tăng quy mô cảnh quan. Họ mô tả hệ thống mới lấy cảm hứng từ Nanite Foliage.

Steam – Wood, Flowers, Workshop & more

Vạn Cảnh có thể làm bằng:
- InstancedMesh cho cỏ và cây nhỏ.
- Shader tạo chuyển động gió.
- LOD theo khoảng cách.
- Giới hạn số lượng thực vật hiển thị.
- Tự sinh theo vùng thay vì toàn bộ bản đồ.
5. Nước

Bài trình bày kỹ thuật của Pounce Light mô tả phản xạ nước bằng Screen Space Reflections kết hợp ray tracing ở độ phân giải thấp hơn.

Vạn Cảnh không cần kỹ thuật phức tạp này.

Có thể dùng:
- Mặt nước dạng Plane hoặc mesh theo hình hồ.
- Shader tạo sóng.
- Fresnel để thay đổi độ phản chiếu theo góc nhìn.
- Normal map chuyển động.
- Reflection render target ở độ phân giải thấp.
Riêng hào nước sâu 3 m trong Vạn Cảnh, cần có thêm mặt nước, thành hào và đáy hào để nhìn rõ độ sâu thực tế.
D3. Đánh giá khả năng thực hiện trên trình duyệt

Khả thi
 Three.js có thể thực hiện được phần lớn hiệu ứng và hệ thống hình học cần thiết.
Tuy nhiên, cần phân biệt:
Nhóm	Khả năng
Sinh nhà, tường, mái, cổng	Làm được bằng CPU và BufferGeometry
Địa hình	Làm được bằng heightmap hoặc mesh
Cỏ, cây, hoa	Làm được bằng InstancedMesh và shader
Nước	Làm được bằng shader
Ánh sáng ngày đêm	Làm được bằng thay đổi hướng và cường độ đèn
Bóng đổ	Làm được nhưng cần tối ưu
Global illumination thời gian thực	Khó, không nên là mục tiêu v2
GPU-driven rendering phức tạp	Có thể tiếp cận bằng WebGPU nhưng cần cân nhắc tương thích
Ảnh chụp chất lượng cao	Làm được bằng render target và postprocessing

Khuyến nghị kỹ thuật:

Với mục tiêu ≥ 50 FPS trên MacBook M1, Vạn Cảnh nên ưu tiên theo thứ tự:
1. Procedural geometry.
2. Instancing và batching.
3. Frustum culling.
4. LOD.
5. Shadow optimization.
6. Shader cho nước, cỏ, cờ và hiệu ứng nhẹ.
7. Postprocessing ở mức vừa phải.
Không nên đưa real-time ray tracing hoặc global illumination phức tạp vào P0.

E. Đối chiếu với Vạn Cảnh
E1. Bảng đối chiếu hiện trạng
Quy ước:
- Đã có
  : README xác nhận đang có trong bản hiện tại.
- Một phần
  : Đã có nền tảng hoặc có trong yêu cầu v2 nhưng chưa thể xác nhận đã hoàn thành.
- Chưa có
  : Chưa được đề cập trong README hoặc yêu cầu hiện tại.
Quan trọng: YEU-CAU-v2 là tài liệu đã chốt nhưng đang chờ code. Vì vậy, tính năng có trong tài liệu này không được tính là đã triển khai.
Tính năng	Trạng thái	Ghi chú
Dựng nhà	Đã có	Chọn ô hoặc kéo hình chữ nhật, nhà cùng cao độ và màu mái có thể ghép thành khối chung.
Dựng tường	Đã có	Có công cụ Tường; v2 bổ sung tường thành theo đường gấp khúc.
Tường thành có kích thước thật	Một phần	V2 đã xác định chiều cao và độ dày cho tường gạch, đất nện.
Nữ tường	Một phần	Có trong thiết kế v2, chưa xác nhận đã code.
Tháp góc	Một phần	V2 yêu cầu tự sinh tháp góc.
Mã diện	Một phần	V2 quy định khoảng cách 60–80 m.
Cổng thành	Một phần	V2 đã có đặc tả cổng 5 × 6,5 m, thành lâu và ủng thành.
Hào nước	Một phần	V2 đã quy định rộng 20 m, sâu 3 m.
Nâng đất	Đã có	Có công cụ Nâng đất.
Hạ đất	Đã có	Có công cụ Hạ đất.
Sông và hồ	Chưa có	V2 có hào nước nhưng chưa đủ thông tin để xác nhận hệ thống sông, hồ tự do.
Đường	Đã có	Có công cụ Đường, kết nối cao độ có thể tạo cầu thang.
Cầu vòm	Đã có	Vẽ nét thẳng qua nước, hai đầu bắt đầu và kết thúc trên đất.
Cầu đá đúng kích thước	Một phần	V2 đã quy định nhịp cầu 6–10 m.
Cầu thang tự tính	Một phần	Hiện có cầu thang khi nối hai tầng; v2 quy định kích thước bậc cụ thể.
Cột, xà tự sinh	Chưa có	Chưa thấy mô tả hệ thống tự sinh kết cấu đỡ nhà.
Mái Á Đông	Một phần	Có hệ thống mái nhà, nhưng chưa xác nhận mái cong, đầu đao và cấu trúc mái nhiều tầng.
Cửa, cửa sổ tự sinh	Chưa có	Chưa thấy công cụ hoặc quy tắc tự sinh trong README và v2.
Lan can, ban công	Chưa có	Chưa có công cụ chuyên biệt.
Sơn công trình	Một phần	V2 quy định 5 vùng màu và công cụ Sơn phím C.
Bộ màu mẫu	Một phần	Đã có 6 bộ màu trong v2.
Sao chép màu	Một phần	Có Shift sơn cả khối và Alt hút màu; chưa xác nhận sao chép toàn bộ phong cách.
Mô hình GLB	Đã có	Có catalog, xoay R, chọn cỡ, đặt mô hình.
Kích thước mô hình thực	Một phần	V2 yêu cầu catalog có kích thước thật và scale đồng đều.
Cây cỏ, dây leo	Một phần	V2 đã quy định trang trí tự sinh, chưa xác nhận phạm vi và mật độ thực vật.
Hoa, vò, thùng	Một phần	Được ghi trong yêu cầu v2.
Động vật	Chưa có	Chưa có hệ thống gà, vịt, trâu hoặc sinh vật tương tác.
Cờ bay	Một phần	V2 đã yêu cầu cờ bay.
Đèn ban đêm	Một phần	V2 yêu cầu đèn và đuốc ban đêm.
Chu kỳ ngày đêm	Một phần	Hiện có thanh Ánh sáng đổi giờ; chưa xác nhận chu kỳ tự động.
Sương mù, thời tiết	Chưa có	Chưa được đề cập.
Camera tự do	Đã có	Chuột phải xoay, Shift kéo để di chuyển, cuộn để zoom.
Camera đi bộ	Một phần	Có phím V bật chế độ camera; v2 xác định tầm mắt 1,6 m.
Photo Mode	Đã có	Có phím P và lưu ảnh PNG.
Hiệu ứng dựng công trình	Một phần	V2 yêu cầu hiệu ứng mọc lên.
Xem trước kích thước	Một phần	V2 yêu cầu xem trước kèm kích thước thật.
Undo/Redo	Đã có	Ctrl/Command + Z và Ctrl/Command + Shift + Z.
Gợi ý thao tác	Chưa có	README chưa đề cập hướng dẫn theo công cụ.
Âm thanh tương tác	Chưa có	Chưa được đề cập.
Lưu tiến độ	Đã có	Lưu bằng bộ nhớ trình duyệt đang sử dụng.
Chia sẻ công trình	Chưa có	Có xuất ảnh PNG, chưa thấy chia sẻ dữ liệu công trình.
Nhóm và di chuyển nhiều công trình	Chưa có	Chưa có trong README hoặc v2.

E2. Nhận xét về khoảng cách với Tiny Glade
1. Vạn Cảnh có nền tảng xây dựng tốt

Đã có những thao tác cốt lõi: nhà, đất, tường, đường, cầu, mô hình, camera và lưu tiến độ.

2. Vạn Cảnh đang thiếu lớp tự hoàn thiện kiến trúc

Đây là khoảng cách lớn nhất: tự sinh cửa, cửa sổ, cột, xà, mái, chi tiết giao nhau và vật dụng theo ngữ cảnh.

3. Vạn Cảnh cần nâng cấp trải nghiệm thao tác

Cần có preview, snap thông minh, làm mượt nét vẽ, phản hồi âm thanh và hiệu ứng khi dựng.

4. Vạn Cảnh có lợi thế về tính chân thực

Việc quy định kích thước thật, độ dày tường thành, kích thước cầu thang và cao độ địa hình giúp Vạn Cảnh có hướng phát triển khác biệt.

Đánh giá: Không nên biến Vạn Cảnh thành bản sao Tiny Glade với giao diện và công cụ tương tự. Nên lấy triết lý vẽ đơn giản – tự hoàn thiện – kết quả đẹp làm nền tảng, sau đó triển khai hệ quy tắc kiến trúc Á Đông.

F. Đề xuất tính năng cho Vạn Cảnh
Có 25 đề xuất, chia thành P0, P1 và P2.
- P0: Làm ngay trong v2, ưu tiên trải nghiệm dựng và chất lượng hình ảnh.
- P1: Phát triển ở v3, bổ sung chiều sâu sáng tạo.
- P2: Để sau, tập trung mở rộng hệ sinh thái và trải nghiệm thưởng thức.
F1. Nhóm công cụ dựng
Mã	Tính năng (bản Á Đông, tỉ lệ thật)	Lấy cảm hứng từ	Giá trị cho người chơi	Độ khó	Ưu tiên
F01	Tường thành tự hoàn thiện: thân tường, chân đá, mặt đỉnh, nữ tường và gạch xây tự sinh theo đường vẽ.	Procedural Wall	Không cần dựng từng lớp tường.	Cao	P0
F02	Cổng thành tự sinh: đường đi xuyên tường tạo cổng vòm, khung cổng và cánh cổng gỗ.	Path + Wall	Dựng cổng nhanh, đúng kiến trúc.	Cao	P0
F03	Mái lầu cong: tự sinh mái ngói, bờ nóc, đầu đao và diềm mái.	Procedural Roof	Tạo công trình Á Đông đặc trưng.	Cao	P0
F04	Cột và xà tự động: khi nâng sàn lầu, game tự sinh cột, xà ngang và chân đá.	Building Adaptation	Công trình có cảm giác kết cấu hợp lý.	Cao	P0
F05	Cửa và cửa sổ tự sinh: vẽ đường xuyên tường tạo cửa; đặt điểm trên tường để tạo cửa sổ song gỗ.	Procedural Windows	Công trình không còn là các khối hộp trống.	Cao	P0
F06	Lan can gỗ và hành lang: kéo theo mép sàn để tạo lan can, cột và tay vịn.	Fence / Balcony	Tăng tính chi tiết cho lầu gác.	Vừa	P1
F07	Tháp canh nhiều tầng: vẽ vị trí và đường kính, tự sinh thân tháp, mái cong và hệ cột.	Tower Generation	Tạo thành trì có chiều sâu kiến trúc.	Cao	P1
F08	Hành lang có mái: nối hai lầu hoặc hai công trình bằng hành lang có cột và mái ngói.	Building Combination	Tạo bố cục cung điện, chùa và thành nội.	Cao	P1
F09	Cầu gỗ qua hào: tự tính chiều dài, mặt cầu, lan can và hệ dầm đỡ theo hai điểm đầu cuối.	Bridge Generation	Bổ sung kiểu cầu khác cầu đá vòm.	Cao	P1

F2. Địa hình và cảnh quan
Mã	Tính năng (bản Á Đông, tỉ lệ thật)	Lấy cảm hứng từ	Giá trị cho người chơi	Độ khó	Ưu tiên
F10	Địa hình chuyển tiếp mượt: khi nâng/hạ đất, tự làm mượt vùng tiếp giáp, tránh vách đất sắc bất thường.	Terrain Adaptation	Cảnh quan tự nhiên hơn.	Vừa	P0
F11	Sông và hồ tự do: vẽ đường nước hoặc vùng hồ, tự sinh bờ đất, đáy và bề mặt nước.	Water Painting	Tạo phong cảnh đảo đa dạng.	Cao	P1
F12	Bờ hào thành: tự sinh bậc đá, bờ kè và mép nước theo hào 20 m.	Terrain + Water	Hào nước hòa hợp với thành trì.	Cao	P1
F13	Cầu đá vòm tự thích nghi: điều chỉnh chiều cao vòm và kết cấu theo khoảng cách hai bờ.	Bridge Generation	Tạo cầu đúng tỷ lệ và đẹp ngay.	Cao	P0
F14	Đường lát đá cổ: vẽ đường tự do, tự sinh đá lát, bó vỉa và mép đường.	Path Generation	Đường có chất liệu và chiều sâu.	Vừa	P0

F3. Chi tiết tự sinh và sinh vật
Mã	Tính năng (bản Á Đông, tỉ lệ thật)	Lấy cảm hứng từ	Giá trị cho người chơi	Độ khó	Ưu tiên
F15	Trang trí tự sinh theo kiến trúc: lồng đèn, biển hiệu, chậu cây, chum nước, vò và thùng.	Contextual Clutter	Công trình có sức sống mà không phải đặt từng vật.	Vừa	P0
F16	Thực vật Á Đông: tre, trúc, sen, lau sậy, hoa súng và cây cổ thụ.	Procedural Vegetation	Cảnh quan có bản sắc riêng.	Vừa	P1
F17	Hệ sinh vật: gà, vịt, trâu và cá bơi trong hồ, hào nước.	Ambient Animals	Tạo cảm giác đảo có sự sống.	Cao	P1
F18	Chim và côn trùng: chim bay, đậu trên mái, đom đóm phát sáng ban đêm.	Ambient Wildlife	Tăng cảm giác thư giãn.	Vừa	P1

F4. Màu sắc và tùy biến
Mã	Tính năng (bản Á Đông, tỉ lệ thật)	Lấy cảm hứng từ	Giá trị cho người chơi	Độ khó	Ưu tiên
F19	Bộ phong cách kiến trúc: Bắc Bộ, Hoàng cung, Thành gạch, Thành đất nện, Chùa cổ và Làng ven sông.	Style Presets	Dễ tạo phong cách đồng nhất.	Vừa	P0
F20	Sao chép phong cách công trình: sao chép vật liệu, màu mái, thân tường, gỗ, đá và trang trí.	Style Picker	Tiết kiệm thời gian tùy chỉnh.	Thấp	P1

F5. Ánh sáng, camera và trải nghiệm
Mã	Tính năng (bản Á Đông, tỉ lệ thật)	Lấy cảm hứng từ	Giá trị cho người chơi	Độ khó	Ưu tiên
F21	Ánh sáng ngày đêm: mặt trời thay đổi hướng, đèn lồng và đuốc tự bật vào ban đêm.	Time of Day	Tạo không khí theo thời điểm.	Vừa	P0
F22	Sương mù và mưa nhẹ: điều chỉnh độ dày sương, mưa và bề mặt ướt.	Weather / Fog	Tạo không gian có chiều sâu.	Cao	P2
F23	Camera đi bộ: di chuyển ở tầm mắt 1,6 m, đi qua cổng, hành lang và cầu.	First-person Camera	Trải nghiệm công trình từ bên trong.	Vừa	P1
F24	Photo Mode nâng cao: điều chỉnh góc máy, tiêu cự, độ sâu trường ảnh, thời gian và ánh sáng.	Photo Mode	Khuyến khích sáng tạo và chia sẻ.	Vừa	P1
F25	Phản hồi thao tác: âm thanh gỗ, đá, gạch, hiệu ứng mọc công trình, bụi nhẹ khi xây dựng.	Interaction Feedback	Tăng cảm giác hoàn thiện và thỏa mãn.	Vừa	P0

F6. Thứ tự ưu tiên tổng thể
P0 – Làm ngay trong v2
10 tính năng

F01, F02, F03, F04, F05, F10, F13, F14, F15, F19, F21, F25.

Danh sách thực tế gồm 12 tính năng. Các tính năng này cần được đánh giá và chia nhỏ thành task kỹ thuật.

P1 – v3
11 tính năng

F06, F07, F08, F09, F11, F12, F16, F17, F18, F20, F23, F24.

P2 – Để sau
1 tính năng

F22.

Lưu ý: Tổng cộng 25 mã F01–F25. Số lượng trong từng nhóm cần được tính theo mã duy nhất khi lập backlog; P0 ở trên có 12 mã, P1 có 12 mã và P2 có 1 mã.

G. Đặc tả 5 tính năng P0 quan trọng nhất
Phần này viết theo hướng có thể chuyển thành task kỹ thuật và tiêu chí nghiệm thu.
G1. F01 – Hệ thống tường thành tự hoàn thiện






















13











Mục tiêu

Người chơi chỉ cần vẽ một đường thành. Game tự sinh thân tường, chân tường, đỉnh tường, nữ tường và chi tiết gạch đá.

1. Thao tác của người chơi
- Chọn công cụ Tường thành.
- Chọn vật liệu: gạch hoặc đất nện.
- Kéo chuột để vẽ đường thành.
- Có thể vẽ đường gấp khúc.
- Điều chỉnh chiều dài, góc và cao độ.
- Nhấn hoàn tất để tạo công trình.
2. Game tự làm gì
- Làm mượt đường tim tường.
- Tính chiều dài và hướng từng đoạn.
- Sinh thân tường với độ dày phù hợp.
- Sinh chân tường và mặt đỉnh.
- Tự sinh nữ tường theo quy chuẩn.
- Tạo góc tường liền mạch.
- Tự xử lý phần giao giữa các đoạn.
- Không để xuất hiện khe hở giữa các mesh.
- Tự tạo tháp góc theo yêu cầu v2.
- Tự đặt mã diện theo khoảng cách đã quy định.
3. Kích thước thật
Thành phần	Kích thước
Tường gạch	Cao 10 m
Chân tường gạch	Dày 12 m
Tường đất nện	Cao 8 m
Nữ tường	Cao 1,9 m
Khoảng cách mã diện	60–80 m
Đơn vị	1 unit = 1 m

4. Tiêu chí nghiệm thu
- Vẽ một đoạn tường thẳng 40 m, hình học không bị gãy hoặc hở.
- Vẽ đường gấp khúc 3–5 đoạn, các góc được kết nối kín.
- Thay đổi cao độ, tường tự thích nghi.
- Đổi vật liệu từ gạch sang đất nện không làm mất đường tim.
- Không xuất hiện mặt mesh bị đảo normal.
- Nữ tường có chiều cao đúng 1,9 m.
- Mã diện được đặt đúng khoảng cách quy định.
- Undo/Redo hoạt động đúng với toàn bộ thao tác.
- Preview phải hiển thị kích thước thật trước khi xác nhận.
G2. F02 – Cổng thành tự sinh






















15











Mục tiêu

Cổng thành không phải là một mô hình độc lập đặt vào tường. Cổng phải là một phần của hệ thống tường thành.

1. Thao tác của người chơi
- Chọn công cụ Cổng thành.
- Click lên đoạn tường hoặc vẽ đường xuyên qua tường.
- Chọn hướng ra vào.
- Chọn loại cổng: cổng vòm hoặc cổng thành có thành lâu.
- Xác nhận.
2. Game tự làm gì
- Tìm đoạn tường được chọn.
- Tính vị trí lối đi.
- Cắt bỏ phần tường trong phạm vi cổng.
- Tạo lối vòm.
- Sinh khung đá hoặc gạch bao quanh.
- Tạo cánh cổng gỗ.
- Nếu chọn thành lâu, tạo nền, cột, mái và lan can.
- Sinh ủng thành theo quy tắc đã định.
- Kết nối mặt đường hai phía.
- Xử lý va chạm với địa hình.
3. Kích thước thật
Thành phần	Kích thước
Chiều rộng cổng	5 m
Chiều cao thông thủy	6,5 m
Chiều dày tường	Theo loại tường
Tỉ lệ	1 unit = 1 m

Kích thước thành lâu và ủng thành cần được PO duyệt thêm vì YEU-CAU-v2 chưa cung cấp con số cụ thể.

4. Tiêu chí nghiệm thu
- Cổng được tạo đúng vị trí người chơi chọn.
- Không còn tường chắn ngang lối đi.
- Không có mesh hở tại phần vòm.
- Cánh cổng nằm đúng trong khung.
- Chiều rộng và chiều cao đúng thông số.
- Camera đi bộ có thể đi xuyên qua cổng.
- Đổi độ dày tường không làm hỏng cổng.
- Xóa cổng sẽ khôi phục hoặc xử lý đoạn tường theo lựa chọn nhất quán.
- Undo/Redo khôi phục chính xác trạng thái trước đó.
G3. F03 – Mái lầu Á Đông tự sinh






















16











Mục tiêu

Chuyển công cụ nhà hiện tại từ hệ thống mái đơn giản sang hệ thống mái kiến trúc Á Đông.

1. Thao tác của người chơi
- Chọn công cụ Nhà.
- Kéo hình chữ nhật hoặc chọn kích thước công trình.
- Chọn kiểu mái:
  - Mái một tầng.
  - Mái hai tầng.
  - Mái nhiều tầng.
- Chọn màu ngói.
- Xác nhận.
2. Game tự làm gì
- Tính chiều dài, chiều rộng mái.
- Tạo độ dốc mái.
- Tạo phần mái vươn ra ngoài tường.
- Tạo đường cong đầu đao.
- Tạo bờ nóc và diềm mái.
- Sinh ngói theo mặt mái.
- Tự tạo chi tiết giao nhau tại góc mái.
- Kiểm tra phần mái không bị xuyên vào cột hoặc tường.
- Tự thay đổi mái khi kích thước nhà thay đổi.
3. Kích thước thật

Vì YEU-CAU-v2 chưa quy định kích thước mái, đề xuất thông số khởi đầu để PO duyệt:
Thành phần	Giá trị đề xuất
Độ vươn mái	0,8–1,2 m
Chiều cao đầu đao so với mép mái	0,4–0,8 m
Độ dày kết cấu mái	0,15–0,30 m
Mái tầng trên	Nhỏ hơn tầng dưới 10–20%

Đây là thông số thiết kế ban đầu, không phải quy chuẩn lịch sử áp dụng cho mọi kiến trúc Á Đông.

4. Tiêu chí nghiệm thu
- Mái sinh đúng theo hình dạng công trình.
- Các góc mái khép kín.
- Đầu đao cong đúng hướng.
- Không có khe hở tại điểm giao nhau.
- Không xuất hiện ngói xuyên qua bề mặt mái.
- Thay đổi kích thước nhà không làm mất hình dạng mái.
- Mái nhiều tầng có tỷ lệ hợp lý.
- Có thể thay đổi màu mái mà không cần sinh lại toàn bộ công trình.
G4. F04 – Cột, xà tự sinh khi nâng công trình






















15











Mục tiêu

Khi người chơi nâng nhà hoặc lầu, game tự tạo kết cấu đỡ, không để công trình lơ lửng.

1. Thao tác của người chơi
- Dựng một nhà hoặc lầu.
- Nâng công trình lên cao.
- Thay đổi kích thước hoặc vị trí.
- Xác nhận.
2. Game tự làm gì
- Tính chiều cao sàn mới.
- Xác định các điểm chịu lực.
- Tạo cột theo vị trí góc và các trục kết cấu.
- Tạo chân đá cho cột.
- Tạo xà ngang kết nối.
- Điều chỉnh chiều cao cột theo chênh lệch cao độ.
- Kiểm tra xung đột với địa hình.
- Nếu công trình có nhiều tầng, kiểm tra vị trí truyền lực giữa các tầng.
3. Kích thước thật

Đề xuất ban đầu:
Thành phần	Giá trị
Đường kính cột	0,30–0,50 m
Chiều cao tầng	3–4,2 m
Chân đá	0,4–0,7 m
Khoảng cách cột	3–4 m

Đây là bộ thông số tạo hình ban đầu, cần PO và người phụ trách kiến trúc duyệt theo từng loại công trình.

4. Tiêu chí nghiệm thu
- Nâng nhà 1,2 m: cột tự điều chỉnh chiều cao.
- Nâng nhà 4,2 m: cột và xà vẫn liên kết đúng.
- Thay đổi chiều dài nhà: hệ cột tự bố trí lại.
- Không có cột lơ lửng.
- Không có xà xuyên qua tường.
- Chân đá tiếp xúc với nền.
- Không phát sinh kết cấu không cần thiết khi công trình nằm trực tiếp trên đất.
- Undo/Redo khôi phục được chiều cao và vị trí cột.
G5. F25 – Phản hồi thao tác và hiệu ứng dựng công trình






















12











Mục tiêu

Làm cho người chơi cảm nhận được công trình đang được tạo ra, thay vì mesh xuất hiện đột ngột.

1. Thao tác của người chơi
- Chọn công cụ.
- Kéo để vẽ.
- Thả chuột.
- Chờ công trình hoàn thiện.
2. Game tự làm gì
- Khi kéo: hiển thị preview bán trong suốt.
- Khi thả chuột: bắt đầu hiệu ứng dựng.
- Tường: sinh dần theo chiều dài.
- Nhà: nền, cột, tường và mái xuất hiện theo trình tự.
- Cầu: hai đầu cầu xuất hiện trước, thân cầu hoàn thiện sau.
- Đặt mô hình: có hiệu ứng xuất hiện nhẹ.
- Phát âm thanh theo vật liệu.
- Khi hoàn thành: phát hiệu ứng xác nhận nhẹ.
3. Thông số đề xuất
Thành phần	Giá trị
Hiệu ứng dựng công trình nhỏ	0,3–0,6 giây
Hiệu ứng dựng công trình lớn	0,8–1,5 giây
Âm thanh phản hồi	0,1–0,5 giây
Preview	Cập nhật liên tục
FPS mục tiêu	≥ 50 FPS trên MacBook M1

Không nên để hiệu ứng dựng chặn thao tác người chơi. Nếu người chơi vẽ công trình tiếp theo khi hiệu ứng trước chưa hoàn tất, hệ thống vẫn phải tiếp nhận bình thường.

4. Tiêu chí nghiệm thu
- Preview hiển thị đúng vị trí và kích thước.
- Thả chuột thì công trình xuất hiện ngay.
- Hiệu ứng không làm giật camera.
- Không khóa thao tác trong thời gian hiệu ứng.
- Âm thanh đúng vật liệu.
- Có thể tắt hiệu ứng trong cài đặt.
- Không giảm FPS xuống dưới mục tiêu trong bài test cảnh chuẩn.
- Không tạo mesh trùng lặp khi người chơi kéo nhanh.

H. Rủi ro và câu hỏi cho PO
H1. Rủi ro kỹ thuật
Mã	Rủi ro	Mức độ	Hướng xử lý
R01	Procedural geometry quá phức tạp	Cao	Chia thành module kiến trúc độc lập.
R02	Cắt mesh tại cổng, cửa sổ tạo khe hở	Cao	Dùng CSG hoặc polygon clipping có kiểm soát.
R03	Tính lại toàn bộ công trình khi sửa một phần	Cao	Xây dựng dependency graph, chỉ cập nhật mesh bị ảnh hưởng.
R04	Quá nhiều vật thể làm giảm FPS	Cao	Instancing, batching, LOD và culling.
R05	Shadow map tiêu tốn tài nguyên	Cao	Giới hạn vật thể nhận bóng và tối ưu độ phân giải.
R06	Mesh giao nhau khi nâng hạ đất	Cao	Kiểm tra cao độ và xử lý giao cắt.
R07	Mái Á Đông khó sinh đúng tỷ lệ	Cao	Chuẩn hóa các bộ quy tắc mái theo loại kiến trúc.
R08	Cây cỏ quá dày gây tốn GPU	Vừa	Giới hạn mật độ và khoảng cách hiển thị.
R09	Undo/Redo không đồng bộ dữ liệu	Cao	Lưu trạng thái dữ liệu gốc thay vì chỉ thao tác mesh.
R10	Hiệu ứng làm giảm FPS	Vừa	Dùng animation đơn giản và shader.
R11	Local Storage không đủ cho công trình lớn	Vừa	Đánh giá giới hạn dung lượng, thiết kế lưu dữ liệu phân vùng.
R12	Mô hình GLB không đồng nhất tỷ lệ	Vừa	Kiểm tra kích thước, origin, scale và đơn vị khi nhập catalog.

H2. Rủi ro về game design
1. Quá nhiều tính năng khiến công cụ khó sử dụng

Nếu mỗi loại mái, cột, cửa và tường đều có hàng chục tham số, Vạn Cảnh sẽ mất đi cảm giác thư giãn.

Đề xuất: Mặc định tự sinh, tùy chỉnh nâng cao chỉ xuất hiện khi người chơi chọn công trình.

2. Tự sinh quá mức làm mất quyền kiểm soát

Ví dụ: Người chơi muốn cổng nhỏ nhưng hệ thống tự tạo thành lâu lớn.

Đề xuất:
- Có chế độ tự sinh mặc định.
- Có chế độ chọn kiểu.
- Có khả năng chỉnh sửa từng bộ phận.
- Không tự thay đổi các lựa chọn mà người chơi đã khóa.
3. Tỷ lệ thật nhưng không đồng nghĩa phải cứng nhắc

Game cần giữ đúng kích thước kiến trúc, nhưng vẫn cần cho phép người chơi sáng tạo.

Ví dụ:
- Có thể tạo mái lớn hơn bình thường.
- Có thể tạo tháp cao hơn tiêu chuẩn.
- Có thể tạo thành trì bất đối xứng.
Chỉ cần hệ thống cảnh báo khi công trình vượt khỏi tỷ lệ thiết kế thông thường, không cần cấm đoán.
H3. Câu hỏi cần PO xác nhận
Mã	Câu hỏi	Đề xuất của người nghiên cứu
Q01	Vạn Cảnh có bắt buộc mọi công trình tuân thủ kiến trúc lịch sử không?	Không. Nên có chế độ mặc định chuẩn kiến trúc và chế độ sáng tạo tự do.
Q02	Người chơi có được chỉnh sửa riêng mái, cột, xà, cửa không?	Có, nhưng không bắt buộc.
Q03	Hệ thống snap có bật mặc định không?	Có, snap theo lưới 4 m và có thể tắt tạm thời.
Q04	Cổng thành có bắt buộc nằm trên tường thành không?	Có thể cho phép dựng độc lập nhưng ưu tiên tự kết nối với tường.
Q05	Các công trình có tự sinh trang trí không?	Có, nhưng cần giới hạn mật độ và có tùy chọn tắt.
Q06	Có cần sinh NPC người dân không?	Chưa nên đưa vào v2. Sinh vật và cảnh quan là đủ.
Q07	Có cần lưu toàn bộ trạng thái ánh sáng và thời gian không?	Nên lưu theo từng công trình hoặc bản đồ.
Q08	Có cần chia sẻ công trình dưới dạng dữ liệu không?	Nên có trong v3, ngoài xuất ảnh PNG.
Q09	Có cần hỗ trợ nhiều phong cách kiến trúc Á Đông không?	Nên có ít nhất ba phong cách cơ bản: thành cổ, cung đình, làng cổ.
Q10	Có cho phép người chơi tạo công trình vượt quy chuẩn thật không?	Có, nhưng phải giữ tính nhất quán của hình học.

H4. Khuyến nghị quyết định cho CTO/PO
Tôi đề xuất chia v2 thành ba lớp thay vì triển khai tất cả tính năng cùng lúc.
Lớp 1 – Bắt buộc
Core Building Experience
- Preview kích thước thật.
- Snap và làm mượt.
- Tường thành tự hoàn thiện.
- Cổng thành tự sinh.
- Cầu thang và cầu vòm tự thích nghi.
- Undo/Redo ổn định.


Lớp 2 – Chất lượng hình ảnh
Visual Quality
- Mái Á Đông.
- Cột, xà.
- Cửa, cửa sổ.
- Trang trí tự sinh.
- Ánh sáng và đèn ban đêm.


Lớp 3 – Thưởng thức
Ambient Experience
- Động vật.
- Thực vật phong phú.
- Sương mù.
- Camera đi bộ.
- Photo Mode nâng cao.


Quyết định quan trọng nhất: Ưu tiên làm cho công cụ hiện tại tạo ra công trình đẹp hơn, trước khi bổ sung thêm nhiều loại công cụ mới.

I. Danh sách nguồn
Dưới đây là danh sách nguồn đã sử dụng, chia theo mức độ tin cậy.
I1. Nguồn chính thức – Pounce Light / Steam
STT	Nguồn	Nội dung sử dụng
1	Tiny Glade – Steam Store	Mô tả chính thức, procedural building, cửa tự sinh, cột và dầm, cừu, dây leo, đom đóm, chế độ chơi.
2	Tiny Glade – Steam News	Cập nhật tường gỗ, nền đá, hoa, cỏ, sương mù, Workshop, cầu dây, nhóm công trình, sao chép phong cách, tối ưu rendering.
3	Tiny Glade – Steam Announcements	Thông tin cập nhật chính thức.
4	Tiny Glade – Steam Community	Nội dung cộng đồng, hướng dẫn và ảnh gameplay.

I2. Phỏng vấn và tài liệu kỹ thuật
STT	Nguồn	Nội dung sử dụng
5	80 Level – Exclusive: Tiny Glade Developers Discuss Bevy, Proceduralism, Publishers & Cozy Games	Lịch sử phát triển, procedural generation, UX, quy trình playtest, hệ thống cầu và nâng công trình.
6	Graphics Programming Conference 2024 – Rendering Tiny Glades With Entirely Too Much Ray Marching	GPU-driven rendering, ray marching, global illumination, shadow, nước, depth of field.
7	Graphics Programming Conference – Archive 2024	Xác nhận nội dung bài trình bày kỹ thuật.
8	80 Level – Procedural Windows in Tiny Glade	Cơ chế cửa sổ, ghép cửa sổ và xử lý khoảng giao với tường bằng signed distance attribute.

I3. Review và video gameplay
STT	Nguồn	Nội dung sử dụng
9	PC Gamer – Tiny Glade Review	Trải nghiệm xây dựng, cửa vòm, cửa sổ, cừu, camera, mùa, thời gian.
10	Destructoid – After 10 Hours in the Tiny Glade Demo	Đèn ban đêm, cừu, hành vi động vật và camera.
11	Planet Estefania – Tiny Glade First Look & Tutorial	Gameplay công cụ, camera, hàng rào, đường, cửa sổ, sơn, địa hình, Photo Mode.
12	It is Leon – Using the New Roof Tools	Gameplay cập nhật mái, địa hình, tháp và tùy chỉnh.
13	Tiny Glade Basic Construction & Decoration Guide	Tham khảo camera, Photo Mode và các thao tác trang trí.

I4. Nguồn tham khảo kỹ thuật bổ sung
STT	Nguồn	Nội dung sử dụng
14	Rendering Tiny Glades – Technical Resource	Tổng hợp kỹ thuật ray marching, culling, shadow và water rendering.
15	Tiny Glade – SteamDB Patch Notes	Thông tin phụ về tối ưu giới hạn đối tượng và hệ thống rendering.

I5. Tài liệu dự án Vạn Cảnh
STT	Tài liệu	Nội dung đối chiếu
16	README Vạn Cảnh · Đảo Thanh Khê	Hiện trạng công cụ, điều khiển, camera, lưu trữ và mô hình.
17	YEU-CAU-v2	Tỷ lệ thật, quy cách tường thành, cổng, hào, cầu, màu sắc, hiệu ứng và hiệu năng.

Hai tài liệu ở mục I5 được cung cấp trực tiếp trong yêu cầu nghiên cứu, không phải nguồn web.

Kết luận và kiến nghị trình PO
Hướng phát triển đề xuất
Vạn Cảnh = Real-scale Asian Architecture + Procedural Building + Cozy Sandbox

Không nên cạnh tranh với Tiny Glade bằng số lượng công cụ. Nên tạo khác biệt bằng ba yếu tố:
1. Kiến trúc Á Đông có tỷ lệ thật.
2. Hệ thống tự sinh kết cấu và chi tiết thông minh.
3. Trải nghiệm xây dựng mượt, phản hồi tức thì, không gây áp lực.

Thứ tự triển khai đề xuất:
1. Hoàn thiện hệ thống hình học và preview.
2. Hoàn thiện tường thành, cổng, cầu và mái.
3. Xây dựng hệ thống cột, xà, cửa và cửa sổ.
4. Bổ sung trang trí tự sinh và phản hồi thao tác.
5. Tối ưu rendering để đạt mục tiêu 50 FPS trên MacBook M1.
Một lưu ý trước khi duyệt: Bảng F có 25 đề xuất, nhưng không nên đưa toàn bộ vào v2. Đề xuất giữ nguyên phạm vi v2 đã chốt, chỉ bổ sung các tính năng P0 sau khi PO xác nhận phạm vi và thông số kiến trúc. Những tính năng P0 trùng với yêu cầu v2 cần được xem là tiêu chí hoàn thiện, không phải tính năng mới.

Kết luận của người nghiên cứu: Giá trị lớn nhất Tiny Glade mang lại cho Vạn Cảnh không nằm ở việc xây được một tòa nhà đẹp, mà là khiến người chơi cảm thấy mình có thể tạo ra một tòa nhà đẹp chỉ bằng vài thao tác đơn giản. Đó nên là tiêu chuẩn chất lượng cho toàn bộ hệ thống xây dựng của Vạn Cảnh.