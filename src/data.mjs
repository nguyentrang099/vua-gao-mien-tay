// Dữ liệu cửa hàng. Thêm/sửa sản phẩm ở đây rồi chạy `node build.mjs`: trang, sitemap và schema tự cập nhật.
// Mọi tên, giá, địa chỉ, số điện thoại dưới đây là dữ liệu MẪU – thay bằng thông tin thật trước khi chạy thật.
// Địa chỉ gốc của site, không có / ở cuối. GitHub Actions đặt qua biến SITE_URL.
export const SITE = (process.env.SITE_URL || 'https://tenmien.vn').replace(/\/$/, '');
export const SHOP = {
  name: 'Gạo Đồng Xanh',
  tagline: 'Gạo đặc sản miền Tây, xay theo đơn, giao tận nhà',
  phone: '0900 000 000', phoneIntl: '+84900000000',
  email: 'lienhe@tenmien.vn',
  street: '123 Đường 30 Tháng 4', ward: 'Phường Xuân Khánh', district: 'Quận Ninh Kiều', city: 'Cần Thơ', postal: '900000',
  hours: '7:00 – 21:00 mỗi ngày', open: '07:00', close: '21:00',
  zalo: 'https://zalo.me/0900000000',
  facebook: 'https://www.facebook.com/gaodongxanh',
};

export const CATS = [
  { id: 'deo', slug: 'gao-deo-thom', name: 'Gạo dẻo thơm', h1: 'Gạo dẻo thơm miền Tây',
    intro: 'Các giống gạo thơm của Sóc Trăng, Long An, An Giang: hạt dài, cơm dẻo mềm, để nguội vẫn ngon. Hợp bữa cơm gia đình, cơm hộp và cháo cho bé.',
    title: 'Gạo dẻo thơm miền Tây: ST25, thơm Lài | Gạo Đồng Xanh',
    desc: 'Gạo dẻo thơm miền Tây gồm ST25 Sóc Trăng, gạo thơm Lài, Nàng Hoa 9, Nàng Thơm Chợ Đào. Xay mới theo đơn, bao 2–25 kg, giao tận nhà.' },
  { id: 'kho', slug: 'gao-no-xop', name: 'Gạo nở xốp', h1: 'Gạo nở xốp cho cơm tấm, cơm chiên',
    intro: 'Gạo khô, tơi, nở nhiều: lựa chọn của quán cơm tấm, cơm chiên và nhà thích cơm ráo ăn với canh chua, cá kho.',
    title: 'Gạo nở xốp miền Tây cho cơm tấm, cơm chiên | Gạo Đồng Xanh',
    desc: 'Gạo nở xốp miền Tây: Tài Nguyên Chợ Đào, Một Bụi Đỏ Hậu Giang, tấm thơm. Cơm khô, tơi, nở nhiều, hợp cơm tấm, cơm chiên. Giao tận nhà.' },
  { id: 'lut', slug: 'gao-lut', name: 'Gạo lứt', h1: 'Gạo lứt miền Tây',
    intro: 'Gạo chỉ bóc vỏ trấu, giữ lớp cám giàu chất xơ. Hợp người ăn kiêng, tập luyện hoặc muốn đổi vị bữa cơm.',
    title: 'Gạo lứt miền Tây: huyết rồng, lứt đỏ, lứt đen | Gạo Đồng Xanh',
    desc: 'Gạo lứt miền Tây gồm gạo huyết rồng Long An, gạo lứt đỏ, gạo lứt đen. Nhiều chất xơ, no lâu, kèm cách nấu mềm ngon. Bao 2–25 kg, giao tận nhà.' },
  { id: 'nep', slug: 'gao-nep', name: 'Gạo nếp', h1: 'Gạo nếp miền Tây',
    intro: 'Nếp dẻo thơm để gói bánh tét, bánh ít, nấu xôi, chè và làm sữa chua nếp cẩm.',
    title: 'Gạo nếp miền Tây: nếp sáp, nếp cẩm gói bánh | Gạo Đồng Xanh',
    desc: 'Gạo nếp miền Tây: nếp sáp An Giang dẻo thơm gói bánh tét, bánh ít, nấu xôi; nếp cẩm Đồng Tháp làm sữa chua, chè. Bao 2–25 kg, giao tận nhà.' },
];

