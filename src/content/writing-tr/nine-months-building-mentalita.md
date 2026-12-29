---
title: "Mentalita’yla dokuz ay"
date: "2026-12-24T16:52:14+03:00"
category: Yazılım
order: 2
contents:
  - { label: "Randevular", heading: "Bir seansın peşinden" }
  - { label: "Baştan başlamak", heading: "Baştan başlamak" }
  - { label: "Formları denemek", heading: "Boş bıraktığım alanlar" }
  - { label: "Form tasarlamak", heading: "Bir alan ne zaman oraya ait?" }
  - { label: "Danışan geçmişi", heading: "Kaldığın yeri kaybetmemek" }
  - { label: "Geriye bakınca", heading: "Bugün olsa neyi farklı yapardım" }
---

Mentalita’yı geliştirmekle dokuz ay geçirdim. Formlara koymadığım alanları hala düşünüyorum.

Mentalita, psikologlar için bir klinik yönetim uygulaması. React bileşenleri, veritabanı ve uygulamanın yayına alınması üzerinde çalıştım. Hem formları hem de arkalarındaki tabloları yapınca aynı bilgiye iki farklı yerden bakabiliyordum.

Veritabanının neleri saklayabileceğini biliyordum. Peki birinin ilk ekranda bunun ne kadarını görmesi gerekiyordu?

## Bir seansın peşinden

Temel şeylerle başladım. Kayıt oluşturabiliyor, bulabiliyor, değiştirebiliyor ve silebiliyordum. Sonra tek bir randevuyu uygulamanın içinde baştan sona takip etmeyi denedim.

Aynı randevu takvimde, danışanın geçmişinde ve sonunda bir ödemenin yanında karşına çıkıyor. Takvimde ne zaman başladığını bilmek istiyorum. Ödeme ekranında ise hangi seansa baktığımı.

Microsoft 365’le eşitlenebilen bir takvim, bir danışan paneli ve bir ödeme detayı ekranı yaptım. Bu ekranları tasarlamak, aynı hikayenin hangi parçasını nerede göstereceğime karar vermek demekti.

<figure class="shot shot--framed">

![Mentalita’nın kurgusal randevularla dolu randevu takvimi.](../../assets/projects/mentalita/appointment-calendar.png)

<figcaption>Mentalita’nın randevu takvimi, örnek verilerle.</figcaption>
</figure>

## Baştan başlamak

İlk zamanlar doğru kütüphaneyi seçersem tasarım kararlarının çoğu kendiliğinden hallolur sanıyordum.

İlk birkaç ayım React Admin’i işime uydurmaya çalışmakla geçti. Hızlı başlamamı sağladı ama bir ekranın nasıl çalıştığını değiştirmek istediğimde sürekli bir sınıra takılıyordum. Sonunda GitHub’dan bir admin şablonu indirip baştan başladım. Bu sefer bileşenleri kendim değiştirebiliyordum.

HTML ve CSS’te rahattım. Bir React bileşenini nasıl kuracağımı biliyordum. Bir isteğin formdan çıkıp backend üzerinden veritabanına nasıl gideceğini çözmek daha zordu. Bol bol YouTube videosu izledim, başkalarının kodunu okudum, kütüphaneler denedim.

TypeScript, PostgreSQL ve Prisma kullandım. Doğrulama için Zod’u, giriş için Better Auth’u seçtim. Farklı çözümleri araştırırken ve kod yazarken yapay zekadan da yararlandım. Hangi önerinin uygulamayı kullanan kişi için mantıklı olduğuna karar vermek ise başlı başına bir tasarım işiydi.

Bazen günlerce kütüphane karşılaştırıyordum. Pazartesi verdiğim bir kararın altı ay sonra hala ayağıma dolanmasından korkuyordum.

> “Bir bileşeni seçmeye, onu baştan yazmaktan daha uzun süre harcayabiliyordum.”

