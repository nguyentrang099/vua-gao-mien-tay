# Gạo Mekong – website bán gạo miền Tây (site tĩnh SSG)

## Đăng lên GitHub Pages (tự động)
Mỗi lần đẩy code lên nhánh `main`, GitHub Actions (`.github/workflows/pages.yml`) chạy `node build.mjs` và đăng thư mục `dist/` lên GitHub Pages.

Bật một lần trong repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

- Tên miền: **gaomekong.com**. Canonical, sitemap, Open Graph, file CNAME đều theo tên miền này.
- Bản ghi DNS ở nhà cung cấp tên miền:
  - `@` loại A: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - `@` loại AAAA (nếu nhà cung cấp hỗ trợ): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
  - `www` loại CNAME: `nguyentrang099.github.io`
- Trong repo: **Settings → Pages → Custom domain** nhập `gaomekong.com`, đợi kiểm tra DNS xong thì tích **Enforce HTTPS**. GitHub tự chuyển `www` và `http` về `https://gaomekong.com`.
- Đổi sang tên miền khác: tạo biến `CUSTOM_DOMAIN` ở **Settings → Secrets and variables → Actions → Variables**.

## Dựng site trên máy
```
node build.mjs          # tạo dist/: 17 trang HTML, 404.html, sitemap.xml, robots.txt
SITE_URL=https://gaomekong.vn node build.mjs   # dựng với địa chỉ khác
node tools/images.mjs   # (khi đổi sản phẩm) tạo lại ảnh từng sản phẩm vào static/images/, cần Playwright + Python Pillow
```
Ảnh đã tạo nằm trong `static/` và được commit, nên GitHub Actions chỉ cần Node, không cần cài gì thêm.
Sửa sản phẩm, giá, danh mục, hỏi đáp trong `src/data.mjs` rồi chạy lại `node build.mjs`; trang, sitemap và schema tự cập nhật.
Địa chỉ site lấy từ biến `SITE_URL` (GitHub Actions tự đặt), mặc định `https://gaomekong.com`.

## Ảnh bàn giao (tài liệu "Bộ Tài nguyên Hình ảnh")
| Tệp | Kích thước | Dùng ở |
|---|---|---|
| `static/images/hero-banner.webp` (+ `-768`) | 1344×756 | Ảnh nền đầu trang chủ, tải ngay, lớp phủ `.hero-overlay` |
| `static/images/about-warehouse.webp` (+ `-600`) | 1152×864 | Khối "Về chúng tôi" trang chủ, tải trễ |
| `static/images/product-gao-st25.webp` (+ `-500`) | 1000×1000 | Ô "Gạo hạt dài đặc sản" (trang chủ), đầu trang Gạo dẻo thơm và Gạo nở xốp |
| `static/images/product-gao-nep-thom.webp` (+ `-500`) | 1000×1000 | Ô "Gạo nếp, gạo dẻo" (trang chủ), đầu trang Gạo nếp |
| `static/assets/logo-bong-lua.webp` (+ `-96`), `logo.png`, `favicon-32.png`, `apple-touch-icon.png` | 512, 96, 512, 32, 180 | Logo đầu và chân trang, favicon, logo trong schema |
| `static/assets/chatbot-avatar.webp` | 256×256 | Nút liên hệ góc dưới phải (56 px máy tính, 48 px điện thoại) |
| `static/og-share-banner.jpg` | 1200×630 | Ảnh chia sẻ Zalo/Facebook trang chủ và danh mục (cắt từ ảnh banner) |

Ảnh sản phẩm riêng từng loại gạo vẫn giữ trong `static/images/<slug>.*`. Banner và ảnh kho gốc nhỏ hơn quy cách (1920×1080, 1200×900) nên dùng đúng kích thước gốc, không phóng to.

Góc dưới phải có 2 nút: nút hạt gạo `chatbot-avatar.webp` ở trên và nút Zalo (mở thẳng Zalo cửa hàng) ở dưới cùng. Nút hạt gạo dành cho trợ lý AI chọn gạo sau này; hiện tại nó hiện lời chào sau 4 giây (mỗi phiên một lần) và mở khung chọn Nhắn Zalo hoặc Gọi điện.

## Đã làm trong mã nguồn
- Toàn bộ nội dung (tên, mô tả, giá, xuất xứ, cách nấu, hỏi đáp) có sẵn trong HTML, không chờ JavaScript.
- Mỗi trang 1 thẻ h1, h2/h3 theo câu hỏi của khách; bảng dùng thead/tbody/th; các bước nấu dùng ol.
- JSON-LD: GroceryStore + WebSite + ItemList + FAQPage (trang chủ); BreadcrumbList + CollectionPage (danh mục); BreadcrumbList + Product (Offer theo từng bao, VND, availability) + FAQPage (sản phẩm).
- Chưa có AggregateRating/Review vì chưa có đánh giá thật. Chỉ thêm khi có đánh giá thật hiển thị trên trang.
- Canonical, title 50–60 ký tự, description 120–160 ký tự (build.mjs tự kiểm và báo), Open Graph, ảnh có alt, width/height, lazy-load dưới màn hình đầu, fetchpriority="high" cho ảnh chính trang sản phẩm.

## Việc cần làm khi đưa lên tên miền thật
1. Thay dữ liệu mẫu (giá, địa chỉ, số điện thoại, Zalo, Facebook) trong `src/data.mjs`, chạy lại build.
2. GitHub Pages tự lo HTTPS (bật Enforce HTTPS) và chuyển http, www → https://gaomekong.com. Nếu sau này chuyển sang VPS, xem mẫu trong `deploy/nginx.conf`, `deploy/.htaccess`.
3. Nối form đặt hàng với nơi nhận đơn thật (Google Sheets, email, API). Hiện đơn chỉ được tạo trên máy khách để sao chép gửi Zalo.
4. Google Search Console: xác minh Domain Property `gaomekong.com` (bản ghi TXT ở DNS), nộp `https://gaomekong.com/sitemap.xml`, kiểm tra URL Inspection cho trang chủ, 1 trang danh mục, 2–3 trang sản phẩm.
5. Rich Results Test cho 1 trang sản phẩm và trang chủ: không được có lỗi đỏ.
6. PageSpeed Insights (Mobile): mục tiêu LCP ≤ 2,5 giây, INP ≤ 200 ms, CLS ≤ 0,1. Chat widget/tracking nếu thêm thì tải sau sự kiện `load`.
7. Google Business Profile: dùng đúng tên, địa chỉ, số điện thoại như ở chân trang và trong schema.
8. Khi có ảnh chụp thật: đặt tên không dấu (ví dụ `gao-st25-soc-trang.webp`), 800×800 px, dưới 150 KB, thay vào `static/images/` cùng tên (cả bản `-400.webp` và `.jpg`).
