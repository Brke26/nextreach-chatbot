# NextReach Chatbot MVP

## Proje Hakkında

Bu proje, NextReach için geliştirilen konuşma tabanlı bir lead toplama çözümüdür.

PRD'de belirtilen problem, geleneksel "Contact Sales" formunun düşük dönüşüm oranına sahip olması ve satış ekibinin eksik veya alakasız talepler almasıydı. Bu nedenle ziyaretçiyi soğuk bir form yerine konuşma akışıyla karşılayan ve satış ekibinin değerlendirebileceği nitelikli bilgiler toplayan bir chatbot geliştirdim.

Proje ayrıca satış ekibinin gün içerisinde gelen talepleri görüntüleyebileceği basit bir admin ekranı da içermektedir.

---

# Kullanılan Teknolojiler

## Next.js

Frontend geliştirme için Next.js kullandım.

Tercih sebeplerim:

* Hızlı geliştirme imkanı sunması
* Tek proje içerisinde hem kullanıcı arayüzü hem de ileride API katmanı geliştirmeye uygun olması

## Tailwind CSS

Arayüz geliştirme sürecini hızlandırdığı ve responsive tasarım oluşturmayı kolaylaştırdığı için tercih edildi.

## Local Storage

Bu proje 6 saatlik zaman sınırı içerisinde geliştirildiği için verileri tarayıcı üzerinde Local Storage içerisinde tuttum.

Gerçek bir üretim ortamında PostgreSQL kullanmayı tercih ederdim.

---

# Nasıl Çalıştırılır?

## Gereksinimler

* Node.js
* npm

## Kurulum

```bash
npm install
```

## Çalıştırma

```bash
npm run dev
```

Uygulama:

```text
http://localhost:3000
```

adresinde çalışacaktır.

Admin ekranı:

```text
http://localhost:3000/admin
```

adresinden görüntülenebilir.

---

# Canlı Ortam

Proje Vercel üzerinde deploy edilmiştir.

---

# Chatbot Akışını Nasıl Tasarladım?

PRD'de chatbotun hangi soruları soracağı belirtilmemişti.

Bu nedenle satış ekibinin bir ziyaretçiyi değerlendirebilmesi için gerekli minimum bilgileri toplamaya odaklandım.

Sorular:

1. Ad Soyad
2. Şirket
3. E-posta
4. İletişim nedeni
5. Ekip büyüklüğü
6. Aciliyet durumu

Bu bilgilerin satış ekibinin şu sorularına cevap verebildiğini düşündüm:

* Kim ulaştı?
* Hangi şirketten ulaştı?
* Nasıl geri dönüş yapılabilir?
* Neden ulaştı?
* Potansiyel müşteri büyüklüğü nedir?
* Ne kadar hızlı aksiyon alınmalı?

Chatbot son sorunun ardından görüşmeyi tamamlar ve talebi kaydeder.

---

# Chatbot'un Tonunu Nasıl Belirledim?

PRD'de chatbotun karakteri belirtilmemişti.

NextReach'in B2B SaaS şirketi olması nedeniyle:

* Profesyonel
* Yardımcı
* Kısa ve net
* Satış baskısı yaratmayan

bir ton tercih ettim.

Amaç kullanıcıyı sorguya çekmek değil, konuşuyormuş hissi oluşturmaktı.

---

# İyi Lead ve Kötü Lead Ayrımını Nasıl Yaptım?

Satış ekibinin gelen talepleri önceliklendirebilmesi için basit bir lead scoring sistemi geliştirdim.

Chatbot görüşmesi tamamlandıktan sonra çalışan kural tabanlı bir puanlama sistemi bulunmaktadır.

Kullanıcının verdiği bilgiler aşağıdaki alanlarda toplanmaktadır:

```js
{
  name,
  company,
  email,
  reason,
  teamSize,
  urgency
}
```

Görüşme tamamlandıktan sonra `calculateLeadScore()` fonksiyonu çalışır ve kullanıcı tarafından verilen bilgileri değerlendirerek bir skor üretir.

Öncelikle temel bilgilerin sağlanıp sağlanmadığı kontrol edilir:

```js
if (lead.name?.length > 1) score += 10;
if (lead.company?.length > 1) score += 20;
if (lead.email?.includes("@")) score += 20;
if (lead.reason?.length > 10) score += 20;
```

Buradaki amaç kullanıcının gerçekten ulaşılabilir ve değerlendirilebilir bir lead olup olmadığını anlamaktır.

Daha sonra kullanıcının talep açıklaması, aciliyet bilgisi ve ekip büyüklüğü birlikte değerlendirilir:

```js
const text = `${lead.reason} ${lead.urgency} ${lead.teamSize}`.toLowerCase();
```

Bu metin içerisinde satın alma niyeti veya aciliyet belirten ifadeler aranır:

```js
if (text.includes("demo")) score += 10;
if (text.includes("price") || text.includes("fiyat")) score += 5;
if (text.includes("today") || text.includes("bugün") || text.includes("acil")) score += 15;
if (text.includes("10") || text.includes("20") || text.includes("50") || text.includes("100")) score += 10;
```

