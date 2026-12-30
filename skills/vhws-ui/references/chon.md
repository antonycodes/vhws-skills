# Menu chọn và chọn ngày

Thay menu và lịch của trình duyệt. Cứ viết <select> hoặc <input type="date"> như thường, JS tự đổi thành nút và mở menu của app. Máy tính mở cạnh ô, điện thoại trượt từ dưới lên. Giá trị, sự kiện change và form giữ nguyên.

```html
<div class="form">
  <label>Khu vực<select><option>Hà Nội</option><option>TP. HCM</option><option>Đà Nẵng</option></select></label>
  <label>Ngày<input type="date" value="2026-01-10"></label>
  <label>Ngày giờ<input type="datetime-local"></label>
</div>
```

CSS và JS đã có trong `assets/`. Không chép lại, chỉ dùng đúng class ở trên.
