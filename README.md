# Bilinçli Kahraman — Web Uyarlaması

Bu klasör, BMAPP-main mobil uygulamasının HTML/CSS/JavaScript ile hazırlanmış, tarayıcıda çalışan web uyarlamasıdır.

## Çalıştırma
- `index.html` dosyasını tarayıcıda açın. İsterseniz klasörde `python -m http.server 8000` komutunu çalıştırıp `http://localhost:8000` adresine gidin.
- İnternet bağlantısı varsa Google Fonts üzerinden Baloo 2 ve Nunito yazı tipleri yüklenir; bağlantı yoksa sistem yazı tipleri kullanılır.
- Veriler tarayıcı `localStorage` alanında saklanır; bu demo sunucuya veri göndermez.

## Özellikler
- Karşılama, isim, sınıf/şube seçimi
- Sınıf seviyesine göre çoktan seçmeli test akışı, doğru/yanlış geri bildirimi
- Puan, başarı yüzdesi, unvan ve sınıf sıralaması
- Yönetici paneli: genel bakış, katılımcı listesi, sıralama, şube etkinleştirme, soru bankasını görüntüleme, ayarlar
- Sonuçları CSV dışa aktarma
- Mobil uyumlu cam efekti arayüz

## Yönetici girişi
Varsayılan PIN: `3579`. Yönetim panelindeki Ayarlar bölümünden değiştirilebilir.

## Önemli farklar
Bu proje, kaynak Expo/React Native uygulamasının web için yeniden yazılmış bir uyarlamasıdır; kaynak uygulamanın tüm native animasyonları, veritabanı/persist katmanı, PDF sertifika üretimi ve tüm yönetici alt ekranları birebir taşınmamıştır. Örnek soru havuzu, mobil kaynak dosyasındaki gerçek soru içeriğinden alınan soruların bir bölümünü içerir. Gerçek kullanım için sunucu tarafı kimlik doğrulama, yedekleme ve yetkilendirme eklenmelidir.
