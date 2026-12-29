---
title: "Nine months building Mentalita"
date: "2026-12-24T16:52:14+03:00"
category: Software
order: 2
contents:
  - { label: "Appointments", heading: "Following a session" }
  - { label: "Starting over", heading: "Starting over" }
  - { label: "Testing forms", heading: "The fields I left blank" }
  - { label: "Designing forms", heading: "When does a field belong?" }
  - { label: "Client history", heading: "Keeping your place" }
  - { label: "Looking back", heading: "What I’d do differently" }
---

I spent nine months building Mentalita. I still think about the fields I left out.

Mentalita is a practice management app for psychologists. I worked on the React components, the database and deployment. Building both the forms and the tables behind them gave me two ways to look at the same information.

I knew what the database could store. How much of that did someone actually need to see on the first screen?

## Following a session

I started with the basics. I could create a record, look it up, change it and delete it. Then I tried to follow a single appointment through the app.

The same appointment appears in a calendar, in a client’s history and, eventually, alongside a payment. In the calendar I want to know when it starts. On the payment screen I want to know which session I’m looking at.

I built a calendar that could sync with Microsoft 365, a client panel and a payment detail view. For each screen I had to decide what to show and what to leave out.

<figure class="shot shot--framed">

![The appointment calendar in Mentalita with fictional appointments.](../../assets/projects/mentalita/appointment-calendar.png)

<figcaption>The appointment calendar in Mentalita, shown with sample data.</figcaption>
</figure>

## Starting over

Early on, I thought picking the right library would settle most of the design decisions for me.

I spent my first few months trying to make React Admin fit. It got me started quickly, but I kept running into limits when I wanted to change how a screen worked. Eventually I downloaded an admin template from GitHub and started over. This time I could change the components myself.

I was comfortable with HTML and CSS. I knew how to put together a React component. Working out how a request should travel from a form through the backend to the database was harder. I watched a lot of YouTube videos, read through other people’s code and tried out libraries.

I used TypeScript, PostgreSQL and Prisma, with Zod for validation and Better Auth for sign-in. I also used AI to explore implementation options and write code. Choosing which suggestions made sense for the person using the app was a design decision of its own.

Sometimes I’d spend days comparing libraries. I worried that a choice I made on Monday would still be getting in my way six months later.

> “I could spend longer choosing a component than it would take me to rewrite it.”

I still like doing the research. These days I try to pick one real interaction and build it first. That tells me where a library gets in my way much faster than a feature list does.

## The fields I left blank

I used Faker.js to generate fictional records. That gave me a full calendar and enough entries to see how the dashboard looked on a busy day.

Then there was the opposite problem. What happens if someone fills in as little as possible?

<figure class="shot">

![Mentalita’s clinic dashboard with fictional records and figures.](../../assets/projects/mentalita/cover.jpg)

<figcaption>Mentalita’s dashboard with fictional records and figures.</figcaption>
</figure>

When I tested my own forms, I instinctively filled in every field. I knew the format I expected for a phone number. I knew which boxes I could skip. That familiarity made me a very predictable tester.

I started writing end-to-end tests to answer a simple question: could I fill in just the essentials, save the record and find it again?

## When does a field belong?

One question I kept coming back to was how much to ask of the person at the keyboard.

Imagine a dropdown on a new payment form. It lists every possible status, including “Paid”, “Cancelled” and “Refunded”. All three make sense in the database. On that screen, one of them made me pause.

> “Why am I being asked to refund a payment I haven’t even recorded yet?”

I’d record the payment first. If I ever needed a refund, I’d look for that option on the original payment.

<figure class="shot shot--framed">

![A Mentalita payment detail panel with fictional data.](../../assets/projects/mentalita/payment-details.png)

<figcaption>The payment detail view, shown with sample data.</figcaption>
</figure>

I used the same idea on the new client form. The essentials were visible straight away. I put the rest in a section you could expand if you needed it. A field could be useful and still have no business being the first thing you saw.

## Keeping your place

There’s another version of this problem when you’re looking something up. Imagine scrolling through a list of clients to check one detail about a past appointment.

If opening a record takes you to a new page, you have to find your way back to the list. That’s a lot of travelling for a quick glance at a date.

In Mentalita, I put the client’s history in a side panel. The list stays in view while you check appointments, payments or assessments.

I like that the same panel works for someone who needs a single date and someone who wants to read through the whole history.

## What I’d do differently

I wish I’d kept notes. I can still picture the forms, but I have to piece together when I made certain decisions and what I was worried about at the time. I’d write some of this down while I was building it.

I’d spend less time trying to pick the perfect library. I’d spend more time watching someone use the first working screen.

I’d start with a blank form, sit beside someone using it for the first time and see which field made them stop.
