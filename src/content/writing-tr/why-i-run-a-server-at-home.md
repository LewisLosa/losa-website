---
title: "Neden evde sunucu çalıştırıyorum?"
date: "2026-12-24T18:23:37+03:00"
category: Altyapı
order: 1
contents:
  - { label: "Mini PC", heading: "Kendime ait küçük bir bilgisayar" }
  - { label: "Proxmox ve LXC", heading: "Proxmox’la başlamak" }
  - { label: "NixOS’u öğrenmek", heading: "Bir yıl boyunca NixOS’a dönüp durmak" }
  - { label: "Repoyu baştan yazmak", heading: "Baştan başlamak. Yine." }
  - { label: "Modül seçmek", heading: "Ne nereye gidiyor?" }
  - { label: "Thinky’de neler var", heading: "Thinky’de neler var?" }
  - { label: "Alan adı", heading: "eyups.party nereden çıktı?" }
  - { label: "İşteki boş disk", heading: "İşteki boş disk" }
  - { label: "Yedekler", heading: "Ya bir fotoğrafı kaybedersem?" }
  - { label: "Neden devam ediyorum", heading: "Neden devam ediyorum" }
  - { label: "Notlar", heading: "Notlar" }
---

İlk sunucumu açtığımda arkadaşlarıyla Minecraft oynamaya çalışan bir çocuktum. Oyunu açabilmek bile başlı başına bir projeydi.

Bilgisayarımda ekran kartı sürücüsü olmadığı için Minecraft açılmıyordu. Windows kurmayı biliyordum ama o sürücünün nasıl kurulacağı hakkında hiçbir fikrim yoktu. Hatırladığım kadarıyla o işi benim yerime Windows 8.1 halletti.

Oyunu hemen indirdim. Günlerce bilgisayarın başından neredeyse hiç kalkmadım. Sonra Skype’ta birkaç kişiyle tanıştım. Bir anda en çok merak ettiğim şey, dünyama başka birini alınca ne olacağıydı.

Hamachi’yle sanal bir ağ kurduk.[^1] Sunucu benim bilgisayarımda çalışıyordu, arkadaşlarım bağlanıyordu, oynuyorduk. Onu açık tutmamın tek sebebi buydu.

> “İlk sunucumun seyircisi çok azdı.
> Hepsini tanıyordum.”

## Kendime ait küçük bir bilgisayar

Yıllar sonra Reddit’te sürekli karşıma home lab fotoğrafları çıkmaya başladı. Donanıma bakmak için bir başlığa giriyor, kendimi insanların o makinelerde ne çalıştırdığını öğrenmek için yorumları okurken buluyordum.

Sonunda bir Lenovo ThinkCentre M75q Gen 5 aldım. Adını Thinky koydum.

Lenovo’nun ThinkCentre’larının görünüşünü zaten seviyordum. Evde gece gündüz açık kalacak bir makineydi. Sessiz olsun, az elektrik harcasın, birkaç yıl sonra da bana yavaş gelmesin istedim.

Benimkini Sahibinden’de buldum, satıcıyla yüz yüze buluştum. 16 GB DDR5’iyle birlikte makinenin tamamına 12.000 TL verdim, hem de bellek fiyatları artmadan hemen önce. Şanslıydım.

<figure>

![ThinkCentre M75q Gen 5’in önden ve arkadan görünüşü, portları numaralandırılmış.](../../assets/writing/thinkcentre-m75q-gen-5.png)

<figcaption>ThinkCentre M75q Gen 5, önden ve arkadan. <a href="https://psref.lenovo.com/syspool/Sys/PDF/ThinkCentre/ThinkCentre_M75q_Gen_5/ThinkCentre_M75q_Gen_5_Spec.pdf">Lenovo PSREF ↗</a></figcaption>
</figure>

## Proxmox’la başlamak

Proxmox’u bir süredir merak ediyordum, o yüzden ilk onu kurdum. Sonra bir Debian sanal makinesi açtım, içine Docker kurdum ve servis eklemeye başladım.

Bir süre idare etti. Ama ne zaman bir servisle ilgilenmek istesem, bakmam gereken koca bir sanal makine de oluyordu. Sonra LXC container’ları denedim. Her birini elle kurmak çabuk sıktı.

