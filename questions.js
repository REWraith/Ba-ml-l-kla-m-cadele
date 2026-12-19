/* Ekrandan Hayata — Sınıflara ve kategorilere göre ayrılmış soru bankası
   Her sınıf seviyesi için: 30 Ekran Bağımlılığı + 5 Sigara ve Zararlı Maddeler
   + 2 Bilinçli Teknoloji + 2 Güvenli Seçimler + 2 Bilinçli Yapay Zekâ (her biri 4 şıklı). */

const QUESTION_CATEGORIES = [
  { id: 'ekran', icon: '📱', label: 'Ekran Bağımlılığı' },
  { id: 'sigara', icon: '🚭', label: 'Sigara ve Zararlı Maddeler' },
  { id: 'teknoloji', icon: '🧠', label: 'Bilinçli Teknoloji' },
  { id: 'guvenlik', icon: '🛡️', label: 'Güvenli Seçimler' },
  { id: 'yapayzeka', icon: '🤖', label: 'Bilinçli Yapay Zekâ' }
];

const grade1Questions = [
  // Ekran Bağımlılığı (30)
  {
    grade: 1, topic: 'ekran', visual: '📱',
    text: 'Uzun süre tabletle oynadın. Şimdi ne yapmalısın?',
    options: ['Daha çok oynarım', 'Mola veririm ve gözlerimi dinlendiririm', 'Işığı kapatıp oynamaya devam ederim', 'Telefonu da açarım'],
    correct: 1,
    fact: 'Mola verince gözlerimiz ve beynimiz dinlenir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '☀️',
    text: 'Ekransız oyun zamanı geldi! Hangisini oynayabilirsin?',
    options: ['Bilgisayarda video izlemek', 'Tabletle yarış oyunu oynamak', 'Arkadaşlarınla top oynamak', 'Televizyon karşısında oturmak'],
    correct: 2,
    fact: 'Koşmak ve açık havada oyun oynamak bizi güçlendirir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🍽️',
    text: 'Yemek yerken ekran kullanmak yerine ne yapmalıyız?',
    options: ['Sadece yemeğimize odaklanıp sohbet etmeliyiz', 'Tablet izleyerek hızlıca yemeliyiz', 'Televizyonun sesini sonuna kadar açmalıyız', 'Oyun oynarken yemek yemeliyiz'],
    correct: 0,
    fact: 'Yemek sırasında ekransız olmak ne kadar yediğimizi fark etmemizi sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🛏️',
    text: 'Uyku saati geldiğinde tableti nereye bırakmalısın?',
    options: ['Yastığımın altına', 'Oyun açık şekilde yatağıma', 'Büyüklerimin belirlediği yere, odamın dışına', 'Battaniyemin içine'],
    correct: 2,
    fact: 'Uyku saatinde ekranlardan uzak durmak daha rahat uyumamızı sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '⏰',
    text: 'Annen veya baban "Ekran süren doldu" dediğinde ne yapmalısın?',
    options: ['Ağlayıp bağırmalıyım', 'Gizlice devam etmeliyim', 'Sözümü tutup cihazı kapatmalıyım', 'Cihazı saklamalıyım'],
    correct: 2,
    fact: 'Kurallara uymak sorumluluk sahibi çocukların özelliğidir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '👀',
    text: 'Ekrana çok yakından bakarsak ne olur?',
    options: ['Gözlerimiz daha güçlü olur', 'Gözlerimiz yorulabilir ve ağrıyabilir', 'Daha hızlı koşarız', 'Hiçbir şey olmaz'],
    correct: 1,
    fact: 'Ekrana uygun mesafeden bakmak ve sık sık mola vermek göz sağlığımızı korur.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🚗',
    text: 'Kısa bir araba yolculuğunda telefon yerine ne yapabilirsin?',
    options: ['Dışarıyı izleyip etraftaki renkleri sayabilirim', 'Gözümü kırpmadan tablet izleyebilirim', 'İki ekranı birden açabilirim', 'Sürekli oyun isteyebilirim'],
    correct: 0,
    fact: 'Etrafa bakmak ve sohbet etmek gözlerimizi yormadan eğlenmemizi sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🧸',
    text: 'Sabah uyanır uyanmaz ilk iş televizyon açmak yerine ne yapmalısın?',
    options: ['Kahvaltı edip güne hazırlanmalıyım', 'Battaniyenin altında video açmalıyım', 'Akşama kadar çizgi film izlemeliyim', 'Telefonu elime almalıyım'],
    correct: 0,
    fact: 'Güne kahvaltı ve hareketle başlamak bütün gün enerjik olmamızı sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🎨',
    text: 'Yağmurlu bir günde ekransız evde ne oynayabilirsin?',
    options: ['Saatlerce çizgi film izlemek', 'Resim çizmek, yapboz veya lego oynamak', 'Sürekli video değiştirmek', 'Telefonla oyun indirmek'],
    correct: 1,
    fact: 'El becerisi oyunları hayal gücümüzü ve parmak kaslarımızı geliştirir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🏃',
    text: 'Bütün gün hiç kalkmadan ekrana bakan bir çocuğun vücuduna ne olur?',
    options: ['Kasları güçlenir', 'Çabuk yorulur, beli ve boynu ağrıyabilir', 'Çok hızlı koşar', 'Daha iyi uyur'],
    correct: 1,
    fact: 'Vücudumuzun sağlıklı büyümesi için her gün hareket etmeye ihtiyacı vardır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '👨‍👩‍👧',
    text: 'Arkadaşların seninle bahçede oynamak için kapıya geldi. Ne seçersin?',
    options: ['"Tabletimi bırakamam" derim', 'Cihazı kapatıp arkadaşlarımla oynamaya giderim', 'Onlara da telefon izletirim', 'Odamda tek başıma kalırım'],
    correct: 1,
    fact: 'Gerçek arkadaşlarla oyun oynamak ekrandan çok daha eğlenceli ve sağlıklıdır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🌙',
    text: 'Karanlık odada telefon veya tablet ışığına bakmak neden zararlıdır?',
    options: ['Odayı ısıtır', 'Gözleri çok yorar ve uykuyu kaçırır', 'Ekrana renk katar', 'Hiç zararı yoktur'],
    correct: 1,
    fact: 'Karanlıkta parlak ekrana bakmak göz sağlığımızı olumsuz etkiler.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🐶',
    text: 'Sokakta veya evde bir hayvanla oynamak mı, ekrandan videosunu izlemek mi daha güzeldir?',
    options: ['Sadece ekrandan bakmak', 'Gerçek dünyada doğayı ve canlıları keşfetmek', 'Ekranı büyütmek', 'Sesini sonuna kadar açmak'],
    correct: 1,
    fact: 'Gerçek deneyimler ekranlardaki görüntülerden çok daha öğreticidir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '📚',
    text: 'Resimli hikâye kitabı okumak bize ne kazandırır?',
    options: ['Gözlerimizi bozar', 'Hayal gücümüzü ve kelime dağarcığımızı geliştirir', 'Bizi tembelleştirir', 'Uykumuzu bozar'],
    correct: 1,
    fact: 'Kitap okumak ekranlara harika ve sağlıklı bir alternatiftir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🚲',
    text: 'Hafta sonu güzel bir havada hangisini seçmek en iyisidir?',
    options: ['Perdeleri kapatıp televizyon izlemek', 'Bisiklete binmek veya parkta koşmak', 'Yatakta tablet oynamak', 'Bütün gün çizgi film açmak'],
    correct: 1,
    fact: 'Güneş ışığı ve hareket büyümek için çok faydalıdır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '💧',
    text: 'Ekran başında otururken su içmeyi ve tuvalete gitmeyi ertelersen ne olur?',
    options: ['Daha güçlü olursun', 'Vücudun yorulur ve sağlığın bozulabilir', 'Oyunu daha hızlı kazanırsın', 'Hiçbir şey olmaz'],
    correct: 1,
    fact: 'Bedenimizin ihtiyaçlarını hiçbir oyun veya video için ertelememeliyiz.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🧩',
    text: 'Ailenle birlikte akşamları ekransız hangi oyunu oynayabilirsin?',
    options: ['Sessiz sinema, saklambaç veya yapboz', 'Herkesin kendi telefonuna bakması', 'Televizyonu açıp susmak', 'Ayrı odalara gitmek'],
    correct: 0,
    fact: 'Aile oyunları hem eğlencelidir hem de ekran süresini azaltır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🏫',
    text: 'Okul çantanı hazırlamadan önce telefon istemek doğru mudur?',
    options: ['Evet, önce telefonla oynarım', 'Hayır, önce ödev ve çantamı hazırlarım', 'Çantamı hiç hazırlamam', 'Sabaha bırakırım'],
    correct: 1,
    fact: 'Önce sorumluluklarımızı tamamlamak düzen alışkanlığı kazandırır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🎵',
    text: 'Televizyon açıkken arka planda sürekli ses olması neye yol açar?',
    options: ['Evdekilerin birbirini dinlemesini zorlaştırır', 'Ders çalışmayı kolaylaştırır', 'Gözleri dinlendirir', 'Sessizlik sağlar'],
    correct: 0,
    fact: 'İzlemediğimiz zaman televizyonu kapatmak evi daha huzurlu yapar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '😴',
    text: 'Gece geç saate kadar çizgi film izleyen bir çocuk sabah nasıl uyanır?',
    options: ['Çok dinç ve neşeli', 'Uykusunu alamamış ve huysuz', 'Daha hızlı koşarak', 'Çok erken'],
    correct: 1,
    fact: 'Erken yatıp uyku almak okulda mutlu ve enerjik olmamızı sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🤸',
    text: '20 dakika ekran baktıktan sonra ne yapmalısın?',
    options: ['20 dakika daha yakından bakmalıyım', 'Ayağa kalkıp pencereden uzağa bakmalı ve esnemeliyim', 'Başka bir ekran açmalıyım', 'Gözlerimi sımsıkı kapatıp beklemeliyim'],
    correct: 1,
    fact: 'Uzağa bakmak ve hareket etmek göz kaslarını rahatlatır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🪴',
    text: 'Evde ekransız yapabileceğin güzel bir görev hangisidir?',
    options: ['Çiçek sulamaya ve sofraya yardım etmek', 'Bütün gün tablet şarj etmek', 'Kumandayı saklamak', 'Reklamları saymak'],
    correct: 0,
    fact: 'Ev işlerine yardım etmek bizi mutlu ve becerikli yapar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🗣️',
    text: 'Annen seninle konuşurken gözlerinin içine bakmak yerine ekrana bakarsan ne olur?',
    options: ['Annen kendini dinlenmemiş hissedebilir', 'Daha iyi anlarsın', 'Çok saygılı görünürsün', 'Sesin güçlenir'],
    correct: 0,
    fact: 'Biri konuşurken ekranı bırakıp göz teması kurmak güzel bir nezaket kuralıdır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🎂',
    text: 'Misafirliğe veya doğum gününe gittiğinde telefonla oynamak yerine ne yapmalısın?',
    options: ['Köşede oturup oyun oynamalıyım', 'Arkadaşlarımla sohbet edip oyunlara katılmalıyım', 'Kulaklık takmalıyım', 'Eve gitmek istemeliyim'],
    correct: 1,
    fact: 'Özel günlerde ekranı bırakıp anın tadını çıkarmak dostlukları güçlendirir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🔌',
    text: 'Tabletin şarjı bittiğinde ne yapman en doğrudur?',
    options: ['Hemen annemin telefonunu istemeliyim', 'Şarja takıp başka ekransız bir oyuna geçmeliyim', 'Şarjda oynamaya devam etmeliyim', 'Ağlamalıyım'],
    correct: 1,
    fact: 'Şarj bitmesi ekrana mola vermek için harika bir fırsattır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '✍️',
    text: 'Sürekli parmakla ekrana dokunmak yerine boyama yapmak parmaklarımıza ne kazandırır?',
    options: ['Kalem tutma ve ince el becerisi', 'Parmak ağrısı', 'Hiçbir şey', 'Yavaş yazma'],
    correct: 0,
    fact: 'Boyama, kesme ve oyun hamuru el kaslarımızı güçlendirir.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🛍️',
    text: 'Market alışverişinde sıkıldığında telefon istemek yerine ne yapabilirsin?',
    options: ['Meyveleri ve reyonları inceleyip aileme yardım edebilirim', 'Yere oturup tablet beklerim', 'Yüksek sesle video açarım', 'Koşup saklanırım'],
    correct: 0,
    fact: 'Günlük işlere katılmak etrafımızı tanımamızı sağlar.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🕰️',
    text: '1. sınıfta günlük eğlence amaçlı ekran süresi nasıl olmalıdır?',
    options: ['Sınırsız', 'Ailenin belirlediği kısa ve dengeli bir sürede', 'Günde 6 saat', 'Gece boyunca'],
    correct: 1,
    fact: 'Küçük yaşta kısa ve kurallı ekran süresi sağlıklı alışkanlık kazandırır.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🌈',
    text: 'Ekran kapalıyken gerçek hayatta en çok ne yapmayı sevebilirsin?',
    options: ['Açık havada oyun, resim ve arkadaşlarla vakit geçirmek', 'Duvara bakmak', 'Ekranı beklemek', 'Sadece uyumak'],
    correct: 0,
    fact: 'Hayat ekranın dışında keşfedilecek renkli etkinliklerle doludur.'
  },
  {
    grade: 1, topic: 'ekran', visual: '🏅',
    text: 'Süre dolunca kendi isteğiyle ekranı kapatan bir çocuk nasıl davranmıştır?',
    options: ['Sorumluluk sahibi ve bilinçli', 'Kızgın', 'Unutkan', 'Kararsız'],
    correct: 0,
    fact: 'Kendi kendini durdurabilmek büyük bir süper güçtür.'
  },

  // Sigara ve Zararlı Maddeler (5)
  {
    grade: 1, topic: 'sigara', visual: '🚬',
    text: 'Sokakta sigara içen birini gördün. Ne yapmalısın?',
    options: ['Yanına oturup izlerim', 'Dumanını koklarım', 'Uzaklaşıp temiz hava olan yere giderim', 'Yere düşen izmarite dokunurum'],
    correct: 2,
    fact: 'Sigara dumanından uzak durmak akciğerlerimizi korur.'
  },
  {
    grade: 1, topic: 'sigara', visual: '🌬️',
    text: 'Akciğerlerimizin sağlıklı kalması için hangisine ihtiyacı vardır?',
    options: ['Sigara dumanına', 'Temiz havaya ve oksijene', 'Egzoz dumanına', 'Kirli havaya'],
    correct: 1,
    fact: 'Temiz hava nefes almamızı ve koşmamızı kolaylaştırır.'
  },
  {
    grade: 1, topic: 'sigara', visual: '🚫',
    text: 'Parkta oynarken yan bankta sigara dumanı gelirse ne yapabilirsin?',
    options: ['Derin derin içime çekerim', 'Büyüğüme söyleyip dumansız bir alana geçerim', 'Dumanın içinde beklerim', 'Merak edip yaklaşırım'],
    correct: 1,
    fact: 'Dumansız alanlar çocukların en sağlıklı büyüdüğü yerlerdir.'
  },
  {
    grade: 1, topic: 'sigara', visual: '💊',
    text: 'Masada renkli şekere benzeyen bir ilaç gördün. Ne yapmalısın?',
    options: ['Şeker sanıp yemeliyim', 'Arkadaşıma vermeliyim', 'Kesinlikle dokunmamalı, büyüğüme haber vermeliyim', 'Suya atıp içmeliyim'],
    correct: 2,
    fact: 'İlaçlar şeker değildir; sadece doktor ve büyüğümüzün kontrolünde kullanılır.'
  },
  {
    grade: 1, topic: 'sigara', visual: '🙅',
    text: 'Biri sana "Al bunu sakla, büyüklerine söyleme" diye sigara veya paket verirse ne yaparsın?',
    options: ['Alıp çantama koyarım', 'Almam ve hemen anneme, babama veya öğretmenime söylerim', 'Arkadaşıma veririm', 'Merak edip açarım'],
    correct: 1,
    fact: 'Şüpheli ve zararlı eşyaları kesinlikle almayız; hemen büyüklerimize haber veririz.'
  },

  // Bilinçli Teknoloji (2)
  {
    grade: 1, topic: 'teknoloji', visual: '🔊',
    text: 'Kulaklık veya tabletle ses dinlerken ses seviyesi nasıl olmalı?',
    options: ['Son seste olmalı', 'Kulaklarımızı yormayacak orta seviyede olmalı', 'Komşuların duyacağı kadar yüksek olmalı', 'En yüksek ayarda olmalı'],
    correct: 1,
    fact: 'Çok yüksek ses kulaklarımıza zarar verebilir.'
  },
  {
    grade: 1, topic: 'teknoloji', visual: '🪑',
    text: 'Bilgisayar veya tablet kullanırken nasıl oturmalıyız?',
    options: ['Kambur durarak', 'Dik oturup ekranı göz hizasında tutarak', 'Yüzüstü yere uzanarak', 'Koltuktan sarkarak'],
    correct: 1,
    fact: 'Doğru oturuş sırt ve boyun sağlığımızı korur.'
  },

  // Güvenli Seçimler (2)
  {
    grade: 1, topic: 'guvenlik', visual: '🎁',
    text: 'Ne olduğunu bilmediğin bir şey sana verildi. Ne yapmalısın?',
    options: ['Almam ve hemen güvendiğim büyüğüme söylerim', 'Alıp tadına bakarım', 'Çantama saklarım', 'Kimseye söylemeden yerim'],
    correct: 0,
    fact: 'Bilmediğimiz şeyleri almayız; mutlaka annemize, babamıza veya öğretmenimize söyleriz.'
  },
  {
    grade: 1, topic: 'guvenlik', visual: '📺',
    text: 'Video izlerken karşına korkutucu veya garip bir görüntü çıkarsa ne yapmalısın?',
    options: ['Korksam da izlemeye devam ederim', 'Ekranı kapatıp hemen büyüğümden yardım isterim', 'Arkadaşlarıma gönderirim', 'Sesini açarım'],
    correct: 1,
    fact: 'Bizi rahatsız eden içeriklerde ekranı kapatıp büyüğümüze haber veririz.'
  },

  // Bilinçli Yapay Zekâ (2)
  {
    grade: 1, topic: 'yapayzeka', visual: '🤖',
    text: 'Konuşan bir akıllı hoparlör veya robot gerçek bir insan mıdır?',
    options: ['Evet, canlı bir arkadaştır', 'Hayır, insanlar tarafından yapılmış bir bilgisayar programıdır', 'Okula giden bir öğrencidir', 'Yemek yiyen bir canlıdır'],
    correct: 1,
    fact: 'Yapay zekâ ve robotlar duyguları olan canlılar değil, yazılımla çalışan araçlardır.'
  },
  {
    grade: 1, topic: 'yapayzeka', visual: '🗣️',
    text: 'Akıllı asistana adresini veya okulunun adını söylemeli misin?',
    options: ['Evet, her şeyimi anlatmalıyım', 'Hayır, kişisel bilgilerimizi söylemeyiz', 'Sadece akşamları söylerim', 'Arkadaşlarımın adresini de söylerim'],
    correct: 1,
    fact: 'Adımız, adresimiz ve okulumuz gibi bilgileri akıllı cihazlarla paylaşmayız.'
  }
];

