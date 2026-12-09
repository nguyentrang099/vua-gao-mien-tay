/* Gạo Mekong – tương tác phía trình duyệt. Nội dung trang đã có sẵn trong HTML; script chỉ thêm lọc, giỏ hàng, bottom sheet. */
{
const D=JSON.parse(document.getElementById('gdx-data').textContent);
const P=D.products,BASE=D.base;
const SIZES=[2,5,10,25],OFF={2:0,5:0,10:3,25:6};
const FREQ={once:'Mua một lần','2w':'Mỗi 2 tuần','1m':'Mỗi tháng'};
const STOCK={ok:['Còn hàng','ok'],low:['Sắp hết','warn'],out:['Hết hàng','bad']};
const OLD={tam:'nangthom',taiwan:'tainguyen'};
const SUGG=['ST25','gạo thơm Lài','gạo huyết rồng','gạo dẻo mềm','cơm tấm','nếp gói bánh'];
const root=document.documentElement;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vnd=n=>n.toLocaleString('vi-VN')+' ₫';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const byId=id=>P.find(p=>p.id===id);
const bag=(p,s)=>Math.round(p.kg*s*(100-OFF[s])/100/1000)*1000;
const pad=n=>String(n).padStart(2,'0');
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let cart=(store.get('gdx-cart',[])||[]).map(l=>({id:OLD[l.id]||l.id,s:+l.s,q:+l.q,f:FREQ[l.f]?l.f:'once'})).filter(l=>byId(l.id)&&SIZES.includes(l.s)&&l.q>0);
const save=()=>store.set('gdx-cart',cart);
const totals=()=>{let kg=0,sub=0,n=0;for(const l of cart){const p=byId(l.id);kg+=l.s*l.q;sub+=bag(p,l.s)*l.q;n+=l.q}const ship=!n||kg>=20?0:20000;return{kg,sub,n,ship,all:sub+ship}};
const pic=(p,w)=>`<span class="pic ld"><img src="${BASE}images/${p.slug}-400.webp" srcset="${BASE}images/${p.slug}-400.webp 400w, ${BASE}images/${p.slug}.webp 800w" sizes="${w}px" width="400" height="400" alt="${esc(p.alt)}" decoding="async"></span>`;

/* ảnh: bỏ khung skeleton khi ảnh tải xong */
const imgDone=img=>img.parentElement&&img.parentElement.classList.remove('ld');
document.addEventListener('load',e=>{if(e.target.tagName==='IMG')imgDone(e.target)},true);
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')imgDone(e.target)},true);
$$('.pic img').forEach(i=>{if(i.complete)imgDone(i)});

/* toast */
const tEl=$('#toast');let tT;
const hideToast=()=>tEl.classList.remove('on');
function toast(msg,act){tEl.replaceChildren();const s=document.createElement('span');s.textContent=msg;tEl.append(s);if(act){const b=document.createElement('button');b.type='button';b.textContent=act.label;b.addEventListener('click',()=>{hideToast();act.fn()});tEl.append(b)}tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(hideToast,act?4500:2600)}

/* bottom sheet */
const scrim=$('#scrim'),pages=$$('.page');let cur=null,opener=null;
function openS(sh){if(cur&&cur!==sh){cur.classList.remove('open');cur.inert=true}else if(!cur){opener=document.activeElement}cur=sh;sh.inert=false;sh.classList.add('open');scrim.classList.add('on');root.classList.add('lock');pages.forEach(e=>e.inert=true);setTimeout(()=>$('h2',sh).focus({preventScroll:true}),60)}
function closeS(){if(!cur)return;const sh=cur;cur=null;sh.classList.remove('open');sh.style.transform='';sh.inert=true;scrim.classList.remove('on');root.classList.remove('lock');pages.forEach(e=>e.inert=false);if(sh.id==='cSheet'&&step==='done')setStep('cart');if(opener&&opener.isConnected)opener.focus({preventScroll:true})}
scrim.addEventListener('click',closeS);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)closeS()});
$$('.sheet').forEach(sh=>{const h=$('.shh',sh);let y0=null,dy=0;
  h.addEventListener('pointerdown',e=>{if(innerWidth>=768||e.target.closest('button'))return;y0=e.clientY;dy=0;sh.classList.add('drag');h.setPointerCapture(e.pointerId)});
  h.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);sh.style.transform=`translateY(${dy}px)`});
  const end=()=>{if(y0===null)return;y0=null;sh.classList.remove('drag');if(dy>90)closeS();else sh.style.transform=''};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end)});

