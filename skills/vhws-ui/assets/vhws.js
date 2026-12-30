/* Nút tiến trình */
{
const RING_C=2*Math.PI*12;
const RING='<span class="ring" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12"/><circle cx="14" cy="14" r="12" stroke-dasharray="'+RING_C+'" stroke-dashoffset="'+RING_C+'"/><circle cx="14" cy="14" r="12" stroke-dasharray="8 '+RING_C+'"/></svg><b>0</b></span>';
const busyWait=ms=>new Promise(r=>setTimeout(r,ms));

function uiError(title,reason){return new Promise(done=>{
  const d=document.createElement('dialog');
  d.className='ui-ask';d.setAttribute('role','alertdialog');
  d.innerHTML='<form method="dialog"><p></p><p class="ui-why"></p><div class="ui-ask-f"><button class="secondary" value="">Đóng</button><button class="primary" value="1">Thử lại</button></div></form>';
  d.querySelector('p').textContent=title;
  d.querySelector('.ui-why').textContent=reason;
  d.onclose=()=>{d.remove();done(d.returnValue==='1')};
  document.body.append(d);d.showModal()})}

/* Dùng: if(await uiBusy(btn,()=>goiServer(),{busy:'Đang lưu',done:'Đã lưu',fail:'Chưa lưu được'}))toast('Đã lưu.') */
/* true = xong. false = lỗi (đã báo trên nút và popup) hoặc đang chạy dở. Bấm "Thử lại" = bấm lại nút. */
async function uiBusy(btn,job,{busy='Đang xử lý',done='Xong',fail='Chưa làm được'}={}){
  if(btn.disabled)return false;
  const html=btn._html??=btn.innerHTML,t0=performance.now();
  btn.classList.remove('is-fail');
  btn.style.width='';btn.style.width=btn.offsetWidth+'px';
  btn.disabled=true;btn.classList.add('is-busy');btn.setAttribute('aria-busy','true');
  btn.innerHTML=RING+'<span></span>';
  const arc=btn.querySelectorAll('circle')[1],num=btn.querySelector('b'),label=btn.lastElementChild;
  label.textContent=busy;
  let p=0,full=false,last=t0;
  const set=v=>{p=v;arc.style.strokeDashoffset=RING_C*(1-v/100);num.textContent=Math.min(99,Math.floor(v))};
  const tick=setInterval(()=>{const now=performance.now(),dt=now-last;last=now;
    set(full?Math.min(100,p+dt*.35):Math.max(p,95*(1-Math.exp(-(now-t0)/1400))))},30);
  try{
    await job();
    await busyWait(Math.max(0,700-(performance.now()-t0)));
    full=true;while(p<100)await busyWait(30);
    btn.classList.remove('is-busy');btn.classList.add('is-done');num.outerHTML='<svg class="tick" viewBox="0 0 28 28"><path d="M8.5 14.5l4 4 7.5-8"/></svg>';label.textContent=done;
    await busyWait(600);
  }catch(e){
    btn.classList.remove('is-busy');btn.classList.add('is-fail');btn.removeAttribute('aria-busy');
    num.textContent='!';label.textContent=fail;btn.disabled=false;
    uiError(fail,e.message).then(again=>{if(again)btn.click()});
    return false;
  }finally{clearInterval(tick)}
  btn.classList.remove('is-done');btn.removeAttribute('aria-busy');
  btn.innerHTML=html;delete btn._html;btn.style.width='';btn.disabled=false;
  return true}

document.addEventListener('click',e=>{const b=e.target.closest('[data-busy-demo]');if(!b)return;const k=b.dataset.busyDemo;
  uiBusy(b,async()=>{await busyWait(k==='err'?1200:+k);if(k==='err')throw new Error('Lark không phản hồi. Dữ liệu bạn nhập vẫn còn trên form.')},{busy:'Đang lưu',done:'Đã lưu',fail:'Chưa lưu được'})
  .then(ok=>{if(!ok)return;const t=document.createElement('i');t.dataset.toast='Đã lưu.';document.body.append(t);t.click();t.remove()})});
}

/* Chip, tag, trạng thái */
{
document.addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;
  c.parentElement.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===c))});
}

/* Tab */
{
document.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(!t)return;
  t.parentElement.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x===t))});
}

