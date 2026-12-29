// Add a site to its category as [public slug, name, URL, Turkish description].
// Keep the slug when the display name changes. Put intentional URL moves in src/paths.js.

// Categories shown in the slider, in display order. Add a new one here + a matching section below.
// Each category's 3D icon lives in src/icons3d.js (keyed by `id`; unknown ids fall back to a globe).
// Each category has: id, slug (used in /kategori/<slug>), name, blurb (intro text) and causes
// (possible reasons a site in the category may not open).
export const categories = [
  {
    id: 'social', slug: 'sosyal-medya-arama', name: 'Sosyal Medya & Arama',
    blurb: 'Instagram, YouTube, X, WhatsApp ve Google gibi sosyal medya ve arama hizmetlerinin anlık durumu.',
    causes: [
      'Platformun sunucularında genel bir kesinti veya teknik arıza yaşanıyor olabilir.',
      'Yoğun kullanım nedeniyle sayfalar yavaşlayabilir veya hata verebilir.',
      'İnternet servis sağlayıcınızdan veya yerel ağınızdan kaynaklanan bir bağlantı sorunu olabilir.',
    ],
  },
  {
    id: 'streaming', slug: 'dijital-yayin', name: 'Dijital Yayın',
    blurb: 'Netflix, Disney+, Prime Video ve yerli dijital yayın platformlarının erişim durumu.',
    causes: [
      'Yayın altyapısında (CDN) veya giriş sunucularında geçici bir arıza olabilir.',
      'Popüler bir yayın veya final bölümü gibi nedenlerle aşırı yoğunluk yaşanıyor olabilir.',
      'Bağlantı hızınız veya cihazınızdaki uygulama sürümü sorunlara yol açıyor olabilir.',
    ],
  },
  {
    id: 'shopping', slug: 'alisveris', name: 'Alışveriş',
    blurb: 'Trendyol, Hepsiburada, Amazon Türkiye ve market zincirleri gibi alışveriş sitelerinin durumu.',
    causes: [
      'Kampanya ve indirim dönemlerinde yoğun trafik siteyi yavaşlatabilir veya geçici olarak erişilemez hale getirebilir.',
      'Sitede planlı bakım veya güncelleme çalışması yapılıyor olabilir.',
      'Ödeme veya sepet altyapısındaki bir sorun yalnızca belirli sayfaları etkiliyor olabilir.',
    ],
  },
  {
    id: 'finance', slug: 'banka-finans', name: 'Banka & Finans',
    blurb: 'Bankaların internet bankacılığı siteleri, kripto borsaları ve finans sitelerinin durumu.',
    causes: [
      'Bankalar genellikle gece saatlerinde planlı bakım çalışması yapar ve bu sırada hizmet verilemez.',
      'Maaş günü, ay sonu veya özel günlerde yoğunluk nedeniyle işlemler gecikebilir.',
      'Uygulamanın güncel olmaması veya güvenlik doğrulamaları giriş sorunlarına yol açabilir.',
    ],
  },
  {
    id: 'telecom', slug: 'telekom-internet', name: 'Telekom & İnternet',
    blurb: 'Turkcell, Vodafone, Türk Telekom ve internet servis sağlayıcılarının site durumu.',
    causes: [
      'Operatörün altyapısında bölgesel ya da ülke genelinde bir arıza olabilir.',
      'Planlı şebeke bakımı veya hat çalışmaları hizmeti geçici olarak etkileyebilir.',
      'Modeminizdeki veya cihazınızdaki bir sorun yalnızca sizin bağlantınızı etkiliyor olabilir.',
    ],
  },
  {
    id: 'travel', slug: 'seyahat-ulasim', name: 'Seyahat & Ulaşım',
    blurb: 'Havayolları, bilet satış siteleri, tren ve otel rezervasyon sitelerinin durumu.',
    causes: [
      'Bilet satışının yoğun olduğu tatil ve bayram dönemlerinde siteler yavaşlayabilir.',
      'Rezervasyon altyapısında planlı bakım veya geçici bir arıza olabilir.',
      'Tarayıcı önbelleği veya eski bir oturum, rezervasyon ekranlarında hataya neden olabilir.',
    ],
  },
  {
    id: 'news', slug: 'haber', name: 'Haber',
    blurb: 'Gazete ve haber kanallarının internet sitelerinin erişim durumu.',
    causes: [
      'Büyük bir haber veya olay sırasında ani trafik artışı siteyi yavaşlatabilir.',
      'Sitenin sunucularında veya içerik dağıtım ağında geçici bir sorun olabilir.',
      'Reklam engelleyici eklentiler bazı sayfaların yüklenmesini engelleyebilir.',
    ],
  },
  {
    id: 'sports', slug: 'spor', name: 'Spor',
    blurb: 'Canlı skor siteleri, spor yayıncıları, kulüpler ve federasyonların site durumu.',
    causes: [
      'Maç saatlerinde yoğun trafik canlı skor ve yayın sitelerini yavaşlatabilir.',
      'Yayın platformunun altyapısında veya lisans doğrulama sisteminde geçici bir arıza olabilir.',
      'İnternet bağlantınızın hızı veya cihazınızdaki uygulama sürümü yayın sorunlarına yol açabilir.',
    ],
  },
  {
    id: 'gaming', slug: 'oyun', name: 'Oyun',
    blurb: 'Steam, Epic Games, PlayStation Network ve popüler oyun servislerinin durumu.',
    causes: [
      'Oyun sunucularında planlı bakım veya beklenmedik bir kesinti yaşanıyor olabilir.',
      'Yeni bir güncelleme veya etkinlik nedeniyle oyuncu yoğunluğu artmış olabilir.',
      'Kendi internet bağlantınızdaki gecikme veya paket kaybı bağlanma sorunlarına yol açabilir.',
    ],
  },
  {
    id: 'tech', slug: 'yapay-zeka-teknoloji', name: 'Yapay Zeka & Teknoloji',
    blurb: 'ChatGPT, Gemini, Claude, Gmail, GitHub ve bulut altyapı hizmetlerinin durumu.',
    causes: [
      'Hizmetin sunucularında veya bulut altyapısında genel bir kesinti yaşanıyor olabilir.',
      'Yoğun talep nedeniyle istekler sınırlandırılıyor veya yavaşlatılıyor olabilir.',
      'Bir bulut veya CDN sağlayıcısındaki arıza, birçok hizmeti aynı anda etkileyebilir.',
    ],
  },
  {
    id: 'gov', slug: 'kamu-hizmetleri', name: 'Kamu Hizmetleri',
    blurb: 'e-Devlet, MHRS, SGK, ÖSYM ve diğer resmi kurum sitelerinin erişim durumu.',
    causes: [
      'Sınav sonuçları, başvuru dönemleri veya son gün işlemleri gibi zamanlarda yoğunluk nedeniyle sistemler yavaşlayabilir.',
      'Kamu sistemlerinde planlı bakım çalışması yapılıyor olabilir.',
      'Giriş için kullandığınız doğrulama yöntemi (e-imza, banka, mobil onay) geçici olarak çalışmıyor olabilir.',
    ],
  },
  {
    id: 'other', slug: 'diger', name: 'Diğer',
    blurb: 'Sözlük, ansiklopedi, içerik ve diğer popüler sitelerin erişim durumu.',
    causes: [
      'Sitenin sunucularında geçici bir arıza veya bakım çalışması olabilir.',
      'Yoğun trafik nedeniyle sayfalar yavaş yüklenebilir.',
      'Bağlantınızdan veya tarayıcınızdan kaynaklanan bir sorun olabilir.',
    ],
  },
]

