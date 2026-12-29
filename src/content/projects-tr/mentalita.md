---
title: Mentalita
year: 2026
category: software
cover: ../../assets/projects/mentalita/cover.jpg
coverAlt: Yeşil zeminde, tarayıcı penceresinde Mentalita’nın test verileriyle dolu klinik paneli.
homeOrder: 1
archiveOrder: 1
type: Web uygulaması
summary:
  - Psikologlar için klinik yönetim uygulaması.
  - Ekran görüntülerindeki veriler kurgusal.
facts:
  - { label: Yıl, value: "2026" }
  - { label: Tür, value: Web uygulaması }
  - { label: Rol, value: Yazılım geliştirme }
  - { label: Süre, value: 9 ay }
hero:
  type: image
  src: ../../assets/projects/mentalita/cover.jpg
  alt: Yeşil zeminde, tarayıcı penceresinde Mentalita’nın kurgusal verilerle dolu klinik paneli.
blocks:
  - type: story
    label: Randevular
    lead:
      - Takvim, danışan kaydı ve ödeme ayrıntıları.
    paragraphs:
      - Takvime bakarken gereken randevu bilgileri, danışan kaydına ya da ödemeye bakarken gerekenlerle aynı değil. Her ekranda hangi bilgileri göstereceğime buna göre karar verdim.
  - type: gallery
    layout: row
    items:
      - src: ../../assets/projects/mentalita/appointment-calendar.png
        alt: Mentalita’nın kurgusal randevularla dolu randevu takvimi.
        caption: Randevu takvimi
      - src: ../../assets/projects/mentalita/payment-details.png
        alt: Mentalita’da kurgusal verilerle bir ödeme detayı paneli.
        caption: Ödeme detayı
  - type: flow
    label: Microsoft 365
    lead:
      - Klinik randevuları Outlook takvimine aktarılıyor.
    paragraphs:
      - Bir psikolog Microsoft hesabını bağladığında Mentalita ona ayrı bir Outlook takvimi açıyor. Klinikte bir randevu ya da etkinlik değişince Microsoft Graph üzerinden arka planda eşitleme başlıyor.
    steps:
      - { title: Mentalita, caption: Randevular ve etkinlikler }
      - { title: Microsoft Graph, caption: Arka planda eşitleme }
      - { title: Outlook, caption: Ayrı takvim }
  - type: story
    label: Danışan profili
    lead:
      - Danışanın geçmişi
      - listenin yanında açılıyor.
    paragraphs:
      - Bir danışan kaydını açınca yandan bir panel geliyor. Randevular, ödeme geçmişi ve atanan testler orada. Danışan listesi de görünmeye devam ediyor.
  - type: gallery
    layout: single
    items:
      - src: ../../assets/projects/mentalita/client-record.png
        alt: Mentalita’nın danışan listesi, yan panelde kurgusal bir danışanın geçmişi açık.
  - type: story
    label: Finans ve raporlar
    lead:
      - Gelir, gider ve kliniğin iş yükü.
    paragraphs:
      - Finans ekranı işlemleri ödeme yöntemine göre grupluyor. Operasyon raporu ise seçilen dönemdeki randevu eğilimlerini, iptalleri ve iş yükünü gösteriyor.
  - type: gallery
    layout: row
    items:
      - src: ../../assets/projects/mentalita/finance-overview.png
        alt: Mentalita’nın kurgusal gelir, gider ve ödeme yöntemleriyle finans özeti.
        caption: Gelir, gider ve ödeme yöntemleri
        action:
          label: Koyu tema ↗
          overlay: image
          image:
            src: ../../assets/projects/mentalita/finance-overview-dark.png
            alt: Mentalita’nın finans özeti koyu temada, kurgusal rakamlarla.
      - src: ../../assets/projects/mentalita/operational-report.png
        alt: Mentalita’nın kurgusal randevu eğilimleri ve iş yüküyle operasyon raporu.
        caption: Randevu eğilimleri ve iş yükü
  - type: story
    label: Yeni danışan formu
    lead:
      - Zorunlu alanlar açık kalıyor.
    paragraphs:
      - Yeni danışan formunda doldurulması gereken alanları görünür bıraktım. İsteğe bağlı ayrıntıları ise gerektiğinde açılabilen ayrı bir bölüme koydum.
---
