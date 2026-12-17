// Sample content for the demo. Branch data comes from the owner's earlier project.
// Prices are sample values from that project; the owner edits them in /admin.
type L = { id: string; en: string }
const l = (id: string, en: string): L => ({ id, en })

export const branches = [
  {
    slug: 'aloha-pik-2', name: 'Aloha PIK 2', order: 1, postalCode: '15214',
    address: l('Aloha Pasir Putih PIK 2, Jl. Laksamana Yos Sudarso, Kosambi, Kabupaten Tangerang, Banten', 'Aloha Pasir Putih PIK 2, Jl. Laksamana Yos Sudarso, Kosambi, Tangerang Regency, Banten'),
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aloha+PIK+2+Tangerang',
    mapsEmbedUrl: 'https://www.google.com/maps?q=Aloha+PIK+2+Tangerang&output=embed',
    hours: [
      { label: l('Senin – Jumat', 'Monday – Friday'), time: '07.00 – 21.00' },
      { label: l('Sabtu – Minggu', 'Saturday – Sunday'), time: '07.00 – 22.00' },
    ],
    facilities: l('Tempat duduk tepi pantai|Slow bar seduh manual|Wi-Fi & stopkontak|Konter bawa pulang', 'Beachfront seating|Pour-over slow bar|Wi-Fi & power outlets|Takeaway counter'),
    note: l('Area duduk tepi pantai dengan pastry hangat setiap pagi.', 'Beachfront seating with warm pastry every morning.'),
  },
  {
    slug: 'golf-island-pik-2', name: 'Golf Island PIK 2', order: 2, postalCode: '14470',
    address: l('Rukan Beach Boulevard, Golf Island PIK, Kamal Muara, Penjaringan, Jakarta Utara', 'Rukan Beach Boulevard, Golf Island PIK, Kamal Muara, Penjaringan, North Jakarta'),
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Golf+Island+PIK+Jakarta+Utara',
    mapsEmbedUrl: 'https://www.google.com/maps?q=Golf+Island+PIK+Jakarta+Utara&output=embed',
    hours: [{ label: l('Senin – Minggu', 'Monday – Sunday'), time: '07.00 – 21.00' }],
    facilities: l('Etalase pastry artisan|Ruang makan ber-AC|Meja rapat privat|Area parkir', 'Artisan pastry showcase|Air-conditioned dining|Private meeting table|Parking'),
    note: l('Dapur pastry tutup 30 menit sebelum jam tutup.', 'The pastry kitchen closes 30 minutes before closing time.'),
  },
  {
    slug: 'sunter', name: 'Sunter', order: 3, postalCode: '14350',
    address: l('Jl. Danau Sunter Utara, Sunter Agung, Tanjung Priok, Jakarta Utara', 'Jl. Danau Sunter Utara, Sunter Agung, Tanjung Priok, North Jakarta'),
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Danau+Sunter+Utara+Jakarta+Utara',
    mapsEmbedUrl: 'https://www.google.com/maps?q=Danau+Sunter+Utara+Jakarta+Utara&output=embed',
    hours: [
      { label: l('Senin – Jumat', 'Monday – Friday'), time: '07.00 – 21.00' },
      { label: l('Sabtu – Minggu', 'Saturday – Sunday'), time: '08.00 – 21.00' },
    ],
    facilities: l('Jendela ruang sangrai|Retail biji kopi & merchandise|Dalam ruang & semi-terbuka|Wi-Fi', 'Roastery viewing window|Bean & merchandise retail|Indoor & semi-outdoor|Wi-Fi'),
    note: l('Dari jendela kaca kamu bisa melihat mesin sangrai bekerja.', 'Watch the roaster at work through the glass window.'),
  },
]

