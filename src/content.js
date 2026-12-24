// All text that changes often lives here. The FAQ is also used for the
// structured data that scripts/prerender.mjs adds for search engines.

import { liraFrom, sizes } from './tasarla/options.js'
import { UPLOAD_URL } from './upload-config.js'

export const site = {
  name: 'NFC Sculpture',
  url: 'https://nfcsculpture.com/',
  description:
    'İşletmeler için 3D baskı NFC heykeller. Müşteriniz telefonunu dokundurur, Google yorum sayfanız uygulama gerekmeden açılır. Tasarımları inceleyin.',
}

export const navLinks = [
  { label: 'Tasarımlar', href: '#tasarimlar' },
  { label: 'Fiyatlar', href: '#fiyatlar' },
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
    q: 'Fiyatlar nasıl belirleniyor?',
    a: `Fiyatlar boya göre değişir: ${sizes.map(s => `${s.name} (${s.height} cm) ${liraFrom(s.price)}`).join(', ')} başlar. Net fiyatı tasarımınıza göre WhatsApp’tan iletiriz. Özel boylar için teklif veririz, toplu alımlarda size özel fiyat sunarız.`,
  },
  {
    q: 'Nasıl sipariş veririm?',
    a: `Bir tasarım seçin, renklerini, yazısını ve boyunu belirleyip sepete ekleyin. Sepetiniz hazır bir WhatsApp mesajına dönüşür. Logonuz varsa ${UPLOAD_URL ? 'tasarlarken eklersiniz, siteden bize ulaşır' : 'aynı sohbetten gönderirsiniz'}. Onayınız olmadan üretime başlanmaz.`,
  },
  {
    q: 'Kendi tasarımımı yaptırabilir miyim?',
    a: `Evet. Tasarlayıcıda “Kendi tasarımımı istiyorum” seçeneğini açın, istediğinizi anlatın veya 3D dosyanızı seçin. ${UPLOAD_URL ? 'Dosyanız siteden bize ulaşır' : 'Dosyayı WhatsApp sohbetinden gönderirsiniz'}, biz de basılabilirliğine bakıp size teklif veririz.`,
  },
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

// Where the sculptures stand. These are visualisations, labelled "Temsili görsel".
export const places = [
  {
    tab: 'Kafe',
    src: '/urunler/yerinde-kafe.webp',
    title: 'Masada, elinin altında',
    text: 'Müşteriniz kahvesini içerken heykel masada durur. Masa için Küçük boyu (9 cm) düşündük.',
    alt: 'Kafe masasında mor fincan biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#fincan',
    action: 'Fincanı tasarla',
  },
  {
    tab: 'Restoran',
    src: '/urunler/yerinde-restoran.webp',
    title: 'Hesapla birlikte',
    text: 'Hesap geldiğinde masada duran bir şef şapkası. Masa için Küçük boy (9 cm) yeterli.',
    alt: 'Restoran masasında şef şapkası biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#sef-sapkasi',
    action: 'Şef şapkasını tasarla',
  },
  {
    tab: 'Berber',
    src: '/urunler/yerinde-berber.webp',
    title: 'Aynanın önünde',
    text: 'Tıraş bitince müşterinin tam karşısında kalır. Orta boy (15 cm) tezgâha uygun.',
    alt: 'Berber aynasının önünde makas biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#makas',
    action: 'Makası tasarla',
  },
  {
    tab: 'Otel',
    src: '/urunler/yerinde-otel.webp',
    title: 'Resepsiyonda',
    text: 'Çıkış işlemi yapılırken göz önündedir. Geniş banko için Büyük boy (21 cm).',
    alt: 'Otel resepsiyonunda zil biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#zil',
    action: 'Resepsiyon zilini tasarla',
  },
  {
    tab: 'Klinik',
    src: '/urunler/yerinde-klinik.webp',
    title: 'Danışma bankosunda',
    text: 'Yeni randevu verilirken bankoda durur. Orta boy (15 cm) uygun.',
    alt: 'Diş kliniği bankosunda diş biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#dis',
    action: 'Dişi tasarla',
  },
  {
    tab: 'Kasa',
    src: '/urunler/yerinde-kasa.webp',
    title: 'Ödeme cihazının yanında',
    text: 'Kendi logonuz kasanın yanında, ödeme sırasında görünür. Orta boy (15 cm) uygun.',
    alt: 'Kasada ödeme cihazının yanında logo biçimli NFC heykel, temsili görsel',
    href: '/tasarla/#logo',
    action: 'Logonuzla tasarla',
  },
]

// What businesses say, laid out like a Google review. For a real one, copy the review
// as it stands on Google and put its link in url:
//   { name: '…', business: '…', product: '…', stars: 5, date: '2026-12-09', text: '…', url: 'https://maps.app.goo.gl/…' }
// The page sorts them, newest first, and writes the date as Google does ("2 hafta önce").
// photo is optional; the one with a photo gets the wide card, so keep it to one.
// toldUs: true -> a customer said it to us, not on Google. The page says so. date is optional.
// sample: true -> written by us to show the layout; the names are made up. The page labels it "Örnek" and
// says it is not a real review. The build stops at a review that has none of sample, toldUs and url.
export const reviews = [
  {
    toldUs: true,
    name: 'Kafe sahibi',
    business: 'Müşterimiz',
    product: 'Özel sipariş, roket heykel',
    stars: 5,
    text: 'Çok memnunuz. Müşteriler kasada ödeme yaparken heykeli fark edip ne olduğunu soruyor. Sohbet ederken çoğu yorum da bırakıyor.',
    photo: { src: '/urunler/yorum-kafe.webp', width: 740, height: 1194, alt: 'Kafe tezgâhında siyah beyaz damalı roket heykel, önünde NFC tabanı ve bilgi kartı' },
  },
  { sample: true, name: 'Elif Karaca', business: 'Mor Tarak Kuaför', product: 'Logo Heykeli, orta boy', stars: 5, date: '2026-12-19', text: 'Renkleri salona göre seçtik. Kasanın yanında dekor gibi duruyor.' },
  { sample: true, name: 'Murat Şahin', business: 'Sakin Makas Berber', product: 'Makas, orta boy', stars: 5, date: '2026-12-01', text: 'Müşteri aynanın önünde görüp ne olduğunu soruyor, telefonunu yaklaştırınca anlıyor.' },
  { sample: true, name: 'Zeynep Aydın', business: 'Asmaaltı Sofrası, restoran', product: 'Şef Şapkası, küçük boy', stars: 5, date: '2026-11-20', text: 'Hesapla birlikte masaya bırakıyoruz. Anlatmamıza gerek kalmıyor.' },
]