/* Popup hỏi xác nhận */
{
function uiConfirm(msg){return new Promise(done=>{
  const d=document.createElement('dialog'),danger=/^(Xóa|Gỡ|Bỏ) /.exec(msg);
  d.className='ui-ask';
  d.innerHTML='<form method="dialog"><p></p><div class="ui-ask-f"><button class="secondary" value="">Quay lại</button><button class="primary" value="1"></button></div></form>';
  d.querySelector('p').textContent=msg;
  d.querySelector('.primary').textContent=danger?danger[1]:'Đồng ý';
  d.onclose=()=>{d.remove();done(d.returnValue==='1')};
  document.body.append(d);d.showModal();
  d.querySelector(danger?'.secondary':'.primary').focus()})}

document.addEventListener('click',e=>{const b=e.target.closest('[data-ask]');if(b)uiConfirm(b.dataset.ask)});
}

/* Toast */
{
let toastTimer;
function toast(msg,err){
  document.querySelector('.toast')?.remove();
  const t=document.createElement('div');t.className='toast'+(err?' err':'');t.setAttribute('role','status');t.textContent=msg;
  document.body.append(t);clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.remove(),4500)}

document.addEventListener('click',e=>{const b=e.target.closest('[data-toast]');if(b)toast(b.dataset.toast,'err' in b.dataset)});
}

/* Popup có bản mới */
{
// Trong app: showUpdate(()=>location.reload()). Đổi tên app và ảnh logo cho đúng.
function showUpdate(onGo){
  document.querySelector('.upbar')?.remove();
  const d=document.createElement('div');d.className='upbar';d.setAttribute('role','status');
  d.innerHTML='<div class="up-row"><span class="up-logo"><img src="/icon-192.png" alt="" width="44" height="44"><i></i></span><span class="up-txt"><b>Có bản cập nhật mới</b><small>VHWS Workspace</small></span><button type="button" class="up-x" aria-label="Để sau">×</button></div><button type="button" class="primary up-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/></svg>Cập nhật ngay</button>';
  d.querySelector('.up-x').onclick=()=>d.remove();
  d.querySelector('.up-go').onclick=e=>{e.currentTarget.disabled=true;onGo(d)};
  document.body.append(d)}

document.addEventListener('click',e=>{if(e.target.closest('[data-update]'))showUpdate(d=>setTimeout(()=>d.remove(),1400))});
}

/* KPI kèm biểu đồ */
{
function vhSpark(el){
  const v=el.dataset.vals.split(',').map(Number),lab=(el.dataset.labels||'').split(',');
  if(v.length<2)return;
  const lo=Math.min(...v),span=Math.max(...v)-lo||1;
  const p=v.map((x,i)=>[i*100/(v.length-1),36-(x-lo)/span*32]);
  const d=p.map(([x,y],i)=>{if(!i)return 'M'+x+' '+y;const [px,py]=p[i-1],m=(px+x)/2;return 'C'+m+' '+py+' '+m+' '+y+' '+x+' '+y}).join('');
  el.innerHTML='<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="'+d+'L100 40L0 40Z"/><path class="l" d="'+d+'"/></svg><i></i><b></b>';
  el.tabIndex=0;el.setAttribute('role','img');el.setAttribute('aria-label',v.map((x,i)=>(lab[i]||'')+' '+x).join(', '));
  const dot=el.querySelector('i'),tip=el.querySelector('b');let at=v.length-1;
  const show=(i,label)=>{at=Math.max(0,Math.min(v.length-1,i));dot.style.left=p[at][0]+'%';dot.style.top=p[at][1]/.4+'%';
    tip.style.left=Math.max(12,Math.min(88,p[at][0]))+'%';tip.textContent=label?(lab[at]||'')+': '+v[at].toLocaleString('vi-VN'):''};
  const move=e=>{const r=el.getBoundingClientRect();show(Math.round((e.clientX-r.left)/r.width*(v.length-1)),true)};
  el.onpointermove=el.onpointerdown=move;
  el.onpointerleave=el.onblur=()=>show(v.length-1);
  el.onkeydown=e=>{const step={ArrowLeft:-1,ArrowRight:1}[e.key];if(step){e.preventDefault();show(at+step,true)}};
  show(at)}
document.querySelectorAll('.spark').forEach(vhSpark);
}

