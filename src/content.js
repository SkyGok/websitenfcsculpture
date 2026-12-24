// All text that changes often lives here. The FAQ is also used for the
// structured data that scripts/prerender.mjs adds for search engines.

export const site = {
  name: 'NFC Sculpture',
  url: 'https://nfcsculpture.com/',
  description:
    'İşletmeler için 3D baskı NFC heykeller. Müşteriniz telefonunu dokundurur, Google yorum sayfanız uygulama gerekmeden açılır. Tasarımları inceleyin.',
}

export const navLinks = [
  { label: 'Tasarımlar', href: '#tasarimlar' },
  { label: 'Nasıl çalışır?', href: '#nasil-calisir' },
  { label: 'Karşılaştırma', href: '#karsilastirma' },
  { label: 'Sorular', href: '#sss' },
  { label: 'Tasarla', href: '/tasarla/' },
]

// Images live in public/urunler/ (800x800 WebP).
// - photo + visual: true  -> AI/3D visualisation (not a real photo); no corner label,
//   the section text says the images are representative ("temsili").
// - photo without visual  -> real product photo, no label.
// - no photo              -> the drawing from Sculpture.jsx, with a "Konsept" label.
// The drawings (shape) stay in the code; remove photo to bring one back.
export const designs = [
  {
    shape: 'cup',
    photo: '/urunler/fincan.webp',
    visual: true,
    name: 'Fincan',
    sector: 'Kafe',
    text: 'Masada ya da kasada duran, buharı da baskının parçası olan bir fincan.',
  },
  {
    shape: 'scissors',
    photo: '/urunler/makas.webp',
    visual: true,
    name: 'Makas',
    sector: 'Berber ve kuaför',
    text: 'Ayna önüne yakışan, dik duran bir makas. Tıraş bitince tam göz hizasında.',
  },
  {
    shape: 'hat',
    photo: '/urunler/sef-sapkasi.webp',
    visual: true,
    name: 'Şef Şapkası',
    sector: 'Restoran',
    text: 'Hesapla birlikte masaya gelen küçük bir şef şapkası.',
  },
  {
    shape: 'bell',
    photo: '/urunler/resepsiyon-zili.webp',
    visual: true,
    name: 'Resepsiyon Zili',
    sector: 'Otel',
    text: 'Herkesin tanıdığı resepsiyon zili. Bu kez çalmak yerine telefon dokunduruluyor.',
  },
  {
    shape: 'tooth',
    photo: '/urunler/dis.webp',
    visual: true,
    name: 'Diş',
    sector: 'Diş kliniği',
    text: 'Bekleme alanı ve danışma bankosu için yumuşak hatlı bir diş formu.',
  },
  {
    shape: 'logo',
    photo: '/urunler/logo.webp',
    visual: true,
    name: 'Logo Heykeli',
    sector: 'Markaya özel',
    text: 'İşletmenin kendi logosunun üç boyutlu hâli.',
  },
]

export const steps = [
  {
    title: 'Heykel yerini alır',
    text: 'İçinde NFC çipi olan heykel masaya, kasaya ya da resepsiyona konur. Pil veya kablo gerekmez.',
  },
  {
    title: 'Müşteri telefonunu yaklaştırır',
    text: 'Telefon çipi okur ve ekranda bir bağlantı belirir. Uygulama indirmek gerekmez.',
  },
  {
    title: 'Google yorum sayfası açılır',
    text: 'Müşteri işletmeyi aramadan doğrudan yorum sayfasına gelir ve isterse yorumunu yazar.',
  },
]

export const comparison = [
  ['Nasıl kullanılır?', 'Kamera açılır, kod okutulur', 'Telefon yaklaştırılır'],
  ['Mekânda nasıl durur?', 'Düz bir kart ya da etiket', 'Üç boyutlu bir dekor parçası'],
  ['Tasarım', 'Baskı yüzeyiyle sınırlı', 'Sektöre ya da logoya göre biçimlenir'],
  ['Telefon desteği', 'Kamerası olan telefonlar', 'NFC özellikli telefonlar'],
]

export const faqs = [
  {
    q: 'NFC heykel nedir?',
    a: 'İçine küçük bir NFC çipi yerleştirilmiş, 3D yazıcıyla üretilen dekoratif bir objedir. Telefon yaklaştırıldığında Google yorum sayfası gibi önceden belirlenmiş bir bağlantıyı açar.',
  },
  {
    q: 'Müşterinin uygulama indirmesi gerekir mi?',
    a: 'Hayır. NFC okuma, destekleyen telefonlarda işletim sisteminin parçasıdır. Telefon çipi okuduğunda bağlantı ekranda belirir.',
  },
  {
    q: 'Hangi iPhone modellerinde çalışır?',
    a: 'iPhone XS, XR ve sonraki modeller, ekran açıkken NFC çipini kendiliğinden okur. Daha eski modellerde otomatik okuma yoktur.',
  },
  {
    q: 'Android telefonlarda çalışır mı?',
    a: 'NFC donanımı olan Android telefonlarda çalışır. NFC ayarının açık ve ekran kilidinin açılmış olması gerekir.',
  },
  {
    q: 'Google yorumu dışında bir sayfa açabilir mi?',
    a: 'Evet. Menü, Instagram profili, web sitesi veya rezervasyon sayfası gibi herhangi bir bağlantı çipe yazılabilir.',
  },
  {
    q: 'Yorum karşılığında indirim veya hediye verilebilir mi?',
    a: 'Hayır, bu Google kurallarına aykırıdır. Heykel yalnızca yorum sayfasına ulaşmayı kolaylaştırır; yorum yazıp yazmamak ve ne yazılacağı tamamen müşteriye aittir.',
  },
]

// Hero showcase: the first thing visitors see. 16:9 images in public/urunler/.
// visual: true adds "Temsili görsel." to the caption (not a real product photo).
export const heroSlides = [
  {
    src: '/urunler/hero-dokunma.webp',
    alt: 'Kafe masasındaki mor fincan biçimli NFC heykele telefon dokunduruluyor, ekranda yıldız puanlama açılıyor',
    caption: 'Telefon heykele dokunur, yorum sayfası açılır.',
    visual: true,
  },
  {
    src: '/urunler/hero-anahtarlik.webp',
    alt: 'Altı NFC heykel yan yana, her birinin önünde aynı tasarımda personel anahtarlığı',
    caption: 'Altı tasarım ve her birinin personel anahtarlığı.',
    visual: true,
  },
]
