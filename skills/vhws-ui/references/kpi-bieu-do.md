# KPI kèm biểu đồ

Chỉ vẽ biểu đồ khi có số thật. Nhãn ▲▼ là so với kỳ liền trước. Rê, chạm hoặc bấm phím mũi tên để xem từng mốc.

```html
<div class="kpis">
  <div class="kpi"><span>Người tham dự</span><strong>1.240</strong><em class="up">▲ 12%</em>
    <div class="spark" data-vals="620,710,680,900,1107,1240" data-labels="T7,T8,T9,T10,T11,T12"></div></div>
  <div class="kpi"><span>Task trễ</span><strong>7</strong><em class="dn">▲ 40%</em>
    <div class="spark" data-vals="3,6,4,2,5,7" data-labels="T7,T8,T9,T10,T11,T12"></div></div>
</div>
```

CSS và JS đã có trong `assets/`. Không chép lại, chỉ dùng đúng class ở trên.
