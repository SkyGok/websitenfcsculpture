# Müşteri dosyaları: kurulum

Müşterinin siteden eklediği 3D dosya ya da logo, Google Drive'da "NFC Sculpture - Gelen dosyalar"
klasörüne düşer ve size e-posta gelir. Ücretsizdir, kart istemez. Bir kez kurulur, 10 dakika kadar sürer.

**Hangi hesap?** İşin kendi Gmail hesabı olsun. Şirket (iş yeri) hesabı kullanmayın: müşteri dosyaları
o şirketin Drive'ına girer ve yöneticisi dışarıya açık betikleri engelleyebilir.

## Google tarafı

1. O hesapla <https://script.google.com> adresini açın, **Yeni proje** deyin, adını "NFC dosya kutusu" yapın.
2. Soldaki dişliye (Proje ayarları) girin, **"appsscript.json" manifest dosyasını düzenleyicide göster** kutusunu işaretleyin.
3. Düzenleyiciye dönün. `appsscript.json` içindekileri silip bu klasördeki [appsscript.json](appsscript.json) dosyasını yapıştırın.
4. `Code.gs` (ya da `Kod.gs`) içindekileri silip [Code.gs](Code.gs) dosyasını yapıştırın.
5. İki dosyayı da kaydedin. Yine Proje ayarları'na girin, en alttaki **Komut dosyası özellikleri** bölümüne bir özellik ekleyin:
   adı `notify`, değeri virgülle ayrılmış iki e-posta adresi (`birinci@gmail.com,ikinci@gmail.com`). Bu adresleri GitHub'a yazmayın, depo herkese açık.
6. Düzenleyicide üstten `setup` işlevini seçip **Çalıştır** deyin. Google izin ister, listelenen **bütün izinleri** işaretleyin. "Google bu uygulamayı doğrulamadı" derse
   **Gelişmiş** ve ardından **NFC dosya kutusu'na git** deyin: uygulama sizin kendi kodunuz. Betik, Drive'da yalnızca kendi oluşturduğu dosyaları görür.
7. İki adrese de "dosya kutusu hazır" e-postası gelmeli. İçindeki bağlantıdan klasörü açıp diğer ortakla paylaşın.
8. Sağ üstten **Dağıt > Yeni dağıtım**, tür **Web uygulaması**. "Şu kullanıcı olarak yürüt": **Ben**. "Erişimi olanlar": **Herkes**
   ("Google hesabı olan herkes" değil). **Dağıt** deyin ve `/exec` ile biten adresi kopyalayın.

## Site tarafı

`src/upload-config.js` içinde `UPLOAD_URL` yerine bu adresi, `CONTROLLER` içine veri sorumlusunun adını ve adresini yazın.
Bu ikisi sitedeki `/gizlilik/` sayfasında herkese görünür, KVKK bunu ister. Adres boşken site eskisi gibi çalışır:
dosyayı müşteri WhatsApp'tan ekler.

Yayına girince siteden küçük bir deneme dosyası gönderin: klasöre düştüğünü ve e-postanın geldiğini görün.

## Bilmeniz gerekenler

- Sınırlar `Code.gs` başındadır: 3D dosya 60 MB, logo 10 MB, günde 40 dosya ve 1 GB. Drive'da 3 GB'tan az yer kalınca yeni dosya alınmaz, çünkü Gmail de aynı alanı kullanır.
- Sınır dolunca ücret çıkmaz. Site müşteriden dosyayı WhatsApp'tan göndermesini ister.
- Dosyalar 90 gün sonra çöp kutusuna gider. Sipariş olan dosyayı başka bir klasöre taşıyın, o zaman silinmez.
- Kodu sonradan değiştirirseniz: **Dağıt > Dağıtımları yönet > Düzenle > Yeni sürüm**. "Yeni dağıtım" derseniz adres değişir.
- Çöp kutusu da Drive alanını doldurur. Yer azalırsa çöpü elle boşaltın.
- Klasörü yanlışlıkla silerseniz `setup` işlevini yeniden çalıştırın, yenisini açar.
- Kapatmak için aynı ekrandan dağıtımı **arşivleyin**: adres herkese açık olduğundan yalnızca bu, dosya gelmesini durdurur. Site o anda WhatsApp yoluna döner. Saklanan müşteri dosyaları silinince `UPLOAD_URL` satırını da boşaltın, `/gizlilik/` sayfası o zaman kalkar.