export const menu = [
  { name: l('Kopi Susu Best Batch', 'Best Batch Iced Latte'), category: 'coffee', price: 32000, description: l('Espresso house blend, susu segar, gula aren.', 'House blend espresso, fresh milk, palm sugar.'), branches: 'all' },
  { name: l('Flat White', 'Flat White'), category: 'coffee', price: 42000, description: l('Double ristretto dengan susu bertekstur tipis.', 'Double ristretto with thin, silky milk.'), branches: 'all' },
  { name: l('Seduh Manual V60', 'V60 Hand Brew'), category: 'coffee', price: 48000, description: l('Single origin pilihan minggu ini, diseduh di slow bar.', "This week's single origin, brewed at the slow bar."), branches: ['aloha-pik-2', 'sunter'] },
  { name: l('Cold Brew Tonic', 'Cold Brew Tonic'), category: 'coffee', price: 46000, description: l('Cold brew 18 jam, tonik, kulit jeruk.', '18-hour cold brew, tonic, citrus peel.'), branches: 'all' },
  { name: l('Espresso', 'Espresso'), category: 'coffee', price: 28000, description: l('Double shot house blend.', 'Double shot of the house blend.'), branches: 'all' },
  { name: l('Matcha Latte', 'Matcha Latte'), category: 'non-coffee', price: 45000, description: l('Matcha Uji, susu segar.', 'Uji matcha, fresh milk.'), branches: 'all' },
  { name: l('Cokelat Hitam', 'Dark Chocolate'), category: 'non-coffee', price: 42000, description: l('Cokelat 70%, susu segar.', '70% chocolate, fresh milk.'), branches: 'all' },
  { name: l('Teh Melati Dingin', 'Iced Jasmine Tea'), category: 'non-coffee', price: 30000, description: l('Teh melati diseduh dingin.', 'Cold-steeped jasmine tea.'), branches: ['golf-island-pik-2', 'sunter'] },
  { name: l('Croissant Mentega', 'Butter Croissant'), category: 'food', price: 38000, description: l('Laminasi tiga hari, mentega Prancis.', 'Three-day lamination, French butter.'), branches: 'all' },
  { name: l('Roti Panggang Telur', 'Egg Toast'), category: 'food', price: 55000, description: l('Sourdough, telur orak-arik, keju.', 'Sourdough, scrambled egg, cheese.'), branches: ['golf-island-pik-2', 'sunter'] },
  { name: l('Basque Cheesecake', 'Basque Cheesecake'), category: 'food', price: 48000, description: l('Permukaan gosong, tengah lembut.', 'Burnt top, soft centre.'), branches: 'all' },
  { name: l('Nasi Ayam Sambal Matah', 'Chicken Rice, Sambal Matah'), category: 'food', price: 68000, description: l('Ayam panggang, sambal matah, nasi hangat.', 'Grilled chicken, sambal matah, warm rice.'), branches: ['golf-island-pik-2'] },
]

const beanVariants = (p250: number, p500: number, p1k: number) => [
  { label: l('250 g', '250 g'), price: p250, stock: 30, weightGrams: 300 },
  { label: l('500 g', '500 g'), price: p500, stock: 20, weightGrams: 560 },
  { label: l('1 kg', '1 kg'), price: p1k, stock: 10, weightGrams: 1100 },
]

