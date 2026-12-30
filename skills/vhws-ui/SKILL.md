---
name: vhws-ui
description: Dựng giao diện theo bộ UX-UI của hệ sinh thái VHWS (token màu, sáng/tối, component, quy tắc). Dùng khi tạo hoặc sửa bất kỳ màn hình, trang, form, dashboard, popup hay app nội bộ VHWS, kể cả khi người dùng chỉ nói "làm trang", "thêm nút", "làm giao diện".
---
# VHWS UI

## Cách làm
1. App mới: chép `assets/starter.html`. App có sẵn: nạp `assets/vhws.css` và `assets/vhws.js`.
2. Trước khi viết một thành phần, mở đúng file trong `references/` ở bảng dưới. Chỉ mở file cần dùng.
3. Không tự đặt mã màu, không tự viết lại component đã có. Thiếu component thì nói cho người dùng biết.
4. Xong thì kiểm tra: rộng 375px không cuộn ngang, sáng và tối đều đọc được, console không lỗi.

## Quy tắc bắt buộc
- Đỏ #df2027 chỉ cho nút chính, mục đang chọn, mốc quan trọng. Mỗi màn một nút đỏ.
- Nút gọi server dùng Nút tiến trình: thông báo thành công chỉ hiện sau khi nút chạy xong; lỗi báo ngay trên nút kèm popup lý do.
- Font hệ thống, 15px/1.45, độ đậm 400/500/600. Số dùng tabular-nums.
- Bo góc: nút và ô nhập 8px, card 10px, popup 12px, pill 999px.
- Phẳng: phân lớp bằng viền 1px, không gradient trang trí, không glow, không emoji làm nhãn.
- Điện thoại (760px trở xuống): không cuộn ngang, vùng chạm từ 44px, bảng thành danh sách, chữ từ 12px.
- Không ghi chú phụ dưới component. Cần giải thích thì đặt sau nút (i).
- Không dùng popup của trình duyệt: không confirm(), alert(), prompt(), datalist, không để mở menu select, lịch ngày giờ hay bong bóng kiểm tra form của trình duyệt. Dùng Popup hỏi xác nhận, Toast và Menu chọn và chọn ngày. Riêng chọn file, camera, xin quyền và chia sẻ là của hệ điều hành.
- Mọi màu là token, chạy được cả sáng và tối.
- Giọng văn: tiếng Việt, ngắn, nút là động từ. Ngày dd/MM, giờ 24h.
- Icon nét 1.5, viewBox 0 0 24 24, currentColor.
- Logo W lấy từ bộ nhận diện, không kéo méo, xoay, đổi màu tùy ý hay vẽ lại.

## Component

| Cần gì | File |
|---|---|
| Nút | references/nut.md |
| Nút tiến trình | references/nut-tien-trinh.md |
| Nút icon | references/nut-icon.md |
| Ô nhập và chọn | references/form.md |
| Chip, tag, trạng thái | references/nhan.md |
| Tab | references/tab.md |
| Thẻ số liệu | references/kpi.md |
| Danh sách có trạng thái | references/list.md |
| Thanh tiến độ | references/tien-do.md |
| Popup hỏi xác nhận | references/popup.md |
| Toast | references/toast.md |
| Popup có bản mới | references/cap-nhat.md |
| Trạng thái rỗng | references/rong.md |
| Màn tải chữ W | references/tai.md |
| KPI kèm biểu đồ | references/kpi-bieu-do.md |
| Stepper trạng thái | references/stepper.md |
| Heatmap 12 tuần | references/heatmap.md |
| Bottom sheet | references/bottom-sheet.md |
| Chụp ảnh | references/chup-anh.md |
| App tour | references/app-tour.md |
| Menu chọn và chọn ngày | references/chon.md |
