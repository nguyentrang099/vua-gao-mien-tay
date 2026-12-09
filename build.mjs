// Dựng site tĩnh (SSG): node build.mjs  →  dist/
import fs from 'node:fs';
import { SITE, SHOP, CATS, PRODUCTS, REGIONS, COOK, KEEP, GUIDE, FAQ, STEPS, TIPS } from './src/data.mjs';

const OUT = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);
const SIZES = [2, 5, 10, 25], OFF = { 2: 0, 5: 0, 10: 3, 25: 6 };
const STOCK = { ok: ['Còn hàng', 'ok', 'InStock'], low: ['Sắp hết', 'warn', 'LimitedAvailability'], out: ['Hết hàng', 'bad', 'OutOfStock'] };
const FREQ = [['once', 'Mua một lần'], ['2w', 'Mỗi 2 tuần'], ['1m', 'Mỗi tháng']];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = n => n.toLocaleString('vi-VN') + ' ₫';
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const bag = (p, s) => Math.round(p.kg * s * (100 - OFF[s]) / 100 / 1000) * 1000;
const cat = id => CATS.find(c => c.id === id);
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const lower1 = s => s[0].toLowerCase() + s.slice(1);
PRODUCTS.forEach(p => {
  p.tl = cat(p.type).name;
  p.alt = `Bao ${lower1(p.name)} in nhãn ${p.short}, gạo ${p.tl.replace(/^Gạo /, '').toLowerCase()} vùng ${p.reg}`;
  p.title = `${p.name} chính gốc, túi 2–25 kg | ${SHOP.name}`;
  if (p.title.length > 60) p.title = `${p.name} chính gốc, bao 2–25kg | ${SHOP.name}`;
  if (p.title.length > 60) p.title = `${p.name} chính gốc | ${SHOP.name}`;
  p.meta = `${p.name}: ${p.d.replace(/\.$/, '').replace(/\. /g, ', ')}. Giá từ ${vnd(p.kg)}/kg, bao 2–25 kg, xay mới theo đơn, giao tận nhà.`;
});
const warn = [];
const checkLen = (where, t, d) => { if (t.length < 40 || t.length > 62) warn.push(`${where}: title ${t.length} ký tự`); if (d.length < 120 || d.length > 165) warn.push(`${where}: description ${d.length} ký tự`); };

/* ---------- phần dùng chung ---------- */
const LOGO = `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#2E6F40"/><path d="M17 28V10" stroke="#FAF7F2" stroke-width="2"/><g fill="#E8A93A"><ellipse cx="13" cy="13" rx="2.4" ry="4" transform="rotate(-30 13 13)"/><ellipse cx="21" cy="13" rx="2.4" ry="4" transform="rotate(30 21 13)"/><ellipse cx="13" cy="20" rx="2.4" ry="4" transform="rotate(-30 13 20)"/><ellipse cx="21" cy="20" rx="2.4" ry="4" transform="rotate(30 21 20)"/><ellipse cx="17" cy="8" rx="2.4" ry="4"/></g></svg>`;
const BAG_IC = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`;
const PHONE_IC = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>`;