const grade2Questions = [
  // Ekran Bağımlılığı (30)
  {
    grade: 2, topic: 'ekran', visual: '🛏️',
    text: 'Yatmadan hemen önce telefonla oynamak neye sebep olur?',
    options: ['Daha güçlü uyanırız', 'Hiçbir şey olmaz', 'Uykumuz kaçar ve sabah yorgun kalkarız', 'Derslerimiz kendiliğinden biter'],
    correct: 2,
    fact: 'Ekran ışığı beynimize gündüzmüş gibi sinyal gönderir ve uykumuzu bozar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🕐',
    text: 'Ekran molasında hangisini yapmak en doğrusudur?',
    options: ['Başka bir oyuna geçmek', 'Ayağa kalkıp hareket etmek ve su içmek', 'Televizyon açmak', 'Gözlerimizi hiç kırpmadan ekrana bakmak'],
    correct: 1,
    fact: 'Mola, ekrandan uzak ve hareketli olursa gerçek bir dinlenme sağlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '😠',
    text: 'Oyun kapanınca çok öfkelenmeye başladıysan bu neyin işaretidir?',
    options: ['Daha fazla oynaman gerektiğinin', 'Ekranlara fazla bağlanmaya başladığının', 'Çok dinlendiğinin', 'Yeni bir tablet alman gerektiğinin'],
    correct: 1,
    fact: 'Ekran kapatılınca öfkelenmek mola vermemiz ve dengeli plan yapmamız gerektiğini gösterir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🎒',
    text: 'Okuldan eve gelince ilk olarak hangisini yapmak daha dengelidir?',
    options: ['Hemen saatlerce ekran başına geçmek', 'Dinlenmek, ödevleri yapmak ve sonra izinli sürede oyun oynamak', 'Gece yarısına kadar video izlemek', 'Ödevleri hiç yapmamak'],
    correct: 1,
    fact: 'Günlük plan yapmak hem derslere hem oyuna zaman ayırmamızı sağlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🚶',
    text: 'Yürürken telefon veya tablet ekranına bakarsak ne olabilir?',
    options: ['Daha hızlı yürürüz', 'Önümüzü göremeyip düşebilir veya çarpabiliriz', 'Hiçbir tehlike olmaz', 'Yol kendiliğinden açılır'],
    correct: 1,
    fact: 'Yürürken ekrana bakmak kazalara yol açabilir; her zaman çevremize dikkat etmeliyiz.'
  },
  {
    grade: 2, topic: 'ekran', visual: '👨‍👩‍👧',
    text: 'Ailece salonda sohbet ederken en güzel davranış hangisidir?',
    options: ['Kulaklık takıp kendi dünyama dalmak', 'Ekranları kenara bırakıp sohbete katılmak', 'Video sesini sonuna kadar açmak', 'Sürekli mesaj beklemek'],
    correct: 1,
    fact: 'Aileyle paylaşılan ekransız zamanlar bizi birbirimize daha çok bağlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🎧',
    text: 'Bir videoyu izlerken arka arkaya yeni videolar otomatik açılıyorsa ne yapmalısın?',
    options: ['Saatlerce hepsini izlemeliyim', 'Sürem dolduğunda otomatik oynatmayı durdurup kapatmalıyım', 'Sabaha kadar açık bırakmalıyım', 'Ailemden gizlemeliyim'],
    correct: 1,
    fact: 'Otomatik oynatma farkında olmadan uzun süre ekranda kalmamıza neden olabilir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '⚽',
    text: 'Sürekli tablet oynayan bir arkadaşını gerçek oyuna nasıl davet edebilirsin?',
    options: ['"Gelin beraber futbol, ip atlama veya kutu oyunu oynayalım" diyerek', 'Ben de yanına oturup telefon açarak', 'Onunla hiç konuşmayarak', 'Tabletini saklayarak'],
    correct: 0,
    fact: 'Birlikte oynanan hareketli oyunlar ekran bağımlılığını azaltmanın en keyifli yoludur.'
  },
  {
    grade: 2, topic: 'ekran', visual: '📖',
    text: 'Uyumadan önceki son 30 dakikada hangisini yapmak uykuya geçişi kolaylaştırır?',
    options: ['Heyecanlı yarış oyunu oynamak', 'Kitap okumak veya aileyle sohbet etmek', 'Kısa videolar kaydırmak', 'Televizyon izlemek'],
    correct: 1,
    fact: 'Kitap okumak zihnimizi sakinleştirir ve derin bir uykuya hazırlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '⏳',
    text: '"Sadece 5 dakika" deyip 1 saat geçtiğini fark ettiğinde ne yapmalısın?',
    options: ['Zaman sayacı veya alarm kurarak süremi kontrol etmeliyim', 'Saate hiç bakmamalıyım', 'Bir saat daha devam etmeliyim', 'Saati kapatmalıyım'],
    correct: 0,
    fact: 'Alarm kurmak ekran başında zamanı kaybetmememizi sağlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🍽️',
    text: 'Yemek masasında neden tablet ve telefon olmamalıdır?',
    options: ['Cihaz yemek yer', 'Hem ailemizle konuşabilmek hem de sağlıklı beslenmek için', 'Masa küçük olduğu için', 'İnternet yavaşladığı için'],
    correct: 1,
    fact: 'Ekransız sofralar aile bağlarını güçlendirir ve sağlıklı yememize yardım eder.'
  },
  {
    grade: 2, topic: 'ekran', visual: '👁️',
    text: 'Uzun süre ekrana baktıktan sonra gözlerin yanıyor ve başın ağrıyorsa ne yapmalısın?',
    options: ['Ekran ışığını artırıp devam etmeliyim', 'Hemen ekranı kapatıp dinlenmeli ve su içmeliyim', 'Başka oyuna geçmeliyim', 'Gözlerimi ovuşturup oynamalıyım'],
    correct: 1,
    fact: 'Vücudumuzun verdiği yorgunluk sinyallerini dinleyip hemen mola vermeliyiz.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🧠',
    text: 'Ekransız boş zamanlarımızda hayal kurmak ve kendi oyunumuzu üretmek ne sağlar?',
    options: ['Yaratıcılığımızı ve problem çözme gücümüzü artırır', 'Bizi sıkar ve üzer', 'Zamanı boşa harcar', 'Oyuncakları bozar'],
    correct: 0,
    fact: 'Ekrandan uzak geçirilen anlar beynimizin yeni fikirler üretmesini destekler.'
  },
  {
    grade: 2, topic: 'ekran', visual: '📺',
    text: 'Televizyonun veya tabletin karşısında uyuyakalmak neden yanlıştır?',
    options: ['Rüyalar renkli olur', 'Sürekli ses ve ışık uyku kalitemizi düşürür', 'Cihaz daha az elektrik harcar', 'Sabah daha dinç kalkarız'],
    correct: 1,
    fact: 'Sessiz ve karanlık bir oda kaliteli uyku için şarttır.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🏀',
    text: 'Her gün en az ne kadar fiziksel hareket ve açık hava oyunu oynamalıyız?',
    options: ['Hiç oynamamalıyız', 'Günde en az 1 saat aktif hareket etmeliyiz', 'Sadece ayda bir kez', 'Yalnızca yaz tatilinde'],
    correct: 1,
    fact: 'Günlük hareket kemiklerimizi, kalbimizi ve mutluluk hormonlarımızı güçlendirir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🔕',
    text: 'Ders çalışırken masada telefon veya tablet açık durursa ne olur?',
    options: ['Dikkatimiz sürekli ekrana kayar ve ödev uzar', 'Ödev 2 dakikada biter', 'Yazımız güzelleşir', 'Hiç etkilemez'],
    correct: 0,
    fact: 'Ders çalışırken ekranları görüş alanımızdan kaldırmak odaklanmayı artırır.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🎮',
    text: 'Oyun oynarken "kaybettim, hemen telafi etmeliyim" diyerek saatlerce oynamaya devam etmek doğru mu?',
    options: ['Evet, kazanana kadar kalkmamalıyım', 'Hayır, süre dolunca durmayı bilip başka bir gün devam etmeliyim', 'Bilgisayarı kırmalıyım', 'Yemek yemeyi bırakmalıyım'],
    correct: 1,
    fact: 'Oyunu bırakabilmek kazanmaktan daha önemli bir özdenetim becerisidir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '📅',
    text: 'Haftalık "ekran planı" yapmak bize nasıl yardımcı olur?',
    options: ['Ders, oyun, uyku ve aile zamanını dengeli paylaşmamızı sağlar', 'Daha fazla ekran izletir', 'Okulu unutturur', 'Hiçbir işe yaramaz'],
    correct: 0,
    fact: 'Planlı yaşayan çocuklar hem eğlenir hem sorumluluklarını aksatmaz.'
  },
  {
    grade: 2, topic: 'ekran', visual: '✋',
    text: 'Sınıfta teneffüs zili çaldığında hangisini yapmak daha faydalıdır?',
    options: ['Sırada oturup tablete bakmak', 'Arkadaşlarla konuşup hareket etmek ve sınıfı havalandırmak', 'Hiç kıpırdamamak', 'Gözleri ekrana dikmek'],
    correct: 1,
    fact: 'Teneffüsler beynimizi dinlendirip sosyalleşmemiz içindir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🍿',
    text: 'Film veya video izlerken sürekli paketli abur cubur yemek yerine ne yapmalıyız?',
    options: ['Büyük boy cips açmalıyız', 'Ekranı ara vererek meyve veya sağlıklı atıştırmalık tüketmeliyiz', 'Gece yarısı yemek yemeliyiz', 'Suyu tamamen bırakmalıyız'],
    correct: 1,
    fact: 'Ekrana dalınca ne kadar yediğimizi fark etmeyiz; bilinçli beslenme önemlidir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🌊',
    text: 'Tatile veya pikniğe gittiğimizde fotoğraf çekip sonra telefonu çantaya koymak neden iyidir?',
    options: ['Anı gerçekten yaşayıp doğanın tadını çıkarmak için', 'Telefonu kaybetmek için', 'Hiç kimseyle konuşmamak için', 'Sadece akşam bakmak için'],
    correct: 0,
    fact: 'Güzel anıları sadece ekrandan değil kalbimizle yaşamalıyız.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🤐',
    text: 'Aileye söylemeden gizlice yorgan altında telefon kullanmak hangi soruna yol açar?',
    options: ['Güveni zedeler, uykuyu bozar ve gözleri yorar', 'Gözleri keskinleştirir', 'Daha zeki yapar', 'Hiçbir sorun olmaz'],
    correct: 0,
    fact: 'Açık iletişim kurmak ve uyku saatine uymak hem güveni hem sağlığı korur.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🎨',
    text: 'Ekran başında çok zaman geçiren biri hangi hobiyi deneyerek dengelenebilir?',
    options: ['Resim, müzik aleti çalma, satranç veya yüzme', 'İkinci bir tablet alma', 'Daha uzun film izleme', 'Gece oyun oynama'],
    correct: 0,
    fact: 'Gerçek hayattaki beceriler bize kalıcı mutluluk ve özgüven verir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '👀',
    text: 'Ekrana bakarken göz kırpmayı unuttuğumuzda gözlerimizde ne hissedebiliriz?',
    options: ['Kuruluk, yanma ve bulanık görme', 'Serinlik', 'Hiçbir şey', 'Daha keskin görüş'],
    correct: 0,
    fact: 'Ekrana bakarken göz kırpma sayımız azalır; sık sık mola verip gözlerimizi dinlendirmeliyiz.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🛌',
    text: 'Yatak odasında gece boyunca telefon veya tablet bulundurmamak neden önerilir?',
    options: ['Bildirim sesleri ve ışık uykumuzu bölmesin diye', 'Yatak küçük olduğu için', 'Pili bitmesin diye', 'Sabah kaybolmasın diye'],
    correct: 0,
    fact: 'Yatak odasını ekransız alan yapmak uyku kalitesini büyük ölçüde artırır.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🎁',
    text: 'Oyunda "Hemen al yoksa fırsat kaçar" uyarısı gördüğünde ne yapmalısın?',
    options: ['Panikle ailemden para istemeliyim', 'Bunun bir pazarlama tuzağı olduğunu bilip sakin kalmalıyım', 'Kart bilgisi aramalıyım', 'Oyunu gece açık bırakmalıyım'],
    correct: 1,
    fact: 'Süre baskısı oluşturan oyun bildirimlerine kapılmamalıyız.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🐕',
    text: 'Evde biri seni oyuna çağırdığında ekranı kapatamıyorsan ne yapmalısın?',
    options: ['Durumu fark edip hemen ara vermeli, gerçek iletişimi seçmeliyim', 'Duymazdan gelmeliyim', 'Kızıp bağırmalıyım', 'Kapıyı kilitlemeliyim'],
    correct: 0,
    fact: 'Ekranı isteyerek kapatabilmek bağımlılıktan uzak olduğumuzun işaretidir.'
  },
  {
    grade: 2, topic: 'ekran', visual: '📊',
    text: 'Ailenle birlikte günlük ekran süreni ölçüp azaltmaya çalışmak nasıl bir davranıştır?',
    options: ['Bilinçli ve sağlıklı bir adım', 'Gereksiz bir iş', 'Zaman kaybı', 'Sadece büyüklere göre'],
    correct: 0,
    fact: 'Ne kadar süre ekranda kaldığımızı bilmek kontrolü ele almamızı sağlar.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🌻',
    text: 'İki arkadaş yan yana oturup konuşmak yerine birbirine sadece telefonundan video gösteriyorsa ne eksiktir?',
    options: ['Yüz yüze sohbet ve ortak oyun paylaşımı', 'Daha hızlı internet', 'Daha büyük ekran', 'Yüksek ses'],
    correct: 0,
    fact: 'Birlikte sohbet etmek, gülmek ve oyun kurmak arkadaşlığı büyütür.'
  },
  {
    grade: 2, topic: 'ekran', visual: '🌟',
    text: 'Ekranı yöneten çocuk ile ekranın yönettiği çocuk arasındaki fark nedir?',
    options: ['Ekranı yöneten çocuk süresi bitince kapatır ve diğer işlerine geçer', 'Hiç fark yoktur', 'Ekranı yöneten gece uyumaz', 'Diğeri daha mutludur'],
    correct: 0,
    fact: 'Teknoloji bizim aracımızdır; kontrol her zaman bizde olmalıdır.'
  },

  // Sigara ve Zararlı Maddeler (5)
  {
    grade: 2, topic: 'sigara', visual: '🚭',
    text: 'Arkadaşın "Sigara denemek ister misin?" dedi. Ne dersin?',
    options: ['Havalı görünmek için kabul ederim', 'Bir kereden bir şey olmaz derim', 'Kesinlikle hayır der, oradan uzaklaşırım', 'Saklayıp eve götürürüm'],
    correct: 2,
    fact: 'Sigara sağlığa zararlıdır. "Hayır" demek cesur ve akıllı bir seçimdir.'
  },
  {
    grade: 2, topic: 'sigara', visual: '🫁',
    text: 'Sigara dumanı vücudumuzda en çok hangi organımıza zarar verir?',
    options: ['Saçlarımıza', 'Akciğerlerimize ve kalbimize', 'Tırnaklarımıza', 'Hiçbir yere zarar vermez'],
    correct: 1,
    fact: 'Sigara dumanı nefes almamızı sağlayan akciğerlerimize büyük zarar verir.'
  },
  {
    grade: 2, topic: 'sigara', visual: '💨',
    text: 'Elektronik sigaralar (puf) hakkında hangisi doğrudur?',
    options: ['Meyveli koktuğu için zararsızdır', 'Çocuklar için oyuncaktır', 'İçinde zararlı maddeler vardır ve sağlığa zararlıdır', 'Su buharından ibarettir'],
    correct: 2,
    fact: 'Güzel kokulu olsa bile elektronik sigaralar da zararlı kimyasallar içerir.'
  },
  {
    grade: 2, topic: 'sigara', visual: '🛡️',
    text: 'Bir arkadaşın zararlı bir alışkanlık için sana ısrar ederse ne yapmalısın?',
    options: ['Arkadaşlığımız bozulmasın diye kabul ederim', 'Kararlıca hayır derim ve gerekirse büyüğüme anlatırım', 'Gülüp geçerim ve denerim', 'Başkalarına da öneririm'],
    correct: 1,
    fact: 'Gerçek arkadaşlar bizi zararlı şeylere zorlamaz; sağlığımıza saygı duyar.'
  },
  {
    grade: 2, topic: 'sigara', visual: '🥤',
    text: 'Okul çıkışında tanımadığın biri sana açık bir şeker veya içecek uzatırsa ne yaparsın?',
    options: ['Teşekkür edip yerim', 'Almam, hızlıca oradan uzaklaşıp öğretmene veya aileme söylerim', 'Cebime koyarım', 'Arkadaşıma veririm'],
    correct: 1,
    fact: 'Tanımadığımız kişilerden kesinlikle yiyecek ve içecek almayız.'
  },

  // Bilinçli Teknoloji (2)
  {
    grade: 2, topic: 'teknoloji', visual: '💻',
    text: 'Teknolojiyi en iyi nasıl kullanırız?',
    options: ['Süre sınırı koyup faydalı ve güvenli işler için', 'Gece boyunca uyumadan', 'Sadece kızgın olduğumuzda', 'Yemek yemeyi unutana kadar'],
    correct: 0,
    fact: 'Teknoloji doğru zamanda ve amaçla kullanılırsa harika bir yardımcıdır.'
  },
  {
    grade: 2, topic: 'teknoloji', visual: '⏱️',
    text: '20-20-20 göz dinlendirme kuralı ne işe yarar?',
    options: ['Daha hızlı yazmamızı sağlar', 'Ekran kullanırken gözlerimizin yorulmasını önler', 'İnterneti hızlandırır', 'Pili doldurur'],
    correct: 1,
    fact: 'Arada uzağa bakmak ve göz kırpmak göz kuruluğunu ve yorgunluğu azaltır.'
  },

  // Güvenli Seçimler (2)
  {
    grade: 2, topic: 'guvenlik', visual: '💬',
    text: 'İnternette tanımadığın biri ev adresini istedi. Ne yapmalısın?',
    options: ['Hemen yazarım', 'Sır olarak saklarım', 'Paylaşmam ve hemen aileme haber veririm', 'Sadece sokağımı yazarım'],
    correct: 2,
    fact: 'Ev adresi, telefon ve okul adı gibi kişisel bilgilerimizi internette kimseyle paylaşmayız.'
  },
  {
    grade: 2, topic: 'guvenlik', visual: '💳',
    text: 'Oyunda yeni karakter açmak için kart numarası istenirse ne yapmalısın?',
    options: ['Ailemin cüzdanından kartı alıp yazarım', 'Aileme sormadan hiçbir ödeme veya bilgi girmem', 'Arkadaşımın kartını isterim', 'Rastgele sayılar denerim'],
    correct: 1,
    fact: 'Oyun içi satın almalar gerçek para harcar; aile izni olmadan işlem yapılmaz.'
  },

  // Bilinçli Yapay Zekâ (2)
  {
    grade: 2, topic: 'yapayzeka', visual: '🤖',
    text: 'Yapay zekâ bir sohbet robotuyla konuşurken ona duygularını veya sırlarını anlatmalı mısın?',
    options: ['Evet, gerçek bir sırdaş gibidir', 'Hayır, özel bilgilerimizi ve sırlarımızı paylaşmamalıyız', 'Sadece şifrelerimi yazmalıyım', 'Ev adresimi de eklemeliyim'],
    correct: 1,
    fact: 'Yapay zekâ bir bilgisayar programıdır; özel bilgilerimizi yazmak güvenli değildir.'
  },
  {
    grade: 2, topic: 'yapayzeka', visual: '📝',
    text: 'Ödevinin tamamını yapay zekâya yaptırmak neden doğru değildir?',
    options: ['Öğrenmemizi engeller ve kendi becerimizi geliştiremeyiz', 'Bilgisayar yorulur', 'Defter yırtılır', 'Çok hızlı biter'],
    correct: 0,
    fact: 'Ödevler bizim öğrenmemiz içindir; kendi emeğimizle düşünerek gelişiriz.'
  }
];

