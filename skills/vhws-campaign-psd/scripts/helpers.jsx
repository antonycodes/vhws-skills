// Hàm dựng layer cho PSD campaign. Toạ độ và cỡ chữ tính bằng px, tính từ góc canvas (cộng góc artboard vào).
// Nạp: $.evalFile(".../helpers.jsx"). Mọi hàm nhận `parent` là document, artboard hoặc group.
app.displayDialogs = DialogModes.NO;
app.preferences.rulerUnits = Units.PIXELS;
app.preferences.typeUnits = TypeUnits.PIXELS;

function rgb(v) { var c = new SolidColor(); c.rgb.red = v[0]; c.rgb.green = v[1]; c.rgb.blue = v[2]; return c; }

function newLayer(parent, name) {
  var d = app.activeDocument, l = d.artLayers.add();
  l.name = name;
  if (parent != d) l.move(parent, ElementPlacement.INSIDE);
  d.activeLayer = l;
  return l;
}

function fillPoints(points, color) {
  var d = app.activeDocument;
  d.selection.select(points); d.selection.fill(rgb(color)); d.selection.deselect();
}
function box(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }

function toSmart(name) {
  executeAction(stringIDToTypeID("newPlacedLayer"), undefined, DialogModes.NO);
  var l = app.activeDocument.activeLayer;
  l.name = name;
  return l;
}

// Ô logo: khung giữ chỗ đúng khổ tối đa. kind = truong | clb | khoa | phong
function logoSlot(parent, kind, x, y, w, h) {
  newLayer(parent, "o trong");
  fillPoints(box(x, y, w, h), [200, 204, 214]);
  return toSmart("@logo-" + kind);
}

// Ô diễn giả: hình bán thân giữ chỗ, đáy trùng đáy ô
function speakerSlot(parent, x, y, w, h) {
  var color = [178, 186, 214], p = [], k, a;
  newLayer(parent, "bong dien gia");
  for (k = 0; k < 72; k++) { a = k * Math.PI / 36; p.push([x + w * 0.5 + w * 0.23 * Math.cos(a), y + h * 0.185 + h * 0.185 * Math.sin(a)]); }
  fillPoints(p, color);
  fillPoints([[x, y + h], [x + w * 0.03, y + h * 0.64], [x + w * 0.12, y + h * 0.52], [x + w * 0.3, y + h * 0.43], [x + w * 0.5, y + h * 0.4],
    [x + w * 0.7, y + h * 0.43], [x + w * 0.88, y + h * 0.52], [x + w * 0.97, y + h * 0.64], [x + w, y + h]], color);
  return toSmart("@dien-gia");
}

// Layer chữ một dòng, (x, y) là góc trên trái của chữ. font = tên PostScript.
function textLayer(parent, name, str, font, size, x, y, color) {
  var d = app.activeDocument, l = d.artLayers.add(), t;
  l.kind = LayerKind.TEXT; t = l.textItem;
  t.contents = str; t.font = font;
  t.size = new UnitValue(size * 72 / d.resolution, "px");
  t.color = rgb(color);
  t.position = [new UnitValue(x, "px"), new UnitValue(y, "px")];
  l.name = name;
  if (parent != d) l.move(parent, ElementPlacement.INSIDE);
  var b = l.bounds;
  l.translate(new UnitValue(x - b[0].value, "px"), new UnitValue(y - b[1].value, "px"));
  return l;
}

// Khung giữ bề ngang chữ (opacity 0, không ẩn). Tạo TRƯỚC layer chữ để nằm dưới chữ.
function holdFrame(parent, x, y, w, h) {
  var l = newLayer(parent, "Khung giu chu");
  fillPoints(box(x, y, w, h), [255, 255, 255]);
  l.opacity = 0;
  return l;
}

function saveLayeredPsd(doc, path) {
  var so = new PhotoshopSaveOptions();
  so.layers = true; so.embedColorProfile = true;
  app.activeDocument = doc;
  doc.saveAs(new File(path), so, false, Extension.LOWERCASE);
}