Örneğin:

* Kullanıcı demo talep ediyorsa ek puan alır.
* Fiyat görüşmek istiyorsa ek puan alır.
* Acil dönüş beklediğini belirtirse ek puan alır.
* Büyük ekip yapısına sahipse ek puan alır.

Toplam puan hesaplandıktan sonra lead aşağıdaki kategorilerden birine atanır:

```js
if (score >= 75) return "Hot";
if (score >= 45) return "Warm";
return "Cold";
```

### Hot Lead

75 ve üzeri puan alan kullanıcılardır.

Genellikle:

* Şirket bilgisini paylaşmış
* Geçerli e-posta adresi vermiş
* Talebini detaylı açıklamış
* Demo veya fiyat görüşmek istediğini belirtmiş
* Büyük ekip yapısına sahip
* Acil geri dönüş bekleyen

kullanıcılar bu gruba girer.

Örnek:

* Şirket: THY
* Ekip büyüklüğü: 50 kişi
* Talep: Demo ve fiyat görüşmesi
* Aciliyet: Bugün

### Warm Lead

45 ile 74 puan arasında kalan kullanıcılardır.

Genellikle:

* Temel bilgilerini paylaşmış
* Ürün hakkında bilgi almak istiyor
* Orta büyüklükte bir ekipten geliyor
* Acil bir ihtiyacı bulunmuyor

Örnek:

* Şirket: ABC Teknoloji
* Ekip büyüklüğü: 8 kişi
* Talep: Ürün hakkında bilgi almak istiyorum
* Aciliyet: Önümüzdeki hafta

### Cold Lead

45 puanın altında kalan kullanıcılardır.

Genellikle:

* Eksik bilgi paylaşan
* Talebini yeterince açıklamayan
* Küçük ekiplerden gelen
* Satın alma niyeti net olmayan

kullanıcılardır.

Örnek:

* Şirket bilgisi yok
* Talep: Sadece bilgi almak istiyorum
* Ekip büyüklüğü: 1-2 kişi
* Aciliyet: Bu ay

Bu yaklaşımın amacı mükemmel bir satış tahmini yapmak değil, satış ekibinin gelen talepleri hızlı şekilde önceliklendirmesine yardımcı olmaktır.

---

# Admin View Tasarım Kararlarım

PRD'de admin ekranının nasıl görünmesi gerektiği belirtilmemişti.

Bu nedenle satış ekibinin günlük iş akışını kolaylaştıracak bilgiler göstermeyi tercih ettim.

Admin ekranında:

* Toplam lead sayısı
* Hot lead sayısı
* Warm lead sayısı
* Cold lead sayısı
* İsim
* Şirket
* E-posta
* Talep nedeni
* Ekip büyüklüğü
* Aciliyet
* Oluşturulma zamanı

gösterilmektedir.

Amaç mümkün olan en az tıklama ile tüm taleplerin görüntülenebilmesidir.

---

# Spam ve Kötü Niyetli Kullanım İçin Ne Yapardım?

Zaman kısıtı nedeniyle kapsamlı spam koruması eklemedim.

Daha fazla zamanım olsaydı:

* CAPTCHA
* E-posta doğrulama
* IP bazlı kısıtlama
* Bot tespiti

eklerdim.

---

# Kullanıcı Cevap Vermek İstemezse Ne Olur?

Bu MVP sürümünde chatbot belirli soruların cevaplanmasını beklemektedir.

Gerçek bir ürün geliştirilirken:

* Soruyu atlama seçeneği
* "Bilmiyorum" seçeneği
* İnsan temsilciye yönlendirme

gibi alternatifler eklerdim.

---

# 6 Saatte Yapamadıklarım

Projenin amacı çalışan bir MVP üretmek olduğu için önceliği temel işlevlere verdim.

Zaman olsaydı aşağıdaki geliştirmeleri yapardım:

* PostgreSQL entegrasyonu
* Kullanıcı giriş sistemi
* Gerçek zamanlı admin paneli
* Yapay zeka destekli sohbet akışı
* E-posta bildirimleri
* Spam koruması
* Gelişmiş lead scoring sistemi
* Analitik ve raporlama ekranları

---

# PRD'de Muğlak Bırakılan Kısımları Nasıl Yorumladım?

PRD'de özellikle bazı kararlar geliştiriciye bırakılmıştı.

Benim yorumlarım:

* Chatbot mümkün olduğunca kısa bir görüşme yapmalı.
* Satış ekibinin ihtiyacı olan minimum veri toplanmalı.
* Kullanıcı uzun formlar doldurmaya zorlanmamalı.
* Admin ekranı raporlama aracından çok operasyon ekranı gibi davranmalı.
* Lead scoring mekanizması satış ekibinin önceliklendirme yapmasını kolaylaştırmalı.

Bu nedenle çözümü basit, anlaşılır ve hızlı kullanılabilir bir MVP olarak tasarladım.

---

# Toplam Geliştirme Süresi

Yaklaşık 4-5 saat.
