# Quy trình phối hợp Claude ↔ ChatGPT · dự án Vạn Cảnh

## 1. Vai trò

| Ai | Vai | Làm gì | Không làm gì |
|---|---|---|---|
| **Chủ dự án** (bạn) | Người quyết định | Duyệt hướng đi, duyệt nghiệm thu cuối, cho phép commit | Không phải tự chép dán |
| **Claude** | CTO + PO + QA + tích hợp | Viết vé việc, giao việc, nhận kết quả, review, chạy build và test, chụp ảnh kiểm tra, ghép vào repo | Không tự commit khi chưa được phép |
| **ChatGPT · Nghiên cứu** | Thành viên | Tìm hiểu tham chiếu, so sánh, đề xuất tính năng | Không viết code |
| **ChatGPT · Thiết kế** | Thành viên | Đặc tả tính năng, thao tác, kích thước, màu | Không viết code |
| **ChatGPT · Dev** | Thành viên | Viết code theo vé, trả về diff hoặc file đầy đủ | Không đổi phạm vi vé |

## Kênh giao việc

**Kênh chính: Codex CLI** (từ 30/11/2026, theo chỉ đạo của chủ dự án). Codex dùng tài khoản ChatGPT **gói Team** đang đăng nhập trong `~/.codex`.
- Lệnh: `node co-thanh/quy-trinh/giao-codex.mjs VC-xxx`. Khi giao lại sau review, thêm `--sua "các lỗi cần sửa"`.
- Codex **tự đọc repo**, nên không cần dán bối cảnh, không bị giới hạn đính kèm, và mỗi lượt chạy là một phiên mới (không bị quên bối cảnh vì trò chuyện dài).
- Vai nghiên cứu và thiết kế chạy chỉ đọc (`read-only`). Vai dev được sửa file trong `co-thanh/` (`workspace-write`).
- Trước mỗi lượt dev, script chụp lại `src/` và `test/` vào `quy-trinh/snap/VC-xxx-lanN/`. Sau khi chạy, script in danh sách file đã đổi. Nếu review không đạt, khôi phục bằng `node co-thanh/quy-trinh/giao-codex.mjs --hoan VC-xxx-lanN`.
- Câu trả lời tự lưu vào `tra-loi/VC-xxx-lanN.md`.

**Kênh dự phòng: ChatGPT trên Chrome** (tài khoản "Oc", gói Free). Chỉ dùng khi Codex lỗi. Cách làm ở mục 5. Kênh này không đọc được repo, nên phải đóng gói bối cảnh bằng `dong-goi.mjs`.

Repo là nguồn sự thật duy nhất, dù giao qua kênh nào.

## 2. Luồng một vé việc

```
 Chủ dự án          Claude (CTO/PO/QA)                 ChatGPT (thành viên)
     │  ý tưởng /         │                                     │
     │  yêu cầu  ───────▶ │ 1. Viết vé  ve/VC-xxx.md            │
     │                    │ 2. Đóng gói: node quy-trinh/dong-goi.mjs VC-xxx
     │                    │ 3. Dán vào đúng cuộc trò chuyện ──▶ │ 4. Làm việc
     │                    │                                     │
     │                    │ 5. Lấy câu trả lời  ◀────────────── │
     │                    │    lưu tra-loi/VC-xxx-lanN.md       │
     │                    │ 6. Review theo tiêu chí trong vé    │
     │                    │    ├─ Chưa đạt: ghi lỗi cụ thể ───▶ │ sửa (quay lại 4)
     │                    │    └─ Đạt:                          │
     │                    │ 7. Ghép vào repo, build, test,      │
     │                    │    chụp ảnh kiểm tra                │
     │ ◀── 8. Báo cáo ngắn + ảnh + kết quả test                 │
     │  9. Duyệt / commit │                                     │
```

**Giới hạn vòng sửa:** tối đa 3 lượt mỗi vé. Sau 3 lượt chưa đạt, Claude tự sửa phần còn lại hoặc tách vé nhỏ hơn, rồi báo chủ dự án.

## 3. Trạng thái vé

