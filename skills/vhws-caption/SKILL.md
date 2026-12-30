---
name: vhws-caption
description: Viết caption bài đăng social cho workshop VHWS (CellphoneS cùng hãng) đúng chuẩn - Đăng ký, Quà tặng, Diễn giả, 1 day left, Đóng đơn, Thay đổi giờ. Dùng khi người dùng nhờ viết, sửa hoặc kiểm tra caption, bài post, content đăng fanpage cho workshop, hoặc soạn mẫu caption cho campaign, kể cả khi chỉ nói "viết bài đăng cho buổi này".
---

# Caption VHWS

## Cần biết trước khi viết
Hãng · chủ đề workshop · tên trường · giờ và ngày · địa điểm (hội trường + địa chỉ) · link đăng ký.
Tuỳ loại bài thêm: quà (tên, trị giá), diễn giả (tên, kênh, số người theo dõi, chuyên môn), tính năng sản phẩm của hãng.

Thiếu cái nào thì hỏi một lần cho đủ. **Không tự bịa** quà, trị giá, số người theo dõi, tính năng máy, link. Người dùng chưa có thì để nguyên biến `[TÊN BIẾN]`.

## Luật bắt buộc
- Mọi bài có thời gian và địa điểm. Mọi bài có link đăng ký, **trừ Đóng đơn**.
- Khối thông tin viết đúng dạng, mỗi ý một dòng:
  ```
  🔗 Link đăng ký: https://…
  ⏰ Thời gian: 16h00 | Ngày 19/12/2026
  📍 Địa điểm: <hội trường> - <trường> (<địa chỉ>)
  ```
- Thay đổi giờ dùng `⏰ Thời gian mới:`.
- Giờ 24h dạng `16h00`, ngày `dd/MM/yyyy`.
- Đơn vị tổ chức: CellphoneS và hãng của buổi đó. Không nhắc hãng khác.
- Tiếng Việt, xưng "bạn", giọng sinh viên, câu ngắn. Mỗi bài khoảng 120–220 chữ.

## Khung chung
1. `📣 WORKSHOP: <CHỦ ĐỀ IN HOA> 📣`
2. Câu mở gọi đúng trường: `SINH VIÊN <TRƯỜNG> ƠI! …` hoặc một câu hỏi đúng nỗi lo của sinh viên.
3. Một đoạn: vấn đề → CellphoneS và hãng mang đến gì.
4. 2–3 dòng `✅` quyền lợi: trải nghiệm máy của hãng · tính năng AI áp vào việc học cụ thể · giao lưu diễn giả.
5. Quà: `✨` quà minigame và check-out · `🎁` vòng quay may mắn (ghi tên + trị giá khi đã có).
6. CTA một dòng, rồi khối thông tin.
7. Một câu kết hẹn gặp.

## Từng loại bài
| Tiêu đề | Trọng tâm | Ghi chú |
|---|---|---|
| ĐĂNG KÝ | Vấn đề và giải pháp | Đủ khung trên |
| QUÀ TẶNG | Danh sách quà, mỗi món một dòng icon + `Trị giá: 5.490.000đ` | Quà lên đầu, quyền lợi rút gọn |
| DIỄN GIẢ | `🔥 Khách mời: <TÊN>` + 3–4 câu về kênh, phong cách, sẽ chia sẻ gì | Chỉ dùng tiểu sử người dùng đưa |
| 1 DAY LEFT | `⏳ CÒN ĐÚNG 1 NGÀY` + nhắc cổng sắp đóng | Gấp, ngắn hơn |
| ĐÓNG ĐƠN | Cảm ơn, có mặt sớm 15 phút, mang thẻ sinh viên | Không link |
| THAY ĐỔI GIỜ | Thông báo, giờ mới, xin thông cảm | Không bán hàng |

Chỉ viết loại người dùng cần; nói "cả bộ" thì viết Đăng ký, Quà tặng, Diễn giả, 1 day left, Đóng đơn.

## Đầu ra
Mỗi bài bắt đầu bằng một dòng chỉ có tên loại (`ĐĂNG KÝ`, `QUÀ TẶNG`, `DIỄN GIẢ`, `1 DAY LEFT`, `ĐÓNG ĐƠN`, `THAY ĐỔI GIỜ`), trùng tên ô thiết kế để ghép đúng ảnh. Trong thân bài không để dòng ngắn trùng tên loại bài (ví dụ một dòng chỉ có chữ "Quà"), vì app sẽ hiểu là bài mới. Văn bản thuần để dán thẳng lên Facebook, không markdown.

## Đưa vào VHWS Workspace
- Một buổi: trang workshop, Tư liệu, **Caption Post** → Tạo tự động (dùng mẫu của campaign).
- Làm mẫu cho cả campaign: trang Campaign, tab **Caption**, **Dán từ tài liệu** (nhập tên trường, diễn giả, chủ đề có trong bài để app đổi thành biến), rà lại, **Lưu mẫu**. Biến: `[HÃNG] [CHỦ ĐỀ] [TRƯỜNG] [DIỄN GIẢ] [GIỜ] [NGÀY] [ĐỊA ĐIỂM] [LINK ĐĂNG KÝ] [THÔNG TIN]`. Tiểu sử diễn giả và tên viết tắt của trường (MIT, IU…) không tự đổi: xoá hoặc sửa tay.
