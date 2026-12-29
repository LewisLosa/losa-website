---
title: eyups.party
year: 2026
category: infrastructure
cover: ../../assets/projects/eyups-party/cover.jpg
coverAlt: The eyups.party wordmark in white on a dark background, with a red dot after "eyups".
coverPosition: top
homeOrder: 3
archiveOrder: 3
type: Infrastructure
summary:
  - The services I run
  - on my home server.
facts:
  - { label: Year, value: "2026" }
  - { label: Type, value: Infrastructure }
  - { label: Role, value: Systems administration }
  - { label: OS, value: NixOS }
hero:
  type: service-map
  wordmark: { primary: eyups, dot: ".", secondary: party }
  hardware: Lenovo ThinkCentre M75q Gen 5
  host: NixOS
  services: [Immich, Nextcloud, btrbk, restic]
  animation:
    alt: "Four services orbit NixOS on a Lenovo ThinkCentre M75q Gen 5: Immich, Nextcloud, btrbk and restic."
    periodSeconds: 36
blocks:
  - type: story
    label: How it started
    lead:
      - My first server was for friends.
    paragraphs:
      - As a kid, I ran a Minecraft server for my friends over Hamachi. Years later I came across people’s home labs on Reddit and wanted to try it again. I bought a ThinkCentre M75q Gen 5, installed Proxmox and ran Docker in a Debian VM. The ThinkCentre now runs NixOS.
  - type: story
    label: The setup
    lead:
      - Files, photos and backups on Thinky.
    paragraphs:
      - I call my home server Thinky. Immich and Nextcloud organise my photos and files. Two more NixOS modules handle local snapshots and off-site backups. I keep all four in Git so I can follow each change.
  - type: service-explorer
    repository: eyups-party/systems
    services:
      - name: Immich
        path: ../../services/immich.nix
        title: Photo library
        text: Immich keeps my photos in a timeline. I back up the originals and leave out thumbnails and video previews that the server can generate again.
      - name: Nextcloud
        path: ../../services/nextcloud
        title: Files, notes and calendars
        text: Nextcloud brings my files, notes, calendar and tasks together. I can pick up a note on my phone and keep working on it at my desk.
      - name: btrbk
        path: ../../services/btrbk.nix
        title: Local snapshots
        text: Each night, btrbk takes local snapshots of my files, photos and Nextcloud data. If I overwrite a file, I can look back through earlier versions.
      - name: restic
        path: ../../services/restic.nix
        title: Off-site backups
        text: Restic sends a separate backup to B2. Once a month, a scheduled check tries to read a random 40 GiB sample from it.
  - type: story
    label: Running it at home
    lead:
      - I like knowing where my data lives.
    paragraphs:
      - I can point to a little computer at home and tell you what it does. Half the fun for me is taking things apart, seeing how they work and putting them back together.
---