const grade3Questions = [
  // Ekran Bağımlılığı (30)
  {
    grade: 3, topic: 'ekran', visual: '⏰',
    text: 'Oyun süren bittiğinde en sağlıklı seçim hangisidir?',
    options: ['"Son bir el daha" deyip uzatmak', 'Belirlenen anlaşmaya uyup cihazı kapatmak ve başka etkinliğe geçmek', 'Cihazı odama saklamak', 'Süre sayacını kapatmak'],
    correct: 1,
    fact: 'Süre sınırlarına uymak özdenetim ve dengeli alışkanlıklar kazandırır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '📉',
    text: 'Ekran başında çok uzun süre kalmak derslerimizi nasıl etkileyebilir?',
    options: ['Dikkati ve odaklanmayı azaltabilir', 'Okumayı hızlandırır', 'Ezber gücünü iki katına çıkarır', 'Hiçbir etkisi yoktur'],
    correct: 0,
    fact: 'Aşırı ekran kullanımı odaklanma süremizi kısaltır ve yorgunluğa yol açar.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🎁',
    text: 'Bazı oyunlar "Her gün giriş yapmazsan ödülün yanar" diyorsa ne yapmaya çalışıyordur?',
    options: ['Seni dinlendirmeye', 'Seni her gün oyuna bağlayıp daha uzun süre tutmaya', 'Ders çalışmanı sağlamaya', 'Gözlerini korumaya'],
    correct: 1,
    fact: 'Günlük seri ve ödül tuzakları ekran bağımlılığını artırmak için tasarlanır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🏀',
    text: 'Teknoloji bağımlılığından korunmak için en etkili yöntemlerden biri nedir?',
    options: ['Spor, müzik, kitap gibi ekransız hobiler edinmek', 'Daha büyük bir ekran almak', 'Birden fazla oyun indirmek', 'Bildirimleri sürekli açık tutmak'],
    correct: 0,
    fact: 'Gerçek hayattaki hobiler ekranlara olan ihtiyacımızı azaltır ve bizi mutlu eder.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🔔',
    text: 'Sürekli gelen bildirim sesleri ders çalışırken neye sebep olur?',
    options: ['Daha iyi anlamamızı sağlar', 'Dikkatimizi dağıtır ve odaklanmamızı bozar', 'Zamanı uzatır', 'Hafızayı güçlendirir'],
    correct: 1,
    fact: 'Ders çalışırken bildirimleri sessize almak veya cihazı başka odaya koymak verimi artırır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '😴',
    text: 'Ekran kullanımı yüzünden uyku saatlerini geçiren bir öğrenci gün içinde kendini nasıl hisseder?',
    options: ['Çok enerjik', 'Dalgın, uykulu ve çabuk sinirlenen', 'Her zamankinden hızlı', 'Hiç yorulmaz'],
    correct: 1,
    fact: 'Düzenli uyku hem okul başarısı hem de ruh sağlığımız için vazgeçilmezdir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '⚖️',
    text: '"Dijital denge" kavramı ne anlama gelir?',
    options: ['Tableti iki elimizle tutmak', 'Ekran süresi ile uyku, hareket, ders ve sosyal hayat arasında denge kurmak', 'Günde en az 8 saat oyun oynamak', 'Sadece hafta içi tablet kullanmak'],
    correct: 1,
    fact: 'Dijital denge, teknolojinin hayatımızı yönetmesine değil kolaylaştırmasına izin vermektir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '😣',
    text: 'Canın sıkıldığında hemen telefona sarılmak yerine ne yapmak daha sağlıklıdır?',
    options: ['Yürüyüşe çıkmak, resim çizmek veya arkadaşla sohbet etmek', 'Sabaha kadar video kaydırmak', 'İki ekranı aynı anda açmak', 'Rastgele reklamları izlemek'],
    correct: 0,
    fact: 'Can sıkıntısını ekran dışı etkinliklerle çözmek yaratıcılığımızı geliştirir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '📅',
    text: 'Hafta sonu ekran kullanımını dengelemek için ailece ne yapılabilir?',
    options: ['Ekransız doğa yürüyüşü veya kutu oyunu günü planlamak', 'Herkesin kendi odasında ekrana bakması', 'Süreyi sınırsız yapmak', 'Sabah erken saatte oyun açmak'],
    correct: 0,
    fact: 'Ailece yapılan ekransız etkinlikler ekran bağımlılığı riskini azaltır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🎮',
    text: 'Bir oyunda kaybettiğinde çok öfkelenip etrafa zarar veriyorsan bu neyi gösterir?',
    options: ['Çok iyi oynadığını', 'Oyunlara ara vermen ve duygularını sakinleştirmen gerektiğini', 'Daha güçlü bir cihaz alman gerektiğini', 'Hemen yeni oyuna başlaman gerektiğini'],
    correct: 1,
    fact: 'Oyun öfkesi yaşadığımızda ekranı kapatıp nefes almak ve mola vermek gerekir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🦴',
    text: 'Sürekli başını öne eğip telefona bakmak hangi sağlık sorununa yol açabilir?',
    options: ['Boyun ve sırt ağrılarına (teknoloji boynu)', 'Boyun uzamasına', 'Daha dik durmaya', 'Kasların güçlenmesine'],
    correct: 0,
    fact: 'Ekranı göz hizasında tutmak ve sık sık esneme hareketi yapmak duruşumuzu korur.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🔋',
    text: 'Günde belirli "ekransız saatler" oluşturmak bize ne kazandırır?',
    options: ['Zihnimiz dinlenir, ailemizle ve arkadaşlarımızla daha kaliteli vakit geçiririz', 'Teknolojiyi unuturuz', 'Çok sıkılırız ve hiçbir şey yapamayız', 'Derslerden geri kalırız'],
    correct: 0,
    fact: 'Ekransız zamanlar yüz yüze iletişimi ve odaklanmayı güçlendirir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🌀',
    text: 'Kısa video uygulamalarında parmağı aşağı kaydırdıkça yeni video gelmesi nasıl bir etki yaratır?',
    options: ['"Bir tane daha" diyerek zaman kavramını kaybetmemize yol açabilir', 'Zamanı yavaşlatır', 'Uykuyu getirir', 'Gözü dinlendirir'],
    correct: 0,
    fact: 'Sonsuz kaydırma özelliği ekranda kalma süremizi uzatmak için tasarlanmıştır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '😠',
    text: 'Birisi sana "Çok fazla ekrana bakıyorsun" dediğinde hemen savunmaya geçip kızıyorsan ne yapmalısın?',
    options: ['Odayı terk etmeliyim', 'Durup son birkaç gündeki ekran sürelerimi dürüstçe gözden geçirmeliyim', 'Ekranı saklamalıyım', 'Sesini açmalıyım'],
    correct: 1,
    fact: 'Çevremizdeki uyarıları dinlemek alışkanlıklarımızı fark etmemize yardım eder.'
  },
  {
    grade: 3, topic: 'ekran', visual: '📚',
    text: 'Ödevini bilgisayarda yaparken aynı anda oyun veya video penceresi açmak doğru mu?',
    options: ['Evet, daha hızlı biter', 'Hayır, dikkati böler ve öğrenme kalitesini düşürür', 'Çok eğlencelidir', 'Hiç zararı yoktur'],
    correct: 1,
    fact: 'Tek bir işe odaklanmak hem süreyi kısaltır hem bilgiyi kalıcı kılar.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🏃',
    text: 'Ekran başında uzun süre hareketsiz kalmak yerine saat başı ne yapmalıyız?',
    options: ['5-10 dakika kalkıp yürümek, su içmek ve gerinmek', 'Ekran parlaklığını artırmak', 'Koltukta yatmak', 'İkinci oyuna geçmek'],
    correct: 0,
    fact: 'Düzenli hareket kan dolaşımını hızlandırır ve yorgunluğu önler.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🌙',
    text: 'Uyumadan önce izlenen heyecanlı veya hızlı tempolu videolar uykuyu nasıl etkiler?',
    options: ['Beyni uyarır ve uykuya dalmayı geciktirir', 'Hemen uyutur', 'Rüyaları güzelleştirir', 'Dinlendirir'],
    correct: 0,
    fact: 'Akşam saatlerinde sakin, ekransız etkinlikler seçmek uyku kalitesini artırır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🎯',
    text: 'Bir uygulamayı açmadan önce "Neden açıyorum ve kaç dakika kalacağım?" diye sormak ne sağlar?',
    options: ['Bilinçsizce gezinmeyi önler ve kontrolü elimizde tutar', 'Cihazı yavaşlatır', 'İnterneti keser', 'Oyunu kapatır'],
    correct: 0,
    fact: 'Amaçlı ekran kullanımı bağımlılık riskini büyük ölçüde azaltır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🍽️',
    text: 'Bir video izlerken yemek yersek vücudumuz doyma sinyalini neden geç alır?',
    options: ['Dikkatimiz ekranda olduğu için ne kadar yediğimizi fark edemeyiz', 'Yemek soğuduğu için', 'Masa sallandığı için', 'Mide uyuduğu için'],
    correct: 0,
    fact: 'Yemeği ekransız ve yavaş yemek sindirimi ve sağlıklı beslenmeyi destekler.'
  },
  {
    grade: 3, topic: 'ekran', visual: '👥',
    text: 'Gerçek arkadaşlarla oynanan oyunların çevrimiçi oyunlara göre en büyük artısı nedir?',
    options: ['Yüz yüze iletişim, empati, hareket ve gerçek paylaşım sunması', 'Daha az elektrik harcaması', 'Daha sessiz olması', 'Puan vermesi'],
    correct: 0,
    fact: 'Mimikler, ses tonu ve birlikte hareket etmek sosyal gelişimimiz için çok değerlidir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🎧',
    text: 'Uzun süre yüksek sesle kulaklık kullanmak ileride hangi soruna yol açabilir?',
    options: ['İşitme kaybı ve kulak çınlamasına', 'Daha iyi duymaya', 'Baş ağrısının geçmesine', 'Uykunun düzelmesine'],
    correct: 0,
    fact: '60/60 kuralı: Ses seviyesini %60’ın altında tutmak ve sık mola vermek kulaklarımızı korur.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🧩',
    text: 'Ekran süreni azaltmaya karar verdiğinde en çok ne yardımcı olur?',
    options: ['Yerine keyif aldığın başka bir hobi veya spor koymak', 'Sadece boş boş oturmak', 'Telefonu yanında taşımak', 'Yeni uygulamalar indirmek'],
    correct: 0,
    fact: 'Ekranın yerini gerçek hayat aktiviteleriyle doldurmak değişimi kalıcı yapar.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🏆',
    text: 'Oyunlardaki seviye ve puanlar gerçek hayattaki başarılarımızın yerini tutar mı?',
    options: ['Evet, her şeyden önemlidir', 'Hayır, gerçek hayatta öğrendiğimiz beceriler ve ilişkiler çok daha değerlidir', 'Sadece oyun puanı önemlidir', 'Okuldan daha önemlidir'],
    correct: 1,
    fact: 'Gerçek başarı okulumuzda, dostluklarımızda ve kendimizi geliştirdiğimiz alanlardadır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '📱',
    text: 'Sabahları alarm çalar çalmaz sosyal medyaya veya oyuna bakmak yerine ne yapmalısın?',
    options: ['Yüzümü yıkayıp kahvaltı ederek güne zinde başlamalıyım', 'Yatakta 1 saat daha kalmalıyım', 'Videoları kontrol etmeliyim', 'Okula geç kalmalıyım'],
    correct: 0,
    fact: 'Günün ilk 30 dakikasını ekransız geçirmek zihnimizi berrak tutar.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🌧️',
    text: 'Üzgün veya stresli olduğunda rahatlamak için sadece ekrana sığınmak neden çözüm değildir?',
    options: ['Sorunu çözmez, aksine zamanla daha yorgun ve yalnız hissettirebilir', 'Ekranı bozar', 'Çok faydalıdır', 'Tüm dertleri siler'],
    correct: 0,
    fact: 'Üzüldüğümüzde güvendiğimiz biriyle konuşmak veya yürüyüş yapmak gerçek rahatlama sağlar.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🚗',
    text: 'Ailece yolculuk yaparken herkesin kendi ekranına gömülmesi neyi azaltır?',
    options: ['Aile içi sohbeti, paylaşımı ve etrafı gözlemlemeyi', 'Yol süresini', 'Yakıt tüketimini', 'Trafiği'],
    correct: 0,
    fact: 'Yolculuklar sohbet etmek ve yeni yerleri izlemek için harika fırsatlardır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🪑',
    text: 'Masa başında bilgisayar kullanırken sandalye ve ekran yüksekliği nasıl olmalıdır?',
    options: ['Ekran göz hizasında, ayaklar yere basar ve sırt dik olmalıdır', 'Yere uzanarak bakılmalıdır', 'Baş yukarı kaldırılmalıdır', 'Tek ayak üzerinde durulmalıdır'],
    correct: 0,
    fact: 'Ergonomik oturuş omurga sağlığımızı uzun yıllar korur.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🕰️',
    text: 'Ekran süresini takip eden bir sayaç kullanmak neden faydalıdır?',
    options: ['Günde kaç saat harcadığımızı görüp dengeli ayarlama yapmamızı sağlar', 'Cihazı hızlandırır', 'Oyunları kolaylaştırır', 'Şarjı uzatır'],
    correct: 0,
    fact: 'Farkındalık, sağlıklı dijital alışkanlıklar geliştirmenin ilk adımıdır.'
  },
  {
    grade: 3, topic: 'ekran', visual: '🤝',
    text: 'Arkadaşın sürekli oyun oynadığı için dışarı çıkmıyor ve derslerini aksatıyorsa ona nasıl destek olabilirsin?',
    options: ['Onu suçlamadan birlikte spor veya sohbet etmeye davet edip gerekirse öğretmenle paylaşarak', 'Onunla dalga geçerek', 'Ona yeni oyunlar önererek', 'Onu tamamen yalnız bırakarak'],
    correct: 0,
    fact: 'Arkadaşlarımıza nazikçe destek olmak ve ortak etkinlikler sunmak çok değerlidir.'
  },
  {
    grade: 3, topic: 'ekran', visual: '✨',
    text: 'Ekranı bilinçli kullanan bir 3. sınıf öğrencisinin en belirgin özelliği nedir?',
    options: ['Ödev, uyku, spor ve ekran zamanını dengeli yönetebilmesi', 'Günde 10 saat video izlemesi', 'Gece gizlice oynaması', 'Hiç kitap okumaması'],
    correct: 0,
    fact: 'Denge ve özdenetim bizi teknolojinin esiri değil yöneticisi yapar.'
  },

  // Sigara ve Zararlı Maddeler (5)
  {
    grade: 3, topic: 'sigara', visual: '🚭',
    text: 'Sigara ve tütün ürünlerinin içinde bulunan ve bağımlılık yapan madde hangisidir?',
    options: ['C Vitamini', 'Nikotin', 'Kalsiyum', 'Oksijen'],
    correct: 1,
    fact: 'Nikotin kısa sürede bağımlılık oluşturur ve bırakmayı zorlaştırır; hiç başlamamak en iyisidir.'
  },
  {
    grade: 3, topic: 'sigara', visual: '🌬️',
    text: '"Pasif içicilik" ne demektir?',
    options: ['Spor yaparken derin nefes almak', 'Sigara içmediği halde başkasının sigara dumanını solumak', 'Çok su içmek', 'Temiz havada yürümek'],
    correct: 1,
    fact: 'Sigara dumanının bulunduğu ortamda kalmak içmeyen kişilere de zarar verir.'
  },
  {
    grade: 3, topic: 'sigara', visual: '🎭',
    text: 'Filmlerde veya sosyal medyada sigaranın havalı gibi gösterilmesine nasıl yaklaşmalıyız?',
    options: ['Özenip denemeliyiz', 'Bunun gerçeği yansıtmadığını bilmeli, sağlığımızı seçmeliyiz', 'Çok havalı olduğunu düşünmeliyiz', 'Herkesin içtiğini sanmalıyız'],
    correct: 1,
    fact: 'Sigara sağlığa ve çevreye zararlıdır; gerçek güç kendi sağlığını korumaktır.'
  },
  {
    grade: 3, topic: 'sigara', visual: '✋',
    text: 'Biri "Korkak mısın, bir kez dene!" diyerek baskı yaparsa en güçlü cevap hangisidir?',
    options: ['Korkak görünmemek için denerim', '"Sağlığımı koruyorum, hayır!" deyip oradan uzaklaşırım', 'Sessiz kalıp elime alırım', 'Sadece bir nefes çekerim'],
    correct: 1,
    fact: 'Baskıya karşı "Hayır" diyebilmek gerçek cesaretin göstergesidir.'
  },
  {
    grade: 3, topic: 'sigara', visual: '💨',
    text: 'Nargile ve aromalı elektronik sigaralar normal sigaraya göre zararsız mıdır?',
    options: ['Evet, tamamen zararsızdır', 'Hayır, en az sigara kadar zararlı kimyasallar ve nikotin içerirler', 'Sadece su içerirler', 'Vitamin sağlarlar'],
    correct: 1,
    fact: 'Tüm tütün ve nikotin ürünleri sağlık için ciddi tehlike taşır.'
  },

  // Bilinçli Teknoloji (2)
  {
    grade: 3, topic: 'teknoloji', visual: '🔍',
    text: 'Bir araştırma yaparken sadece ilk çıkan reklama veya videoya güvenmeli miyiz?',
    options: ['Evet, ilk sıradaki her zaman doğrudur', 'Hayır, bilgiyi güvenilir eğitim sitelerinden ve kitaplardan kontrol etmeliyiz', 'Çok izlenmişse kesin doğrudur', 'Renkli başlığı varsa doğrudur'],
    correct: 1,
    fact: 'Doğru bilgiye ulaşmak için kaynağı incelemek ve karşılaştırma yapmak gerekir.'
  },
  {
    grade: 3, topic: 'teknoloji', visual: '🧠',
    text: 'Teknolojiyi üretici şekilde kullanmaya hangisi örnektir?',
    options: ['Saatlerce rastgele kısa video kaydırmak', 'Kodlama öğrenmek, dijital çizim yapmak veya eğitici araştırma yapmak', 'Otomatik oynayan videoları izlemek', 'Başkalarının oyununu izlemek'],
    correct: 1,
    fact: 'Sadece tüketen değil üreten kullanıcı olmak becerilerimizi geliştirir.'
  },

  // Güvenli Seçimler (2)
  {
    grade: 3, topic: 'guvenlik', visual: '🔐',
    text: 'Güçlü bir şifre nasıl olmalıdır?',
    options: ['123456 veya doğum tarihim', 'Sadece adım', 'Harf, rakam ve sembol içeren, tahmin edilmesi zor bir şifre', '1111'],
    correct: 2,
    fact: 'Tahmin edilmesi zor şifreler hesaplarımızı yabancılardan korur.'
  },
  {
    grade: 3, topic: 'guvenlik', visual: '🛡️',
    text: 'Siber zorbalıkla (internette alay etme, tehdit, dışlama) karşılaşırsan ne yapmalısın?',
    options: ['Kendimi suçlayıp susarım', 'Aynı şekilde karşılık veririm', 'Kanıtı saklayıp kişiyi engeller, aileme veya öğretmenime bildiririm', 'Hesabımı başkasına veririm'],
    correct: 2,
    fact: 'Siber zorbalık karşısında susmamalı, güvendiğimiz yetişkinlerden yardım almalıyız.'
  },

  // Bilinçli Yapay Zekâ (2)
  {
    grade: 3, topic: 'yapayzeka', visual: '🤖',
    text: 'Yapay zekâ sana kendinden çok emin bir şekilde bir bilgi verdi. Her zaman doğru mudur?',
    options: ['Evet, emin konuşuyorsa doğrudur', 'Hayır, yapay zekâ yanlış bilgiler üretebilir; güvenilir kaynaklardan kontrol etmeliyiz', 'Sadece matematikte yanılır', 'Hiç düşünmeden ödevime yazarım'],
    correct: 1,
    fact: 'Yapay zekâ yanlış bilgiyi bile doğruymuş gibi sunabilir; güvenilir kaynaklardan doğrulamalıyız.'
  },
  {
    grade: 3, topic: 'yapayzeka', visual: '🎓',
    text: 'Yapay zekâyı ders çalışırken nasıl kullanmak en doğrusudur?',
    options: ['Soruların cevabını doğrudan kopyalamak için', 'Anlamadığım bir konuyu basitçe açıklatıp kendim pratik yapmak için', 'Sınavda gizlice bakmak için', 'Arkadaşlarımın yerine ödev yapmak için'],
    correct: 1,
    fact: 'Yapay zekâ kopya aracı değil, konuyu anlamamıza yardımcı olan bir rehber olmalıdır.'
  }
];

