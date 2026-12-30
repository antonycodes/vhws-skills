# Nút tiến trình

Cho nút gọi server: vòng xoay kèm % (ước lượng, đến 99), xong thì hiện dấu tích, nút xanh rồi mới báo Toast. Lỗi thì đỏ ngay trên nút, kèm popup lý do.

```html
<div class="actions">
  <button class="primary" data-busy-demo="1500">Lưu thay đổi</button>
  <button class="secondary" data-busy-demo="200">Lưu nhanh</button>
  <button class="secondary" data-busy-demo="err">Thử lỗi</button>
</div>
```

CSS và JS đã có trong `assets/`. Không chép lại, chỉ dùng đúng class ở trên.
