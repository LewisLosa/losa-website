---
title: eyups.party
year: 2026
category: infrastructure
cover: ../../assets/projects/eyups-party/cover.jpg
coverAlt: Koyu zeminde beyaz eyups.party yazısı, "eyups"tan sonra kırmızı bir nokta.
coverPosition: top
homeOrder: 3
archiveOrder: 3
type: Altyapı
summary:
  - Ev sunucumda
  - çalıştırdığım servisler.
facts:
  - { label: Yıl, value: "2026" }
  - { label: Tür, value: Altyapı }
  - { label: Rol, value: Sistem yönetimi }
  - { label: İşletim sistemi, value: NixOS }
hero:
  type: service-map
  wordmark: { primary: eyups, dot: ".", secondary: party }
  hardware: Lenovo ThinkCentre M75q Gen 5
  host: NixOS
  services: [Immich, Nextcloud, btrbk, restic]
  animation:
    alt: "Lenovo ThinkCentre M75q Gen 5 üzerindeki NixOS’un çevresinde dört servis dönüyor: Immich, Nextcloud, btrbk ve restic."
    periodSeconds: 36
blocks:
  - type: story
    label: Nasıl başladı
    lead:
      - İlk sunucum arkadaşlarım içindi.
    paragraphs:
      - Çocukken arkadaşlarım için Hamachi üzerinden bir Minecraft sunucusu çalıştırıyordum. Yıllar sonra Reddit’te başkalarının evde kurduğu sistemleri görünce yeniden merak sardım. Bir ThinkCentre M75q Gen 5 alıp Proxmox kurdum. Docker’ı Debian sanal makinesinde çalıştırıyordum. ThinkCentre şimdi NixOS’la çalışıyor.
  - type: story
    label: Kurulum
    lead:
      - Thinky’de dosyalar, fotoğraflar ve yedekler.
    paragraphs:
      - Ev sunucumun adı Thinky. Fotoğraflarımı Immich’te, dosyalarımı Nextcloud’da düzenliyorum. İki NixOS modülü daha var. Biri yerel snapshot alıyor, diğeri yedeği ev dışına gönderiyor. Değişiklikleri takip etmek için dördünü de Git’te tutuyorum.
  - type: service-explorer
    repository: eyups-party/systems
    services:
      - name: Immich
        path: ../../services/immich.nix
        title: Fotoğraf arşivi
        text: Immich’te fotoğraflarımı tarihe göre görüyorum. Orijinal dosyaları yedekliyorum. Sunucu küçük resimleri ve video önizlemelerini yeniden oluşturabildiği için onları yedeklemiyorum.
      - name: Nextcloud
        path: ../../services/nextcloud
        title: Dosyalar, notlar ve takvimler
        text: Nextcloud dosyalarımı, notlarımı, takvimimi ve yapılacaklarımı bir araya getiriyor. Telefonda başladığım bir nota masamda devam edebiliyorum.
      - name: btrbk
        path: ../../services/btrbk.nix
        title: Yerel snapshot’lar
        text: btrbk her gece dosyalarımın, fotoğraflarımın ve Nextcloud verilerimin yerel snapshot’ını alıyor. Bir dosyanın üzerine yazarsam eski hallerine bakabiliyorum.
      - name: restic
        path: ../../services/restic.nix
        title: Ev dışındaki yedek
        text: restic ayrı bir yedeği B2’ye gönderiyor. Ayda bir otomatik olarak yedekten rastgele seçilen 40 GiB’lık bir örneğin okunabildiğini kontrol ediyorum.
  - type: story
    label: Evde sunucu çalıştırmak
    lead:
      - Dosyalarımın nerede durduğunu bilmek hoşuma gidiyor.
    paragraphs:
      - Evdeki küçük bilgisayarı gösterip ne yaptığını anlatabiliyorum. İşin eğlencesi de bir şeyleri söküp nasıl çalıştığına bakmak, sonra tekrar toplamak.
---
