---
title: 'Remote server power management.'
description: "How I'm booting my servers remotly through tailscale and Wake-On-LAN."
pubDate: 2026-12-13
tags: ['home-lab', 'infrastructure']
heroImage: ./hero.png
heroImageAlt: 'Diagram of the remote server power system.'
---

In this blog post, I want to showcase how I've set up my homelab to be fully operable when I'm out and about. I wanted a solution to manage the boot state of my server and workstation without having to leave them running 24/7. To solve this, I've combined a couple of technologies with a custom front-end.

## Connecting everything through Tailscale

The first technology powering my setup is Tailscale. Tailscale allows you to create a private network over the internet, making all of your connected devices accessible as if they were part of the same local network.

I think Tailscale has somewhat become mainstream at this point. Over the last couple of years, I've seen more of my friends and colleagues adopting it. It's incredibly easy to set up, removes a lot of the complexity traditionally associated with setting up VPNs, and offers a generous free tier for personal use.

For my setup, it means that regardless of where I am, I can connect to my server, workstation and NAS without having to expose any of these devices directly to the internet. However, this only solves part of the problem. For me to connect to any of these devices, they need to be booted up in the first place.

## Bringing devices online with Wake-on-LAN

The second technology powering my setup is Wake-on-LAN (WOL). It's a technology that has been around for decades and allows you to remotely power on a computer through its network interface.

By enabling Wake-on-LAN in the BIOS and, depending on your setup, configuring it in the operating system, the network interface remains powered while the computer is turned off. This allows it to listen for a magic packet, a specific network packet containing the MAC address of the device we want to power on.

The caveat is that WOL typically operates within a local network. Tailscale operates at a different networking layer and doesn't directly propagate these local broadcast packets. Additionally, when a computer is powered off, its Tailscale client is not running either.

To bridge these two technologies, we need a device that is always on and is connected to both the Tailscale network and the local network.

## Bridging Tailscale and Wake-on-LAN

There are a couple of different ways to accomplish this. You could, for example, leverage a Raspberry Pi as an always-on device within your network. In my case however, I was already running a Synology NAS that is powered on 24/7, so I opted for using that instead.

I've built a small web service that runs on my NAS and acts as a bridge between the two networks.

When I want to power my server, I send a request to the web service over Tailscale. The service then sends out the corresponding WOL magic packet within my LAN, resulting in the computer booting up.

To support the reverse operation, I've also configured SSH credentials that allow the NAS to send a shutdown command to each of my servers. This gives me full control over the power state of my devices without physically having to interact with them.

## Custom Website

While I could have operated all of this through a terminal, I wanted to make the experience a bit more accessible. I've built a small web interface, served directly from my NAS, that allows me to power on and power off each of my computers.

|            Shutting down            |                Idle                 |                Boot                 |
| :---------------------------------: | :---------------------------------: | :---------------------------------: |
| ![Screenshot 1](./screenshot-1.png) | ![Screenshot 2](./screenshot-2.png) | ![Screenshot 3](./screenshot-3.png) |

At the start of my day, I can open the web interface, boot up the devices I need and start working. At the end of the day, I can shut everything down again. I hope this post inspires you to explore a similar setup, or at least showcases what's possible.

Code is availlable at [tobrun/Wake-On-LAN-Tailscale](https://github.com/tobrun/Wake-On-LAN-Tailscale)