// deo/thom/no: thang 1–5 theo cảm nhận của cửa hàng (mẫu)
export const PRODUCTS = [
  { id: 'st25', slug: 'gao-st25-soc-trang', sku: 'GDX-ST25', name: 'Gạo ST25 Sóc Trăng', short: 'ST25', type: 'deo', reg: 'Sóc Trăng', kg: 38000, c: '#B83A2D', badge: 'Hạt ngọc dẻo thơm', stock: 'ok', deo: 5, thom: 5, no: 3, water: '1 : 1,1',
    d: 'Hạt dài, trong, cơm dẻo mềm, thơm lá dứa nhẹ, để nguội vẫn ngon.',
    long: 'ST25 là giống lúa thơm được lai tạo tại Sóc Trăng, hạt thon dài, trắng trong. Cơm dẻo mềm, có vị ngọt và mùi thơm lá dứa tự nhiên, để nguội không bị cứng.',
    hop: 'cơm trắng hằng ngày, cơm hộp, cháo cho bé' },
  { id: 'jasmine', slug: 'gao-thom-lai-an-giang', sku: 'GDX-LAI', name: 'Gạo thơm Lài An Giang', short: 'Thơm Lài', type: 'deo', reg: 'An Giang', kg: 21000, c: '#2E6F40', badge: 'Chuẩn xuất khẩu', stock: 'ok', deo: 4, thom: 4, no: 3, water: '1 : 1,1',
    d: 'Cơm dẻo vừa, thơm hoa lài nhẹ, giá hợp lý cho bữa cơm hằng ngày.',
    long: 'Gạo thơm Lài (Jasmine) trồng nhiều ở An Giang, hạt dài, trắng. Cơm dẻo vừa, thơm nhẹ, giá hợp lý cho gia đình và quán cơm văn phòng.',
    hop: 'cơm gia đình, quán cơm văn phòng' },
  { id: 'nanghoa', slug: 'gao-nang-hoa-9-long-an', sku: 'GDX-NH9', name: 'Gạo Nàng Hoa 9 Long An', short: 'Nàng Hoa', type: 'deo', reg: 'Long An', kg: 22000, c: '#C87A19', stock: 'ok', deo: 4, thom: 3, no: 3, water: '1 : 1,1',
    d: 'Cơm mềm, ngọt cơm, giá vừa phải cho gia đình đông người.',
    long: 'Nàng Hoa 9 là giống lúa thơm phổ biến ở Long An. Hạt dài, cơm mềm dẻo, ngọt cơm và vẫn mềm khi nguội.',
    hop: 'cơm hằng ngày, cơm phần, bếp ăn tập thể' },
  { id: 'nangthom', slug: 'gao-nang-thom-cho-dao', sku: 'GDX-NTCD', name: 'Gạo Nàng Thơm Chợ Đào', short: 'Chợ Đào', type: 'deo', reg: 'Long An', kg: 30000, c: '#7a3f8f', badge: 'Đặc sản', stock: 'low', deo: 4, thom: 5, no: 3, water: '1 : 1,1',
    d: 'Giống lúa lâu đời, hạt nhỏ, cơm mềm, thơm dịu, ngọt hậu.',
    long: 'Nàng Thơm Chợ Đào là giống lúa đặc sản của vùng Cần Đước, Long An. Hạt nhỏ, hơi tròn, cơm mềm dẻo, thơm dịu và có vị ngọt hậu.',
    hop: 'cơm gia đình, cháo, cơm đãi khách' },
  { id: 'motbui', slug: 'gao-mot-bui-do-hau-giang', sku: 'GDX-MBD', name: 'Gạo Một Bụi Đỏ Hậu Giang', short: 'Một Bụi', type: 'kho', reg: 'Hậu Giang', kg: 24000, c: '#8a4b2a', stock: 'ok', deo: 2, thom: 3, no: 5, water: '1 : 1,3',
    d: 'Cơm nở nhiều, xốp mềm, thấm nước canh chua, cá kho.',
    long: 'Một Bụi Đỏ là giống lúa mùa của Hậu Giang. Cơm nở, xốp, ráo, ăn với canh chua, cá kho tộ rất hợp.',
    hop: 'cơm ăn với món nước, cá kho, canh chua' },
  { id: 'tainguyen', slug: 'gao-tai-nguyen-cho-dao', sku: 'GDX-TN', name: 'Gạo Tài Nguyên Chợ Đào', short: 'Tài Nguyên', type: 'kho', reg: 'Long An', kg: 20000, c: '#1f6f8b', stock: 'ok', deo: 2, thom: 3, no: 5, water: '1 : 1,2',
    d: 'Cơm khô, tơi, nở nhiều, hợp cơm tấm và cơm chiên.',
    long: 'Tài Nguyên Chợ Đào trồng ở Long An, hạt trắng đục. Cơm khô, tơi, nở nhiều, là loại gạo quen thuộc của các quán cơm tấm.',
    hop: 'cơm tấm, cơm chiên, quán ăn' },
  { id: 'tamthom', slug: 'tam-thom-soc-trang', sku: 'GDX-TAM', name: 'Tấm thơm Sóc Trăng', short: 'Tấm thơm', type: 'kho', reg: 'Sóc Trăng', kg: 18000, c: '#a0661c', stock: 'ok', deo: 3, thom: 4, no: 4, water: '1 : 1',
    d: 'Hạt tấm đều, nấu cơm tấm sườn bì chả đúng vị.',
    long: 'Tấm là phần hạt gạo vỡ khi xay xát, được sàng cho đều hạt. Tấm thơm nấu lên tơi, mềm, là phần không thể thiếu của món cơm tấm.',
    hop: 'cơm tấm sườn bì chả' },
  { id: 'huyetrong', slug: 'gao-huyet-rong-long-an', sku: 'GDX-HR', name: 'Gạo huyết rồng Long An', short: 'Huyết rồng', type: 'lut', reg: 'Long An', kg: 36000, c: '#8f1f2a', badge: 'Đặc sản', stock: 'ok', deo: 2, thom: 3, no: 3, water: '1 : 1,5',
    d: 'Hạt đỏ nâu, vị bùi, giữ lớp cám giàu chất xơ.',
    long: 'Huyết rồng là giống lúa mùa đặc sản vùng Đồng Tháp Mười, Long An. Gạo giữ lớp cám màu đỏ nâu, cơm dẻo nhẹ, vị bùi, nhiều chất xơ.',
    hop: 'cơm ăn kiêng, cơm gạo lứt, ngũ cốc' },
  { id: 'lut', slug: 'gao-lut-do-dong-thap', sku: 'GDX-LD', name: 'Gạo lứt đỏ Đồng Tháp', short: 'Lứt đỏ', type: 'lut', reg: 'Đồng Tháp', kg: 32000, c: '#a8452f', stock: 'ok', deo: 2, thom: 2, no: 3, water: '1 : 1,5',
    d: 'Cơm mềm hơn lứt thường, hợp người ăn kiêng, tập luyện.',
    long: 'Gạo lứt đỏ chỉ bóc vỏ trấu, giữ lớp cám đỏ. Cơm hơi dai, nhiều chất xơ, no lâu, hợp chế độ ăn kiêng và tập luyện.',
    hop: 'ăn kiêng, cơm gạo lứt muối mè' },
  { id: 'lutden', slug: 'gao-lut-den-soc-trang', sku: 'GDX-LDEN', name: 'Gạo lứt đen Sóc Trăng', short: 'Lứt đen', type: 'lut', reg: 'Sóc Trăng', kg: 46000, c: '#3d2c4a', stock: 'low', deo: 2, thom: 3, no: 3, water: '1 : 1,6',
    d: 'Màu tím than, vị bùi, nấu cơm hoặc rang làm trà.',
    long: 'Gạo lứt đen có lớp cám màu tím than. Cơm dẻo nhẹ, bùi, có thể trộn với gạo trắng hoặc rang lên pha trà.',
    hop: 'cơm trộn, trà gạo lứt, ăn kiêng' },
  { id: 'nep', slug: 'nep-sap-an-giang', sku: 'GDX-NS', name: 'Nếp sáp An Giang', short: 'Nếp sáp', type: 'nep', reg: 'An Giang', kg: 30000, c: '#c69a1c', stock: 'ok', deo: 5, thom: 4, no: 2, water: 'Ngâm 4–6 giờ, đồ hấp',
    d: 'Hạt tròn, trắng đục, dẻo thơm. Gói bánh tét, bánh ít, nấu xôi.',
    long: 'Nếp sáp có hạt tròn, trắng đục như sáp. Khi đồ lên dẻo, thơm, ít bị nhão, hợp gói bánh tét, bánh ít ngày Tết.',
    hop: 'bánh tét, bánh ít, xôi, chè' },
  { id: 'nepcam', slug: 'nep-cam-dong-thap', sku: 'GDX-NC', name: 'Nếp cẩm Đồng Tháp', short: 'Nếp cẩm', type: 'nep', reg: 'Đồng Tháp', kg: 42000, c: '#5b2a6e', stock: 'out', deo: 5, thom: 3, no: 2, water: 'Ngâm 4 giờ, nấu hoặc đồ',
    d: 'Nếp tím, làm sữa chua nếp cẩm, chè, xôi.',
    long: 'Nếp cẩm có hạt màu tím than, khi nấu cho màu tím đẹp tự nhiên. Vị bùi, dẻo, thường làm sữa chua nếp cẩm, chè và xôi.',
    hop: 'sữa chua nếp cẩm, chè, xôi, rượu nếp' },
];

