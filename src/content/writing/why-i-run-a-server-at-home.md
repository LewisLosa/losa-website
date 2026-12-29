---
title: "Why I run a server at home"
date: "2026-12-24T18:23:37+03:00"
category: Infrastructure
order: 1
contents:
  - { label: "The mini PC", heading: "A little computer of my own" }
  - { label: "Proxmox and LXC", heading: "Starting with Proxmox" }
  - { label: "Learning NixOS", heading: "A year of coming back to NixOS" }
  - { label: "Rewriting the repo", heading: "Starting over. Again." }
  - { label: "Choosing modules", heading: "What goes where?" }
  - { label: "What runs on Thinky", heading: "What lives on Thinky" }
  - { label: "The domain name", heading: "How I ended up with eyups.party" }
  - { label: "The spare drive", heading: "The spare drive at work" }
  - { label: "Backups", heading: "What happens if I lose a photo?" }
  - { label: "Why I keep doing this", heading: "Why I keep doing this" }
  - { label: "Notes", heading: "Notes" }
---

The first time I ran a server, I was a kid trying to play Minecraft with friends. Getting the game to open had already been a project of its own.

Minecraft wouldn’t start because my computer was missing a graphics driver. I knew how to install Windows, but I had no idea how to install that driver. As far as I remember, Windows 8.1 took care of it for me.

I downloaded the game straight away. For days I barely left the computer. Then I met a few people on Skype, and suddenly the most interesting thing I could do with my world was let someone else in.

We set up a virtual network with Hamachi.[^1] I ran the server on my computer, my friends joined, and we played. That was the whole reason for keeping it running.

> “My first server had a very small audience.
> I knew everyone on it.”

## A little computer of my own

Years later I kept coming across photos of home labs on Reddit. I’d open a thread to look at the hardware and end up reading the comments to find out what people actually ran on it.

Eventually I bought a Lenovo ThinkCentre M75q Gen 5. I call it Thinky.

I already liked the way Lenovo’s ThinkCentres looked. Since this one would be running in my home around the clock, I wanted something quiet that would draw little power and still feel fast a few years down the line.

I found mine on Sahibinden and met the seller in person. I paid 12,000 TL for the whole machine with 16 GB of DDR5, just before memory prices went up. I got lucky.

<figure>

![ThinkCentre M75q Gen 5 seen from the front and the back, with its ports numbered.](../../assets/writing/thinkcentre-m75q-gen-5.png)

<figcaption>ThinkCentre M75q Gen 5, front and back. <a href="https://psref.lenovo.com/syspool/Sys/PDF/ThinkCentre/ThinkCentre_M75q_Gen_5/ThinkCentre_M75q_Gen_5_Spec.pdf">Lenovo PSREF ↗</a></figcaption>
</figure>

## Starting with Proxmox

I’d been curious about Proxmox for a while, so it was the first thing I installed. Then I created a Debian virtual machine, installed Docker inside it and started adding services.

For a while, that worked. But I had a whole virtual machine to maintain on top of the services themselves. I tried LXC containers next. Setting up each one by hand got old pretty quickly.

Then I found Community Scripts. I could pick a service, copy the command into the Proxmox shell and watch the installer do the work. I loved that part. Eventually, though, I got bored.

I installed just about every service I came across. I wish I could give you a list. What I remember most clearly is how many of them I managed to fit on one little machine.

## A year of coming back to NixOS

Back when I ran Arch, I kept seeing NixOS on r/unixporn. I’d find a set of dotfiles I liked, spot a separate set of instructions for NixOS users, open the NixOS homepage and close the tab.

I’d seen Yusuf İpek cover it on YouTube, too. My impression was that it was just another distro with a few quirks. Then I watched someone whose dotfiles I liked explain why he’d switched. For once, I wanted to know what was in those Nix files.

I spent about a year learning NixOS, on and off. I was trying to understand flakes while I was still learning the language they were written in. I’d read every page I could find for a couple of months, get tired of it and stop. Then I’d get curious again.

I thought I’d have to memorise a mountain of configuration options, but I could look those up. What took time was building a tree in my head so I knew which branch to look under.

What kept me curious was the idea that I could sit down before I’d even installed Linux and describe the machine I wanted in code. I could use the same files to rebuild it elsewhere. If an update went wrong, I could boot into an earlier generation.

> “I kept coming back because I saw NixOS as the future of Linux.”

## Starting over. Again.

Once I felt ready, I wiped Proxmox and installed NixOS directly on Thinky. I didn’t have much to lose on that disk yet, which made the decision a lot easier.

I started with a fork of chenglab’s repo. I loved how it was organised. By the time I’d adapted it to my own machine, I understood how the pieces fit together.

Getting it to boot felt great. The real thrill was sitting at another computer, editing the configuration there and applying it to Thinky over SSH with nixos-rebuild. That one command did everything I needed.

Then I started handing more of the work over to AI. The tools I used back then wrote some pretty awful code. As I added more services, the changes piled up. I’d gone from knowing my way around someone else’s repo to barely being able to follow my own.

I happen to enjoy rewriting things, which is a dangerous habit for a perfectionist. I rebuilt the repo a few times. I’m getting a little better at leaving things alone.

The version I run on my servers today is called eyups-party/systems. It might be my favourite one yet. I’m tempted to call it the final version, but I know myself.

I still use AI. Having my setup written down in one place means an assistant can read it before suggesting how a new service should fit in. Now I read the diff myself before I deploy.

## What goes where?

I used to get stuck on surprisingly small decisions. Should this go in Home Manager or NixOS? Do I enable a program through its module or just install the package?

