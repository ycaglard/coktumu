// Publish FAQ markup only for questions with service-specific guidance on the page.
const guides = {
  'whatsapp-web': [
    'WhatsApp Web açılıyor ama QR kodu bağlanmıyorsa ne yapabilirim?',
    'Önce telefondan bir mesajın gönderilip gönderilmediğine bakın. Telefon çalışıyorsa web sayfasını yenileyip Bağlı cihazlar bölümünden yeni kodu tarayın. Yalnızca kendi bilgisayarınızdaki kodu kullanın.',
  ],
  'x-twitter': [
    'X açılıyor ama Twitter akışı yenilenmiyorsa neyi deneyebilirim?',
    'Bir gönderinin doğrudan bağlantısını açın ve ardından Takip edilenler akışına bakın. Tek bir akış yenilenmiyorsa aynı gönderiyi uygulamada da karşılaştırın.',
  ],
  trendyol: [
    'Trendyol’da sepet veya ödeme ekranı takılırsa ne yapabilirim?',
    'Bir ürün sayfasını ve sepeti ayrı ayrı açın. Ödeme sonrasında hata gördüyseniz tekrar denemeden önce Siparişlerim bölümünü ve ödeme durumunu kontrol edin.',
  ],
  'turk-telekom': [
    'Türk Telekom sitesi açılırken ev internetim neden çalışmıyor?',
    'Telefonunuzda mobil veriyi kapatıp aynı Wi-Fi ağına bağlı iki cihazdan farklı siteleri deneyin. İki cihaz da etkileniyorsa modemdeki internet ve hat ışıklarını kontrol edin.',
  ],
  chatgpt: [
    'ChatGPT açılıyor ama yanıt gelmiyorsa ne yapabilirim?',
    'Yeni bir sohbette kısa bir soru deneyin. Yalnızca tek bir sohbet veya model etkileniyorsa bunu not edin. Genel bir sorun için OpenAI durum sayfasındaki güncel olayları kontrol edin.',
  ],
  steam: [
    'Steam mağazası açıkken oyun neden bağlanmıyor?',
    'Steam istemcisinde arkadaş listesini ve mağazayı kontrol edin. Yalnızca tek oyun etkileniyorsa o oyunun sunucu duyurularına bakın. İndirme sorunları için istemcideki indirme kuyruğunu kontrol edin.',
  ],
  mhrs: [
    'MHRS açılıyor ama randevu seçemiyorsam neyi kontrol etmeliyim?',
    'Giriş ekranı, hekim araması ve randevu onayını ayrı ayrı kontrol edin. Arama sonuçlarında uygun saat bulunmaması tek başına kesinti göstergesi değildir. Onayda hata aldıysanız Randevularım bölümüne bakın.',
  ],
  'netflix-tr': [
    'Netflix açılıyor ama video başlamıyorsa neyi kontrol etmeliyim?',
    'Başka bir yapımı aynı cihazda oynatmayı deneyin. Yalnızca tek bir yapım etkileniyorsa gördüğünüz hata kodunu not edin. Sorun tüm videolarda varsa aynı hesabı tarayıcıda veya başka bir ağda deneyerek uygulama, bağlantı ve oynatma sorunlarını ayırabilirsiniz.',
  ],
  disney: [
    'Disney+ ana sayfası açılıyor fakat video yüklenmiyorsa ne yapabilirim?',
    'Önce aynı profille başka bir yapımın açılıp açılmadığına bakın. Televizyonda hata alıyorsanız aynı yapımı telefon veya tarayıcıda deneyin. İzleme kontrolümüz ana web adresini kapsar. Profil ve oynatma ayrı kontroller gerektirir.',
  ],
  'amazon-prime-video': [
    'Prime Video’da bir yapım açılmıyorsa genel kesinti olabilir mi?',
    'Başka bir Prime Video içeriğini açmayı deneyin ve sorunlu yapımın hesabınızda izlenebilir görünüp görünmediğine bakın. Tek yapımla sınırlı bir hata, tüm yayın platformunun erişim durumunu göstermez.',
  ],
  'hbo-max': [
    'HBO Max’te web sitesi açılırken uygulama hata veriyorsa neyi denemeliyim?',
    'Aynı hesapla tarayıcıda giriş yapıp bir video başlatmayı deneyin. Sorun yalnızca uygulamadaysa uygulamayı güncelleyin ve cihazınızda tekrar açın. Tarayıcıda da oynatma başlamıyorsa hata kodunu ve etkilenen içerikleri not edin.',
  ],
  exxen: [
    'Exxen’de canlı yayın açılmazken diğer içerikler çalışıyorsa neyi kontrol etmeliyim?',
    'Aynı cihazda kayıtlı bir içeriği açın ve canlı yayının aboneliğinizde görünüp görünmediğini kontrol edin. Kayıtlı içerik oynuyorsa sorun canlı yayına, izleme yetkisine veya o yayını açtığınız cihaza özgü olabilir.',
  ],
  gain: [
    'GAİN’de giriş yapabiliyor ama video izleyemiyorsam ne yapabilirim?',
    'Başka bir bölümü açın ve aynı içeriği farklı bir cihazda deneyin. Girişin başarılı olması oynatıcının çalıştığını göstermez. Destek talebi açarsanız etkilenen bölümün adını ve hata mesajını ekleyin.',
  ],
  tod: [
    'TOD’da yalnızca maç yayını açılmıyorsa bu neyi gösterir?',
    'Önce yayının paketinizde yer aldığını kontrol edin. Başka bir canlı yayın veya kayıtlı içerik açılıyorsa sorunun tek karşılaşmayla sınırlı olup olmadığını not edin. Buradaki HTTP kontrolü maç akışını tek tek test etmez.',
  ],
  tabii: [
    'tabii web sitesi açıkken bir bölüm oynatılmıyorsa neyi deneyebilirim?',
    'Aynı dizinin başka bir bölümünü ve farklı bir yapımı oynatmayı deneyin. Uygulamada hata alıyorsanız aynı hesabı tarayıcıda kontrol edin. Sonucu karşılaştırarak tek içeriğe veya cihaza özgü hataları ayırabilirsiniz.',
  ],
  'e-devlet': [
    'e-Devlet açılıyor ama bir kurum işlemi başlamıyorsa neyi kontrol etmeliyim?',
    'Önce Kapı’da oturum açabildiğinizi, ardından başka bir kurum hizmetinin açıldığını kontrol edin. Yalnızca tek bir işlem hata veriyorsa ilgili kurumun duyurularına bakın. Buradaki kontrol Kapı’nın giriş adresini izler ve kurum işlemlerine sizin adınıza erişmez.',
  ],
  instagram: [
    'Instagram açılıyor ama Reels veya hikâyeler yüklenmiyorsa ne yapabilirim?',
    'Profil ve akışı tarayıcıda, ardından aynı özelliği uygulamada açmayı deneyin. Sorun bir özellik veya cihazla sınırlıysa bunu genel erişim hatasından ayrı değerlendirin. Bu sayfa Instagram’ın web adresinin yanıtını ölçer.',
  ],
  akbank: [
    'Akbank’ın sitesi açılıyor ama mobil bankacılıkta işlem yapamıyorum. Bu kontrol neyi ölçüyor?',
    'Kontrol Akbank’ın herkese açık web adresinin erişimini ölçer. Giriş, ödeme veya para transferi denemez. Sorun bu işlemlerden birindeyse uygulamadaki bildirimi ve bankanın resmî duyurularını kontrol edin.',
  ],
  google: [
    'Google Arama açılıyor ama Gmail açılmıyorsa bu sayfadaki durum geçerli mi?',
    'Bu sayfa Google Arama’nın Türkiye adresini kontrol eder. Gmail ve diğer Google ürünleri ayrı adreslerden çalışır. Arama açılıyorsa, kullanamadığınız ürünün giriş sayfasını doğrudan deneyerek hangi hizmetin etkilendiğini belirleyin.',
  ],
  youtube: [
    'YouTube açılıyor ama videolar başlamıyorsa neyi kontrol etmeliyim?',
    'Başka bir kanalın videosunu açın, ardından video kalitesini düşürüp tekrar deneyin. Bir video, canlı yayın ya da cihazla sınırlı sorun, YouTube ana adresinin erişiminden farklıdır.',
  ],
}