Araştırmayı hala seviyorum. Ama artık önce uygulamada gerçekten yapılacak bir iş seçip onu çalışır hale getirmeye uğraşıyorum. Kütüphanenin nerede ayağıma dolanacağını özellik listesine bakmaktan çok daha çabuk anlıyorum.

## Boş bıraktığım alanlar

Kurgusal kayıtlar üretmek için Faker.js kullandım. Böylece dolu bir takvimim ve panelin yoğun bir günde nasıl göründüğünü anlamaya yetecek kadar kaydım oldu.

Bir de işin tersi vardı. Biri sadece mecbur olduğu alanları doldurursa ne olur?

<figure class="shot">

![Mentalita’nın kurgusal kayıtlar ve rakamlarla dolu klinik paneli.](../../assets/projects/mentalita/cover.jpg)

<figcaption>Mentalita’nın paneli, kurgusal kayıtlar ve rakamlarla.</figcaption>
</figure>

Kendi formlarımı denerken elim bütün alanları doldurmaya gidiyordu. Telefon numarası için hangi biçimi istediğimi biliyordum. Hangi kutuları atlayabileceğimi de. Formları bu kadar iyi bilince ne yapacağımı tahmin etmek zor değildi.

Basit bir soruya cevap bulmak için uçtan uca testler yazmaya başladım: Yalnızca gerekenleri doldurup kaydı oluşturabiliyor, sonra da yeniden bulabiliyor muydum?

## Bir alan ne zaman oraya ait?

Dönüp dolaşıp aynı soruya geliyordum. Klavyenin başındaki kişiden ne kadarını istemeliydim?

Yeni ödeme formunda bir açılır liste düşün. “Ödendi”, “İptal edildi” ve “İade edildi” dahil bütün durumları gösteriyor. Üçü de veritabanında mantıklı. O ekranda ise biri beni durdurdu.

> “Daha kaydetmediğim bir ödemeyi neden iade edeyim?”

Önce ödemeyi kaydederdim. İade gerekirse o seçeneği ödeme kaydında arardım.

<figure class="shot shot--framed">

![Mentalita’da kurgusal verilerle bir ödeme detayı paneli.](../../assets/projects/mentalita/payment-details.png)

<figcaption>Ödeme detayı ekranı, örnek verilerle.</figcaption>
</figure>

Aynı fikri yeni danışan formunda da kullandım. Gerekli alanlar hemen görünüyordu. Geri kalanını, lazım olunca açılan bir bölüme koydum. Bir alan işe yarayabilir ama bu, ilk gördüğün şey olması gerektiği anlamına gelmez.

## Kaldığın yeri kaybetmemek

Aynı sorunun bir başka hali de bir şey ararken çıkıyor. Geçmiş bir randevunun tek bir ayrıntısına bakmak için danışan listesinde gezindiğini düşün.

Kaydı açmak seni yeni bir sayfaya götürüyorsa listeye geri dönmenin yolunu bulman gerekir. Bir tarihe göz atmak için epey uzun bir yolculuk.

Mentalita’da danışanın geçmişini yan panele koydum. Randevulara, ödemelere ya da testlere bakarken liste gözünün önünde kalıyor.

Aynı panelin hem tek bir tarihe bakan hem de bütün geçmişi okumak isteyen kişiye yetmesi hoşuma gidiyor.

## Bugün olsa neyi farklı yapardım

Keşke not tutsaymışım. Formlar hala gözümün önünde ama hangi kararı ne zaman verdiğimi, o sırada neyi dert ettiğimi parça parça hatırlıyorum. Bugün olsa bunların bir kısmını daha uygulamayı yaparken not ederdim.

Mükemmel kütüphaneyi seçmeye daha az, çalışan ilk ekranı kullanan birini izlemeye daha çok zaman ayırırdım.

Boş bir formla başlar, onu ilk kez kullanan birinin yanına oturur ve hangi alanda durakladığına bakardım.