/* Heatmap 12 tuần */
{
function vhHeat(el){
  const note=el.parentElement.querySelector('.heat-note');
  [...el.dataset.vals].forEach((c,i)=>{
    const b=document.createElement('button'),n=Number(c),late=c==='L';
    const text='Tuần '+(Math.floor(i/7)+1)+', ngày '+(i%7+1)+': '+(late?'có việc trễ':(n||0)+' việc xong');
    b.type='button';b.title=text;b.setAttribute('aria-label',text);b.setAttribute('aria-pressed','false');
    if(late)b.className='late';else b.style.setProperty('--v',n||0);
    b.onclick=()=>{el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(note)note.textContent=text};
    el.append(b)})}
document.querySelectorAll('.heat').forEach(vhHeat);
}

/* Bottom sheet */
{
document.addEventListener('click',e=>{
  const open=e.target.closest('[data-sheet]');
  if(open)return document.getElementById(open.dataset.sheet).showModal();
  const d=e.target.closest('dialog.sheet');
  if(d&&(e.target===d||e.target.closest('button')))d.close()});
}

/* Chụp ảnh */
{
function vhShot(el){
  const max=Number(el.dataset.max)||3,name=el.dataset.name||'Ảnh',files=[];
  const view=url=>{const d=document.createElement('dialog');d.className='viewer';d.setAttribute('aria-label',name);
    d.innerHTML='<img alt=""><button type="button" aria-label="Đóng">×</button>';
    d.querySelector('img').src=url;d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();
    document.body.append(d);d.showModal()};
  const draw=()=>{
    el.textContent='';el.classList.toggle('has',files.length>0);
    const h=document.createElement('b');h.textContent=name+' · '+files.length+'/'+max;el.append(h);
    files.forEach((f,i)=>{const fig=document.createElement('figure');
      fig.innerHTML='<button type="button"><img alt=""></button><button type="button" class="rm">×</button>';
      const [open,rm]=fig.querySelectorAll('button');fig.querySelector('img').src=f.url;
      open.setAttribute('aria-label','Xem '+name+' '+(i+1));rm.setAttribute('aria-label','Gỡ '+name+' '+(i+1));
      open.onclick=()=>view(f.url);
      rm.onclick=()=>{URL.revokeObjectURL(f.url);files.splice(i,1);draw()};
      el.append(fig)});
    if(files.length<max){const l=document.createElement('label');
      l.innerHTML='+ Chụp<input type="file" accept="image/*" capture="environment">';
      l.querySelector('input').onchange=e=>{const file=e.target.files[0];if(!file)return;
        files.push({file,url:URL.createObjectURL(file)});draw();
        el.dispatchEvent(new CustomEvent('shots',{bubbles:true,detail:files.map(x=>x.file)}))};
      el.append(l)}};
  draw()}
document.querySelectorAll('.shot').forEach(vhShot);
/* Lấy file để gửi server: el.addEventListener('shots', e => e.detail) */
}

/* App tour */
{
function vhTour(root){
  const steps=[...root.querySelectorAll('[data-tour]')];if(!steps.length)return;
  const d=document.createElement('dialog');d.className='tour';d.setAttribute('aria-label','Hướng dẫn');
  d.innerHTML='<div class="tour-spot"></div><div class="tour-card"><small></small><p aria-live="polite"></p><div><button type="button" class="ghost" data-t="skip">Bỏ qua</button><button type="button" class="secondary" data-t="prev">Trước</button><button type="button" class="primary" data-t="next"></button></div></div>';
  const [spot,card]=d.children;let i=0;
  const place=()=>{const r=steps[i].getBoundingClientRect(),h=card.offsetHeight;
    Object.assign(spot.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
    card.style.left=Math.max(12,Math.min(innerWidth-card.offsetWidth-12,r.left))+'px';
    card.style.top=Math.max(12,r.bottom+14+h<innerHeight?r.bottom+14:r.top-h-14)+'px'};
  const show=()=>{steps[i].scrollIntoView({block:'center'});
    d.querySelector('small').textContent='Bước '+(i+1)+'/'+steps.length;
    d.querySelector('p').textContent=steps[i].dataset.tour;
    d.querySelector('[data-t=prev]').disabled=!i;
    d.querySelector('[data-t=next]').textContent=i===steps.length-1?'Xong':'Tiếp';place()};
  d.onclick=e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;
    if(t==='skip'||(t==='next'&&i===steps.length-1))return d.close();
    i+=t==='next'?1:-1;show()};
  addEventListener('resize',place);
  d.onclose=()=>{removeEventListener('resize',place);d.remove()};
  document.body.append(d);d.showModal();show();d.querySelector('[data-t=next]').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tour-start]');
  if(b)vhTour(document.getElementById(b.dataset.tourStart))});
}