export function faqFor(site) {
  const entry = Object.hasOwn(guides, site.slug) ? guides[site.slug] : null
  return entry ? [{ q: entry[0], a: entry[1] }] : []
}

// For services without a curated FAQ, pair the actual probe target with a relevant diagnostic.
const diagnostics = {
  social: 'Oturum açmadan herkese açık bir sayfayı deneyin. Ardından uygulamada akış ve giriş ekranını ayrı ayrı kontrol edin.',
  streaming: 'Aynı içeriği başka bir cihazda ve farklı bir içeriği aynı cihazda açmayı deneyin.',
  shopping: 'Ana sayfa, ürün araması ve sepeti ayrı ayrı deneyin. Ödeme yarıda kaldıysa yeniden denemeden önce sipariş geçmişine bakın.',
  finance: 'Herkese açık duyurulara bakın. Hesap işlemi sırasında hata aldıysanız işlemi tekrarlamadan önce işlem geçmişini kontrol edin.',
  telecom: 'Wi-Fi ve mobil veriyle aynı adresi deneyin. Birden çok site yalnızca tek bağlantıda açılmıyorsa bağlantı sağlayıcınızın duyurularına bakın.',
  travel: 'Arama sonuçları ile rezervasyon ekranını ayrı kontrol edin. Ödeme hatasından sonra tekrar denemeden önce bilet veya rezervasyon kaydınıza bakın.',
  news: 'Ana sayfa açılıyorsa başka bir haberin bağlantısını deneyin. Tek bir bağlantı çalışmıyorsa haber başlığını site içinde arayın.',
  sports: 'Ana sayfanın yanı sıra farklı bir karşılaşma veya haber sayfasını açın. Tek bir canlı akıştaki gecikme sitenin tamamını etkilemeyebilir.',
  gaming: 'Hesap girişini ve oyun sunucusuna bağlantıyı ayrı kontrol edin. Yalnızca bir bölge etkileniyorsa o bölgenin bakım duyurularına bakın.',
  tech: 'Herkese açık ana sayfayı ve hata aldığınız özelliği ayrı ayrı deneyin. Hesapla ilgili hatalar için hizmetin destek sayfasına bakın.',
  gov: 'Kurumun ana sayfasını ve işlem ekranını ayrı ayrı kontrol edin. Yalnızca girişte sorun varsa kimlik doğrulama ekranındaki hata mesajını inceleyin.',
  other: 'Bağlantıyı farklı bir ağdan deneyin. Ana sayfa açılıyorsa sorun yaşadığınız bölüme menüden tekrar gidin.',
}

export function troubleshooting(site) {
  return diagnostics[site.category]
}