`MOI` → `DA-GIAO` → `CHO-REVIEW` → (`SUA` ↔ `CHO-REVIEW`) → `DA-GHEP` → `DA-DUYET`

Trạng thái ghi ở dòng đầu mỗi file vé và trong bảng `BANG-VIEC.md`.

## 4. Quy tắc để tiết kiệm lượt và tránh làm lại

1. **Một vé = một việc nhỏ.** Code: tối đa khoảng 300 dòng thay đổi, chạm tối đa 3 file. Nghiên cứu: một câu hỏi lớn.
2. **Vé phải có tiêu chí nghiệm thu đo được.** Không có tiêu chí thì không giao.
3. **Chỉ gửi bối cảnh cần thiết.** Ghi file nào cần kèm ở mục `Kèm theo` của vé, công cụ đóng gói sẽ tự dán vào. Không gửi cả repo.
4. **ChatGPT trả code theo định dạng cố định:** mỗi file một khối, mở đầu bằng `// FILE: đường/dẫn` và chứa **toàn bộ nội dung file**, hoặc một unified diff áp dụng được bằng `git apply`. Không trả đoạn rời kèm câu "thêm vào chỗ phù hợp".
5. **Gói Free không đính kèm tệp được** (giới hạn đã gặp ngày 30/11). Mọi thứ dán dưới dạng chữ. Ảnh tham chiếu thì mô tả bằng lời trong vé.
6. **Claude luôn tự kiểm chứng.** Không ghép code chỉ vì ChatGPT nói "đã test". Claude chạy build, chạy test và chụp ảnh trong trình duyệt.
7. **Link nguồn luôn gửi dạng chữ trong khối code.** Nút sao chép của ChatGPT làm mất URL của các link trong câu trả lời (đã gặp ở VC-001 lượt 1).
8. **Mỗi vé lớn một cuộc trò chuyện mới.** Gói Free cảnh báo quên bối cảnh khi cuộc trò chuyện dài. Prompt vai cộng với vé đóng gói đã đủ bối cảnh, không cần lịch sử chat.
9. **Quyết định nằm trong repo, không nằm trong chat.** Kết luận nào được duyệt thì Claude ghi vào `YEU-CAU-v2.md` hoặc vé, để cuộc trò chuyện có mất cũng không mất quyết định.

## 5. Công việc của Claude ở từng bước

Với kênh Codex, các bước Đóng gói, Gửi, Chờ và Lấy kết quả gói gọn trong một lệnh `giao-codex.mjs`. Bảng dưới đây là cách làm cho kênh dự phòng Chrome.

| Bước | Lệnh hoặc công cụ |
|---|---|
| Viết vé | Chép `mau/VE-MAU.md` sang `ve/VC-xxx.md` |
| Đóng gói | `node co-thanh/quy-trinh/dong-goi.mjs VC-xxx`, kết quả nằm ở `quy-trinh/gui/VC-xxx.txt` |
| Gửi | Claude in Chrome: mở cuộc trò chuyện, dán vào ô `.ProseMirror` bằng sự kiện paste (gõ phím sẽ gửi sớm khi gặp xuống dòng), bấm nút gửi |
| Chờ | Chờ đến khi nút sao chép xuất hiện dưới câu trả lời, thường 1–3 phút |
| Lấy kết quả | Bấm nút sao chép của câu trả lời, rồi chạy `LANG=en_US.UTF-8 pbpaste > co-thanh/quy-trinh/tra-loi/VC-xxx-lanN.md` (thiếu `LANG` sẽ lỗi dấu tiếng Việt) |
| Kiểm tra nguồn | Dùng curl kiểm tra từng URL. Lỗi 403 có thể do trang chặn truy cập tự động, không kết luận ngay là link hỏng |
| Review | Đối chiếu từng tiêu chí trong vé. Ghi kết quả vào mục `Review` của vé |
| Ghép và kiểm tra | Áp code, `node co-thanh/build.mjs`, chạy `co-thanh/test/`, chụp ảnh bằng puppeteer vào `kiem-tra/` |
| Báo cáo | 5–10 dòng gửi chủ dự án: đã làm gì, ảnh, test, việc còn tồn |