/* Menu chọn và chọn ngày */
{
const VP='select:not([multiple]):not([data-native]),input[type=date],input[type=datetime-local],input[type=time],input[type=month]';
const two=n=>String(n).padStart(2,'0');
const DOWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const CAL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4"/></svg>';
const nice=(t,v)=>{const [d,h]=v.split('T');if(t==='time')return v;const p=d.split('-');return t==='month'?'Tháng '+p[1]+'/'+p[0]:p[2]+'/'+p[1]+'/'+p[0]+(h?' · '+h:'')};

function vhPick(el){
  if(el.vp)return;
  const sel=el.tagName==='SELECT',b=el.vp=document.createElement('button');
  const name=el.getAttribute('aria-label')||[...(el.closest('label')?.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||'Chọn';
  b.type='button';b.className='vp';b.setAttribute('aria-haspopup','dialog');
  const paint=()=>{const text=sel?(el.selectedOptions[0]?.textContent||''):el.value&&nice(el.type,el.value);
    b.innerHTML='<span></span>'+(sel?DOWN:CAL);b.firstChild.textContent=text||(sel?'Chọn':el.type==='time'?'Chọn giờ':'Chọn ngày');
    b.classList.toggle('ph',!text);b.disabled=el.disabled;b.setAttribute('aria-label',name+': '+(text||'chưa chọn'))};
  for(const k of sel?['value','selectedIndex']:['value']){const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),k);
    Object.defineProperty(el,k,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);paint()}})}
  el.classList.add('vp-native');el.tabIndex=-1;el.before(b);
  el.addEventListener('change',paint);el.form?.addEventListener('reset',()=>setTimeout(paint));
  new MutationObserver(paint).observe(el,{childList:true,subtree:true,attributes:true});
  b.onclick=()=>vhOpen(el,b,name);
  paint()}