export const REGIONS = {
  'Sóc Trăng': 'Vùng đất phù sa ven biển, nơi lai tạo các giống lúa thơm ST. Nhiều ruộng canh tác xen tôm – lúa; nước lợ nhẹ góp phần cho hạt gạo thơm đặc trưng.',
  'Long An': 'Vùng Đồng Tháp Mười và Cần Đước, nổi tiếng với giống Nàng Thơm Chợ Đào, Tài Nguyên và lúa huyết rồng trồng theo mùa nước.',
  'Hậu Giang': 'Đồng bằng giữa sông Hậu, đất phù sa ngọt, hợp các giống lúa mùa truyền thống như Một Bụi Đỏ.',
  'An Giang': 'Đầu nguồn sông Hậu, mùa nước nổi bồi phù sa cho đồng ruộng; là vựa lúa và nếp lớn của miền Tây.',
  'Đồng Tháp': 'Vùng Đồng Tháp Mười đất phù sa sông Tiền, trồng nhiều lúa và nếp đặc sản.',
};

export const COOK = {
  deo: ['Đong gạo và nước bằng cùng một cốc.', 'Vo nhẹ 1–2 lần bằng nước sạch, không chà mạnh để giữ mùi thơm.', 'Cho nước theo tỷ lệ {water}; gạo mới xay nên bớt nước một chút.', 'Nấu bằng nồi cơm điện; khi nút nhảy, ủ thêm 10–15 phút.', 'Xới tơi cơm trước khi dọn để hạt không bị dính.'],
  kho: ['Vo gạo 2 lần cho sạch bụi cám.', 'Ngâm 15 phút để hạt chín đều.', 'Cho nước theo tỷ lệ {water}.', 'Nấu chín, ủ thêm 10 phút rồi xới tơi.', 'Làm cơm chiên: để cơm nguội hoặc qua đêm trong tủ lạnh rồi mới chiên.'],
  lut: ['Vo nhẹ 1 lần, không chà để giữ lớp cám.', 'Ngâm 2–4 giờ (hoặc qua đêm) cho hạt mềm.', 'Nấu với tỷ lệ {water}, dùng chế độ gạo lứt nếu nồi có.', 'Ủ 15–20 phút sau khi chín.', 'Ăn quen dần: có thể trộn 1 phần lứt với 2 phần gạo trắng.'],
  nep: ['Vo sạch, nhặt bỏ hạt lép.', 'Ngâm 4–6 giờ (nếp cẩm 4 giờ) cho hạt nở.', 'Để ráo, trộn một chút muối.', 'Đồ (hấp) 25–30 phút, giữa chừng đảo đều.', 'Gói bánh tét: ngâm qua đêm, để ráo rồi mới gói.'],
};