// Sections may repeat a category; they are merged.
const sections = [
  { category: 'social', items: [
  ['google', 'Google', 'https://www.google.com.tr/', 'Google, dünyanın en çok kullanılan arama motorudur; web, görsel, harita ve e-posta (Gmail) gibi birçok hizmeti tek çatı altında sunar.'],
  ['youtube', 'YouTube', 'https://www.youtube.com/', 'YouTube, kullanıcıların video izleyip yükleyebildiği dünyanın en büyük video paylaşım platformudur.'],
  ['instagram', 'Instagram', 'https://www.instagram.com/', 'Instagram, fotoğraf, video, hikaye ve reels paylaşımına dayalı popüler bir sosyal medya uygulamasıdır.'],
  ['facebook', 'Facebook', 'https://www.facebook.com/', 'Facebook, arkadaşlarla bağlantı kurmayı, gruplar ve sayfalar üzerinden paylaşım yapmayı sağlayan sosyal ağ platformudur.'],
  ['x-twitter', 'X (Twitter)', 'https://x.com/', 'X (eski adıyla Twitter), kısa gönderilerle gündemi takip etmeyi ve haber paylaşmayı sağlayan sosyal medya platformudur.'],
  ['whatsapp-web', 'WhatsApp Web', 'https://web.whatsapp.com/', 'WhatsApp Web, WhatsApp mesajlaşma uygulamasının bilgisayar tarayıcısından kullanılan sürümüdür.'],
  ['tiktok', 'TikTok', 'https://www.tiktok.com/', 'TikTok, kısa video paylaşımı ve keşfi üzerine kurulu hızla büyüyen bir sosyal medya platformudur.'],
  ['telegram', 'Telegram', 'https://web.telegram.org/', 'Telegram, hızlı ve bulut tabanlı mesajlaşma, kanal ve grup özellikleri sunan bir iletişim uygulamasıdır.'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/', 'LinkedIn, profesyonellerin ağ kurduğu, iş ilanlarına başvurduğu ve kariyer içerikleri paylaştığı iş odaklı sosyal ağdır.'],
  ['pinterest', 'Pinterest', 'https://tr.pinterest.com/', 'Pinterest, görsel fikirleri keşfetmek ve panolarda saklamak için kullanılan görsel arama ve ilham platformudur.'],
  ['reddit', 'Reddit', 'https://www.reddit.com/', 'Reddit, konu bazlı topluluklarda (subreddit) tartışma ve içerik paylaşımı yapılan forum tarzı bir platformdur.'],
  ['twitch', 'Twitch', 'https://www.twitch.tv/', 'Twitch, özellikle oyun ve e-spor odaklı canlı yayınların izlendiği dünyanın önde gelen canlı yayın platformudur.'],
  ['spotify', 'Spotify', 'https://open.spotify.com/', 'Spotify, milyonlarca şarkı, podcast ve çalma listesine erişim sağlayan müzik yayın hizmetidir.'],

  ]},

  { category: 'streaming', items: [
  ['disney', 'Disney+', 'https://www.disneyplus.com/', 'Disney+, Disney, Pixar, Marvel, Star Wars ve National Geographic yapımlarını sunan abonelik tabanlı yayın platformudur.'],
  ['amazon-prime-video', 'Amazon Prime Video', 'https://www.primevideo.com/', 'Prime Video, Amazon üyeliğiyle erişilen; dizi, film ve orijinal yapımlar sunan dijital yayın hizmetidir.'],
  ['hbo-max', 'HBO Max', 'https://www.hbomax.com/', 'HBO Max, HBO dizileri, filmler ve yerli yapımlar sunan abonelik tabanlı dijital yayın platformudur.'],
  ['exxen', 'Exxen', 'https://www.exxen.com/', 'Exxen, yerli diziler, filmler, canlı spor ve orijinal içerikler sunan Türk dijital yayın platformudur.'],
  ['gain', 'Gain', 'https://www.gain.tv/', 'Gain, yerli ve yabancı dizi, film ve orijinal içeriklerin yer aldığı Türk dijital yayın platformudur.'],
  ['tod', 'TOD', 'https://www.todtv.com.tr/', 'TOD, beIN grubunun spor müsabakaları, dizi ve film içerikleri sunan dijital yayın platformudur.'],
  ['tabii', 'Tabii', 'https://www.tabii.com/', 'Tabii, TRT\'nin dizi, film, belgesel ve canlı yayın içerikleri sunan dijital yayın platformudur.'],

  ]},

  { category: 'shopping', items: [
  ['trendyol', 'Trendyol', 'https://www.trendyol.com/', 'Trendyol, moda, elektronik ve ev ürünleri başta olmak üzere milyonlarca ürünün satıldığı Türkiye\'nin en büyük e-ticaret platformlarından biridir.'],
  ['hepsiburada', 'Hepsiburada', 'https://www.hepsiburada.com/', 'Hepsiburada, elektronikten kozmetiğe geniş ürün yelpazesiyle hizmet veren köklü bir Türk e-ticaret sitesidir.'],
  ['n11', 'N11', 'https://www.n11.com/', 'N11, birçok mağazanın ürünlerini tek yerde toplayan Türk online alışveriş platformudur.'],
  ['amazon-turkiye', 'Amazon Türkiye', 'https://www.amazon.com.tr/', 'Amazon Türkiye, geniş ürün seçeneği ve hızlı teslimat sunan global e-ticaret devinin Türkiye sürümüdür.'],
  ['ciceksepeti', 'Çiçeksepeti', 'https://www.ciceksepeti.com/', 'Çiçeksepeti, çiçek, hediye ve özel gün ürünlerini online sipariş etmeyi sağlayan e-ticaret sitesidir.'],
  ['sahibinden', 'Sahibinden', 'https://www.sahibinden.com/', 'Sahibinden, emlak, vasıta ve ikinci el ürün ilanlarının yayınlandığı Türkiye\'nin en büyük ilan sitesidir.'],
  ['dolap', 'Dolap', 'https://dolap.com/', 'Dolap, ikinci el ve sıfır giyim, aksesuar ürünlerinin alınıp satıldığı moda odaklı platformdur.'],
  ['yemeksepeti', 'Yemeksepeti', 'https://www.yemeksepeti.com/', 'Yemeksepeti, restoranlardan online yemek siparişi vermeyi sağlayan Türkiye\'nin önde gelen yemek siparişi platformudur.'],
  ['getir', 'Getir', 'https://getir.com/', 'Getir, market ürünlerini dakikalar içinde kapıya getiren hızlı teslimat hizmetidir.'],
  ['migros', 'Migros', 'https://www.migros.com.tr/', 'Migros, online market alışverişi ve hızlı teslimat sunan köklü bir Türk perakende zinciridir.'],
  ['a101', 'A101', 'https://www.a101.com.tr/', 'A101, aktüel ürünleri ve uygun fiyatlı market alışverişiyle bilinen Türk market zinciridir.'],
  ['bi-m', 'BİM', 'https://www.bim.com.tr/', 'BİM, uygun fiyatlı market ürünleri ve haftalık aktüel kataloglarıyla tanınan indirim market zinciridir.'],
  ['sok-market', 'ŞOK Market', 'https://www.sokmarket.com.tr/', 'ŞOK Market, günlük ihtiyaç ürünlerini uygun fiyatla sunan Türk market zinciridir.'],
  ['carrefoursa', 'CarrefourSA', 'https://www.carrefoursa.com/', 'CarrefourSA, online market alışverişi ve mağaza hizmetleri sunan büyük bir perakende zinciridir.'],
  ['mediamarkt', 'MediaMarkt', 'https://www.mediamarkt.com.tr/', 'MediaMarkt, elektronik ve teknoloji ürünleri satan uluslararası bir perakende markasıdır.'],
  ['teknosa', 'Teknosa', 'https://www.teknosa.com/', 'Teknosa, bilgisayar, telefon ve beyaz eşya gibi teknoloji ürünleri sunan Türk elektronik perakendecisidir.'],
  ['vatan-bilgisayar', 'Vatan Bilgisayar', 'https://www.vatanbilgisayar.com/', 'Vatan Bilgisayar, bilgisayar, telefon ve elektronik ürünler satan Türk teknoloji mağazasıdır.'],
  ['koctas', 'Koçtaş', 'https://www.koctas.com.tr/', 'Koçtaş, yapı market, dekorasyon ve ev yaşam ürünleri sunan Türk perakende markasıdır.'],
  ['ikea-turkiye', 'IKEA Türkiye', 'https://www.ikea.com.tr/', 'IKEA Türkiye, mobilya, ev dekorasyonu ve yaşam ürünleri sunan İsveç menşeli markanın Türkiye sitesidir.'],
  ['lc-waikiki', 'LC Waikiki', 'https://www.lcw.com/', 'LC Waikiki, kadın, erkek ve çocuk giyiminde uygun fiyatlı ürünler sunan Türk hazır giyim markasıdır.'],
  ['boyner', 'Boyner', 'https://www.boyner.com.tr/', 'Boyner, moda, kozmetik ve ev ürünlerinde birçok markayı bir araya getiren Türk perakende zinciridir.'],
  ['decathlon', 'Decathlon', 'https://www.decathlon.com.tr/', 'Decathlon, spor ekipmanları ve outdoor ürünleri sunan uluslararası spor perakendecisidir.'],

  ]},

  { category: 'finance', items: [
  ['akbank', 'Akbank', 'https://www.akbank.com/', 'Akbank, internet ve mobil bankacılık hizmetleriyle öne çıkan büyük bir Türk özel bankasıdır.'],
  ['garanti-bbva', 'Garanti BBVA', 'https://www.garantibbva.com.tr/', 'Garanti BBVA, bireysel ve kurumsal bankacılık hizmetleri sunan Türkiye\'nin önde gelen bankalarındandır.'],
  ['i-s-bankasi', 'İş Bankası', 'https://www.isbank.com.tr/', 'Türkiye İş Bankası, Türkiye\'nin ilk ulusal bankası olarak internet bankacılığı ve mobil hizmetler sunar.'],
  ['yapi-kredi', 'Yapı Kredi', 'https://www.yapikredi.com.tr/', 'Yapı Kredi, kredi kartı (World) ve dijital bankacılık hizmetleriyle bilinen büyük bir Türk bankasıdır.'],
  ['ziraat-bankasi', 'Ziraat Bankası', 'https://www.ziraatbank.com.tr/', 'Ziraat Bankası, Türkiye\'nin en büyük kamu bankası olarak bireysel ve kurumsal bankacılık hizmetleri sunar.'],
  ['halkbank', 'Halkbank', 'https://www.halkbank.com.tr/', 'Halkbank, esnaf ve KOBİ kredileri başta olmak üzere kapsamlı bankacılık hizmetleri sunan kamu bankasıdır.'],
  ['vakifbank', 'VakıfBank', 'https://www.vakifbank.com.tr/', 'VakıfBank, bireysel, ticari ve kurumsal bankacılık hizmetleri sunan büyük bir kamu bankasıdır.'],
  ['qnb', 'QNB', 'https://www.qnb.com.tr/', 'QNB, internet bankacılığı ve mobil uygulamasıyla bireysel ve kurumsal finansal hizmetler sunan bankadır.'],
  ['denizbank', 'DenizBank', 'https://www.denizbank.com/', 'DenizBank, internet ve mobil bankacılık hizmetleri sunan Türk bankasıdır.'],
  ['enpara', 'Enpara', 'https://www.enpara.com/', 'Enpara, şubesiz dijital bankacılık anlayışıyla hizmet veren bir internet bankasıdır.'],
  ['papara', 'Papara', 'https://www.papara.com/', 'Papara, dijital cüzdan, ödeme ve para transferi hizmetleri sunan Türk fintech uygulamasıdır.'],
  ['btcturk', 'BtcTurk', 'https://www.btcturk.com/', 'BtcTurk, Türkiye\'nin önde gelen kripto para alım satım borsalarından biridir.'],
  ['paribu', 'Paribu', 'https://www.paribu.com/', 'Paribu, kripto para alım satımı yapılan Türk kripto varlık platformudur.'],
  ['borsa-i-stanbul', 'Borsa İstanbul', 'https://www.borsaistanbul.com/', 'Borsa İstanbul, Türkiye\'deki hisse senedi ve diğer sermaye piyasası araçlarının işlem gördüğü resmi borsadır.'],

  ]},

  { category: 'telecom', items: [
  ['turkcell', 'Turkcell', 'https://www.turkcell.com.tr/', 'Turkcell, mobil hat, fatura ve internet paketi işlemleri sunan Türkiye\'nin büyük mobil operatörüdür.'],
  ['vodafone-turkiye', 'Vodafone Türkiye', 'https://www.vodafone.com.tr/', 'Vodafone Türkiye, mobil, ev interneti ve fatura işlemleri sunan telekomünikasyon operatörüdür.'],
  ['turk-telekom', 'Türk Telekom', 'https://www.turktelekom.com.tr/', 'Türk Telekom, sabit hat, fiber internet ve mobil hizmetler sunan Türkiye\'nin köklü telekom şirketidir.'],
  ['turknet', 'Türknet', 'https://www.turk.net', 'Türknet, bağımsız fiber ve ev interneti hizmeti sunan Türk internet servis sağlayıcısıdır.'],
  ['superonline', 'Superonline', 'https://www.superonline.net/', 'Superonline, Turkcell grubunun fiber internet ve ev internet hizmetidir.'],

  ]},

  { category: 'travel', items: [
  ['turk-hava-yollari', 'Türk Hava Yolları', 'https://www.turkishairlines.com/', 'Türk Hava Yolları (THY), Türkiye\'nin bayrak taşıyıcı havayolu olup uçak bileti ve check-in hizmetleri sunar.'],
  ['pegasus', 'Pegasus', 'https://www.flypgs.com/', 'Pegasus, uygun fiyatlı iç hat ve dış hat uçuşları sunan Türk havayolu şirketidir.'],
  ['sunexpress', 'SunExpress', 'https://www.sunexpress.com/', 'SunExpress, Türkiye ve Avrupa arasında tarifeli ve tatil uçuşları gerçekleştiren havayolu şirketidir.'],
  ['ajet', 'AJet', 'https://www.ajet.com/', 'AJet, THY grubunun ekonomik uçuşlar sunan havayolu markasıdır.'],
  ['obilet', 'obilet', 'https://www.obilet.com/', 'obilet, otobüs, uçak ve feribot biletlerini karşılaştırıp satın almayı sağlayan online bilet platformudur.'],
  ['enuygun', 'Enuygun', 'https://www.enuygun.com/', 'Enuygun, uçak, otobüs ve otel fiyatlarını karşılaştıran seyahat arama platformudur.'],
  ['biletix', 'Biletix', 'https://www.biletix.com/', 'Biletix, konser, tiyatro ve spor etkinlikleri için bilet satan Türkiye\'nin önde gelen bilet platformudur.'],
  ['passo', 'Passo', 'https://www.passo.com.tr/', 'Passo, futbol maçları ve etkinlikler için bilet satışı yapılan resmi bilet platformudur.'],
  ['tcdd-tasimacilik', 'TCDD Taşımacılık', 'https://ebilet.tcddtasimacilik.gov.tr/', 'TCDD e-Bilet, hızlı tren (YHT) ve diğer tren seferleri için online bilet alımını sağlayan resmi sitedir.'],
  ['booking-com', 'Booking.com', 'https://www.booking.com/', 'Booking.com, dünya genelinde otel, apart ve konaklama rezervasyonu yapılan online seyahat sitesidir.'],
  ['trivago', 'Trivago', 'https://www.trivago.com.tr/', 'Trivago, otel fiyatlarını farklı sitelerde karşılaştıran otel arama motorudur.'],
  ['tatilsepeti', 'Tatilsepeti', 'https://www.tatilsepeti.com/', 'Tatilsepeti, yurt içi ve yurt dışı otel ve tatil rezervasyonları sunan Türk seyahat sitesidir.'],
  ['metro-i-stanbul', 'Metro İstanbul', 'https://www.metro.istanbul/', 'Metro İstanbul, İstanbul metro hatlarının sefer bilgilerini ve duyurularını yayınlayan resmi sitedir.'],

  ]},

  { category: 'news', items: [
  ['hurriyet', 'Hürriyet', 'https://www.hurriyet.com.tr/', 'Hürriyet, son dakika haberleri, gündem, spor ve ekonomi içerikleri yayınlayan köklü bir haber sitesidir.'],
  ['sabah', 'Sabah', 'https://www.sabah.com.tr/', 'Sabah, güncel haberler, spor ve ekonomi içerikleri sunan Türkçe haber sitesidir.'],
  ['milliyet', 'Milliyet', 'https://www.milliyet.com.tr/', 'Milliyet, gündem, spor, magazin ve ekonomi haberlerinin yer aldığı haber portalıdır.'],
  ['sozcu', 'Sözcü', 'https://www.sozcu.com.tr/', 'Sözcü, son dakika ve gündem haberlerini yayınlayan Türk haber sitesidir.'],
  ['cumhuriyet', 'Cumhuriyet', 'https://www.cumhuriyet.com.tr/', 'Cumhuriyet, köklü bir gazete olarak gündem, politika ve kültür haberleri yayınlar.'],
  ['haberturk', 'Habertürk', 'https://www.haberturk.com/', 'Habertürk, son dakika haberleri ve canlı yayınlarıyla bilinen haber portalıdır.'],
  ['ntv', 'NTV', 'https://www.ntv.com.tr/', 'NTV, canlı yayın, son dakika ve gündem haberleri sunan Türk haber kanalı sitesidir.'],
  ['cnn-turk', 'CNN Türk', 'https://www.cnnturk.com/', 'CNN Türk, canlı yayın ve güncel haberler sunan haber kanalı sitesidir.'],
  ['trt-haber', 'TRT Haber', 'https://www.trthaber.com/', 'TRT Haber, kamu yayıncısı TRT\'nin güncel haber ve canlı yayın sitesidir.'],
  ['anadolu-ajansi', 'Anadolu Ajansı', 'https://www.aa.com.tr/', 'Anadolu Ajansı, Türkiye\'nin resmi haber ajansı olarak yurt içi ve dış haberleri yayınlar.'],

  ]},

  { category: 'other', items: [
  ['mynet', 'Mynet', 'https://www.mynet.com/', 'Mynet, haber, e-posta, hava durumu ve çeşitli içerikler sunan Türk internet portalıdır.'],
  ['eksi-sozluk', 'Ekşi Sözlük', 'https://eksisozluk.com/', 'Ekşi Sözlük, kullanıcıların başlıklar altında yazdığı, Türkiye\'nin en bilinen kullanıcı tabanlı sözlüğüdür.'],
  ['onedio', 'Onedio', 'https://onedio.com/', 'Onedio, testler, listeler ve eğlenceli içeriklerle bilinen Türk içerik platformudur.'],
  ['webtekno', 'Webtekno', 'https://www.webtekno.com/', 'Webtekno, teknoloji haberleri, inceleme ve rehber içerikleri yayınlayan Türk teknoloji sitesidir.'],
  ['donanimhaber', 'DonanımHaber', 'https://www.donanimhaber.com/', 'DonanımHaber, teknoloji haberleri, incelemeleri ve aktif bir forum topluluğu sunan sitedir.'],
  ['vikipedi', 'Vikipedi', 'https://tr.wikipedia.org/', 'Vikipedi, Wikipedia\'nın Türkçe sürümü olup herkesin katkıda bulunabildiği özgür bir ansiklopedidir.'],
  ['fanatik', 'Fanatik', 'https://www.fanatik.com.tr/', 'Fanatik, futbol ve spor haberleri, transfer gelişmeleri ve maç sonuçları sunan spor sitesidir.'],

  ]},

  { category: 'sports', items: [
  ['mackolik', 'Maçkolik', 'https://www.mackolik.com/', 'Maçkolik, canlı skor, maç sonuçları, iddaa oranları ve futbol istatistikleri sunan Türkiye\'nin en bilinen spor sitesidir.'],
  ['sofascore', 'Sofascore', 'https://www.sofascore.com/tr/', 'Sofascore, futbol ve birçok spor dalında canlı skor, istatistik ve oyuncu puanları sunan spor takip platformudur.'],
  ['flashscore', 'Flashscore', 'https://www.flashscore.com.tr/', 'Flashscore, canlı skorlar, maç sonuçları ve fikstürleri sunan çok branşlı spor takip sitesidir.'],
  ['transfermarkt', 'Transfermarkt', 'https://www.transfermarkt.com.tr/', 'Transfermarkt, futbolcu piyasa değerleri, transfer haberleri ve kulüp istatistikleri sunan futbol veri sitesidir.'],
  ['fotomac', 'Fotomaç', 'https://www.fotomac.com.tr/', 'Fotomaç, futbol ve spor haberleri, transfer gelişmeleri ve maç analizleri yayınlayan spor gazetesi sitesidir.'],
  ['fotospor', 'Fotospor', 'https://www.fotospor.com/', 'Fotospor, güncel spor haberleri, canlı skorlar ve transfer gelişmeleri sunan spor sitesidir.'],
  ['sporx', 'Sporx', 'https://www.sporx.com/', 'Sporx, futbol ve diğer branşlardan güncel spor haberleri ve maç sonuçları sunan spor portalıdır.'],
  ['a-spor', 'A Spor', 'https://www.aspor.com.tr/', 'A Spor, canlı yayın, spor haberleri ve program içerikleri sunan spor kanalı sitesidir.'],
  ['ntv-spor', 'NTV Spor', 'https://www.ntvspor.net/', 'NTV Spor, güncel spor haberleri, maç özetleri ve canlı skorlar sunan spor haber sitesidir.'],
  ['tff', 'TFF', 'https://www.tff.org/', 'TFF (Türkiye Futbol Federasyonu), lig fikstürleri, puan durumu ve federasyon duyurularının yer aldığı resmi sitedir.'],
  ['galatasaray', 'Galatasaray', 'https://www.galatasaray.org/', 'Galatasaray, Türkiye\'nin köklü spor kulüplerinden biri olup kulübün resmi haber ve bilgi sitesidir.'],
  ['fenerbahce', 'Fenerbahçe', 'https://www.fenerbahce.org/', 'Fenerbahçe, Türkiye\'nin köklü spor kulüplerinden biri olup kulübün resmi haber ve bilgi sitesidir.'],
  ['besiktas', 'Beşiktaş', 'https://www.bjk.com.tr/', 'Beşiktaş, Türkiye\'nin köklü spor kulüplerinden biri olup kulübün resmi haber ve bilgi sitesidir.'],
  ['trabzonspor', 'Trabzonspor', 'https://www.trabzonspor.org.tr/', 'Trabzonspor, Karadeniz\'in en büyük futbol kulübü olup kulübün resmi haber ve bilgi sitesidir.'],
  ['nesine', 'Nesine', 'https://www.nesine.com/', 'Nesine, yasal spor tahmin ve iddaa oyunları sunan Türkiye\'nin popüler online platformlarından biridir.'],
  ['misli', 'Misli', 'https://www.misli.com/', 'Misli, yasal iddaa ve spor tahmin oyunlarının oynandığı Türk online platformudur.'],
  ['spor-toto', 'Spor Toto', 'https://www.sportoto.gov.tr/', 'Spor Toto, resmi spor müsabakalarına dayalı oyunlar ve iddaa hizmetleri sunan Spor Toto Teşkilat Başkanlığı sitesidir.'],

  ['bein-sports', 'beIN SPORTS', 'https://www.beinsports.com.tr/', 'beIN SPORTS, Süper Lig, Şampiyonlar Ligi ve birçok spor müsabakasını canlı yayınlayan Türkiye\'nin önde gelen spor yayıncısıdır.'],
  ['bein-connect', 'beIN CONNECT', 'https://www.beinconnect.com.tr/', 'beIN CONNECT, beIN SPORTS yayınları ile dizi ve film içeriklerini internet üzerinden izlemeyi sağlayan dijital yayın platformudur.'],
  ['s-sport-plus', 'S Sport Plus', 'https://www.ssportplus.com/', 'S Sport Plus, Şampiyonlar Ligi ve basketbol gibi müsabakaları canlı yayınlayan Digiturk\'ün dijital spor platformudur.'],
  ['tivibu', 'Tivibu', 'https://www.tivibu.com.tr/', 'Tivibu, Türk Telekom\'un canlı TV, spor yayınları ve dizi/film içerikleri sunan dijital televizyon hizmetidir.'],
  ['trt-spor', 'TRT Spor', 'https://www.trtspor.com.tr/', 'TRT Spor, kamu yayıncısı TRT\'nin canlı spor yayınları ve spor haberleri sunan platformudur.'],
  ['trt-i-zle', 'TRT İzle', 'https://www.trtizle.com/', 'TRT İzle, TRT kanallarının canlı yayınlarını ve dizi, belgesel gibi içeriklerini sunan dijital platformdur.'],
  ['d-smart', 'D-Smart', 'https://www.dsmart.com.tr/', 'D-Smart, uydu ve internet üzerinden TV kanalları, spor yayınları ve dijital içerikler sunan yayın hizmetidir.'],
  ['digiturk', 'Digiturk', 'https://www.digiturk.com.tr/', 'Digiturk, uydu TV, spor ve film yayınları sunan Türkiye\'nin önde gelen dijital platform operatörüdür.'],
  ['super-lig-ligtv', 'Süper Lig (Ligtv)', 'https://www.ligtv.com.tr/', 'Ligtv, Süper Lig müsabakaları, özetleri ve spor içeriklerinin yayınlandığı platformdur.'],
  ['nba', 'NBA', 'https://www.nba.com/', 'NBA, dünyanın en büyük basketbol ligi olup canlı skorlar, haberler ve maç videoları sunan resmi sitedir.'],
  ['uefa', 'UEFA', 'https://www.uefa.com/', 'UEFA, Şampiyonlar Ligi ve Avrupa Ligi gibi turnuvaların fikstür, sonuç ve haberlerini sunan resmi sitedir.'],

  ]},

  { category: 'tech', items: [
  ['chatgpt', 'ChatGPT', 'https://chatgpt.com/', 'ChatGPT, OpenAI tarafından geliştirilen, sorulara yanıt veren, metin yazan ve kod üreten yapay zeka sohbet asistanıdır.'],
  ['google-gemini', 'Google Gemini', 'https://gemini.google.com/', 'Google Gemini, Google\'ın geliştirdiği yapay zeka asistanıdır; sohbet, metin üretimi ve araştırma gibi işlerde kullanılır.'],
  ['claude', 'Claude', 'https://claude.ai/', 'Claude, Anthropic tarafından geliştirilen yapay zeka asistanıdır; yazma, analiz ve kod yazma gibi işlerde kullanılır.'],
  ['character-ai', 'Character.AI', 'https://character.ai/', 'Character.AI, kullanıcıların yapay zeka karakterleriyle sohbet edebildiği eğlence odaklı bir platformdur.'],

  ['gmail', 'Gmail', 'https://mail.google.com/', 'Gmail, Google\'ın ücretsiz e-posta hizmetidir; e-posta gönderme, alma ve düzenleme imkânı sunar.'],
  ['outlook', 'Outlook', 'https://outlook.live.com/', 'Microsoft Outlook, e-posta, takvim ve kişi yönetimi sunan Microsoft\'un e-posta hizmetidir.'],
  ['microsoft-365', 'Microsoft 365', 'https://www.office.com/', 'Microsoft 365, Word, Excel, PowerPoint ve Teams gibi ofis uygulamalarına erişim sağlayan bulut tabanlı hizmettir.'],
  ['yandex', 'Yandex', 'https://yandex.com.tr/', 'Yandex, arama motoru, e-posta ve harita gibi hizmetler sunan, Türkiye\'de de yaygın kullanılan internet portalıdır.'],
  ['google-play', 'Google Play', 'https://play.google.com/store', 'Google Play, Android cihazlar için uygulama, oyun, film ve kitap indirilen resmi mağazadır.'],
  ['github', 'GitHub', 'https://github.com/', 'GitHub, yazılım geliştiricilerin kodlarını barındırdığı ve birlikte çalıştığı dünyanın en büyük kod paylaşım platformudur.'],
  ['cloudflare', 'Cloudflare', 'https://www.cloudflare.com/', 'Cloudflare, birçok web sitesine hız, güvenlik ve DNS hizmeti sunan altyapı şirketidir; kesintileri çok sayıda siteyi etkileyebilir.'],
  ['amazon-web-services', 'Amazon Web Services', 'https://aws.amazon.com/', 'Amazon Web Services (AWS), birçok internet hizmetinin üzerinde çalıştığı dünyanın en büyük bulut bilişim platformudur.'],
  ['threads', 'Threads', 'https://www.threads.com/', 'Threads, Meta tarafından geliştirilen, kısa metin paylaşımına dayalı sosyal medya uygulamasıdır.'],
  ['kick', 'Kick', 'https://kick.com/', 'Kick, oyun ve eğlence odaklı canlı yayınların yapıldığı ve izlendiği yayın platformudur.'],

  ]},

  { category: 'gaming', items: [
  ['steam', 'Steam', 'https://store.steampowered.com/', 'Steam, bilgisayar oyunlarının satın alındığı ve oynandığı dünyanın en büyük dijital oyun mağazasıdır.'],
  ['epic-games-store', 'Epic Games Store', 'https://store.epicgames.com/tr/', 'Epic Games Store, bilgisayar oyunlarının satıldığı ve Fortnite\'ın da bulunduğu dijital oyun mağazasıdır.'],
  ['playstation-network', 'PlayStation Network', 'https://www.playstation.com/tr-tr/', 'PlayStation Network (PSN), PlayStation konsollarında çevrimiçi oyun, mağaza ve hesap hizmetleri sunan platformdur.'],
  ['valorant', 'Valorant', 'https://playvalorant.com/tr-tr/', 'Valorant, Riot Games tarafından geliştirilen, takım tabanlı çevrimiçi taktiksel nişancı oyunudur.'],
  ['league-of-legends', 'League of Legends', 'https://www.leagueoflegends.com/tr-tr/', 'League of Legends, Riot Games\'in dünyada en çok oynanan çevrimiçi strateji oyunlarından biridir.'],
  ['minecraft', 'Minecraft', 'https://www.minecraft.net/tr-tr', 'Minecraft, blok tabanlı bir dünyada inşa etme ve hayatta kalma imkânı sunan popüler bir oyundur.'],
  ['ea', 'EA', 'https://www.ea.com/tr-tr', 'EA (Electronic Arts), FIFA/EA Sports FC, The Sims ve Battlefield gibi oyunların yapımcısı ve yayıncısıdır.'],

  ]},

  { category: 'news', items: [
  ['ensonhaber', 'Ensonhaber', 'https://www.ensonhaber.com/', 'Ensonhaber, son dakika, gündem, spor ve ekonomi haberleri yayınlayan Türk haber sitesidir.'],
  ['haberler-com', 'Haberler.com', 'https://www.haberler.com/', 'Haberler.com, birçok kaynaktan derlenen son dakika ve gündem haberlerini sunan haber portalıdır.'],
  ['son-dakika', 'Son Dakika', 'https://www.sondakika.com/', 'Sondakika.com, güncel haberleri ve gelişmeleri anlık olarak yayınlayan haber sitesidir.'],
  ['haber7', 'Haber7', 'https://www.haber7.com/', 'Haber7, gündem, siyaset, spor ve ekonomi haberleri yayınlayan Türk haber sitesidir.'],
  ]},
  { category: 'shopping', items: [
  ['akakce', 'Akakçe', 'https://www.akakce.com/', 'Akakçe, ürünlerin farklı mağazalardaki fiyatlarını karşılaştıran Türkiye\'nin popüler fiyat karşılaştırma sitesidir.'],
  ]},
  { category: 'finance', items: [
  ['doviz-com', 'Döviz.com', 'https://www.doviz.com/', 'Doviz.com, anlık döviz, altın, borsa ve kripto para fiyatlarını sunan finans sitesidir.'],
  ['harem-altin', 'Harem Altın', 'https://www.haremaltin.com/', 'Harem Altın, anlık altın ve döviz fiyatlarını takip etmeyi sağlayan finans sitesidir.'],
  ]},
  { category: 'telecom', items: [
  ['turksat-kablo', 'Türksat Kablo', 'https://www.turksatkablo.com.tr/', 'Türksat Kablo, kablo internet, TV ve telefon hizmetleri sunan Türk telekomünikasyon şirketidir.'],

  ]},

  { category: 'gov', items: [
  ['meb', 'MEB', 'https://www.meb.gov.tr/', 'MEB (Milli Eğitim Bakanlığı), eğitim duyuruları, e-Okul ve sınav takvimi gibi hizmetlerin yer aldığı resmi kurum sitesidir.'],
  ['eba', 'EBA', 'https://www.eba.gov.tr/', 'EBA (Eğitim Bilişim Ağı), öğrencilere ders içerikleri ve uzaktan eğitim imkânı sunan resmi eğitim platformudur.'],
  ['mgm', 'MGM', 'https://www.mgm.gov.tr/', 'MGM (Meteoroloji Genel Müdürlüğü), resmi hava durumu tahminleri ve uyarılarını yayınlayan kurumdur.'],
  ['saglik-bakanligi', 'Sağlık Bakanlığı', 'https://www.saglik.gov.tr/', 'T.C. Sağlık Bakanlığı, sağlık hizmetleri, duyurular ve mevzuat bilgilerinin yer aldığı resmi kurum sitesidir.'],

  ['mhrs', 'MHRS', 'https://www.mhrs.gov.tr/', 'MHRS (Merkezi Hekim Randevu Sistemi), hastane ve aile hekimi randevularının alındığı resmi sistemdir.'],
  ['e-nabiz', 'e-Nabız', 'https://enabiz.gov.tr/', 'e-Nabız, vatandaşların sağlık verilerine, tahlil ve reçete bilgilerine erişebildiği Sağlık Bakanlığı sistemidir.'],
  ['sgk', 'SGK', 'https://www.sgk.gov.tr/', 'SGK (Sosyal Güvenlik Kurumu), sigortalılık, emeklilik ve prim işlemleri için resmi kurum sitesidir.'],
  ['gi-b-i-nteraktif-vergi-dairesi', 'GİB İnteraktif Vergi Dairesi', 'https://ivd.gib.gov.tr/', 'İnteraktif Vergi Dairesi, Gelir İdaresi Başkanlığı\'nın vergi beyanname ve ödeme işlemleri için sunduğu online hizmettir.'],
  ['osym', 'ÖSYM', 'https://www.osym.gov.tr/', 'ÖSYM, YKS, KPSS ve ALES gibi sınavların duyuruları ve sonuç işlemleri için resmi kurum sitesidir.'],
  ['uyap', 'UYAP', 'https://uyap.gov.tr/', 'UYAP, Türkiye\'nin ulusal yargı ağı olarak dava ve dosya işlemlerinin elektronik ortamda yürütüldüğü sistemdir.'],
  ]},
]

// Long-form descriptions for entries outside the compact lists.
const custom = [
  {
    slug: 'netflix-tr',
    name: 'Netflix TR',
    category: 'streaming',
    url: 'https://www.netflix.com/tr/',
    description:
      'Netflix, dünya genelinde milyonlarca kullanıcıya dizi, film, belgesel ve çocuk içerikleri sunan abonelik tabanlı bir dijital yayın platformudur. Türkiye sürümü Türkçe dublaj ve altyazı seçenekleri, yerli yapımlar ve kişiselleştirilmiş öneriler sunar.',
  },
  {
    slug: 'e-devlet',
    name: 'e-Devlet',
    category: 'gov',
    url: 'https://www.turkiye.gov.tr/',
    description:
      'e-Devlet Kapısı (turkiye.gov.tr), Türkiye Cumhuriyeti vatandaşlarının kamu hizmetlerine tek noktadan, elektronik ortamda ulaşmasını sağlayan resmi devlet portalıdır. Randevu alma, belge sorgulama, SGK ve vergi işlemleri, tapu ve araç bilgileri gibi birçok hizmet bu portal üzerinden yürütülür.',
  },
]

const fromCompact = (category) => ([slug, name, url, description]) => ({ slug, name, url, description, category })

export const sites = [...custom, ...sections.flatMap((s) => s.items.map(fromCompact(s.category)))]

export const findSite = (slug) => sites.find((s) => s.slug === slug)

export const findCategory = (id) => categories.find((c) => c.id === id)
export const findCategoryBySlug = (slug) => categories.find((c) => c.slug === slug)

// Public URLs. A site's page is /<slug>-coktu-mu (matches how people search: "e devlet çöktü mü").
export const sitePath = (site) => `/${site.slug}-coktu-mu`
export const categoryPath = (category) => `/kategori/${category.slug}`

// Next `n` sites of the same category (wrapping around), so internal links spread across all pages.
export function related(site, n = 6) {
  const list = sites.filter((s) => s.category === site.category)
  const i = list.findIndex((s) => s.slug === site.slug)
  const out = []
  for (let k = 1; k < list.length && out.length < n; k++) out.push(list[(i + k) % list.length])
  return out
}