export const products = [
  { type: 'beans', slug: 'ethiopia-yirgacheffe', name: l('Ethiopia Yirgacheffe', 'Ethiopia Yirgacheffe'), featured: true, order: 1, variants: beanVariants(135000, 255000, 480000),
    origin: l('Yirgacheffe, Etiopia', 'Yirgacheffe, Ethiopia'), process: l('Washed', 'Washed'), tastingNotes: l('Bunga melati, bergamot, teh hitam', 'Jasmine, bergamot, black tea'), roastProfile: 'light', lot: 'YRG-26-04',
    description: l('Lot washed dengan rasa bersih dan aroma bunga. Paling cocok diseduh manual.', 'A clean, floral washed lot. Best as a pour-over.') },
  { type: 'beans', slug: 'toraja-sapan', name: l('Toraja Sapan', 'Toraja Sapan'), featured: true, order: 2, variants: beanVariants(158000, 300000, 570000),
    origin: l('Sapan, Toraja, Sulawesi Selatan', 'Sapan, Toraja, South Sulawesi'), process: l('Full wash', 'Fully washed'), tastingNotes: l('Gula aren, rempah, cokelat susu', 'Palm sugar, spice, milk chocolate'), roastProfile: 'medium', lot: 'TRJ-26-11',
    description: l('Micro-lot dari petani Sapan yang kami beli langsung.', 'A micro-lot bought directly from Sapan farmers.') },
  { type: 'beans', slug: 'sumatra-mandheling', name: l('Sumatra Mandheling', 'Sumatra Mandheling'), order: 3, variants: beanVariants(120000, 228000, 430000),
    origin: l('Mandailing, Sumatra Utara', 'Mandailing, North Sumatra'), process: l('Giling basah', 'Wet-hulled'), tastingNotes: l('Cokelat hitam, tanah, kayu manis', 'Dark chocolate, earthy, cinnamon'), roastProfile: 'medium-dark', lot: 'MDH-26-07',
    description: l('Body tebal untuk espresso dan kopi susu.', 'Heavy body for espresso and milk drinks.') },
  { type: 'beans', slug: 'house-blend', name: l('House Blend', 'House Blend'), featured: true, order: 4, variants: beanVariants(110000, 210000, 280000),
    origin: l('Toraja & Mandheling', 'Toraja & Mandheling'), process: l('Washed & giling basah', 'Washed & wet-hulled'), tastingNotes: l('Karamel, kacang, cokelat', 'Caramel, nuts, chocolate'), roastProfile: 'medium-dark', lot: 'HB-26-50',
    description: l('Blend yang kami pakai di semua cabang untuk kopi susu.', 'The blend behind every iced latte at our branches.') },
  { type: 'merch', slug: 'v60-set', name: l('Set Seduh V60', 'V60 Pour-Over Set'), order: 10, variants: [{ label: l('Satu set', 'One set'), price: 265000, stock: 12, weightGrams: 900 }],
    description: l('Dripper keramik, server kaca, dan 40 lembar filter.', 'Ceramic dripper, glass server and 40 filters.') },
  { type: 'merch', slug: 'canvas-tote', name: l('Tas Kanvas Best Batch', 'Best Batch Canvas Tote'), order: 11, variants: [{ label: l('Satu ukuran', 'One size'), price: 95000, stock: 40, weightGrams: 250 }],
    description: l('Kanvas katun 12 oz dengan cetak batch stamp.', '12 oz cotton canvas with a batch stamp print.') },
  { type: 'merch', slug: 'ceramic-mug', name: l('Mug Keramik 300 ml', 'Ceramic Mug 300 ml'), featured: true, order: 12, variants: [{ label: l('300 ml', '300 ml'), price: 88000, stock: 24, weightGrams: 500 }],
    description: l('Mug keramik buatan perajin lokal.', 'Ceramic mug made by local potters.') },
  { type: 'merch', slug: 'roastery-cap', name: l('Topi Roastery', 'Roastery Cap'), order: 13, variants: [{ label: l('Satu ukuran', 'One size'), price: 120000, stock: 18, weightGrams: 200 }],
    description: l('Topi katun dengan bordir wordmark.', 'Cotton cap with an embroidered wordmark.') },
]

export const pastries = [
  { slug: 'butter-croissant', name: l('Croissant Mentega', 'Butter Croissant'), featured: true, indicativePrice: 38000, description: l('Adonan dilipat selama tiga hari. Renyah di luar, berongga di dalam.', 'Dough folded over three days. Crisp outside, open crumb inside.') },
  { slug: 'almond-pain-au-chocolat', name: l('Pain au Chocolat Almond', 'Almond Pain au Chocolat'), featured: true, indicativePrice: 42000, description: l('Cokelat hitam dan frangipane almond.', 'Dark chocolate and almond frangipane.') },
  { slug: 'basque-cheesecake', name: l('Basque Burnt Cheesecake', 'Basque Burnt Cheesecake'), featured: true, indicativePrice: 48000, description: l('Tersedia utuh untuk pesanan khusus.', 'Whole cakes available on order.') },
  { slug: 'matcha-chiffon', name: l('Chiffon Matcha', 'Matcha Chiffon'), indicativePrice: 42000, description: l('Ringan, matcha Uji, krim tipis.', 'Light, Uji matcha, a thin layer of cream.') },
  { slug: 'kouign-amann', name: l('Kouign-Amann Gula Aren', 'Palm Sugar Kouign-Amann'), seasonal: true, indicativePrice: 40000, description: l('Edisi musiman dengan gula aren Banten.', 'Seasonal edition with Banten palm sugar.') },
  { slug: 'mango-tart', name: l('Tart Mangga', 'Mango Tart'), seasonal: true, indicativePrice: 52000, description: l('Mangga harum manis, custard vanila.', 'Harum manis mango, vanilla custard.') },
]

