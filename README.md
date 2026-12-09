# Gạo Đồng Xanh – website bán gạo miền Tây (site tĩnh SSG)

## Đăng lên GitHub Pages (tự động)
Mỗi lần đẩy code lên nhánh `main`, GitHub Actions (`.github/workflows/pages.yml`) chạy `node build.mjs` và đăng thư mục `dist/` lên GitHub Pages.

Bật một lần trong repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

- Chưa có tên miền: site chạy ở `https://<tài-khoản>.github.io/<tên-repo>/`; canonical, sitemap, Open Graph tự theo địa chỉ này.
- Có tên miền riêng: **Settings → Secrets and variables → Actions → Variables**, tạo biến `CUSTOM_DOMAIN` (vd `gaodongxanh.vn`), trỏ DNS theo hướng dẫn ở Settings → Pages, bật **Enforce HTTPS**, rồi chạy lại workflow (tab Actions → Run workflow). GitHub tự chuyển http → https.
- Lưu ý: khi site nằm ở `/<tên-repo>/`, Google không đọc `robots.txt` ở thư mục con. Sitemap vẫn nộp được trong Search Console (thuộc tính dạng URL prefix). Dùng tên miền riêng thì robots.txt hoạt động đầy đủ.

## Dựng site trên máy
```
node build.mjs          # tạo dist/: 17 trang HTML, 404.html, sitemap.xml, robots.txt
SITE_URL=https://gaodongxanh.vn node build.mjs   # dựng với địa chỉ khác
node tools/images.mjs   # (khi đổi sản phẩm) tạo lại ảnh vào static/, cần Playwright + Python Pillow; chạy build.mjs trước và sau
```
Ảnh đã tạo nằm trong `static/` và được commit, nên GitHub Actions chỉ cần Node, không cần cài gì thêm.
Sửa sản phẩm, giá, danh mục, hỏi đáp trong `src/data.mjs` rồi chạy lại `node build.mjs`; trang, sitemap và schema tự cập nhật.
Địa chỉ site lấy từ biến `SITE_URL` (GitHub Actions tự đặt), mặc định `https://tenmien.vn`.

## Đã làm trong mã nguồn
- Toàn bộ nội dung (tên, mô tả, giá, xuất xứ, cách nấu, hỏi đáp) có sẵn trong HTML, không chờ JavaScript.
- Mỗi trang 1 thẻ h1, h2/h3 theo câu hỏi của khách; bảng dùng thead/tbody/th; các bước nấu dùng ol.
- JSON-LD: GroceryStore + WebSite + ItemList + FAQPage (trang chủ); BreadcrumbList + CollectionPage (danh mục); BreadcrumbList + Product (Offer theo từng bao, VND, availability) + FAQPage (sản phẩm).
- Chưa có AggregateRating/Review vì chưa có đánh giá thật. Chỉ thêm khi có đánh giá thật hiển thị trên trang.
- Canonical, title 50–60 ký tự, description 120–160 ký tự (build.mjs tự kiểm và báo), Open Graph, ảnh có alt, width/height, lazy-load dưới màn hình đầu, fetchpriority="high" cho ảnh chính trang sản phẩm.

## Việc cần làm khi đưa lên tên miền thật
1. Thay dữ liệu mẫu (giá, địa chỉ, số điện thoại, Zalo, Facebook) trong `src/data.mjs`, chạy lại build.
2. GitHub Pages tự lo HTTPS và chuyển http → https. Nếu sau này chuyển sang VPS, xem mẫu trong `deploy/nginx.conf`, `deploy/.htaccess`.
3. Nối form đặt hàng với nơi nhận đơn thật (Google Sheets, email, API). Hiện đơn chỉ được tạo trên máy khách để sao chép gửi Zalo.
4. Google Search Console: xác minh Domain Property (hoặc URL prefix nếu dùng github.io), nộp `sitemap.xml`, kiểm tra URL Inspection cho trang chủ, 1 trang danh mục, 2–3 trang sản phẩm.
5. Rich Results Test cho 1 trang sản phẩm và trang chủ: không được có lỗi đỏ.
6. PageSpeed Insights (Mobile): mục tiêu LCP ≤ 2,5 giây, INP ≤ 200 ms, CLS ≤ 0,1. Chat widget/tracking nếu thêm thì tải sau sự kiện `load`.
7. Google Business Profile: dùng đúng tên, địa chỉ, số điện thoại như ở chân trang và trong schema.
8. Khi có ảnh chụp thật: đặt tên không dấu (ví dụ `gao-st25-soc-trang.webp`), 800×800 px, dưới 150 KB, thay vào `static/images/` cùng tên (cả bản `-400.webp` và `.jpg`).