/* chọn quy cách: dùng chung cho sheet và trang chi tiết */
const buyState=box=>box._s||(box._s={id:box.dataset.buy,s:5,q:1,f:'once'});
function renderBuy(box){const s=buyState(box),p=byId(s.id),out=p.stock==='out';
  const qv=$('[data-qv]',box);if(qv)qv.textContent=s.q;const m=$('[data-q="-1"]',box);if(m)m.disabled=s.q<=1;
  $$(`[data-add="${box.id}"]`).forEach(b=>{b.disabled=out;b.innerHTML=out?'Tạm hết hàng':b.hasAttribute('data-plain')?'Thêm vào giỏ':`Thêm vào giỏ · <span class="nw">${vnd(bag(p,s.s)*s.q)}</span>`});
  const sel=$('#bbSel');if(sel&&box.id==='buyBox'){sel.textContent=vnd(bag(p,s.s)*s.q);$('#bbSelSub').textContent=`Bao ${s.s} kg × ${s.q}${s.f!=='once'?' · '+FREQ[s.f]:''}`}}
document.addEventListener('change',e=>{const box=e.target.closest('[data-buy]');if(!box)return;const s=buyState(box);if(/size$/.test(e.target.name))s.s=+e.target.value;if(/freq$/.test(e.target.name))s.f=e.target.value;renderBuy(box)});
function addFrom(boxId){const box=document.getElementById(boxId);if(!box)return;const s=buyState(box),p=byId(s.id);if(p.stock==='out')return;
  const l=cart.find(x=>x.id===s.id&&x.s===s.s&&x.f===s.f);if(l)l.q=Math.min(99,l.q+s.q);else cart.push({id:s.id,s:s.s,q:s.q,f:s.f});save();renderCartUI(true);
  if(boxId==='pBody')closeS();toast(`Đã thêm ${p.short} · bao ${s.s} kg × ${s.q}`,{label:'Xem giỏ',fn:openCart})}

const optHTML=(name,items,cur)=>items.map(([v,l,sm])=>`<label><input type="radio" name="${name}" value="${v}"${v==cur?' checked':''}>${l}${sm?`<small>${sm}</small>`:''}</label>`).join('');
function openP(id){const p=byId(id);if(!p)return;const body=$('#pBody');body.dataset.buy=id;body._s=null;const s=buyState(body);const st=STOCK[p.stock];
  const similar=P.filter(x=>x.type===p.type&&x.id!==p.id&&x.stock!=='out').slice(0,3);
  $('#pTitle').textContent=p.name;
  body.innerHTML=`<div class="ptop">${pic(p,112)}<div>${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}<p class="meta">${esc(p.tl)} · ${esc(p.reg)}</p><p class="kg"><b>${vnd(p.kg)}</b>/kg</p><p class="stock ${st[1]}">${st[0]}</p></div></div>
  <p>${esc(p.d)}</p>
  ${p.stock==='out'?`<div class="box" style="margin-bottom:18px"><b>Loại này tạm hết hàng.</b><p class="hint" style="margin-bottom:8px">Bạn có thể chọn gạo tương tự:</p><div class="opt">${similar.map(x=>`<button type="button" class="chip" data-open="${x.id}">${esc(x.name)}</button>`).join('')}</div></div>`:`
  <fieldset class="fs"><legend>Quy cách bao</legend><div class="opt g4">${optHTML('psize',SIZES.map(z=>[z,z+' kg',OFF[z]?'−'+OFF[z]+'%':'']),s.s)}</div></fieldset>
  <div class="fs"><span class="lg">Số lượng bao</span><div class="qty"><button type="button" data-q="-1" aria-label="Bớt một bao">−</button><output data-qv aria-live="polite">1</output><button type="button" data-q="1" aria-label="Thêm một bao">+</button></div></div>
  <fieldset class="fs"><legend>Tần suất giao</legend><div class="opt">${optHTML('pfreq',Object.entries(FREQ),s.f)}</div><p class="hint">Giao định kỳ: cửa hàng gọi xác nhận trước mỗi lần giao, hủy lúc nào cũng được.</p></fieldset>`}
  <p><a href="${BASE}${p.slug}/">Xem chi tiết, cách nấu và hỏi đáp về ${esc(p.name)}</a></p>`;
  $$('.pic img',body).forEach(i=>{if(i.complete)imgDone(i)});
  renderBuy(body);openS($('#pSheet'));body.scrollTop=0}