Derken Community Scripts’i buldum. Bir servis seçiyor, komutu Proxmox’un terminaline yapıştırıyor, kurulumun kendi kendine ilerlemesini izliyordum. O kısma bayılıyordum. Ama sonunda ondan da sıkıldım.

Karşıma çıkan neredeyse her servisi kurdum. Keşke bir liste verebilsem. En net hatırladığım şey, küçücük bir makineye kaç tanesini sığdırabildiğim.

## Bir yıl boyunca NixOS’a dönüp durmak

Arch kullandığım zamanlarda r/unixporn’da sürekli NixOS görüyordum. Birinin paylaştığı ayar dosyalarını beğeniyor, NixOS kullananlar için ayrı kurulum adımları olduğunu fark ediyordum. NixOS’un ana sayfasını açıyor, sonra sekmeyi kapatıyordum.

Yusuf İpek’in YouTube’da anlattığını da görmüştüm. Gözümde birkaç tuhaf huyu olan sıradan bir dağıtımdı. Sonra dotfiles’ını beğendiğim birinin neden NixOS’a geçtiğini anlattığı bir video izledim. İlk kez o Nix dosyalarının içinde ne olduğunu merak ettim.

NixOS’u öğrenmem, ara vere vere, bir yıl kadar sürdü. Bir yandan flake’leri anlamaya çalışıyor, bir yandan da yazıldıkları dili öğreniyordum. Birkaç ay bulabildiğim her sayfayı okuyor, bıkıp bırakıyordum. Sonra yine merak ediyordum.

Dağ gibi ayarı ezberlemem gerekecek sanıyordum. Oysa gerektiğinde açıp bakabilirdim. Asıl zaman alan, kafamda bir ağaç kurup neyi hangi dalda arayacağımı öğrenmekti.

Beni asıl çeken şey, daha Linux’u kurmadan oturup istediğim makineyi kodla tarif edebilme fikriydi. Aynı dosyalarla onu başka bir yerde yeniden kurabilirdim. Bir güncelleme ters giderse önceki bir nesilden açabilirdim.

> “NixOS’u Linux’un geleceği olarak gördüğüm için dönüp dolaşıp ona geliyordum.”

## Baştan başlamak. Yine.

Kendimi hazır hissedince Proxmox’u sildim ve NixOS’u doğrudan Thinky’ye kurdum. O diskte henüz kaybedecek pek bir şeyim yoktu, bu da kararı epey kolaylaştırdı.

chenglab’ın reposunu fork’layarak başladım. Düzenine bayılmıştım. Kendi makineme uyarlayana kadar parçaların nasıl bir araya geldiğini de anlamış oldum.

Makinenin açıldığını görmek harikaydı. Asıl heyecan verici olan, başka bir bilgisayarın başına oturup ayarları orada değiştirmek ve nixos-rebuild ile SSH üzerinden Thinky’ye uygulamaktı. İhtiyacım olan her şeyi o tek komut yapıyordu.

Sonra işin gittikçe daha fazlasını yapay zekaya bırakmaya başladım. O zaman kullandığım araçlar epey berbat kod yazıyordu. Ben servis ekledikçe değişiklikler birikti. Başkasının reposunda yolumu bulabilirken kendi repomu zar zor takip eder hale geldim.

Bir şeyleri baştan yazmayı seviyorum, bu da bir mükemmeliyetçi için tehlikeli bir alışkanlık. Repoyu birkaç kez baştan kurdum. Bazı şeyleri olduğu gibi bırakmayı yavaş yavaş öğreniyorum.

Bugün sunucularımda çalışan sürümün adı eyups-party/systems. Belki de en sevdiğim sürüm bu. Buna son sürüm diyesim geliyor ama kendimi tanıyorum.

Yapay zekayı hala kullanıyorum. Bütün kurulum tek bir yerde yazılı olunca asistan, yeni bir servisin nereye oturacağını önermeden önce onu okuyabiliyor. Artık yayına almadan önce diff’i kendim okuyorum.

## Ne nereye gidiyor?

Eskiden şaşırtıcı derecede küçük kararlara takılıyordum. Bu Home Manager’a mı gitmeli, NixOS’a mı? Bir programı modülüyle mi açmalıyım, yoksa paketi kursam yeter mi?

