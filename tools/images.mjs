// Tạo ảnh sản phẩm (WebP 800 + 400, JPG cho Open Graph), logo.png và og-image.jpg: node tools/images.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { PRODUCTS, SHOP } from '../src/data.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = 'static/images', TMP = process.env.TMPDIR_IMG || '/tmp/claude-0/s/788733986973/scratchpad/png';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync('static/assets', { recursive: true });
const FONT = '<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700;800&display=swap" rel="stylesheet">';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const grains = n => Array.from({ length: n }, () => { const x = 30 + rnd() * 340, y = 352 + rnd() * 34, a = rnd() * 180; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="7" ry="3" transform="rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="#fffdf6" stroke="#d8cba6" stroke-width="1"/>`; }).join('');
const sackSvg = p => {
  const fs_ = p.short.length <= 5 ? 44 : p.short.length <= 8 ? 34 : 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800"><defs><pattern id="w" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4h8M4 0v8" stroke="#c9b98d" stroke-width=".8" opacity=".55"/></pattern><radialGradient id="bg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#FBF6EA"/><stop offset="1" stop-color="#EDE3CC"/></radialGradient></defs>
<rect width="400" height="400" fill="url(#bg)"/><ellipse cx="200" cy="356" rx="150" ry="20" fill="#5C5248" opacity=".16"/>
<g transform="translate(55 34) scale(.97)"><path d="M40 40Q150 10 260 40L290 290Q150 316 10 290Z" fill="#f8f1de"/><path d="M40 40Q150 10 260 40L290 290Q150 316 10 290Z" fill="url(#w)"/><path d="M44 30Q150-8 256 30L260 44Q150 18 40 44Z" fill="#efe4c4"/><path d="M36 60L34 92Q150 114 266 92L264 60Q150 84 36 60Z" fill="${p.c}"/><text x="150" y="86" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="15" fill="#fff">${esc(SHOP.name.toUpperCase())}</text><rect x="58" y="122" width="184" height="124" rx="14" fill="#fffdf6" stroke="${p.c}" stroke-width="5"/><text x="150" y="176" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="800" font-size="${fs_}" fill="${p.c}">${esc(p.short)}</text><text x="150" y="206" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="16" fill="#2B241D">${esc(p.reg.toUpperCase())}</text><text x="150" y="230" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="500" font-size="14" fill="#5C5248">${esc(p.type === 'nep' ? 'Gạo nếp' : p.type === 'lut' ? 'Gạo lứt' : 'Gạo trắng')}</text><path d="M262 60L290 290" stroke="#fff" stroke-width="4" opacity=".5"/><path d="M14 286Q150 312 286 286" stroke="#d8cba6" stroke-width="5" fill="none"/></g>
${grains(26)}</svg>`;
};
const webp = (src, dst, size, q = 82) => execFileSync('python3', ['-I', '-c', `import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert('RGB');im=im.resize((int(sys.argv[3]),int(sys.argv[3])) if sys.argv[3]!='0' else im.size,Image.LANCZOS);im.save(sys.argv[2],quality=int(sys.argv[4]),method=6) if sys.argv[2].endswith('webp') else im.save(sys.argv[2],quality=int(sys.argv[4]),optimize=True,progressive=True)`, src, dst, String(size), String(q)]);

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 800, height: 800 } });
for (const p of PRODUCTS) {
  await page.setContent(`<html><head>${FONT}<style>body{margin:0}</style></head><body>${sackSvg(p)}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const png = `${TMP}/${p.slug}.png`;
  await page.screenshot({ path: png });
  webp(png, `${OUT}/${p.slug}.webp`, 800); webp(png, `${OUT}/${p.slug}-400.webp`, 400, 80); webp(png, `${OUT}/${p.slug}.jpg`, 800, 82);
}
// logo
await page.setViewportSize({ width: 512, height: 512 });
await page.setContent(`<body style="margin:0;background:transparent">${fs.readFileSync('dist/assets/logo.svg', 'utf8').replace('width="34" height="34"', 'width="512" height="512"')}</body>`);
await page.screenshot({ path: 'static/assets/logo.png', omitBackground: true });
// og-image: chụp phần đầu trang chủ
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.evaluate(() => { document.querySelector('nav.top').style.display = 'none'; document.querySelector('.bbar')?.remove(); });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${TMP}/og.png`, clip: { x: 0, y: 0, width: 1200, height: 630 } });
execFileSync('python3', ['-I', '-c', `import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=84,optimize=True,progressive=True)`, `${TMP}/og.png`, 'static/og-image.jpg']);
await b.close();
const sizes = fs.readdirSync(OUT).map(f => `${f} ${(fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0)}KB`);
console.log(sizes.join('\n'));