function vhOpen(el,anchor,name){
  const d=document.createElement('dialog');d.className='vm';d.setAttribute('aria-label',name);
  const set=v=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));d.close()};
  d.onclose=()=>{d.remove();anchor.focus({preventScroll:true})};
  for(const t of ['click','pointerdown','mousedown'])d.addEventListener(t,e=>{e.stopPropagation();if(t==='click'&&e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
  (el.closest('dialog')||document.body).append(d);
  el.tagName==='SELECT'?vhList(el,d,set):vhCal(el,d,set);
  d.showModal();
  if(innerWidth>760){const r=anchor.getBoundingClientRect(),h=d.offsetHeight;
    d.style.minWidth=Math.max(220,r.width)+'px';
    d.style.left=Math.max(8,Math.min(r.left,innerWidth-d.offsetWidth-8))+'px';
    d.style.top=(r.bottom+6+h<innerHeight?r.bottom+6:Math.max(8,r.top-6-h))+'px'}
  d.querySelector('[aria-checked=true],[aria-pressed=true],input,button')?.focus()}

function vhList(el,d,set){
  const box=document.createElement('div');box.setAttribute('role','menu');
  const draw=q=>{box.textContent='';[...el.options].forEach(o=>{
    if(o.hidden||o.disabled||(q&&!o.text.toLocaleLowerCase('vi').includes(q)))return;
    const b=document.createElement('button');b.type='button';b.className='vm-i';b.textContent=o.text;
    b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',o.selected);b.onclick=()=>set(o.value);box.append(b)})};
  if(el.options.length>10){const s=document.createElement('input');s.type='search';s.placeholder='Tìm…';s.oninput=()=>draw(s.value.trim().toLocaleLowerCase('vi'));d.append(s)}
  d.addEventListener('keydown',e=>{const step={ArrowDown:1,ArrowUp:-1}[e.key];if(!step)return;e.preventDefault();
    const all=[...box.children],i=all.indexOf(document.activeElement);all[(i+step+all.length)%all.length]?.focus()});
  d.append(box);draw('')}

function vhCal(el,d,set){
  const type=el.type,now=new Date(),today=now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate());
  let [day,time]=type==='time'?['',el.value]:el.value.split('T');
  time=time||'09:00';
  let [y,m]=(day||today).split('-').map(Number);
  const draw=()=>{d.textContent='';
    if(type!=='time'){
      const month=type==='month',head=document.createElement('div');head.className='vc-head';
      head.innerHTML='<button type="button" aria-label="Trước">‹</button><span></span><button type="button" aria-label="Sau">›</button>';
      head.children[1].textContent=month?'Năm '+y:'Tháng '+m+'/'+y;
      [head.children[0],head.children[2]].forEach((b,i)=>b.onclick=()=>{const s=i?1:-1;if(month)y+=s;else{m+=s;if(m<1){m=12;y--}if(m>12){m=1;y++}}draw()});
      const g=document.createElement('div');g.className='vc-grid'+(month?' months':'');
      if(!month){['T2','T3','T4','T5','T6','T7','CN'].forEach(t=>g.insertAdjacentHTML('beforeend','<small>'+t+'</small>'));
        for(let i=(new Date(y,m-1,1).getDay()+6)%7;i>0;i--)g.append(document.createElement('i'))}
      for(let i=1,n=month?12:new Date(y,m,0).getDate();i<=n;i++){
        const key=month?y+'-'+two(i):y+'-'+two(m)+'-'+two(i),b=document.createElement('button');
        b.type='button';b.textContent=month?'Th '+i:i;b.setAttribute('aria-pressed',key===day);
        if(key===today)b.className='today';
        b.disabled=(el.min&&key<el.min.slice(0,key.length))||(el.max&&key>el.max.slice(0,key.length));
        b.onclick=()=>{if(type==='datetime-local'){day=key;draw()}else set(key)};g.append(b)}
      d.append(head,g)}
    if(type==='time'||type==='datetime-local'){
      const t=document.createElement('div');t.className='vc-time';
      const [h,mi]=time.split(':');
      [[24,1,h,'Giờ'],[60,5,mi,'Phút']].forEach(([n,step,cur,label],k)=>{const col=document.createElement('div');col.setAttribute('aria-label',label);
        const vals=[];for(let i=0;i<n;i+=step)vals.push(two(i));if(!vals.includes(cur))vals.push(cur);
        vals.sort().forEach(v=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.setAttribute('aria-pressed',v===cur);
          b.onclick=()=>{const p=time.split(':');p[k]=v;time=p.join(':');col.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};col.append(b)});
        t.append(col);requestAnimationFrame(()=>col.scrollTop=col.querySelector('[aria-pressed=true]').offsetTop-col.offsetTop-48)});
      d.append(t)}
    const foot=document.createElement('div');foot.className='vc-foot';
    const add=(text,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.style.cssText='min-height:40px;padding:0 14px;font-weight:600';b.onclick=fn;foot.append(b)};
    if(el.value&&!el.required)add('Xóa','ghost',()=>set(''));
    if(type==='time'||type==='datetime-local')add('Xong','primary',()=>set(type==='time'?time:(day||today)+'T'+time));
    if(foot.children.length)d.append(foot)};
  draw()}

document.querySelectorAll(VP).forEach(vhPick);
new MutationObserver(list=>list.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches(VP))vhPick(n);n.querySelectorAll(VP).forEach(vhPick)}))).observe(document.documentElement,{childList:true,subtree:true});
/* Bỏ bong bóng kiểm tra form của trình duyệt: tô đỏ ô sai thay vào */
document.addEventListener('invalid',e=>{e.preventDefault();const el=e.target.vp||e.target;el.setAttribute('aria-invalid','true');el.style.borderColor='var(--crit)';
  e.target.addEventListener('change',()=>{el.removeAttribute('aria-invalid');el.style.borderColor=''},{once:true});
  if(el.form?.querySelector(':invalid')===e.target)el.focus()},true);
}