export const KEEP = {
  deo: 'Gạo trắng ngon nhất trong 2–3 tháng sau ngày xay. Để nơi khô, mát, đậy kín; bỏ vài trái ớt khô hoặc tép tỏi để chống mọt.',
  kho: 'Dùng trong 2–3 tháng sau ngày xay. Để nơi khô, mát, đậy kín thùng gạo.',
  lut: 'Lớp cám dễ ôi nên dùng trong 1–2 tháng; để nơi mát hoặc ngăn mát tủ lạnh sau khi mở bao.',
  nep: 'Dùng trong 3 tháng; để nơi khô ráo, tránh ẩm vì nếp dễ mốc hơn gạo tẻ.',
};

export const GUIDE = [
  ['Cơm trắng hằng ngày', 'ST25, Nàng Hoa 9, thơm Lài', 'Dẻo mềm, nguội vẫn ngon', '1 : 1,1'],
  ['Cơm tấm, cơm chiên', 'Tài Nguyên, tấm thơm', 'Khô, tơi, không dính', '1 : 1 đến 1 : 1,2'],
  ['Ăn với canh chua, cá kho', 'Một Bụi Đỏ', 'Nở nhiều, xốp, thấm nước', '1 : 1,3'],
  ['Ăn kiêng, tập luyện', 'Huyết rồng, lứt đỏ, lứt đen', 'Nhiều chất xơ, no lâu', '1 : 1,5 (ngâm 2–4 giờ)'],
  ['Bánh tét, bánh ít, xôi', 'Nếp sáp', 'Dẻo, thơm, ít bị nhão', 'Ngâm 4–6 giờ, đồ hấp'],
  ['Cháo cho bé', 'ST25, Nàng Thơm Chợ Đào', 'Mềm, nhanh nhừ', '1 : 8 đến 1 : 10'],
  ['Chè, sữa chua nếp cẩm', 'Nếp cẩm', 'Tím đẹp, bùi', 'Ngâm 4 giờ, nấu nhừ'],
];