const ORG = {
  '@type': 'GroceryStore', '@id': SITE + '/#store', name: SHOP.name, url: SITE + '/', logo: SITE + '/assets/logo.png', image: SITE + '/og-image.jpg',
  telephone: SHOP.phoneIntl, email: SHOP.email, priceRange: `${vnd(Math.min(...PRODUCTS.map(p => p.kg)))} – ${vnd(Math.max(...PRODUCTS.map(p => p.kg)))}/kg`,
  address: { '@type': 'PostalAddress', streetAddress: `${SHOP.street}, ${SHOP.ward}`, addressLocality: SHOP.district, addressRegion: SHOP.city, postalCode: SHOP.postal, addressCountry: 'VN' },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: SHOP.open, closes: SHOP.close }],
  sameAs: [SHOP.zalo, SHOP.facebook],
};
const crumbLD = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
const faqLD = list => ({ '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

function head({ base, path, title, desc, type = 'website', image = '/og-image.jpg', imgW = 1200, imgH = 630, schema, preload = '' }) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="claude:search" content="Website bán gạo đặc sản miền Tây: ST25, thơm Lài, huyết rồng, nếp. Người xem tìm và lọc gạo, chọn bao 2–25 kg trong bảng trượt từ dưới lên, xem giỏ và đặt hàng giao tận nhà. Màu xanh lúa, vàng lúa chín và nền kem gạo, có tranh ruộng và kênh miền Tây. Giống một cửa hàng gạo online.">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#2E6F40">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${esc(SHOP.name)}">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="${imgW}">
<meta property="og:image:height" content="${imgH}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&amp;display=swap">
<link rel="stylesheet" href="${base}assets/app.css">
${preload}${ld({ '@context': 'https://schema.org', '@graph': schema })}
</head>
<body>`;
}

const nav = base => `<div class="page"><nav class="top" aria-label="Chính"><div class="wrap">
  <a class="logo" href="${base || './'}">${LOGO}${esc(SHOP.name)}</a>
  <div class="links"><a href="${base}#san-pham">Sản phẩm</a><a href="${base}#so-sanh">So sánh</a><a href="${base}#nau-com">Cách nấu</a><a href="${base}#hoi-dap">Hỏi đáp</a><a href="#lien-he">Liên hệ</a></div>
  <a class="icon call" href="tel:${SHOP.phoneIntl}" aria-label="Gọi ${SHOP.phone}">${PHONE_IC}<span class="nw">${SHOP.phone}</span></a>
  <a class="icon" href="${base}#san-pham" data-act="cart" aria-label="Giỏ hàng">${BAG_IC}<span class="cnt" data-cnt data-n="0">0</span></a>
</div></nav>`;

const footer = () => `<footer class="band" id="lien-he"><div class="wrap">
  <div><p class="fh">${esc(SHOP.name)}</p><p>${esc(SHOP.tagline)}.</p></div>
  <div><p class="fh">Liên hệ</p><p>Hotline, Zalo: <a href="tel:${SHOP.phoneIntl}" class="nw">${SHOP.phone}</a></p><p>Email: <a href="mailto:${SHOP.email}">${SHOP.email}</a></p></div>
  <address style="font-style:normal"><p class="fh">Cửa hàng</p><p>${esc(SHOP.street)}, ${esc(SHOP.ward)}, ${esc(SHOP.district)}, ${esc(SHOP.city)}</p><p>Mở cửa ${esc(SHOP.hours)}</p></address>
  <div><p class="fh">Danh mục</p><p>${CATS.map(c => `<a href="__BASE__${c.slug}/">${esc(c.name)}</a>`).join(' · ')}</p><p class="sample">Tên, giá, địa chỉ và số điện thoại trên trang là dữ liệu mẫu.</p></div>
</div></footer></div>`;

const sheets = () => `<div class="scrim" id="scrim"></div>
<section class="sheet" id="pSheet" role="dialog" aria-modal="true" aria-labelledby="pTitle" inert>
  <div class="shh"><h2 id="pTitle" tabindex="-1">Chọn gạo</h2><button type="button" class="x" data-act="close" aria-label="Đóng">×</button></div>
  <div class="shb" id="pBody" data-buy=""></div>
  <div class="shf"><button type="button" class="btn amb grow" data-add="pBody">Thêm vào giỏ</button></div>
</section>
<section class="sheet" id="cSheet" role="dialog" aria-modal="true" aria-labelledby="cTitle" inert>
  <div class="shh"><h2 id="cTitle" tabindex="-1">Giỏ hàng</h2><button type="button" class="x" data-act="close" aria-label="Đóng">×</button></div>
  <div class="shb" id="cBody">
    <div id="c-cart"><div id="cList"></div><div id="cSum"></div></div>
    <div id="c-info" hidden><form id="oform" class="f" novalidate>
      <div class="fld"><label class="l" for="fName">Họ và tên người nhận *</label><input class="in" id="fName" name="name" autocomplete="name" enterkeyhint="next" aria-describedby="e-fName"><p class="ferr" id="e-fName"></p></div>
      <div class="fld"><label class="l" for="fPhone">Số điện thoại *</label><input class="in" id="fPhone" name="tel" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="0912 345 678" aria-describedby="e-fPhone"><p class="ferr" id="e-fPhone"></p></div>
      <div class="fld"><label class="l" for="fAddr">Địa chỉ nhận hàng *</label><textarea class="in" id="fAddr" name="address" rows="2" autocomplete="street-address" enterkeyhint="done" placeholder="Số nhà, đường, phường/xã, quận/huyện" aria-describedby="e-fAddr"></textarea><p class="ferr" id="e-fAddr"></p></div>
      <fieldset class="fs"><legend>Ngày nhận</legend><div class="opt g3" id="fDates"></div></fieldset>
      <fieldset class="fs"><legend>Khung giờ</legend><div class="opt g3"><label><input type="radio" name="fTime" value="Sáng 8–11 giờ" checked>Sáng<small style="color:var(--mut);font-weight:500">8–11 giờ</small></label><label><input type="radio" name="fTime" value="Chiều 13–17 giờ">Chiều<small style="color:var(--mut);font-weight:500">13–17 giờ</small></label><label><input type="radio" name="fTime" value="Tối 17–20 giờ">Tối<small style="color:var(--mut);font-weight:500">17–20 giờ</small></label></div></fieldset>
      <fieldset class="fs"><legend>Thanh toán</legend><div class="opt"><label><input type="radio" name="fPay" value="Tiền mặt khi nhận hàng" checked>Tiền mặt khi nhận</label><label><input type="radio" name="fPay" value="Chuyển khoản">Chuyển khoản</label></div></fieldset>
      <fieldset class="fs"><legend>Ghi chú nhanh</legend><div class="opt"><label><input type="checkbox" name="fTag" value="Gọi trước khi giao">Gọi trước khi giao</label><label><input type="checkbox" name="fTag" value="Giao cho bảo vệ">Giao cho bảo vệ</label><label><input type="checkbox" name="fTag" value="Không bấm chuông">Không bấm chuông</label></div></fieldset>
      <div class="fld"><label class="l" for="fNote">Ghi chú thêm (không bắt buộc)</label><textarea class="in" id="fNote" name="note" rows="2" enterkeyhint="done"></textarea></div>
      <p class="errsum" id="errsum" role="alert"></p>
      <p class="sm-t" style="margin:0">Thông tin được lưu trên máy này để lần sau không phải nhập lại.</p>
    </form></div>
    <div id="c-done" hidden><div class="done"><p class="okm"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="currentColor"/><path d="M8 14.5l4 4 8-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>Mã đơn <span id="oCode"></span></p><pre id="oText"></pre></div>
      <p class="sm-t">Trang này chưa nối với hệ thống nhận đơn, nên đơn chưa được gửi đi. Bấm Sao chép đơn rồi gửi qua Zalo <span class="nw">${SHOP.phone}</span> để cửa hàng xác nhận.</p>
      <a class="btn ghost sm" href="${SHOP.zalo}" target="_blank" rel="noopener">Mở Zalo cửa hàng</a></div>
  </div>
  <div class="shf" id="cFoot"></div>
</section>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

const cartBar = () => `<div class="bbar page" id="bbar"><button type="button" class="bbinfo" data-act="cart"><span class="icon">${BAG_IC}<span class="cnt" data-cnt data-n="0">0</span></span><span><b id="bbTotal">Giỏ trống</b><small id="bbSub">Chọn gạo bên dưới</small></span></button><button type="button" class="btn amb" id="bbGo" data-act="bbgo">Chọn gạo</button></div>`;

const dataTag = base => `<script type="application/json" id="gdx-data">${JSON.stringify({ base, products: PRODUCTS.map(({ id, slug, name, short, tl, reg, kg, stock, type, d, badge, alt }) => ({ id, slug, name, short, tl, reg, kg, stock, type, d, badge, alt })) }).replace(/</g, '\\u003c')}</script>`;
const tail = base => `${dataTag(base)}\n<script src="${base}assets/app.js" defer></script>\n</body>\n</html>\n`;

const img = (p, base, sizes, eager) => `<img src="${base}images/${p.slug}-400.webp" srcset="${base}images/${p.slug}-400.webp 400w, ${base}images/${p.slug}.webp 800w" sizes="${sizes}" width="400" height="400" alt="${esc(p.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const card = (p, base, hTag = 'h3') => {
  const st = STOCK[p.stock];
  return `<article class="card${p.stock === 'out' ? ' out' : ''}" data-card data-id="${p.id}" data-type="${p.type}" data-hay="${esc(norm([p.name, p.tl, p.reg, p.d, p.hop, p.badge || '', 'gạo'].join(' ')))}">
  <span class="pic ld">${img(p, base, '(max-width:639px) 46vw, 260px')}</span>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
  <${hTag}><a href="${base}${p.slug}/" data-open="${p.id}">${esc(p.name)}</a></${hTag}>
  <p class="meta">${esc(p.tl)} · ${esc(p.reg)}</p>
  <p class="kg"><b>${vnd(p.kg)}</b>/kg</p>
  <p class="stock ${st[1]}">${st[0]}</p>
  <button type="button" class="btn ${p.stock === 'out' ? 'ghost' : 'amb'} sm" data-open="${p.id}">${p.stock === 'out' ? 'Xem gạo tương tự' : 'Chọn mua'}</button>
</article>`;
};
const lv = n => `<span class="lv" role="img" aria-label="${n} trên 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span> <span class="nw">${n}/5</span>`;
const cmpTable = (list, base, caption) => `<div class="tw"><div class="scroll" tabindex="0" role="region" aria-label="${esc(caption)}"><table class="cmp">
<caption class="sr" style="position:absolute;left:-9999px">${esc(caption)}</caption>
<thead><tr><th scope="col">Loại gạo</th><th scope="col">Độ dẻo</th><th scope="col">Độ thơm</th><th scope="col">Độ nở</th><th scope="col">Gạo : nước</th><th scope="col" class="n">Giá/kg</th></tr></thead>
<tbody>${list.map(p => `<tr><th scope="row"><a href="${base}${p.slug}/" data-open="${p.id}">${esc(p.name)}</a></th><td>${lv(p.deo)}</td><td>${lv(p.thom)}</td><td>${lv(p.no)}</td><td>${esc(p.water)}</td><td class="n">${vnd(p.kg)}</td></tr>`).join('')}</tbody></table></div></div>
<p class="swipe">Vuốt ngang để xem thêm cột →</p>`;
const faqBlock = list => `<div class="faq">${list.map(([q, a]) => `<div class="qa"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div>`;

/* ---------- tranh ---------- */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4h8M4 0v8" stroke="#c9b98d" stroke-width=".8" opacity=".55"/></pattern>
<g id="palm"><path d="M0 0C-3-40-12-90-32-130" stroke="#7a5a3a" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(-32 -130)" fill="#3f7a3e">${[-175, -145, -115, -80, -45, -15, 15].map(a => `<path d="M0 0C18-16 46-14 66 6C42-2 22 2 0 0Z" transform="rotate(${a})"/>`).join('')}<circle cx="4" cy="8" r="5" fill="#6b5a2a"/><circle cx="-5" cy="7" r="5" fill="#5e4f24"/></g></g>
<g id="stalk"><g class="sway"><path d="M0 0q2-28-4-50" stroke="#6f8f2f" stroke-width="2.4" fill="none"/><path d="M-4-50q11 4 13 22" stroke="#d9a637" stroke-width="3.2" fill="none" stroke-linecap="round"/></g></g>
</defs></svg>`;
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const palms = Array.from({ length: 22 }, (_, i) => `<use href="#palm" transform="translate(${(i * 68 + rnd() * 40).toFixed(0)} ${(334 + rnd() * 10).toFixed(0)}) scale(${(.28 + rnd() * .18).toFixed(2)})" opacity=".9"/>`).join('');
const stalks = Array.from({ length: 64 }, () => `<use href="#stalk" transform="translate(${(rnd() * 980).toFixed(0)} ${(572 + rnd() * 30).toFixed(0)}) scale(${(.8 + rnd() * .5).toFixed(2)})"/>`).join('');
const SACK = (x, y, s, lbl, sub, kg) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="150" cy="300" rx="165" ry="20" fill="#1d4d1f" opacity=".3"/><path d="M40 40Q150 10 260 40L290 290Q150 316 10 290Z" fill="#f8f1de"/><path d="M40 40Q150 10 260 40L290 290Q150 316 10 290Z" fill="url(#weave)"/><path d="M44 30Q150-8 256 30L260 44Q150 18 40 44Z" fill="#efe4c4"/><path d="M36 60L34 92Q150 114 266 92L264 60Q150 84 36 60Z" fill="#2E6F40"/><text x="150" y="88" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="16" fill="#FAF7F2">${esc(SHOP.name.toUpperCase())}</text><rect x="62" y="122" width="176" height="122" rx="14" fill="#fffdf6" stroke="#D9821B" stroke-width="5"/><text x="150" y="168" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="34" fill="#B83A2D">${lbl}</text><text x="150" y="198" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="17" fill="#2E6F40">${sub}</text><text x="150" y="226" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="500" font-size="15" fill="#5C5248">${kg}</text><path d="M262 60L290 290" stroke="#fff" stroke-width="4" opacity=".5"/><path d="M14 286Q150 312 286 286" stroke="#d8cba6" stroke-width="5" fill="none"/></g>`;
const HERO = `<svg viewBox="0 0 1440 600" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e3b4"/><stop offset=".6" stop-color="#f4eedb"/><stop offset="1" stop-color="#e4ecd2"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7cbc4"/><stop offset="1" stop-color="#6f9f9e"/></linearGradient>
<linearGradient id="veil" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FAF7F2" stop-opacity=".9"/><stop offset=".55" stop-color="#FAF7F2" stop-opacity=".55"/><stop offset="1" stop-color="#FAF7F2" stop-opacity="0"/></linearGradient></defs>
<rect width="1440" height="600" fill="url(#sky)"/>
<circle cx="1060" cy="170" r="120" fill="#f4c35a" opacity=".18"/><circle cx="1060" cy="170" r="62" fill="#f2b441"/>
<g fill="#fff" opacity=".7"><ellipse cx="760" cy="120" rx="80" ry="16"/><ellipse cx="820" cy="106" rx="50" ry="16"/><ellipse cx="1290" cy="90" rx="70" ry="13"/></g>
<path d="M0 334Q120 312 240 326T480 320T720 328T960 316T1200 326T1440 318V362H0Z" fill="#5d8a55"/>${palms}
<path d="M0 356L1440 344V396L0 410Z" fill="#b8cf6e"/><path d="M0 410L1440 396V444L0 462Z" fill="#d8c25a"/><path d="M0 462L1440 444V490L0 510Z" fill="#9dc160"/>
<path d="M0 410L1440 396M0 462L1440 444M0 356L1440 344" stroke="#efe8c8" stroke-width="3" opacity=".8"/>
<path d="M0 512C300 494 620 520 900 506S1300 488 1440 496V548C1200 540 900 560 600 552S200 548 0 556Z" fill="url(#water)"/>
<g stroke="#e8f3ef" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M120 528h60M420 536h40M700 528h70M1180 520h50"/></g>
<g transform="translate(860 516)"><path d="M-80 0Q0 24 84-4Q0 12-80 0Z" fill="#5a3b22"/><path d="M-74 1Q0 16 78-3" stroke="#8a6340" stroke-width="3" fill="none"/><rect x="-46" y="-12" width="26" height="14" rx="3" fill="#f8f1de"/><rect x="-18" y="-14" width="26" height="16" rx="3" fill="#efe4c4"/><path d="M30-2L38-34L50-34L52-2Z" fill="#2E6F40"/><circle cx="44" cy="-40" r="7" fill="#c98f62"/><path d="M28-42L44-58L60-42Z" fill="#e9d79a"/><path d="M60-30L96 18" stroke="#7a5a3a" stroke-width="3"/></g>
<path d="M0 556C300 546 700 560 1000 548S1340 540 1440 546V600H0Z" fill="#6e9a45"/>
<path d="M930 600C970 520 1120 498 1260 508S1440 520 1440 530V600Z" fill="#7aa34a"/><path d="M930 600C970 520 1120 498 1260 508S1440 520 1440 530" stroke="#a9c97a" stroke-width="4" fill="none"/>
<use href="#palm" transform="translate(1400 560) scale(2)"/>
<g>${stalks}</g>
${SACK(1030, 284, 1, 'ST25', 'SÓC TRĂNG', '10 kg')}
<rect class="veil" width="900" height="600" fill="url(#veil)"/>
</svg>`;
const STEP_ART = {
  field: '<rect width="160" height="100" fill="#f4eedb"/><circle cx="36" cy="26" r="12" fill="#f2b441"/><path d="M0 50Q80 42 160 48V100H0Z" fill="#b8cf6e"/><path d="M0 68L160 62V100H0Z" fill="#9dc160"/><path d="M0 84L160 80V100H0Z" fill="#d8c25a"/><use href="#palm" transform="translate(128 54) scale(.32)"/><use href="#palm" transform="translate(148 52) scale(.26)"/>',
  sun: '<rect width="160" height="100" fill="#f6e3b4"/><circle cx="128" cy="24" r="13" fill="#f2b441"/><path d="M0 66H160V100H0Z" fill="#d9ccaa"/><path d="M14 70Q56 36 98 70Z" fill="#e0b13d"/><path d="M92 70Q118 54 148 70Z" fill="#d9a637"/><path d="M40 86L66 60" stroke="#7a5a3a" stroke-width="3"/><path d="M58 58h16" stroke="#7a5a3a" stroke-width="3"/>',
  mill: '<rect width="160" height="100" fill="#efe9dc"/><path d="M0 84H160V100H0Z" fill="#9dc160"/><rect x="92" y="18" width="10" height="26" fill="#8a4b2a"/><path d="M34 86V46L66 26L98 46V86Z" fill="#B83A2D"/><path d="M30 48L66 24L102 48" stroke="#7d2a20" stroke-width="4" fill="none"/><rect x="56" y="60" width="20" height="26" fill="#fff8e6"/><circle cx="66" cy="44" r="6" fill="#fff8e6"/><rect x="108" y="66" width="22" height="20" rx="3" fill="#f8f1de"/><rect x="108" y="70" width="22" height="5" fill="#2E6F40"/><rect x="128" y="62" width="22" height="24" rx="3" fill="#efe4c4"/><rect x="128" y="66" width="22" height="5" fill="#2E6F40"/>',
  boat: '<rect width="160" height="100" fill="#eef1e6"/><path d="M0 50Q80 42 160 48V58Q80 50 0 60Z" fill="#7aa34a"/><use href="#palm" transform="translate(30 54) scale(.3)"/><use href="#palm" transform="translate(140 50) scale(.26)"/><path d="M0 58Q80 50 160 56V100H0Z" fill="#8fb9b4"/><path d="M20 90h30M100 84h26" stroke="#e8f3ef" stroke-width="2"/><path d="M26 74Q80 90 136 70Q80 80 26 74Z" fill="#5a3b22"/><rect x="44" y="64" width="18" height="10" rx="2" fill="#f8f1de"/><rect x="64" y="62" width="18" height="12" rx="2" fill="#efe4c4"/><path d="M104 72L108 52L116 52L118 72Z" fill="#2E6F40"/><path d="M100 50L112 40L124 50Z" fill="#e9d79a"/>',
};
const stepArt = k => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${STEP_ART[k]}</svg>`;

/* ---------- trang chủ ---------- */
function home() {
  const base = '';
  const title = `Gạo ST25, gạo đặc sản miền Tây giao tận nhà | ${SHOP.name}`;
  const desc = 'Gạo đặc sản miền Tây ST25 Sóc Trăng, thơm Lài, Nàng Hoa, huyết rồng, nếp sáp. Xay mới theo đơn, bao 2–25 kg, miễn phí giao từ 20 kg.';
  checkLen('trang chủ', title, desc);
  const schema = [ORG,
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: SHOP.name, inLanguage: 'vi-VN', publisher: { '@id': SITE + '/#store' } },
    { '@type': 'ItemList', name: 'Gạo đặc sản miền Tây', itemListElement: PRODUCTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${p.slug}/`, name: p.name })) },
    faqLD(FAQ)];
  return head({ base, path: '/', title, desc, schema }) + DEFS + nav(base) + `
<main>
<header class="hero">
  <div class="htxt"><div class="hin">
    <h1>Gạo đặc sản miền Tây xay mới, giao tận nhà</h1>
    <p>ST25, thơm Lài, Nàng Hoa, huyết rồng, nếp sáp từ ruộng Sóc Trăng, Long An, Hậu Giang, An Giang. Đóng bao 2 đến 25 kg, in ngày xay trên từng bao.</p>
    <div class="cta"><a class="btn amb" href="#san-pham">Chọn gạo ngay</a><a class="btn ghost" href="#chon-gao">Gạo nào hợp nhà mình?</a></div>
  </div></div>
  <div class="art">${HERO}</div>
</header>

<section class="perks band" aria-label="Cam kết của cửa hàng"><ul>
  <li><b>Xay theo đơn</b>Gạo xay trong tuần giao, in ngày xay trên bao.</li>
  <li><b>Giao trong ngày</b>Đặt trước 15:00, nhận trong ngày ở nội thành.</li>
  <li><b>Miễn phí giao từ 20 kg</b>Đơn nhỏ hơn phí 20.000 ₫.</li>
  <li><b>Đổi trả 7 ngày</b>Không hợp khẩu vị, đổi loại khác.</li>
</ul></section>

<section class="band" id="san-pham" aria-labelledby="h-sp"><div class="wrap">
  <div class="shead"><h2 id="h-sp">Gạo đặc sản miền Tây</h2>
    <form class="search" id="qform" role="search" action="#san-pham"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="Tìm: ST25, huyết rồng, dẻo mềm…" aria-label="Tìm loại gạo" aria-controls="grid"><button type="button" class="qx" id="qx" data-act="clearq" aria-label="Xóa tìm kiếm" hidden>×</button></form></div>
  <div class="sugg" id="sugg"></div>
  <nav class="tabs" aria-label="Lọc theo loại gạo"><a class="chip" href="#san-pham" data-cat="all" aria-current="true">Tất cả</a>${CATS.map(c => `<a class="chip" href="${c.slug}/" data-cat="${c.id}" aria-current="false">${esc(c.name)}</a>`).join('')}</nav>
  <p class="count" id="count" aria-live="polite">${PRODUCTS.length} loại gạo</p>
  <div class="grid" id="grid">${PRODUCTS.map(p => card(p, base)).join('\n')}
  <div class="state" id="empty" hidden><h3>Không tìm thấy “<span id="emptyQ"></span>”</h3><p>Thử từ khóa khác như “ST25”, “dẻo mềm” hoặc “cơm tấm”.</p><button type="button" class="btn ghost" data-act="reset">Xóa tìm kiếm và bộ lọc</button></div></div>
  <p class="note">Giá trên trang là giá mẫu. Bao 10 kg giảm 3%, bao 25 kg giảm 6% so với giá theo ký.</p>
</div></section>

<section class="band soft" id="so-sanh" aria-labelledby="h-ss"><div class="wrap">
  <h2 id="h-ss">So sánh các loại gạo miền Tây</h2>
  <p class="lead">Độ dẻo, độ thơm, độ nở chấm theo thang 5 của cửa hàng; tỷ lệ nước tính cho nồi cơm điện.</p>
  ${cmpTable(PRODUCTS, base, 'Bảng so sánh các loại gạo')}
</div></section>

<section class="band" id="chon-gao" aria-labelledby="h-cg"><div class="wrap">
  <h2 id="h-cg">Chọn gạo theo món ăn</h2>
  <p class="lead">Mỗi loại gạo hợp một kiểu nấu. Bảng dưới giúp bạn chọn nhanh.</p>
  <div class="tcard"><table class="stack"><thead><tr><th scope="col">Món, nhu cầu</th><th scope="col">Nên chọn</th><th scope="col">Vì sao</th><th scope="col">Gạo : nước</th></tr></thead>
  <tbody>${GUIDE.map(r => `<tr><th scope="row">${esc(r[0])}</th><td data-l="Nên chọn">${esc(r[1])}</td><td data-l="Vì sao">${esc(r[2])}</td><td data-l="Gạo : nước">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
</div></section>

<section class="band soft" id="nau-com" aria-labelledby="h-nc"><div class="wrap">
  <h2 id="h-nc">Cách nấu cơm ngon và chọn gạo ngon</h2>
  <div class="cols">
    <div><h3>Các bước vo và nấu gạo trắng</h3><ol class="num">${COOK.deo.map(s => `<li>${esc(s.replace('{water}', '1 : 1,1'))}</li>`).join('')}</ol></div>
    <div><h3>Cách nhận biết gạo ngon</h3><ul class="ticks">${TIPS.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  </div>
</div></section>

<section class="band" id="quy-trinh" aria-labelledby="h-qt"><div class="wrap">
  <h2 id="h-qt">Từ ruộng miền Tây đến bếp nhà bạn</h2>
  <div class="railw"><ol class="rail" id="rail" tabindex="0" aria-label="Các bước từ ruộng đến bếp">${STEPS.map(s => `<li class="step">${stepArt(s[2])}<h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></li>`).join('')}</ol>
  <div class="rctl"><div class="dots" id="rdots" aria-hidden="true">${STEPS.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div><div class="rbtn"><button type="button" class="icon" id="rprev" aria-label="Bước trước">‹</button><button type="button" class="icon" id="rnext" aria-label="Bước sau">›</button></div></div></div>
</div></section>

<section class="band soft" id="hoi-dap" aria-labelledby="h-hd"><div class="wrap">
  <h2 id="h-hd">Câu hỏi thường gặp</h2>
  ${faqBlock(FAQ)}
</div></section>
</main>
` + footer().replace(/__BASE__/g, base) + cartBar() + sheets() + tail(base);
}

/* ---------- trang danh mục ---------- */
function catPage(c) {
  const base = '../', path = `/${c.slug}/`, list = PRODUCTS.filter(p => p.type === c.id);
  checkLen(c.slug, c.title, c.desc);
  const schema = [crumbLD([['Trang chủ', '/'], [c.name, path]]),
    { '@type': 'CollectionPage', name: c.h1, url: SITE + path, description: c.desc, isPartOf: { '@id': SITE + '/#website' } },
    { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${p.slug}/`, name: p.name })) }];
  return head({ base, path, title: c.title, desc: c.desc, schema }) + DEFS + nav(base) + `
<main class="band"><div class="wrap">
  <nav class="crumb" aria-label="Đường dẫn"><ol><li><a href="../">Trang chủ</a></li><li aria-current="page">${esc(c.name)}</li></ol></nav>
  <h1>${esc(c.h1)}</h1>
  <p class="lead">${esc(c.intro)}</p>
  <nav class="tabs" aria-label="Danh mục khác" style="margin-bottom:16px"><a class="chip" href="../#san-pham">Tất cả</a>${CATS.map(x => `<a class="chip" href="../${x.slug}/" aria-current="${x.id === c.id}">${esc(x.name)}</a>`).join('')}</nav>
  <div class="grid">${list.map(p => card(p, base, 'h2')).join('\n')}</div>
  <h2 style="margin-top:48px">So sánh ${esc(c.name.toLowerCase())}</h2>
  ${cmpTable(list, base, 'So sánh ' + c.name.toLowerCase())}
  <h2 style="margin-top:48px">Cách nấu ${esc(c.name.toLowerCase())}</h2>
  <ol class="num" style="max-width:720px">${COOK[c.id].map(s => `<li>${esc(s.replace('{water}', list[0].water))}</li>`).join('')}</ol>
  <h2 style="margin-top:48px">Bảo quản</h2><p style="max-width:720px">${esc(KEEP[c.id])}</p>
</div></main>
` + footer().replace(/__BASE__/g, base) + cartBar() + sheets() + tail(base);
}

/* ---------- trang sản phẩm ---------- */
function productPage(p) {
  const base = '../', path = `/${p.slug}/`, c = cat(p.type), st = STOCK[p.stock];
  checkLen(p.slug, p.title, p.meta);
  const pfaq = [
    [`${p.name} nấu bao nhiêu nước?`, p.type === 'nep' ? `${p.name}: ${p.water}. Xem các bước chi tiết ở phần cách nấu phía trên.` : `Tỷ lệ gạo : nước khoảng ${p.water} khi nấu bằng nồi cơm điện; gạo mới xay nên bớt nước một chút.`],
    [`${p.name} hợp với món gì?`, `Hợp ${p.hop}.`],
    [`Bảo quản ${p.name.replace(/^Gạo /, 'gạo ')} được bao lâu?`, KEEP[p.type]],
    ['Mua bao lớn có rẻ hơn không?', 'Có. Bao 10 kg giảm 3%, bao 25 kg giảm 6% so với giá theo ký. Đơn từ 20 kg được miễn phí giao nội thành.'],
  ];
  const related = PRODUCTS.filter(x => x.id !== p.id && x.type === p.type).concat(PRODUCTS.filter(x => x.type !== p.type)).slice(0, 4);
  const schema = [
    crumbLD([['Trang chủ', '/'], [c.name, `/${c.slug}/`], [p.name, path]]),
    { '@type': 'Product', '@id': SITE + path + '#product', name: p.name, description: p.long, sku: p.sku, category: c.name,
      image: [`${SITE}/images/${p.slug}.webp`, `${SITE}/images/${p.slug}.jpg`], brand: { '@type': 'Brand', name: SHOP.name },
      additionalProperty: [{ '@type': 'PropertyValue', name: 'Vùng trồng', value: p.reg }, { '@type': 'PropertyValue', name: 'Tỷ lệ gạo : nước', value: p.water }],
      offers: SIZES.map(s => ({ '@type': 'Offer', name: `Bao ${s} kg`, sku: `${p.sku}-${s}KG`, price: bag(p, s), priceCurrency: 'VND', availability: `https://schema.org/${st[2]}`, itemCondition: 'https://schema.org/NewCondition', url: SITE + path, seller: { '@id': SITE + '/#store' } })) },
    faqLD(pfaq)];
  const preload = `<link rel="preload" as="image" href="../images/${p.slug}.webp" imagesrcset="../images/${p.slug}-400.webp 400w, ../images/${p.slug}.webp 800w" imagesizes="(max-width:859px) 92vw, 560px" fetchpriority="high">\n`;
  const out = p.stock === 'out';
  return head({ base, path, title: p.title, desc: p.meta, type: 'product', image: `/images/${p.slug}.jpg`, imgW: 800, imgH: 800, schema, preload }) + DEFS + nav(base) + `
<main class="band"><div class="wrap">
  <nav class="crumb" aria-label="Đường dẫn"><ol><li><a href="../">Trang chủ</a></li><li><a href="../${c.slug}/">${esc(c.name)}</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>
  <article>
  <div class="pd">
    <span class="pic">${img(p, base, '(max-width:859px) 92vw, 560px', true)}</span>
    <div>
      <h1>${esc(p.name)} chính gốc – túi 2 đến 25 kg</h1>
      ${p.badge ? `<p style="margin:0 0 8px"><span class="badge" style="position:static">${esc(p.badge)}</span></p>` : ''}
      <p class="price">${vnd(p.kg)} <small>/kg</small></p>
      <p class="stock ${st[1]}" style="margin-top:6px">${st[0]}</p>
      <p>${esc(p.long)}</p>
      <p class="sku">Mã sản phẩm: ${p.sku} · Vùng trồng: ${esc(p.reg)} · ${esc(c.name)}</p>
      <div class="buy" id="buyBox" data-buy="${p.id}">
        ${out ? `<p style="margin:0"><b>Loại này tạm hết hàng.</b> Xem các loại tương tự bên dưới hoặc gọi <a href="tel:${SHOP.phoneIntl}" class="nw">${SHOP.phone}</a> để hỏi ngày có hàng.</p>` : `
        <fieldset class="fs"><legend>Quy cách bao</legend><div class="opt g4">${SIZES.map(s => `<label><input type="radio" name="bsize" value="${s}"${s === 5 ? ' checked' : ''}>${s} kg${OFF[s] ? `<small>−${OFF[s]}%</small>` : ''}</label>`).join('')}</div></fieldset>
        <fieldset class="fs"><legend>Tần suất giao</legend><div class="opt">${FREQ.map(([v, l], i) => `<label><input type="radio" name="bfreq" value="${v}"${i ? '' : ' checked'}>${l}</label>`).join('')}</div></fieldset>
        <div class="buyrow"><div class="qty"><button type="button" data-q="-1" aria-label="Bớt một bao" disabled>−</button><output data-qv aria-live="polite">1</output><button type="button" data-q="1" aria-label="Thêm một bao">+</button></div>
        <button type="button" class="btn amb grow add-main" data-add="buyBox">Thêm vào giỏ · <span class="nw">${vnd(bag(p, 5))}</span></button></div>`}
      </div>
    </div>
  </div>

  <section style="margin-top:48px" aria-labelledby="h-dt"><h2 id="h-dt">Đặc tính hạt gạo</h2>
    <div class="tcard"><table class="stack"><thead><tr><th scope="col">Đặc tính</th><th scope="col">${esc(p.name)}</th></tr></thead><tbody>
    <tr><th scope="row">Độ dẻo</th><td data-l="Mức">${lv(p.deo)}</td></tr><tr><th scope="row">Độ thơm</th><td data-l="Mức">${lv(p.thom)}</td></tr><tr><th scope="row">Độ nở</th><td data-l="Mức">${lv(p.no)}</td></tr>
    <tr><th scope="row">Tỷ lệ gạo : nước</th><td data-l="Tỷ lệ">${esc(p.water)}</td></tr><tr><th scope="row">Hợp với</th><td data-l="Món">${esc(p.hop)}</td></tr></tbody></table></div>
  </section>

  <section style="margin-top:48px" aria-labelledby="h-qc"><h2 id="h-qc">Quy cách đóng gói và giá</h2>
    <div class="tcard"><table><thead><tr><th scope="col">Quy cách</th><th scope="col" class="n">Giảm</th><th scope="col" class="n">Giá bao</th><th scope="col" class="n">Quy ra /kg</th></tr></thead><tbody>
    ${SIZES.map(s => `<tr><th scope="row">Bao ${s} kg</th><td class="n">${OFF[s] ? OFF[s] + '%' : '–'}</td><td class="n">${vnd(bag(p, s))}</td><td class="n">${vnd(Math.round(bag(p, s) / s))}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Giá mẫu, đã gồm bao bì. Đơn từ 20 kg miễn phí giao nội thành.</p>
  </section>

  <section style="margin-top:48px" class="cols" aria-label="Cách nấu và nguồn gốc">
    <div><h2>Cách nấu ${esc(p.name.replace(/^Gạo /, 'gạo '))} ngon</h2><ol class="num">${COOK[p.type].map(s => `<li>${esc(s.replace('{water}', p.water))}</li>`).join('')}</ol></div>
    <div><h2>Nguồn gốc vùng trồng ${esc(p.reg)}</h2><p>${esc(REGIONS[p.reg])}</p><h3>Bảo quản</h3><p>${esc(KEEP[p.type])}</p></div>
  </section>

  <section style="margin-top:32px" aria-labelledby="h-faq"><h2 id="h-faq">Câu hỏi thường gặp về ${esc(p.name)}</h2>${faqBlock(pfaq)}</section>
  </article>

  <section style="margin-top:48px" aria-labelledby="h-rel"><h2 id="h-rel">Có thể bạn cũng thích</h2><div class="grid">${related.map(x => card(x, base)).join('\n')}</div></section>
</div></main>
` + footer().replace(/__BASE__/g, base)
    + (out ? cartBar() : `<div class="bbar page" id="bbar"><button type="button" class="bbinfo" data-act="cart" aria-label="Mở giỏ hàng"><span class="icon">${BAG_IC}<span class="cnt" data-cnt data-n="0">0</span></span><span><b id="bbSel">${vnd(bag(p, 5))}</b><small id="bbSelSub">Bao 5 kg × 1</small></span></button><button type="button" class="btn amb" data-add="buyBox" data-plain>Thêm vào giỏ</button></div>`)
    + sheets() + tail(base);
}

/* ---------- ghi file ---------- */
// Làm sạch dist/ rồi chép ảnh, logo, og-image đã tạo sẵn trong static/
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('static', OUT, { recursive: true });
fs.writeFileSync(`${OUT}/.nojekyll`, '');
// Tên miền riêng trên GitHub Pages: đặt biến CUSTOM_DOMAIN (vd gaomekong.vn) để tạo file CNAME
if (process.env.CUSTOM_DOMAIN) fs.writeFileSync(`${OUT}/CNAME`, process.env.CUSTOM_DOMAIN.trim() + '\n');
// Trang 404: dùng đường dẫn tuyệt đối vì có thể hiện ở bất kỳ URL nào
const ROOT = new URL(SITE + '/').pathname;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/404.html`, `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Không tìm thấy trang | ${esc(SHOP.name)}</title><meta name="robots" content="noindex">
<link rel="icon" href="${ROOT}assets/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="${ROOT}assets/app.css"></head>
<body><main class="band"><div class="wrap" style="max-width:640px">
<a class="logo" href="${ROOT}">${LOGO}${esc(SHOP.name)}</a>
<h1 style="margin-top:32px">Không tìm thấy trang này</h1>
<p class="lead">Đường dẫn có thể đã đổi hoặc sản phẩm không còn bán. Bạn xem các loại gạo đang có nhé.</p>
<p class="cta"><a class="btn amb" href="${ROOT}#san-pham">Xem các loại gạo</a>${CATS.map(c => `<a class="chip" href="${ROOT}${c.slug}/">${esc(c.name)}</a>`).join('')}</p>
<p class="sm-t">Cần hỗ trợ: gọi hoặc nhắn Zalo <a href="tel:${SHOP.phoneIntl}" class="nw">${SHOP.phone}</a></p>
</div></main></body></html>
`);
fs.mkdirSync(`${OUT}/assets`, { recursive: true });
fs.copyFileSync('src/app.css', `${OUT}/assets/app.css`);
fs.copyFileSync('src/app.js', `${OUT}/assets/app.js`);
fs.writeFileSync(`${OUT}/assets/logo.svg`, LOGO.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'));
fs.writeFileSync(`${OUT}/index.html`, home());
const urls = [['/', '1.0', null]];
for (const c of CATS) { fs.mkdirSync(`${OUT}/${c.slug}`, { recursive: true }); fs.writeFileSync(`${OUT}/${c.slug}/index.html`, catPage(c)); urls.push([`/${c.slug}/`, '0.8', null]); }
for (const p of PRODUCTS) { fs.mkdirSync(`${OUT}/${p.slug}`, { recursive: true }); fs.writeFileSync(`${OUT}/${p.slug}/index.html`, productPage(p)); urls.push([`/${p.slug}/`, '0.9', p]); }

fs.writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(([u, pr, p]) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority>${p ? `<image:image><image:loc>${SITE}/images/${p.slug}.webp</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(`${OUT}/robots.txt`, `# Cho phép mọi bot tìm kiếm (Googlebot, Bingbot, Coccoc...) đọc toàn site.
# Không tạo nhóm "User-agent: Googlebot" riêng: nếu có, Googlebot sẽ bỏ qua các dòng Disallow bên dưới.
User-agent: *
Allow: /
Disallow: /admin
Disallow: /gio-hang
Disallow: /thanh-toan
Disallow: /tim-kiem
Disallow: /*?q=
Disallow: /*?*sort=
Disallow: /*?*kg=
Disallow: /*?*gia=

Sitemap: ${SITE}/sitemap.xml
`);
console.log(`Đã dựng ${urls.length} trang vào ${OUT}/`);
if (warn.length) console.log('Cần xem lại độ dài:\n  ' + warn.join('\n  ')); else console.log('Title và description đều trong khoảng chuẩn.');