/* giỏ hàng */
let step='cart';
const cSheet=$('#cSheet');
function renderCart(){const t=totals();
  $('#cList').innerHTML=cart.length?cart.map((l,i)=>{const p=byId(l.id);return `<div class="cl">${pic(p,56)}<span class="nm">${esc(p.name)}</span><b class="nw">${vnd(bag(p,l.s)*l.q)}</b><span class="meta">Bao ${l.s} kg · ${vnd(bag(p,l.s))}${l.f!=='once'?' · '+FREQ[l.f]:''}</span><div class="row"><div class="qty"><button type="button" data-cq="${i}" data-d="-1" aria-label="Bớt một bao ${esc(p.name)}"${l.q<=1?' disabled':''}>−</button><output>${l.q}</output><button type="button" data-cq="${i}" data-d="1" aria-label="Thêm một bao ${esc(p.name)}">+</button></div><button type="button" class="lnk" data-del="${i}">Xóa</button></div></div>`}).join(''):
  `<div class="state"><h3>Giỏ hàng đang trống</h3><p>Chọn vài bao gạo để bắt đầu. Đơn từ 20 kg được miễn phí giao.</p></div>`;
  $$('#cList .pic img').forEach(i=>{if(i.complete)imgDone(i)});
  $('#cSum').innerHTML=cart.length?`<div style="margin-top:14px">${t.kg<20?`<p class="sm-t" style="margin:0">Thêm <b>${20-t.kg} kg</b> nữa để được miễn phí giao</p>`:`<p class="sm-t ok" style="margin:0">Đơn của bạn được miễn phí giao</p>`}<div class="meter" aria-hidden="true"><i style="width:${Math.min(100,t.kg/20*100)}%"></i></div></div>
  <div class="sr2"><span>Tổng khối lượng</span><span>${t.kg} kg</span></div><div class="sr2"><span>Tạm tính</span><span>${vnd(t.sub)}</span></div><div class="sr2"><span>Phí giao hàng</span><span>${t.ship?vnd(t.ship):'Miễn phí'}</span></div><div class="sr2 tot"><span>Tổng cộng</span><span>${vnd(t.all)}</span></div>`:''}
function renderCF(){const t=totals(),f=$('#cFoot');
  if(step==='cart')f.innerHTML=t.n?`<button type="button" class="btn amb grow" data-act="toInfo">Tiếp tục · <span class="nw">${vnd(t.all)}</span></button>`:`<button type="button" class="btn amb grow" data-act="shop">Xem các loại gạo</button>`;
  else if(step==='info')f.innerHTML=`<button type="button" class="btn ghost" data-act="toCart">Quay lại</button><button type="submit" form="oform" class="btn amb grow" id="cSubmit"${t.n?'':' disabled'}>Đặt hàng · <span class="nw">${vnd(t.all)}</span></button>`;
  else f.innerHTML=`<button type="button" class="btn ghost" data-act="close">Đóng</button><button type="button" class="btn pri grow" data-act="copy">Sao chép đơn</button>`}