export const articles = [
  { slug: 'seduh-v60-di-rumah', title: l('Seduh V60 di rumah dalam empat menit', 'Brew a V60 at home in four minutes'), excerpt: l('Rasio, suhu air, dan gilingan yang kami pakai di slow bar.', 'The ratio, water temperature and grind we use at the slow bar.'), days: 3,
    body: l('Kami memakai rasio 1:15, air 92 °C, dan gilingan medium-fine. Tuang 40 g air untuk blooming, tunggu 40 detik, lalu tuang bertahap sampai 240 g. Total waktu seduh sekitar empat menit.', 'We use a 1:15 ratio, 92 °C water and a medium-fine grind. Pour 40 g to bloom, wait 40 seconds, then pour in stages to 240 g. Total brew time is about four minutes.') },
  { slug: 'mengenal-toraja-sapan', title: l('Mengenal lot Toraja Sapan', 'Meet the Toraja Sapan lot'), excerpt: l('Kenapa kami membeli langsung dari petani di Sapan.', 'Why we buy directly from farmers in Sapan.'), days: 10,
    body: l('Lot ini datang dari kebun di ketinggian 1.600 mdpl. Kami membelinya langsung supaya bisa kembali ke kebun yang sama setiap musim.', 'This lot comes from farms at 1,600 masl. We buy it directly so we can return to the same farms every season.') },
  { slug: 'laminasi-tiga-hari', title: l('Kenapa croissant kami butuh tiga hari', 'Why our croissants take three days'), excerpt: l('Hari pertama adonan, hari kedua lipatan, hari ketiga panggang.', 'Day one dough, day two folds, day three bake.'), days: 21,
    body: l('Adonan diistirahatkan semalam, dilipat dengan mentega di hari kedua, lalu dibentuk dan dipanggang pagi hari sebelum cabang buka.', 'The dough rests overnight, is folded with butter on day two, then shaped and baked in the morning before our branches open.') },
]

export const policies = [
  { slug: 'terms', title: l('Syarat & Ketentuan', 'Terms & Conditions'),
    body: l('[DRAF, perlu ditinjau pemilik] Dengan memesan di situs ini, kamu setuju harga dan stok mengikuti yang tampil saat pembayaran. Pesanan diproses setelah pembayaran terkonfirmasi. Pengiriman memakai kurir pihak ketiga; estimasi waktu dari kurir.',
      '[DRAFT, owner to review] By ordering on this site you agree that prices and stock are those shown at payment. Orders are processed after payment is confirmed. Shipping uses third-party couriers; delivery estimates come from the courier.') },
  { slug: 'refund', title: l('Pengembalian Dana', 'Refunds'),
    body: l('[DRAF, perlu ditinjau pemilik] Produk rusak atau salah kirim bisa dilaporkan lewat WhatsApp maksimal 2 x 24 jam setelah diterima, dengan foto. Kami ganti produk atau kembalikan dana ke metode pembayaran awal.',
      '[DRAFT, owner to review] Damaged or wrong items can be reported via WhatsApp within 48 hours of delivery, with photos. We replace the item or refund to the original payment method.') },
  { slug: 'privacy', title: l('Kebijakan Privasi', 'Privacy Policy'),
    body: l('[DRAF, perlu ditinjau pemilik] Kami menyimpan nama, email, nomor telepon, dan alamat hanya untuk memproses pesanan dan membalas pertanyaan, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Data pembayaran diproses oleh Midtrans dan tidak kami simpan. Kamu bisa meminta data dihapus lewat email.',
      '[DRAFT, owner to review] We store name, email, phone and address only to process orders and answer enquiries, in line with Indonesia Law No. 27 of 2022 on Personal Data Protection. Payment data is processed by Midtrans and never stored by us. You can ask for your data to be deleted by email.') },
]

export const grindOptions = [
  { value: 'whole-bean', label: l('Whole Bean', 'Whole Bean'), description: l('Tidak digiling', 'Not ground') },
  { value: 'espresso', label: l('Espresso', 'Espresso'), description: l('Fine', 'Fine') },
  { value: 'moka-pot', label: l('Moka Pot', 'Moka Pot'), description: l('Fine-medium', 'Fine-medium') },
  { value: 'pour-over', label: l('Pour Over / V60', 'Pour Over / V60'), description: l('Medium-fine', 'Medium-fine') },
  { value: 'aeropress', label: l('AeroPress', 'AeroPress'), description: l('Medium', 'Medium') },
  { value: 'french-press', label: l('French Press', 'French Press'), description: l('Coarse', 'Coarse') },
  { value: 'cold-brew', label: l('Cold Brew', 'Cold Brew'), description: l('Extra coarse', 'Extra coarse') },
]

