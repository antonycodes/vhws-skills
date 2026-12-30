---
name: vhws-campaign-psd
description: Dựng và kiểm tra file PSD gốc cho tab Campaign của VHWS Workspace (đặt tên layer, biến chữ, ô logo, ô ảnh diễn giả) để web tự tạo ấn phẩm cho từng workshop. Dùng khi người dùng muốn tạo, sửa, tối ưu hoặc kiểm tra PSD campaign, "setup PSD", "gắn layer", "PSD mẫu", ấn phẩm social/standee/backdrop của một hãng, hoặc khi web báo thiếu logo, chữ không thay, ảnh diễn giả lệch, kể cả khi họ chỉ gửi một file PSD và nói "làm cho tự điền được".
---

# PSD gốc cho Campaign VHWS

Mục tiêu: designer (hoặc bạn) đưa một file PSD, sau đó web tự điền chữ, logo, ảnh diễn giả cho từng workshop mà không phải sửa tay. Web chỉ hiểu những gì được đánh dấu đúng quy tắc, nên việc chính là đánh dấu cho đúng và chừa chỗ cho dữ liệu dài.

## Quy trình

1. **Xem file nguồn trước.** Chạy `node scripts/check-psd.js <file.psd>` để thấy artboard, layer đã gắn và lỗi. Mở file trong Photoshop, xuất từng artboard ra ảnh và nhìn bằng mắt: danh sách layer không cho biết cái gì đang đè lên cái gì.
2. **Hỏi nếu chưa rõ:** ấn phẩm nào (mỗi ấn phẩm một artboard), chỗ nào đổi theo workshop, phần nào có thể không có (CLB, diễn giả, quà).
3. **Không sửa file gốc.** Nhân bản rồi làm trên bản sao, lưu thành `<Hãng>_<Loại>_mau.psd`. File nguồn là tài sản của designer và thường đang làm dở.
4. **Đánh dấu layer** theo bảng dưới.
5. **Kiểm tra lại** bằng script (0 lỗi), xuất ảnh xem lại từng artboard.
6. **Thử trên web** với một workshop thật (mục "Thử trên web").

## Quy tắc đặt tên

| Muốn thay | Cách làm |
|---|---|
| Logo | Smart object tên đúng `@logo-truong`, `@logo-clb`, `@logo-khoa`, `@logo-phong` |
| Ảnh diễn giả | Smart object tên `@dien-gia` |
| Chữ | Gõ biến trong nội dung layer chữ, ví dụ `[DIỄN GIẢ]` |
| Phần có điều kiện | Group tên `?dien-gia`, `?clb`, `?qua` (thiếu dữ liệu thì ẩn cả group) |

Biến hợp lệ: `TRƯỜNG CLB GIỜ THỨ NGÀY PHÒNG ĐỊA CHỈ ĐỊA ĐIỂM CHỦ ĐỀ DIỄN GIẢ CHỨC DANH TRAINER MC QUÀ`. Biến lạ bị web từ chối khi lưu.

Tên chỉ cần từ đầu tiên đúng (`@logo-clb copy 2` vẫn nhận). Gõ biến ngay trong file là chắc nhất: web gắn tự động khi tải lên. Chữ mẫu kiểu "Speaker Name" chỉ được đoán ở lần mở đầu tiên khi chưa có chữ nào gắn, và đoán có thể sai.

## Bố cục để tự điền không vỡ

- **Logo:** mỗi loại một ô rỗng, đúng khổ tối đa logo được phép chiếm. Các ô đặt kề nhau cùng hàng được web ghép thành một dải liền, cao bằng nhau, canh giữa; thiếu logo nào thì dải tự dồn. Không để hai layer cùng tên `@logo-…` trong một artboard. Logo hãng và slogan cố định thì gộp một layer, không đặt tên `@`.
- **Ảnh diễn giả:** ô cao, **đáy ô nằm ngay trên hàng thông tin** vì ảnh được canh sát đáy và giữ tỉ lệ. Ảnh giữ chỗ vẽ hình bán thân để nhìn ra bố cục. Chữ thông tin (giờ, địa chỉ) đặt **trên** ảnh trong thứ tự layer để không bị che.
- **Tên và chức danh:** hai layer chữ riêng. Chữ dài được thu nhỏ để vừa khoảng trống; muốn giới hạn bề ngang thì đặt dưới chữ một hình chữ nhật opacity 0 (không ẩn) làm khung giữ, web lấy khung nhỏ nhất bao chữ làm bề rộng tối đa.
- **Chừa chỗ cho dữ liệu dài:** thử với tên diễn giả ~25 ký tự, địa chỉ 2 dòng, tên trường đầy đủ.
- **Dọn file:** bỏ layer đang ẩn, layer nằm ngoài artboard, nền trải qua nhiều artboard (cắt nền riêng cho từng artboard). Web tách mỗi artboard thành một PSD, nên layer thừa làm file nặng.
- **Artboard:** tên rõ ràng. Có chữ Poster, Standee, Backdrop, Banner, Slide, Thiệp mời hoặc Bảng tên thì web tự chọn loại; artboard vuông là Social Post. Loại khác (ví dụ Quà tặng) chọn trên web.

## Giới hạn

PSD hoặc PSB 8-bit RGB, tối đa 1 GB, lưu với **Maximize compatibility** (web lấy ảnh gộp để vẽ xem trước). Tối đa 60 artboard; file quá nhiều layer thì tách thành vài file.

## Làm việc với Photoshop từ dòng lệnh

Trên macOS chạy ExtendScript:

```bash
osascript -e 'with timeout of 600 seconds' -e 'tell application "Adobe Photoshop 2027" to do javascript (file "/duong/dan/script.jsx")' -e 'end timeout'
```

Đổi tên app theo bản đang cài. Nếu lệnh báo `-1712` (hết thời gian chờ), Photoshop đang kẹt: đừng gửi lại lệnh, nhờ người dùng kiểm tra hoặc buộc thoát rồi mở lại (vì có thể mất phần chưa lưu, để họ quyết). `scripts/helpers.jsx` có sẵn hàm tạo ô logo, ô diễn giả, layer chữ, khung giữ và lưu PSD; nạp bằng `$.evalFile("<đường dẫn skill>/scripts/helpers.jsx")`. Nếu không có Photoshop, đưa designer bảng quy tắc và danh sách việc cần làm theo từng artboard.

Smart object chứa chữ vẫn đọc được, nhưng khi cần chỉnh font hay vị trí thì chuyển thành layer thường (`placedLayerConvertToLayers`) trên bản sao. Font phải có trong VHWS Designer (nút Font), nếu không web báo thiếu font.

## Thử trên web

Campaign → chọn campaign → tab Thiết kế → Tải PSD lên → **Gắn dữ liệu** (kiểm tra chữ, chọn loại từng artboard, xem thử với workshop) → **Tạo ấn phẩm**, xem từng hình rồi mới lưu. Tải lên và lưu là ghi vào Drive và Lark thật: chỉ làm khi người dùng yêu cầu. Trước khi tạo hàng loạt, mở một PSD vừa tạo trong Designer xem còn đủ layer.

Web báo biến đỏ như `[GIỜ]` thường là workshop thiếu dữ liệu chứ không phải lỗi PSD. Ảnh diễn giả lấy "Ảnh chính" trong sổ diễn giả, nên là PNG đã tách nền.

## Khi quy tắc của web đổi

`scripts/psdlayers.js` là bản chép của `vhws_workspace/public/psdlayers.js`. Nếu làm việc trong repo đó, chép lại bản mới trước khi kiểm tra và cập nhật bảng trên cho khớp.
