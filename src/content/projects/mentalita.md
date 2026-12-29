---
title: Mentalita
year: 2026
category: software
cover: ../../assets/projects/mentalita/cover.jpg
coverAlt: The Mentalita clinic dashboard with test data, shown in a browser window on a green background.
homeOrder: 1
archiveOrder: 1
type: Web application
summary:
  - Practice management software for psychologists.
  - The screenshots use fictional data.
facts:
  - { label: Year, value: "2026" }
  - { label: Type, value: Web application }
  - { label: Role, value: Software development }
  - { label: Duration, value: 9 months }
hero:
  type: image
  src: ../../assets/projects/mentalita/cover.jpg
  alt: The Mentalita clinic dashboard with fictional data, shown in a browser window on a green background.
blocks:
  - type: story
    label: Appointments
    lead:
      - The calendar, client record and payment details.
    paragraphs:
      - I chose what to show about an appointment based on what someone was looking at, whether they were checking the calendar, opening a client record or reviewing a payment.
  - type: gallery
    layout: row
    items:
      - src: ../../assets/projects/mentalita/appointment-calendar.png
        alt: The Mentalita appointment calendar with fictional appointments.
        caption: Appointment calendar
      - src: ../../assets/projects/mentalita/payment-details.png
        alt: A Mentalita payment detail panel with fictional data.
        caption: Payment details
  - type: flow
    label: Microsoft 365
    lead:
      - Clinic appointments sync to Outlook.
    paragraphs:
      - When a psychologist connects a Microsoft account, Mentalita creates a dedicated Outlook calendar. Changes to appointments and events in the clinic trigger a background sync through Microsoft Graph.
    steps:
      - { title: Mentalita, caption: Appointments and events }
      - { title: Microsoft Graph, caption: Background sync }
      - { title: Outlook, caption: Dedicated calendar }
  - type: story
    label: Client profile
    lead:
      - The client’s history opens
      - beside the list.
    paragraphs:
      - Opening a client record brings up a side panel with appointments, payment history and assigned assessments. The client list stays in view.
  - type: gallery
    layout: single
    items:
      - src: ../../assets/projects/mentalita/client-record.png
        alt: The Mentalita client list with a fictional client’s history open in a side panel.
  - type: story
    label: Finance & reporting
    lead:
      - Income, expenses and clinic activity.
    paragraphs:
      - The finance view groups transactions by payment method. The operations report shows appointment trends, cancellations and workload for the selected period.
  - type: gallery
    layout: row
    items:
      - src: ../../assets/projects/mentalita/finance-overview.png
        alt: The Mentalita finance overview with fictional revenue, expenses and payment methods.
        caption: Revenue, expenses and payment methods
        action:
          label: Dark mode ↗
          overlay: image
          image:
            src: ../../assets/projects/mentalita/finance-overview-dark.png
            alt: The Mentalita finance overview in dark mode, with fictional figures.
      - src: ../../assets/projects/mentalita/operational-report.png
        alt: The Mentalita operations report with fictional appointment trends and workload.
        caption: Appointment trends and workload
  - type: story
    label: New client form
    lead:
      - The required fields stay visible.
    paragraphs:
      - I kept the required fields visible on the new client form. I put the optional details in a section you can open when you need them.
---
