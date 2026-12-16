# Yêu cầu nghiên cứu · Tiny Glade → đề xuất tính năng cho Vạn Cảnh

Người giao việc: CTO kiêm PO dự án Vạn Cảnh.
Người thực hiện: ChatGPT (có quyền tìm kiếm web).
Kết quả cần trả về: một báo cáo Markdown theo mẫu ở mục 4. Đây là việc nghiên cứu, **chưa viết code**.

---

## 1. Bối cảnh

Vạn Cảnh là game xây dựng thư giãn chạy trên trình duyệt (Three.js). Người chơi vẽ đất, nhà, tường thành, đường, cầu trên một hòn đảo. Bối cảnh là thành trì Á Đông thời Hán đến Minh, mọi thứ theo **tỉ lệ thật** (1 đơn vị = 1 m).
Tài liệu bạn cần đọc trước:
- `co-thanh/README.md`: các tính năng đang có
- `co-thanh/YEU-CAU-v2.md`: yêu cầu bản v2 (tỉ lệ thật, vùng màu, lối chơi)
- `game-mau-xay-dao/frames/`: 21 ảnh chụp từ một video quay Tiny Glade

Tiny Glade (Pounce Light, 2024) là game cùng thể loại và là chuẩn chất lượng PO muốn hướng tới về **cảm giác chơi**.

## 2. Việc cần làm

1. **Tìm hiểu Tiny Glade** từ nguồn công khai: trang Steam, blog hoặc devlog của Pounce Light, các bài nói chuyện kỹ thuật (ví dụ về procedural generation, rendering), bài review và video gameplay. Ghi link cho mọi thông tin bạn dùng.
2. **Liệt kê đầy đủ tính năng** của Tiny Glade, chia theo nhóm:
   - Công cụ dựng (nhà, tường, tháp, mái, cửa, cửa sổ, ban công, cầu, đường, hàng rào, giếng…)
   - Địa hình và nước (nâng hạ đất, sông, hồ, vách đá)
   - Chi tiết tự sinh (dây leo, hoa, cỏ, đá, cừu, người, chim…)
   - Màu sắc và tùy biến
   - Ánh sáng, thời gian, thời tiết, mùa
   - Camera, chế độ chụp ảnh, chế độ đi bộ
   - Giao diện, phản hồi khi thao tác (âm thanh, hiệu ứng, rung)
   - Lưu, chia sẻ, chế độ chơi
3. **Phân tích vì sao game "dễ chịu"**: điều gì khiến mỗi nét kéo chuột cho kết quả đẹp ngay (snap, làm mịn, quy tắc tự ghép, giới hạn hợp lý). Viết thành nguyên tắc thiết kế áp dụng được.
4. **Tìm hiểu kỹ thuật** (mức tóm tắt): họ sinh hình học thế nào, ánh sáng và bóng thế nào, cỏ và nước thế nào. Với mỗi kỹ thuật, đánh giá có làm được bằng Three.js trên trình duyệt không, và mức khó.
5. **So với Vạn Cảnh hiện tại**: tính năng nào đã có, có một phần, hoặc chưa có. Đọc README và YEU-CAU-v2 để đối chiếu.
6. **Đề xuất tính năng cho Vạn Cảnh**, mỗi tính năng phải được **chuyển sang bối cảnh Á Đông và tỉ lệ thật**. Ví dụ: ban công kiểu châu Âu → lan can gỗ của lầu; cừu → gà, vịt, trâu; tháp nhọn → tháp mái cong nhiều tầng.

## 3. Ranh giới bắt buộc

- Chỉ học **cơ chế, nguyên tắc thiết kế và kỹ thuật công khai**. Không đề xuất sao chép tên, logo, mô hình, texture, biểu tượng, bố cục giao diện, nhạc hay âm thanh của Tiny Glade.
- Không dùng mã nguồn hay tài sản lấy từ game, kể cả bản bị trích xuất.
- Nếu không chắc một thông tin là đúng, ghi rõ "chưa xác minh". Không tự đoán rồi viết như sự thật.
- Không đề xuất kinh tế, tài nguyên, chiến đấu hay điểm số. Game phải giữ chất thư giãn.

## 4. Mẫu báo cáo trả về

```
# Nghiên cứu Tiny Glade cho Vạn Cảnh

## A. Tóm tắt (5–8 dòng)

## B. Danh sách tính năng Tiny Glade
| Nhóm | Tính năng | Mô tả ngắn | Nguồn (link) |

## C. Nguyên tắc thiết kế rút ra (8–12 nguyên tắc)

## D. Kỹ thuật và khả năng làm bằng Three.js
| Kỹ thuật | Tiny Glade làm gì | Cách làm trên web | Độ khó (Thấp/Vừa/Cao) |

## E. Đối chiếu với Vạn Cảnh
| Tính năng | Đã có / Một phần / Chưa có | Ghi chú |

## F. Đề xuất tính năng cho Vạn Cảnh
| Mã | Tính năng (bản Á Đông, tỉ lệ thật) | Lấy cảm hứng từ | Giá trị cho người chơi | Độ khó | Ưu tiên (P0/P1/P2) |
- P0: làm ngay trong v2, ảnh hưởng lớn tới cảm giác chơi
- P1: v3
- P2: để sau

## G. Đặc tả 5 tính năng P0 quan trọng nhất
Mỗi tính năng gồm: thao tác của người chơi, game tự làm gì, kích thước thật liên quan, tiêu chí nghiệm thu.

## H. Rủi ro và câu hỏi cho PO

## I. Danh sách nguồn
```

## 5. Tiêu chí PO duyệt báo cáo
- [ ] Mọi thông tin về Tiny Glade đều có link nguồn, hoặc được ghi "chưa xác minh".
- [ ] Bảng F có ít nhất 20 đề xuất, mỗi đề xuất đã chuyển sang bối cảnh Á Đông và tỉ lệ thật.
- [ ] Không đề xuất nào sao chép tài sản hay giao diện của Tiny Glade.
- [ ] Mục G đủ chi tiết để giao việc code mà không phải hỏi lại.
- [ ] Mục E đối chiếu đúng với README và YEU-CAU-v2 hiện có.

Sau khi PO duyệt, các đề xuất P0 sẽ được gộp vào `YEU-CAU-v2.md` trước khi bắt đầu code.
