# Bottom sheet

Menu "Thêm" và các lựa chọn trên điện thoại. Trượt từ dưới lên, bấm nền hoặc Esc để đóng. Mỗi dòng cao 52px.

```html
<button class="secondary" data-sheet="sheetDemo">Mở bottom sheet</button>
<dialog class="sheet" id="sheetDemo" aria-label="Thêm">
  <div class="sheet-grip"></div>
  <button type="button">Sửa workshop</button>
  <button type="button">Chia sẻ link</button>
  <button type="button">Tải báo cáo</button>
  <button type="button">Đóng</button>
</dialog>
```

CSS và JS đã có trong `assets/`. Không chép lại, chỉ dùng đúng class ở trên.