export const FAQ = [
  ['Làm sao biết gạo còn mới?', 'Mỗi bao in ngày xay. Gạo mới có mùi thơm nhẹ, hạt trong, bóng tự nhiên, không có mùi ẩm mốc hay hạt vàng.'],
  ['Bảo quản gạo thế nào cho khỏi mọt?', 'Để nơi khô ráo, thoáng mát, tránh nắng, đậy kín thùng. Bỏ vài trái ớt khô hoặc tép tỏi để chống mọt. Gạo lứt nên để ngăn mát tủ lạnh sau khi mở bao.'],
  ['Đơn bao nhiêu thì được miễn phí giao?', 'Đơn từ 20 kg trở lên được miễn phí giao trong nội thành. Đơn nhỏ hơn phí 20.000 ₫.'],
  ['Mua bao lớn có rẻ hơn không?', 'Có. Bao 10 kg giảm 3%, bao 25 kg giảm 6% so với giá lẻ theo ký.'],
  ['Có giao gạo định kỳ không?', 'Có. Khi chọn gạo, bạn chọn giao mỗi 2 tuần hoặc mỗi tháng. Cửa hàng gọi xác nhận trước mỗi lần giao, hủy lúc nào cũng được.'],
  ['Quán ăn, bếp ăn mua sỉ được không?', 'Được. Gọi hoặc nhắn Zalo để nhận báo giá sỉ và lịch giao hằng tuần.'],
];

export const STEPS = [
  ['Ruộng miền Tây', 'Lúa trồng ở Sóc Trăng, Long An, Hậu Giang, An Giang, Đồng Tháp theo mùa vụ.', 'field'],
  ['Phơi, trữ thóc', 'Thóc phơi đủ nắng, trữ trong kho khô, thoáng cho tới ngày xay.', 'sun'],
  ['Xay theo đơn', 'Xay xát, tách sạn, đánh bóng nhẹ trong tuần giao hàng.', 'mill'],
  ['Ghe chở, giao tận nhà', 'Đóng bao có in ngày xay, giao tận nơi trong ngày ở nội thành.', 'boat'],
];

export const TIPS = [
  'Hạt đều, trong, ít hạt bạc bụng hay hạt gãy.',
  'Mùi thơm nhẹ tự nhiên; gạo có mùi thơm gắt có thể đã ướp hương.',
  'Không có mùi ẩm mốc, không có mọt hay bụi cám nhiều.',
  'Bao có ghi rõ ngày xay, nơi trồng và loại gạo.',
];