Kuralım basit. Yalnızca benim içinse Home Manager’a gidiyor. Makinedeki herkesin işine yarayacaksa NixOS’a. Komut satırı araçlarının çoğu doğrudan paket listesine giriyor. Zsh gibi ayarlamak istediğim bir şeyse modülünü kullanıp programs.zsh.enable = true yazıyorum.

Her servise de kendi modülünü vermeye çalışıyorum. Yeni bir makine kurduğumda ihtiyacı olan servisleri bir import listesinden seçebilmek istiyorum.

## Thinky’de neler var?

Çok fotoğraf çekiyorum. Bazen yeni yaptığım bir kase ramen, bazen masamda gözüme takılan bir şey. O fotoğrafların bir yeri olması, evde bir bilgisayarı açık tutmak için iyi bir sebep.

Immich’te fotoğraflar arasında zaman çizelgesini kaydırarak geziyorum. Dosyalar, takvimler ve notlar da Nextcloud’da. İkisini nasıl kurduğumu görmek için NixOS ayarlarımda tek bir dosyayı açmam yetiyor.

<figure class="code">
<figcaption><span>machines/thinky/default.nix</span><span>Nix</span></figcaption>
<pre tabindex="0"><code>imports = [
  # …
  ../../services/immich.nix
  ../../services/nextcloud
  # …
];</code></pre>
</figure>

<p class="code-note">Thinky’nin import listesinden iki satır. Diğer modülleri çıkardım.</p>

Her satır beni bir servisin ayarlarına götürüyor. Fotoğraf arşivimin hangi kısımlarının yedeklendiğini merak edersem Immich modülünden başlayabiliyorum. Neyi ne zaman değiştirdiğimi de Git’ten görebiliyorum.

GPU hızlandırmanın farkını en çok Jellyfin’de video dönüştürürken gördüm. Immich’te de açtım ama orada farkı görmek daha zor. Bu aralar AIOStreams’i dönüştürme yapmadan kullanıyorum.

## eyups.party nereden çıktı?

Bir süre evdeki her servisin adresi sengozhome.losa.dev ile bitiyordu. Sonra bir arkadaşım uzun alan adlarından ne kadar nefret ettiğini söyledi. O andan sonra benimki gözüme batmaya başladı.

Aklıma Wolfgang’s Channel’daki goose.party geldi. losa.club’ı da düşündüm ama eyups.party daha çok bendi. Satın aldım ve evdeki servisleri oraya taşıdım.

Kullandığım servislerden bazıları dışarıya açık, onları hala losa.dev altında tutuyorum. Örneğin giriş için kullandığım Pocket ID, id.losa.dev adresinde.

<figure class="embed" data-embed="service-map" data-project="eyups-party">
<figcaption>Thinky’de dört modül, fotoğraflardan yedeklere kadar. <a href="/tr/projects/eyups-party/">eyups.party’ye göz at ↗</a></figcaption>
</figure>

## İşteki boş disk

Thinky 256 GB’lık bir M.2 SSD’yle geldi. Yerim çabuk bitti. NAS disklerine bakıp duruyor, fiyatları görünce sekmeyi kapatıyordum.

Reddit’te diskini USB’den bağlayanları görmüştüm. Staj yaptığım şirkette boşta duran bir disk vardı, patronuma alabilir miyim diye sordum. Bedavaya verdi.

Geriye alınacak tek bir şey kaldı. Amazon’dan UASP destekli bir USB adaptörü sipariş ettim, Thinky’nin uyumlu bir portuna taktım ve bağlantının gerçekten UASP kullandığını kontrol ettim.

Proxmox’ta ZFS kullanmıştım. Bütün o servislerin paylaştığı 16 GB RAM varken dosya sistemine daha azını harcamak istedim. Btrfs’e zaten alışkındım, veri diski için istediğim hızlı snapshot’lar da onda vardı.

<figure class="costs">
<table>
<tbody>
<tr><td>ThinkCentre M75q Gen 5</td><td>12.000 TL</td></tr>
<tr><td>Sabit disk</td><td class="muted">Hediye</td></tr>
<tr><td>USB adaptörüyle birlikte toplam</td><td>≈ 13.000 TL</td></tr>
</tbody>
</table>
<figcaption>Donanıma harcadığım para, router hariç.</figcaption>
</figure>