## 6. Khi nào Claude dừng lại hỏi chủ dự án

- Đổi phạm vi, đổi kích thước chuẩn hoặc đổi bộ màu đã chốt.
- ChatGPT đề xuất dùng tài sản hoặc thư viện bên ngoài mới.
- Một vé sửa 3 lượt vẫn chưa đạt.
- Trước khi commit hoặc push.
- ChatGPT báo hết lượt hoặc giới hạn gói. Lúc đó Claude tạm dừng giao việc và hỏi có làm tiếp phần đó bằng Claude không.

## 7. Quan sát

- Mọi trao đổi được ghi vào `nhat-ky.jsonl`. `giao-codex.mjs` tự ghi các lần giao, trả kết quả, lỗi và hoàn tác. Các bước khác Claude ghi bằng `node co-thanh/quy-trinh/ghi.mjs <tu> <den> <ve> <loai> "<ghi chú>" [luot]`.
- **Xem trực tiếp trên máy:** chạy `node co-thanh/quy-trinh/quan-sat/may-chu.mjs`, rồi mở http://127.0.0.1:4317. Trang tự cập nhật ngay khi nhật ký có dòng mới.
- **Bản ảnh chụp để chia sẻ:** chạy `node co-thanh/quy-trinh/quan-sat/dung.mjs`, rồi Claude đăng lại lên https://claude.ai/artifact/TBNVMnHoPaAfEs4HHSbtHZ sau mỗi lượt.
- Kiểm chứng trên trình duyệt: `kiem-chung.mjs <lượt>` chụp ảnh ở 3 mức zoom và đo fps; `kiem-chung-thao-tac.mjs <lượt>` thử tay các công cụ, hoàn tác và tải lại.
- **Duyệt trên trang trực tiếp:** vé ở trạng thái `DA-GHEP` (Claude đã kiểm chứng xong) hiện trong ô "Chờ bạn duyệt" của http://127.0.0.1:4317. Bấm **Duyệt** để chuyển sang `DA-DUYET`. Bấm **Yêu cầu sửa** kèm ghi chú để chuyển sang `SUA`. Claude theo dõi nhật ký nên nhận được ngay và xử lý tiếp.
  - Nút trên trang chỉ thay đổi trạng thái vé. Commit, push, đổi phạm vi, đổi kích thước hay bộ màu đã chốt vẫn phải xác nhận trong chat.
  - Máy chủ chỉ nhận lệnh từ chính trang này: chỉ nghe trên 127.0.0.1, kiểm tra Origin và mã phiên sinh mỗi lần khởi động.

## 8. Hồ sơ công việc của từng lượt

Mỗi lượt giao cho Codex có một hồ sơ trong `quy-trinh/ho-so/VC-xxx-lanN/`:

| File | Nội dung |
|---|---|
| `gui.txt` | Toàn bộ lời giao việc Claude gửi cho Codex: prompt vai, vé, và phần review cần sửa nếu là lượt giao lại |
| `buoc.jsonl` | Từng bước Codex làm, ghi ngay khi xảy ra: tin nhắn, lệnh đã chạy kèm mã thoát và 1.500 ký tự kết quả cuối, file sửa, lỗi |
| `thay-doi.diff` | Diff đầy đủ của `src/`, `test/`, `tools/`, `build.mjs`, `README.md` giữa trước và sau lượt |
| `tom-tat.json` | Thời gian, token (vào, cache, ra, suy luận), số lệnh, lệnh lỗi, file đã đọc, file đã đổi kèm số dòng thêm và bớt |
| `tra-loi.md` | Câu trả lời cuối của Codex |

Trên Đài quan sát, bấm **Hồ sơ** ở một dòng hoạt động để mở hồ sơ. Khi Codex đang chạy, thẻ Codex hiện bước hiện tại, và tab "Các bước" tự cập nhật.
Hồ sơ của VC-001, VC-003 và VC-004 được dựng lại sau, vì các lượt đó chạy trước khi có hồ sơ chi tiết. Riêng VC-003 lượt 1 còn đủ danh sách 29 lệnh; các lượt khác chỉ có diff, nhật ký và câu trả lời.