function setStep(s){step=s;['cart','info','done'].forEach(k=>{$('#c-'+k).hidden=k!==s});$('#cTitle').textContent={cart:'Giỏ hàng',info:'Thông tin giao hàng',done:'Đã tạo đơn hàng'}[s];renderCF();$('#cBody').scrollTop=0}
function openCart(){renderCart();setStep(step==='done'?'cart':step);openS(cSheet)}
function renderCartUI(bump){const t=totals();
  $$('[data-cnt]').forEach(e=>{e.textContent=t.n;e.dataset.n=t.n;if(bump&&!RM){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}});
  const bt=$('#bbTotal');if(bt){bt.textContent=t.n?vnd(t.all):'Giỏ trống';$('#bbSub').textContent=t.n?`${t.n} bao · ${t.kg} kg${t.ship?'':' · miễn phí giao'}`:'Chọn gạo bên dưới';$('#bbGo').textContent=t.n?'Đặt gạo':'Chọn gạo'}
  if(cur===cSheet&&step!=='done'){renderCart();renderCF()}}

/* form đặt hàng */
const form=$('#oform');
const RULES={fName:v=>v.trim().length>=2||'Nhập họ tên người nhận',fPhone:v=>/^(0|84|\+84)[35789]\d{8}$/.test(v.replace(/[\s.\-]/g,''))||'Số điện thoại gồm 10 số, ví dụ 0912 345 678',fAddr:v=>v.trim().length>=8||'Nhập số nhà, đường, phường/xã, quận/huyện'};
function check(id){const el=document.getElementById(id),r=RULES[id](el.value),msg=r===true?'':r;el.setAttribute('aria-invalid',msg?'true':'false');$('#e-'+id).textContent=msg;return !msg}
Object.keys(RULES).forEach(id=>{const el=document.getElementById(id);el.addEventListener('blur',()=>{if(el.value)check(id)});el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true')check(id)})});
const draft=store.get('gdx-draft',{});['fName','fPhone','fAddr','fNote'].forEach(id=>{if(draft[id])document.getElementById(id).value=draft[id]});
form.addEventListener('input',()=>{const d={};['fName','fPhone','fAddr','fNote'].forEach(id=>d[id]=document.getElementById(id).value);store.set('gdx-draft',d)});
(()=>{const now=new Date(),W=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];let first=true;
  $('#fDates').innerHTML=[0,1,2].map(i=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);const late=i===0&&now.getHours()>=15;const name=i===0?'Hôm nay':i===1?'Ngày mai':W[d.getDay()];const v=`${name}, ${pad(d.getDate())}/${pad(d.getMonth()+1)}`;const ck=!late&&first;if(ck)first=false;
    return `<label><input type="radio" name="fDate" value="${v}"${ck?' checked':''}${late?' disabled':''}>${name}<small style="color:var(--mut);font-weight:500">${late?'Đã qua 15:00':pad(d.getDate())+'/'+pad(d.getMonth()+1)}</small></label>`}).join('')})();
form.addEventListener('submit',e=>{e.preventDefault();if(!cart.length)return;
  const bad=Object.keys(RULES).filter(id=>!check(id));$('#errsum').textContent=bad.length?`Còn ${bad.length} mục cần sửa trước khi đặt hàng.`:'';
  if(bad.length){const el=document.getElementById(bad[0]);el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});return}
  const btn=$('#cSubmit');btn.disabled=true;btn.innerHTML='<span class="spin" aria-hidden="true"></span> Đang tạo đơn…';
  setTimeout(()=>{const t=totals(),d=new Date(),v=n=>(form.querySelector(`input[name=${n}]:checked`)||{}).value||'';
    const tags=$$('input[name=fTag]:checked',form).map(i=>i.value),note=$('#fNote').value.trim();
    const code=`GMK${String(d.getFullYear()).slice(2)}${pad(d.getMonth()+1)}${pad(d.getDate())}-${Math.floor(100+Math.random()*900)}`;
    const lines=cart.map(l=>{const p=byId(l.id);return `• ${p.name}, bao ${l.s} kg × ${l.q}${l.f!=='once'?' ('+FREQ[l.f]+')':''} = ${vnd(bag(p,l.s)*l.q)}`}).join('\n');
    const txt=`Mã đơn: ${code}\nNgười nhận: ${$('#fName').value.trim()} · ${$('#fPhone').value.trim()}\nĐịa chỉ: ${$('#fAddr').value.trim()}\nGiao: ${v('fDate')}, ${v('fTime')}\n${lines}\nPhí giao: ${t.ship?vnd(t.ship):'Miễn phí'}\nTổng cộng: ${vnd(t.all)}\nThanh toán: ${v('fPay')}${tags.length||note?`\nGhi chú: ${[...tags,note].filter(Boolean).join('; ')}`:''}`;
    $('#oCode').textContent=code;$('#oText').textContent=txt;cart=[];save();renderCartUI();setStep('done');toast('Đã tạo đơn '+code)},700)});