const grade4Questions = [
  // Ekran Bağımlılığı (30)
  {
    grade: 4, topic: 'ekran', visual: '📱',
    text: 'Telefon veya oyun elinden alındığında huzursuzluk, sinirlilik ve sürekli ekranı düşünme durumu neye işaret eder?',
    options: ['Normal dinlenmeye', 'Teknoloji/ekran bağımlılığı riskine', 'Yüksek başarıya', 'Spor yapma isteğine'],
    correct: 1,
    fact: 'Yoksunluk belirtileri hissettiğimizde ekran süremizi düzenleyip büyüklerimizden destek almalıyız.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🌀',
    text: 'Kısa video akışlarında "Bir video daha" diyerek zamanın nasıl geçtiğini anlamamaya ne sebep olur?',
    options: ['Sürekli yeni ve hızlı uyaranların dikkatimizi kilitlemesi', 'Saatin bozulması', 'İnternetin yavaşlaması', 'Ekranın küçük olması'],
    correct: 0,
    fact: 'Zamanlayıcı kurmak ve belirli bir hedefle ekranı açmak kontrolü elimizde tutmamızı sağlar.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🏆',
    text: 'Oyun içi "ganimet kutusu" veya şans çarkı gibi özellikler neden tehlikeli olabilir?',
    options: ['Eğitici oldukları için', 'Şansa dayalı harcama ve kumar benzeri alışkanlıklar oluşturabildiği için', 'Bedava oldukları için', 'Hafızayı geliştirdiği için'],
    correct: 1,
    fact: 'Şansa dayalı oyun içi harcamalardan ve ödül tuzaklarından uzak durmalıyız.'
  },
  {
    grade: 4, topic: 'ekran', visual: '📅',
    text: 'Dijital detoks (ekransız gün veya saat) uygulamanın en önemli faydası nedir?',
    options: ['Cihazı bozar', 'Zihinsel dinginlik, daha iyi uyku ve gerçek ilişkileri güçlendirir', 'Arkadaşlarımızı azaltır', 'Ders notlarını düşürür'],
    correct: 1,
    fact: 'Düzenli aralar vermek teknolojiyle sağlıklı bir ilişki kurmamızı sağlar.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🌙',
    text: 'Akşamları ekranlardan yayılan mavi ışık vücudumuzdaki hangi hormonu baskılayarak uykuyu zorlaştırır?',
    options: ['Uyku düzenleyici melatonin hormonunu', 'Adrenalini', 'Büyüme vitaminini', 'Hiçbirini etkilemez'],
    correct: 0,
    fact: 'Uyumadan en az 1 saat önce ekranları kapatmak kaliteli uyku sağlar.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🎯',
    text: 'Teknoloji kullanımını kontrol altında tutmak için hangi alışkanlık en etkilidir?',
    options: ['Sınırsız internet kullanmak', 'Günlük ekran süresi hedefi belirleyip takip etmek', 'Uyumadan önce oyun açmak', 'Tüm bildirimleri açık tutmak'],
    correct: 1,
    fact: 'Kendi sınırlarımızı koyabilmek güçlü bir özdenetim becerisidir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '😰',
    text: '"FOMO" (gelişmeleri kaçırma korkusu) yüzünden sürekli telefona bakmak neye yol açar?',
    options: ['Sürekli kaygı, dikkat dağınıklığı ve yorgunluğa', 'Daha huzurlu bir zihne', 'Daha hızlı okumaya', 'Uykunun uzamasına'],
    correct: 0,
    fact: 'Her bildirime anında bakmak zorunda değiliz; gerçek anın tadını çıkarmak daha değerlidir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🥗',
    text: 'Ekran başında otururken farkında olmadan fazla abur cubur yemek hangi soruna yol açabilir?',
    options: ['Hareketsizlik ve sağlıksız kilo artışı riskine', 'Kas gelişimine', 'Gözlerin keskinleşmesine', 'Daha iyi uykuya'],
    correct: 0,
    fact: 'Ekran başında atıştırmak yerine düzenli öğünlerde ekransız beslenmek sağlığımızı korur.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🤝',
    text: 'Arkadaşlarınla kafede veya parkta buluştuğunda herkes telefonuna bakıyorsa ne önerebilirsin?',
    options: ['"Telefonları ortada toplayıp yüz yüze sohbet edelim veya oyun oynayalım"', 'Herkes birbirine mesaj atsın', 'Sesini açıp video izleyelim', 'Eve dönelim'],
    correct: 0,
    fact: 'Yüz yüze iletişim ve ortak paylaşımlar gerçek dostlukları besler.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🔇',
    text: 'Gereksiz uygulama bildirimlerini kapatmak ekran bağımlılığını azaltmaya nasıl yardımcı olur?',
    options: ['Telefonu hızlandırır', 'Dikkatimizi sürekli ekrana çeken tetikleyicileri azaltır', 'Ekranı büyütür', 'İnterneti keser'],
    correct: 1,
    fact: 'Kontrolü algoritmalara değil kendi kararlarımıza bırakmak için bildirimleri sadeleştirmeliyiz.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🎭',
    text: 'Sosyal medyada herkesin hayatının kusursuz görünmesi neden yanıltıcıdır?',
    options: ['İnsanlar genellikle sadece en güzel anlarını ve filtreli hallerini paylaşır', 'Herkes gerçekten hiç üzülmez', 'Kameralar gerçeği her zaman tam gösterir', 'Kimse sorun yaşamaz'],
    correct: 0,
    fact: 'Ekranlarda gördüklerimizle kendimizi kıyaslamamalı, gerçekçi bakış açısını korumalıyız.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🧭',
    text: 'Ekran süreni azaltmak istediğinde hangi adım en gerçekçidir?',
    options: ['İlk günden her şeyi kırıp atmak', 'Gereksiz uygulamaları kaldırıp her gün düzenli ekransız spor/hobi saati eklemek', 'Sadece gece oynamak', 'Saati gizlemek'],
    correct: 1,
    fact: 'Küçük ama kararlı adımlarla ekransız yaşam alanlarını genişletmek kalıcı değişim sağlar.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🧠',
    text: 'Beynimizin hızlı video akışlarına alışması uzun bir kitabı okurken neden zorlanmamıza yol açar?',
    options: ['Sabır ve derin odaklanma becerimiz zayıfladığı için', 'Kitapların sayfası ağır olduğu için', 'Yazılar küçüldüğü için', 'Hiç zorlanmayız'],
    correct: 0,
    fact: 'Her gün kitap okumak derin düşünme ve uzun süre odaklanma kaslarımızı güçlendirir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '⏳',
    text: 'Bir uygulama "Sadece 10 dakika bakayım" demene rağmen 1 saatini alıyorsa ne fark etmelisin?',
    options: ['Algoritmaların dikkatini tutacak içerikler sıraladığını ve zamanlayıcı kullanman gerektiğini', 'Saatin bozuk olduğunu', 'Daha hızlı kaydırman gerektiğini', 'İnternetin çok iyi olduğunu'],
    correct: 0,
    fact: 'Öneri algoritmalarının nasıl çalıştığını bilmek dijital özgürlüğümüzü korur.'
  },
  {
    grade: 4, topic: 'ekran', visual: '😴',
    text: 'Yetersiz uykuyla okula giden ve gece ekran kullanan bir öğrencide hangisi görülebilir?',
    options: ['Unutkanlık, dikkat dağınıklığı ve ders başarısında düşüş', 'Daha güçlü hafıza', 'Yüksek enerji', 'Daha iyi görme'],
    correct: 0,
    fact: 'Öğrendiklerimiz uyku sırasında beyne yerleşir; gece ekranı öğrenmeyi doğrudan etkiler.'
  },
  {
    grade: 4, topic: 'ekran', visual: '💬',
    text: 'Ailenle bir konu konuşurken telefonun sesini açıp mesajlara bakmak neye zarar verir?',
    options: ['İletişim kalitesine ve karşımızdaki kişiye duyduğumuz saygıya', 'Telefonun ekranına', 'İnternet hızına', 'Hiçbir şeye'],
    correct: 0,
    fact: 'Telefonu bir kenara koyup karşımızdakini dinlemek sağlıklı ilişkilerin temelidir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🏋️',
    text: 'Günlük yaşamda hareketsiz ekran süresini azaltmak için hangi kural faydalıdır?',
    options: ['Ekran başında geçen her 30 dakikada en az 5 dakika fiziksel hareket molası vermek', 'Günde 1 kez kalkmak', 'Koltuktan hiç kalkmamak', 'Yatarak oynamak'],
    correct: 0,
    fact: 'Düzenli hareket molaları kas, eklem ve kalp sağlığımızı korur.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🎮',
    text: 'Çevrimiçi oyunlarda "takımı yarıda bırakamam" diyerek yemek, uyku ve dersleri ertelemek neyi gösterir?',
    options: ['Oyun önceliğinin gerçek hayat sorumluluklarının önüne geçtiğini', 'Çok iyi bir takım oyuncusu olduğunu', 'Zamanın durduğunu', 'Normal bir durum olduğunu'],
    correct: 0,
    fact: 'Gerçek hayat sorumluluklarımız her zaman sanal oyunlardan önce gelir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '👁️',
    text: 'Uzun süreli ekran kullanımına bağlı gelişen göz yorgunluğu belirtileri hangileridir?',
    options: ['Göz yanması, kızarıklık, baş ağrısı ve odaklanamama', 'Daha net görme', 'Kulak kaşınması', 'Diş ağrısı'],
    correct: 0,
    fact: 'Bu belirtileri gördüğümüzde ekranı hemen kapatıp gözlerimizi dinlendirmeliyiz.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🏡',
    text: '"Evde ekransız bölgeler" (örneğin yemek masası ve yatak odası) belirlemek ne sağlar?',
    options: ['Aile içi iletişimi ve sağlıklı uyku düzenini korur', 'Evi daraltır', 'İnterneti bozar', 'Dersleri zorlaştırır'],
    correct: 0,
    fact: 'Mekân sınırı koymak ekran bağımlılığıyla mücadelede çok etkili bir yöntemdir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🎨',
    text: 'Sadece başkalarının videolarını izlemek yerine kendin gerçek hayatta bir etkinlik üretmenin farkı nedir?',
    options: ['Aktif öğrenme, özgüven ve gerçek beceri kazandırır', 'Daha sıkıcıdır', 'Zamanı boşa harcar', 'Hiç farkı yoktur'],
    correct: 0,
    fact: 'Üreten ve deneyimleyen birey pasif izleyiciden çok daha hızlı gelişir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '📈',
    text: 'Her geçen hafta aynı oyunu daha uzun süre oynamak istemek neyin erken işaretidir?',
    options: ['Tolerans gelişiminin ve bağımlılık riskinin', 'Oyunun kısaldığının', 'Gözlerin alıştığının', 'Derslerin kolaylaştığının'],
    correct: 0,
    fact: 'Süre giderek artıyorsa durup mola vermek ve günlük sınırı yeniden düzenlemek gerekir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🌞',
    text: 'Gündüz doğal güneş ışığı almak ve açık alanda vakit geçirmek ekran yorgunluğunu nasıl etkiler?',
    options: ['Biyolojik saati düzenler, gözleri ve ruh halini iyileştirir', 'Zarar verir', 'Uykuyu bozar', 'Hiç etkilemez'],
    correct: 0,
    fact: 'Açık hava ve gün ışığı çocukların göz ve ruh sağlığı için koruyucudur.'
  },
  {
    grade: 4, topic: 'ekran', visual: '📵',
    text: 'Sınav veya önemli bir ödev haftasında ekran kullanımını nasıl yönetmelisin?',
    options: ['Eğlence amaçlı ekran süresini azaltıp odaklanmayı koruyacak şekilde planlayarak', 'Stres atmak için sabaha kadar oyun oynayarak', 'Tüm dersleri bırakarak', 'Ekran süresini ikiye katlayarak'],
    correct: 0,
    fact: 'Zaman yönetimi becerisi yoğun dönemlerde başarıyı ve huzuru getirir.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🎧',
    text: 'Sosyal medyada veya oyunlarda gelen beğeni sayılarına göre kendini değerlendirmek neden sakıncalıdır?',
    options: ['Özdeğerimizi gerçek kişiliğimiz yerine sanal sayılara bağladığı için', 'İnterneti yavaşlattığı için', 'Çok güvenli olduğu için', 'Notları yükselttiği için'],
    correct: 0,
    fact: 'Değerimiz beğeni sayılarıyla değil karakterimiz, emeğimiz ve sevgimizle ölçülür.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🛎️',
    text: 'Telefon yanında yokken sanki bildirim gelmiş veya titremiş gibi hissetmek neyle ilgilidir?',
    options: ['Aşırı ekran ve telefon kontrol alışkanlığıyla', 'Telefonun bozulmasıyla', 'Çok uyumakla', 'Spor yapmakla'],
    correct: 0,
    fact: 'Sürekli tetikte olmak zihni yorar; cihazı belirli saatlerde uzaklaştırmak rahatlatır.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🚲',
    text: 'Ekrandan hayata geçmenin en güzel örneklerinden biri hangisidir?',
    options: ['Videoda gördüğün bir sporu veya deneyi büyüklerinle gerçek hayatta uygulamak', 'Videoyu 10 kez tekrar izlemek', 'Ekrana yeni duvar kağıdı koymak', 'Yorumları sabaha kadar okumak'],
    correct: 0,
    fact: 'Teknolojiyi gerçek hayatı zenginleştirmek için bir basamak olarak kullanmalıyız.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🛏️',
    text: 'Gece alarm için telefon yerine klasik bir çalar saat kullanmak ne kazandırır?',
    options: ['Telefonu yatak odasının dışında bırakabilmemizi ve rahat uyumamızı', 'Daha geç kalkmamızı', 'Saati karıştırmamızı', 'Hiçbir şey'],
    correct: 0,
    fact: 'Basit alışkanlık değişiklikleri ekran bağımlılığını önlemede büyük fark yaratır.'
  },
  {
    grade: 4, topic: 'ekran', visual: '📝',
    text: 'Haftalık dijital kullanım günlüğü tutmak ne işe yarar?',
    options: ['Hangi uygulamalarda çok zaman kaybettiğimizi görüp bilinçli azaltma yapmamızı', 'Defteri doldurmamızı', 'Oyun puanı kazanmamızı', 'İnterneti hızlandırmamızı'],
    correct: 0,
    fact: 'Ölçebildiğimiz alışkanlıkları yönetmek çok daha kolaydır.'
  },
  {
    grade: 4, topic: 'ekran', visual: '🌟',
    text: 'Teknolojiyle sağlıklı bir yaşam kurmanın altın kuralı nedir?',
    options: ['Teknolojiyi amaçlarımız için ölçülü kullanmak, hayatın merkezine gerçek insanları ve sağlığımızı koymak', 'Her boş anı ekrana bakarak doldurmak', 'Teknolojiyi tamamen reddetmek', 'Gece gündüz çevrimiçi olmak'],
    correct: 0,
    fact: 'Ekrandan hayata adım atmak dengeli, özgür ve sağlıklı bir yaşamın anahtarıdır.'
  },

  // Sigara ve Zararlı Maddeler (5)
  {
    grade: 4, topic: 'sigara', visual: '🚭',
    text: 'Tütün ürünleri ve elektronik sigaralar neden özellikle genç beyinler için daha tehlikelidir?',
    options: ['Gelişmekte olan beyinde bağımlılığı çok daha hızlı oluşturduğu için', 'Sadece tatları kötü olduğu için', 'Dişleri büyüttüğü için', 'Hiçbir farkı yoktur'],
    correct: 0,
    fact: 'Gelişme çağında zararlı maddelere maruz kalmak öğrenme ve dikkat üzerinde kalıcı etkiler bırakabilir.'
  },
  {
    grade: 4, topic: 'sigara', visual: '💬',
    text: '"Sadece stres atmak için bir tane dene" diyen birine nasıl karşılık vermelisin?',
    options: ['Stres için iyi gelebilir deyip denerim', 'Stresle baş etmenin spor, nefes egzersizi ve konuşmak gibi sağlıklı yolları olduğunu söyler, reddederim', 'Kimse görmezse denerim', 'Utanıp kabul ederim'],
    correct: 1,
    fact: 'Zararlı maddeler stresi çözmez, aksine yeni sorunlar ve bağımlılık getirir.'
  },
  {
    grade: 4, topic: 'sigara', visual: '💨',
    text: '"Elektronik sigara sadece su buharıdır" iddiası neden yanlıştır?',
    options: ['İçinde nikotin, ağır metaller ve akciğerlere zarar veren kimyasal aerosoller bulunur', 'Sadece meyve suyu vardır', 'Havayı temizler', 'Doktorlar önerir'],
    correct: 0,
    fact: 'Elektronik sigara dumanı masum bir buhar değildir; solunum yollarına ciddi zarar verir.'
  },
  {
    grade: 4, topic: 'sigara', visual: '🧪',
    text: 'Okul çevresinde veya internette içeriği belirsiz "odak artırıcı" ya da "enerji verici" ürünler teklif edilirse ne yapmalısın?',
    options: ['Merak edip denerim', 'Kesinlikle reddeder, durumu okul yönetimine veya aileme bildiririm', 'Ucuzsa alırım', 'Arkadaşıma tavsiye ederim'],
    correct: 1,
    fact: 'Doktor ve ebeveyn kontrolü dışındaki hiçbir madde veya takviye kullanılmaz.'
  },
  {
    grade: 4, topic: 'sigara', visual: '💚',
    text: 'Bağımlılıkla mücadelede en güçlü koruyucu davranış hangisidir?',
    options: ['Riskli ortamlardan uzak durmak, "Hayır" diyebilmek ve yardım istemekten çekinmemek', 'Sorunları tek başına saklamak', 'Merak ettiğin her şeyi denemek', 'Kuralları önemsememek'],
    correct: 0,
    fact: 'Bilinçli kararlar almak ve gerektiğinde destek istemek sağlıklı bir geleceğin temelidir.'
  },

  // Bilinçli Teknoloji (2)
  {
    grade: 4, topic: 'teknoloji', visual: '🌐',
    text: 'Bir internet bilgisinin doğru olup olmadığını nasıl anlarsın?',
    options: ['İlk gördüğüme inanırım', 'Kaynağı inceler ve birden fazla güvenilir kaynakla karşılaştırırım', 'Çok beğeni almışsa doğrudur', 'Arkadaşım paylaştıysa kesin doğrudur'],
    correct: 1,
    fact: 'Bilgi okuryazarlığı, gördüğümüz her haberi sorgulayıp doğrulamayı gerektirir.'
  },
  {
    grade: 4, topic: 'teknoloji', visual: '👣',
    text: '"Dijital ayak izi" ne demektir?',
    options: ['Ayakkabı numaramız', 'İnternette yaptığımız paylaşımlar, yorumlar ve aramaların bıraktığı kalıcı izler', 'Bilgisayarın ağırlığı', 'Ekran parlaklığı'],
    correct: 1,
    fact: 'İnternette paylaştığımız her şey kalıcı olabilir; bu yüzden düşünceli paylaşım yapmalıyız.'
  },

  // Güvenli Seçimler (2)
  {
    grade: 4, topic: 'guvenlik', visual: '🔐',
    text: 'Bir oyun veya internet sitesi senden mevcut şifreni istedi. Ne yapmalısın?',
    options: ['Hemen paylaşırım', 'Şifremi asla paylaşmam, yetişkine danışırım', 'Arkadaşımın şifresini veririm', 'Sadece e-posta şifremi yazarım'],
    correct: 1,
    fact: 'Hiçbir güvenilir kurum veya oyun yetkilisi senden şifreni istemez.'
  },
  {
    grade: 4, topic: 'guvenlik', visual: '📧',
    text: 'Tanımadığın bir adresten "Hesabın kapanacak, hemen tıkla!" mesajı gelirse bu nedir?',
    options: ['Resmî uyarı', 'Oltalama (phishing) dolandırıcılığı girişimi', 'Ücretsiz hediye', 'Sistem güncellemesi'],
    correct: 1,
    fact: 'Acele ettiren ve korku yaratan mesajlardaki bağlantılara tıklamadan önce doğruluğunu kontrol etmeliyiz.'
  },

  // Bilinçli Yapay Zekâ (2)
  {
    grade: 4, topic: 'yapayzeka', visual: '🤖',
    text: '"Deepfake" (sahte yüz ve ses) teknolojisi neden dikkatli olmamızı gerektirir?',
    options: ['İnternette gördüğümüz her video ve ses kaydı gerçek olmayabileceği için', 'Videoları sadece siyah-beyaz yaptığı için', 'Sadece çizgi filmlerde kullanıldığı için', 'Gözlüğü bozduğu için'],
    correct: 0,
    fact: 'Gerçekmiş gibi görünen sahte videolar yayılabilir; kaynağı her zaman doğrulamalıyız.'
  },
  {
    grade: 4, topic: 'yapayzeka', visual: '🚀',
    text: 'Gelecekte yapay zekâ çağında en değerli beceri hangisi olacaktır?',
    options: ['Her şeye sorgulamadan inanmak', 'Eleştirel düşünme, problem çözme, empati ve dijital okuryazarlık', 'Sadece ekran kaydırmak', 'Teknolojiyi tamamen yasaklamak'],
    correct: 1,
    fact: 'Teknolojiyi bilinçli yöneten, sorgulayan ve değerlerine sahip çıkan bireyler geleceği şekillendirir.'
  }
];

const seedQuestionsByGrade = {
  1: grade1Questions,
  2: grade2Questions,
  3: grade3Questions,
  4: grade4Questions
};
