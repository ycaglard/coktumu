// Editorial selections across categories. Slugs remain independent of search wording.
export const featuredSlugs = [
  'instagram', 'e-devlet', 'akbank', 'whatsapp-web', 'netflix-tr', 'youtube',
  'trendyol', 'turk-telekom', 'chatgpt', 'steam', 'mhrs', 'x-twitter',
]

const names = {
  'netflix-tr': ['Netflix', 'Türkiye erişim durumu'],
  'whatsapp-web': ['WhatsApp', 'WhatsApp Web erişim durumu'],
  'x-twitter': ['Twitter', 'X erişim durumu'],
  'vodafone-turkiye': ['Vodafone', 'Türkiye erişim durumu'],
  'amazon-turkiye': ['Amazon', 'Türkiye erişim durumu'],
}

export function question(site) {
  return `${names[site.slug]?.[0] ?? site.name} çöktü mü?`
}

export function serviceTitle(site) {
  return `${question(site)} ${names[site.slug]?.[1] ?? 'Anlık durum ve kesintiler'}`
}

const scope = {
  'whatsapp-web': 'WhatsApp Web bağlantısı ölçülür. Telefonda mesaj teslimi ayrıca kontrol edilmelidir.',
  'netflix-tr': 'Türkiye giriş sayfası ölçülür. Video oynatma ve hesap erişimi ayrı çalışabilir.',
  'e-devlet': 'Portalın ana sayfası ölçülür. Kimlik doğrulama ve kurum işlemleri ayrı çalışabilir.',
  instagram: 'Ana sayfa ölçülür. Akış, Reels ve mesajlarda ayrıca sorun yaşanabilir.',
  youtube: 'Ana sayfa ölçülür. Video yükleme ve oynatma ayrıca kontrol edilmelidir.',
  'x-twitter': 'X ana sayfası ölçülür. Akış ve gönderi paylaşımı ayrı çalışabilir.',
}

export function measurementScope(site) {
  if (scope[site.slug]) return scope[site.slug]
  if (site.category === 'finance') return 'Herkese açık web sitesi ölçülür. Hesap erişimi ve para transferleri ayrıca kontrol edilmelidir.'
  return 'Kontrol, izleme sunucumuzun web adresine erişimini ölçer. Uygulama ve oturum gerektiren işlemler farklı sonuç verebilir.'
}

export const symptoms = {
  access: 'Açılmıyor', slow: 'Yavaş', login: 'Giriş', app: 'Uygulama',
  messages: 'Mesajlar', feed: 'Akış', video: 'Video', payment: 'Ödeme',
  transaction: 'İşlem', pairing: 'QR bağlantısı', connection: 'Bağlantı',
}

export function reportOptions(site) {
  const extra = {
    instagram: ['feed', 'messages', 'video'],
    'whatsapp-web': ['pairing', 'messages'],
    youtube: ['video', 'app'],
    'e-devlet': ['transaction', 'app'],
  }[site.slug] ?? {
    streaming: ['video', 'app'], shopping: ['payment', 'app'], finance: ['transaction', 'app'],
    telecom: ['connection', 'app'], gaming: ['connection', 'app'], gov: ['transaction'],
  }[site.category] ?? ['app']
  return ['access', 'slow', 'login', ...extra]
}