function copyOrder(){const txt=$('#oText').textContent;const fb=()=>{const r=document.createRange();r.selectNodeContents($('#oText'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Không sao chép tự động được. Đã chọn sẵn nội dung, hãy bấm Sao chép.')};
  try{navigator.clipboard.writeText(txt).then(()=>toast('Đã sao chép đơn hàng. Dán vào Zalo để gửi cửa hàng.'),fb)}catch(e){fb()}}

/* bàn phím ảo: giữ sheet và nút đặt hàng phía trên bàn phím */
const vv=window.visualViewport;
const vvUpd=()=>{const kb=Math.max(0,innerHeight-vv.height-vv.offsetTop);root.style.setProperty('--kb',kb+'px');root.style.setProperty('--vvh',vv.height+'px');root.classList.toggle('kbd',kb>80)};
if(vv){vv.addEventListener('resize',vvUpd);vv.addEventListener('scroll',vvUpd)}
const isText=t=>t.matches&&t.matches('input:not([type=radio]):not([type=checkbox]),textarea');
document.addEventListener('focusin',e=>{if(!isText(e.target))return;root.classList.add('typing');if(e.target.closest('.sheet'))setTimeout(()=>e.target.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'}),280)});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!isText(document.activeElement))root.classList.remove('typing')},50));

/* tìm kiếm và lọc (trang chủ) */
const q=$('#q');let cat='all';
const cards=$$('[data-card]');
function apply(){if(!q)return;const words=norm(q.value).trim().split(/\s+/).filter(Boolean);let n=0;
  cards.forEach(c=>{const ok=(cat==='all'||c.dataset.type===cat)&&words.every(w=>c.dataset.hay.includes(w));c.hidden=!ok;if(ok)n++});
  $('#qx').hidden=!q.value;$('#empty').hidden=n>0;$('#emptyQ').textContent=q.value.trim()||($(`[data-cat="${cat}"]`)||{}).textContent||'';
  $('#count').textContent=words.length||cat!=='all'?`${n} loại gạo phù hợp`:`${cards.length} loại gạo`;
  const sg=$('#sugg');if(!words.length)sg.innerHTML='<span>Gợi ý:</span>'+SUGG.map(s=>`<button type="button" class="chip" data-sq="${esc(s)}">${esc(s)}</button>`).join('');
  else{const hit=cards.filter(c=>!c.hidden).slice(0,4);sg.innerHTML=hit.length?'<span>Kết quả:</span>'+hit.map(c=>{const p=byId(c.dataset.id);return `<button type="button" class="chip" data-open="${p.id}">${esc(p.name)}</button>`}).join(''):''}}
if(q){q.addEventListener('input',apply);$('#qform').addEventListener('submit',e=>{e.preventDefault();q.blur();$('#count').scrollIntoView({block:'start',behavior:RM?'auto':'smooth'})});apply()}
function setCat(c){cat=c;$$('[data-cat]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.cat===c)));apply()}

/* băng chuyền quy trình */
const rail=$('#rail');
if(rail){const dots=$$('#rdots i'),gap=14;const w=()=>rail.firstElementChild.getBoundingClientRect().width+gap;let raf=0;
  const upd=()=>{raf=0;const i=Math.round(rail.scrollLeft/w());dots.forEach((d,k)=>d.classList.toggle('on',k===i));$('#rprev').disabled=rail.scrollLeft<4;$('#rnext').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4};
  rail.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
  const go=d=>rail.scrollBy({left:d*w(),behavior:RM?'auto':'smooth'});
  $('#rprev').addEventListener('click',()=>go(-1));$('#rnext').addEventListener('click',()=>go(1));
  rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});upd()}

/* bảng cuộn ngang: hiện dải mờ khi còn nội dung bên phải */
$$('.tw').forEach(tw=>{const s=$('.scroll',tw);const u=()=>tw.classList.toggle('more',s.scrollLeft+s.clientWidth<s.scrollWidth-4);s.addEventListener('scroll',u,{passive:true});const ro=new ResizeObserver(u);ro.observe(s);u()});

/* nhấn */
const A={close:closeS,cart:openCart,toInfo:()=>setStep('info'),toCart:()=>setStep('cart'),copy:copyOrder,
  shop:()=>{closeS();const t=document.getElementById('san-pham');if(t)setTimeout(()=>t.scrollIntoView({behavior:RM?'auto':'smooth'}),60);else location.href=BASE+'#san-pham'},
  bbgo:()=>totals().n?openCart():A.shop(),
  reset:()=>{q.value='';setCat('all')},clearq:()=>{q.value='';apply();q.focus()}};
document.addEventListener('click',e=>{const t=e.target;if(e.defaultPrevented)return;
  const o=t.closest('[data-open]');if(o){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();openP(o.dataset.open);return}
  const c=t.closest('[data-cat]');if(c&&q){e.preventDefault();setCat(c.dataset.cat);c.scrollIntoView({inline:'nearest',block:'nearest'});return}
  const sq=t.closest('[data-sq]');if(sq){q.value=sq.dataset.sq;apply();return}
  const a=t.closest('[data-act]');if(a&&A[a.dataset.act]){e.preventDefault();A[a.dataset.act](a);return}
  const qb=t.closest('[data-q]');if(qb){const box=qb.closest('[data-buy]');const s=buyState(box);s.q=Math.min(20,Math.max(1,s.q+ +qb.dataset.q));renderBuy(box);return}
  const ad=t.closest('[data-add]');if(ad){addFrom(ad.dataset.add);return}
  const cq=t.closest('[data-cq]');if(cq){const l=cart[+cq.dataset.cq];l.q=Math.max(1,Math.min(99,l.q+ +cq.dataset.d));save();renderCartUI();return}
  const del=t.closest('[data-del]');if(del){const i=+del.dataset.del,l=cart.splice(i,1)[0];save();renderCartUI();toast(`Đã xóa ${byId(l.id).short} khỏi giỏ`,{label:'Hoàn tác',fn:()=>{cart.splice(i,0,l);save();renderCartUI()}});return}});

const bb=$('#buyBox');if(bb)renderBuy(bb);
renderCartUI();
}

/* Nút liên hệ góc dưới phải: lời chào hiện sau 4 giây (mỗi phiên một lần), bấm nút mở khung Zalo / gọi điện. */
{
const fab=document.getElementById('fab');
if(fab){
  const btn=document.getElementById('fabBtn'),panel=document.getElementById('fabPanel'),tip=document.getElementById('fabTip');
  const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}}};
  const hideTip=()=>{tip.hidden=true;ss.set('gm-tip','1')};
  const setOpen=o=>{panel.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o){hideTip();panel.querySelector('a').focus({preventScroll:true})}};
  btn.addEventListener('click',e=>{e.preventDefault();setOpen(panel.hidden)});
  document.getElementById('fabTipX').addEventListener('click',hideTip);
  tip.addEventListener('click',e=>{if(e.target===tip)setOpen(true)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);btn.focus()}});
  document.addEventListener('click',e=>{if(!panel.hidden&&!fab.contains(e.target))setOpen(false)});
  if(!ss.get('gm-tip'))setTimeout(()=>{if(panel.hidden)tip.hidden=false},4000);
}
}