export const home = {
  heroIntro: l('Kopi specialty yang kami sangrai sendiri dan pastry yang dipanggang setiap pagi. Tiga cabang di Jakarta Utara dan PIK 2.', 'Specialty coffee we roast ourselves and pastry baked every morning. Three branches in North Jakarta and PIK 2.'),
  storyTitle: l('Batch kecil. Ukuran yang presisi.', 'Small batch. Big precision.'),
  storyBody: l('Best Batch adalah roastery kopi specialty dan dapur pastry di bawah satu atap. Kami hanya membuat sebanyak yang bisa kami pertanggungjawabkan.', 'Best Batch is a specialty coffee roastery and artisan pastry kitchen under one roof. We only make as much as we can vouch for.'),
  quote: l('Kalau kami tidak berani menjamin satu batch, batch itu tidak kami jual.', "If we can't stand behind a batch, we don't sell it."),
  quoteBy: l('Tim Roastery Best Batch', 'Best Batch Roastery Team'),
  principles: [
    { title: l('Tidak dibuat lebih awal', 'Nothing made ahead of its time'), body: l('Kopi disangrai sesuai pesanan, pastry dipanggang pagi hari saat dijual.', 'Coffee is roasted to order and pastry is baked the morning it is sold.') },
    { title: l('Cukup kecil untuk dicicipi', 'Small enough to taste'), body: l('Setiap batch dibatasi supaya selalu ada orang yang mencicipinya sebelum sampai ke kamu.', 'Every batch is capped so someone still tastes it before it reaches you.') },
    { title: l('Presisi, bukan improvisasi', 'Precision over improvisation'), body: l('Kurva sangrai dan lipatan adonan dicatat dan diulang.', 'Roast curves and lamination folds are logged and repeated.') },
    { title: l('Kopi dan pastry dirancang bersama', 'Coffee and pastry designed together'), body: l('Setiap pastry dikembangkan untuk satu cangkir tertentu.', 'Every pastry is developed against a specific cup.') },
  ],
  businessLines: [
    { title: l('Coffee shop', 'Coffee shops'), body: l('Tiga cabang dengan menu yang sama-sama berangkat dari roast log kami.', 'Three branches, one roast log behind every menu.'), link: '/locations' },
    { title: l('Roastery', 'Roastery'), body: l('Biji kopi specialty disangrai maksimal 12 kg per batch.', 'Specialty coffee roasted in batches of up to 12 kg.'), link: '/roastery' },
    { title: l('Artisan pastry', 'Artisan pastry'), body: l('Laminasi tiga hari, dipanggang setiap pagi.', 'Three-day lamination, baked every morning.'), link: '/pastry' },
    { title: l('Central kitchen', 'Central kitchen'), body: l('Dapur produksi untuk cabang kami dan mitra bisnis.', 'Production kitchen for our branches and business partners.'), link: '/business' },
  ],
}

export const about = {
  intro: l('Best Batch berawal dari satu aturan: jangan menjual batch yang tidak kami minum sendiri. Roastery, dapur pastry, central kitchen, dan tiga coffee shop kami bekerja dari catatan yang sama.', "Best Batch started with one rule: never sell a batch we wouldn't drink ourselves. Our roastery, pastry kitchen, central kitchen and three coffee shops all work from the same log."),
  chapters: [
    { label: l('Roastery', 'Roastery'), title: l('Disangrai dalam batch 12 kg', 'Roasted in 12 kg batches'), body: l('Batch yang kecil membuat setiap profil sangrai disetel lewat rasa, bukan diperbesar dengan tebakan. Setiap kantong membawa nomor lot, tanggal sangrai, dan asal.', 'Small batches mean every profile is dialled in by taste, not scaled up by guesswork. Every bag carries its lot number, roast date and origin.') },
    { label: l('Dapur pastry', 'Pastry kitchen'), title: l('Laminasi tiga hari', 'Three-day lamination'), body: l('Custard dibuat pagi hari saat disajikan. Kue dipanggang dalam jumlah yang habis terjual, bukan menunggu di bawah lampu.', 'Custards are set the morning they are served. Cakes are baked in batches sized to sell out, not to sit under a heat lamp.') },
    { label: l('Central kitchen', 'Central kitchen'), title: l('Satu standar untuk semua cabang', 'One standard for every branch'), body: l('Central kitchen menyuplai ketiga cabang dan mitra bisnis dengan resep dan timbangan yang sama.', 'The central kitchen supplies all three branches and our business partners with the same recipes and scales.') },
  ],
  facts: [
    { value: '12 kg', label: l('Kapasitas maksimal per batch sangrai', 'Maximum roast batch size') },
    { value: '24h', label: l('Dari pesanan pastry ke pengiriman', 'From pastry order to delivery') },
    { value: '5+', label: l('Kota jaringan mitra kami', 'Cities in our partner network') },
  ],
}
