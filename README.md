# Ekrandan Hayata — Web Uygulaması (Node.js + SQLite)

Bu klasör, bağımlılıkla mücadele farkındalık projesi için hazırlanmış ve tüm cihazların tek bir **SQLite** veritabanını paylaşmasını sağlayan Node.js tabanlı web uygulamasıdır.

## Çalıştırma
- Node.js **22.5+** (ör. Node 24) kurulu olmalıdır; haricî `npm install` gerektirmez (yerleşik `node:http` ve `node:sqlite` modüllerini kullanır).
- Proje klasöründe sunucuyu başlatın:
  ```bash
  node server.js
  ```
- Tarayıcıda `http://localhost:3000` adresine gidin.
- Tüm veriler (`questions`, `results`, `logs`, `classes`, `settings`) tek merkezî SQLite dosyasında (`data/ekrandan-hayata.db`) saklanır.

## Özellikler
- Karşılama, isim, sınıf/şube seçimi
- Açık kategorilerden ve seçili soru sayısından (4×25, 5×20 veya 10×10 = maks. 100 puan) rastgele soru seçimi
- Doğru/yanlış geri bildirimi, toplam puan, unvan, sınıf sıralaması ve katılımcı kodu
- **Admin Paneli** (`Admin` kullanıcı adı ile öğretmen ekleme/silme ve öğretmen işlem **Logları**)
- **Öğretmen Paneli** (Admin tarafından eklenen öğretmen adı ve PIN'i ile giriş):
  - Genel bakış, katılımcı listesi (kod, puan, tekil silme, CSV dışa aktarma)
  - Sıralamalarda öğrenciye tıklayarak yanlış/doğru şık ve cevap detaylarını inceleme
  - Sınıf ve şube etkinleştirme
  - Sınıflara ve kategorilere ayrılmış soru bankası (4 şıklı soru ekleme/silme, kategori aç/kapat, soru sayısı ayarı)
  - Ayarlar (genel bilgiler ve mevcut PIN doğrulamalı şifre/PIN sıfırlama)
