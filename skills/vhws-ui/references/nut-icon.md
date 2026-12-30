# Nút icon

Trên điện thoại ưu tiên nút icon. Luôn có aria-label và title. Icon nét 1.5, 24×24, không tô.

```html
<div class="actions">
  <button class="ibtn" aria-label="Sửa" title="Sửa"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button>
  <button class="ibtn" aria-label="Tải lại" title="Tải lại"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg></button>
  <button class="ibtn" aria-label="Xóa" title="Xóa"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg></button>
</div>
```

CSS và JS đã có trong `assets/`. Không chép lại, chỉ dùng đúng class ở trên.