My rule of thumb is simple. If it’s just for me, it goes in Home Manager. If everyone on the machine needs it, it goes in NixOS. Most command-line tools go straight into a package list. For something I want to configure, like Zsh, I use the module and set programs.zsh.enable = true.

I try to give each service its own module, too. When I set up a new machine, I want to be able to pick the services it needs from a list of imports.

## What lives on Thinky

I take a lot of pictures. Sometimes it’s a bowl of ramen I’ve just made. Sometimes it’s an object on my desk that caught my eye. Having a place for those photos is a good reason to keep a computer running at home.

Immich gives me a timeline I can scroll through. Nextcloud handles files, calendars and notes. To see how those two services fit together, I can open a single file in my NixOS configuration.

<figure class="code">
<figcaption><span>machines/thinky/default.nix</span><span>Nix</span></figcaption>
<pre tabindex="0"><code>imports = [
  # …
  ../../services/immich.nix
  ../../services/nextcloud
  # …
];</code></pre>
</figure>

<p class="code-note">Two entries from Thinky’s import list. Other modules are omitted.</p>

Each line takes me to the settings for one service. When I want to know which parts of my photo library get backed up, I can start with the Immich module. Git keeps a history of what I changed along the way.

I noticed the biggest difference from GPU acceleration when I used Jellyfin for video transcoding. I’ve enabled it in Immich too, though the difference there is harder to spot. These days I use AIOStreams without transcoding.

## How I ended up with eyups.party

For a while, every service at home had an address ending in sengozhome.losa.dev. Then a friend mentioned how much they hated long domain names. Suddenly I couldn’t unsee mine.

I remembered goose.party from Wolfgang’s Channel. I considered losa.club, but eyups.party felt more like me. I bought it and moved my home services over.

I still keep some of the public services I rely on under losa.dev. My sign-in service, Pocket ID, lives at id.losa.dev.

<figure class="embed" data-embed="service-map" data-project="eyups-party">
<figcaption>Four modules on Thinky, from photo storage to backups. <a href="/projects/eyups-party/">Explore eyups.party ↗</a></figcaption>
</figure>

## The spare drive at work

Thinky came with a 256 GB M.2 SSD. I ran out of room quickly. I kept looking at NAS drives, seeing the prices and closing the tab.

I’d seen people on Reddit connect hard drives over USB. There was a spare drive at the company where I was doing my internship, so I asked my boss if I could have it. He gave it to me for free.

That left me with one thing to buy. I ordered a USB adapter with UASP support from Amazon, plugged it into a compatible port on Thinky and checked that the connection was actually using UASP.

I’d used ZFS on Proxmox. With 16 GB of RAM to share across all those services, I wanted to spend less of it on the filesystem. I was already comfortable with Btrfs, and it gave me the quick snapshots I wanted for the data drive.

<figure class="costs">
<table>
<tbody>
<tr><td>ThinkCentre M75q Gen 5</td><td>12,000 TL</td></tr>
<tr><td>Hard drive</td><td class="muted">Gift</td></tr>
<tr><td>Total including the USB adapter</td><td>≈ 13,000 TL</td></tr>
</tbody>
</table>
<figcaption>What I spent on hardware, excluding the router.</figcaption>
</figure>

## What happens if I lose a photo?

There are two versions of that question. In the first, I’ve accidentally deleted a file. In the second, the machine holding the file has stopped working. I want a different answer for each one.

For the first, btrbk takes a local snapshot every night.[^2] That gives me earlier versions of my files to look through. Those snapshots live on the same machine, though. If I lose the drive, they go with it.

I use restic to send a separate copy to Backblaze B2. The pricing works for me, and my connection is fast enough that I barely notice the uploads. For Immich, I keep the originals and leave out thumbnails and video previews that can be generated again.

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

<p class="code-note">The monthly check in my restic configuration.</p>

On the fifteenth of each month, a scheduled job reads a random 40 GiB sample from the backup.[^3] It’s a small detail, but I like knowing that something regularly tries to read the files I’ve put away.

I’ve been lucky so far. I haven’t lost any data or had a spectacular server crash. One tiny file I’d hate to lose is the age key each machine uses to decrypt its secrets.

## Why I keep doing this

When my friends joined that Minecraft server, I could see them walking around in a world I’d built. These days I can open my phone and scroll through pictures of homemade ramen. In both cases, I know exactly which computer makes that possible.

If I started over, I’d buy a mini PC again. By the time I’d priced a Raspberry Pi with a case and power supply, the difference was small. I also wanted an x86 machine for the software I build and run at home.

I want to manage all my machines from one repo, so I’m planning to move my desktop, Chery, back to NixOS. And honestly, I miss nix develop.

I keep a flake.nix in my own projects so I can leave project-specific tools off my system. On another machine with Nix, I can clone the repo and run nix develop to get my environment back.

One command, and sometimes I’m still too lazy to type it.

I still like taking things apart to see how they work. After all that time spent trying to understand NixOS, I can hardly imagine running my servers on anything else.

If I could go back to that first install, I’d give myself a little advice.

> “Don’t try to get everything perfect on day one. Learn what you’re doing and why. Don’t leave it all to AI.”

Oh, and back up your age keys.

[^1]: Hamachi let our computers join the same virtual network from different homes. Minecraft could treat us like players on a local network.
[^2]: A snapshot records the state of a filesystem at a particular moment. On Thinky, the schedule covers general storage, Immich and Nextcloud.
[^3]: A sample check only reads part of the backup. A full restore test would also check whether I can put everything back and use it.