## Ya bir fotoğrafı kaybedersem?

Bu sorunun iki hali var. İlkinde bir dosyayı yanlışlıkla silmişim. İkincisinde dosyanın durduğu makine bozulmuş. Her biri için ayrı bir cevabım olsun istiyorum.

İlki için btrbk her gece yerel bir snapshot alıyor.[^2] Böylece dosyalarımın eski hallerine bakabiliyorum. Ama o snapshot’lar da aynı makinede duruyor. Diski kaybedersem onlar da gider.

Ayrı bir kopyayı restic’le Backblaze B2’ye gönderiyorum. Fiyatı bana uyuyor, internetim de yüklemeleri neredeyse fark etmeyeceğim kadar hızlı. Immich’te orijinalleri saklıyor, yeniden oluşturulabilen küçük resimleri ve video önizlemelerini dışarıda bırakıyorum.

<figure class="code">
<figcaption><span>services/restic.nix</span><span>Nix</span></figcaption>
<pre tabindex="0"><code>b2-verify = {
  timerConfig = {
    OnCalendar = <span class="str">"*-*-15 13:00"</span>;
    Persistent = true;
  };
  checkOpts = [ <span class="str">"--read-data-subset=40G"</span> ];
};</code></pre>
</figure>

<p class="code-note">restic ayarlarımdaki aylık kontrol.</p>

Her ayın on beşinde bir görev çalışıyor ve yedekten rastgele 40 GiB’lık bir örnek okuyor.[^3] Küçük bir ayrıntı ama yedeğe koyduğum dosyaları düzenli olarak okumayı denediğini bilmek hoşuma gidiyor.

Şimdiye kadar şanslıydım. Ne veri kaybettim ne de sunucum öyle büyük bir çöküş yaşadı. Bir de kaybetmek istemediğim küçücük bir dosya var: Her makinenin kendi gizli verilerinin şifresini çözmek için kullandığı age anahtarı.

## Neden devam ediyorum

Arkadaşlarım o Minecraft sunucusuna girdiğinde, kurduğum bir dünyada dolaştıklarını görebiliyordum. Şimdi telefonumu açıp ev yapımı ramen fotoğraflarına bakabiliyorum. İkisinde de bunu mümkün kılan bilgisayarın hangisi olduğunu tam olarak biliyorum.

Baştan başlasam yine bir mini PC alırdım. Raspberry Pi’ın fiyatına kasayı ve güç kaynağını ekleyince arada pek fark kalmıyordu. Evde geliştirdiğim ve çalıştırdığım yazılımlar için x86 bir makine de istiyordum.

Bütün makinelerimi tek bir repodan yönetmek istiyorum. O yüzden masaüstü bilgisayarım Chery’yi yeniden NixOS’a taşımayı planlıyorum. Açıkçası nix develop’ı da özledim.

Projeye özel araçlar sistemime bulaşmasın diye kendi projelerimde bir flake.nix tutuyorum. Nix kurulu başka bir makinede repoyu klonlayıp nix develop yazınca ortamım geri geliyor.

Tek bir komut, ona bile bazen üşeniyorum.

Bir şeyleri söküp nasıl çalıştığına bakmayı hala seviyorum. NixOS’u anlamak için harcadığım onca zamandan sonra sunucularımı başka bir şeyle çalıştırdığımı pek düşünemiyorum.

O ilk kuruluma dönebilsem kendime küçük bir tavsiye verirdim.

> “Her şeyi ilk günden mükemmel yapmaya çalışma. Ne yaptığını ve neden yaptığını öğren. Hepsini yapay zekaya bırakma.”

Ha, bir de age anahtarlarını yedekle.

[^1]: Hamachi, farklı evlerdeki bilgisayarlarımızı aynı sanal ağda buluşturuyordu. Minecraft da bizi yerel ağdaki oyuncular gibi görüyordu.
[^2]: Snapshot, bir dosya sisteminin belli bir andaki halini kaydeder. Thinky’deki zamanlama genel depolamayı, Immich’i ve Nextcloud’u kapsıyor.
[^3]: Örnek kontrol, yedeğin yalnızca bir kısmını okur. Tam bir geri yükleme testi, her şeyi yerine koyup kullanıp kullanamadığıma da bakardı.
