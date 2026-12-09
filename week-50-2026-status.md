# Week 50 status: what is running and what is paused

10 December 2026 · 3 min read · Jobseekers, Nordsvar, YouTube, home lab

## Jobseekers.dk is live

Jobseekers.dk is live in production. Employers post jobs for free, and the matching engine scores candidates against every posting. Employers browse anonymized profiles and pay 495 kr. only when they unlock a full CV. For candidates there is CV Pro at 29 kr. a month: an AI-written, ATS-friendly CV with a live A4 preview and PDF export.

https://jobseekers.dk

- 1,400+ registered users
- 178 active job listings
- 495 kr. per CV unlock

*Jobseekers.dk on 9 December 2026. The listing count moves as imports run and postings expire.*

The user count passed 1,400 in September (1,433 accounts at the last count in October). The 178 active listings are a snapshot from 9 December; the number moves as the import runs every three hours and old postings expire. Most listings come from that import; employers can also post directly.

## Nordsvar is paused

Nordsvar, my open-source Danish AI support desk, stopped active development at the end of November. The code stays public on GitHub under Apache-2.0. It brings voice, screen sharing, document retrieval and local models into one web app, built with Rust and Axum on the backend, Svelte on the frontend and LiveKit for the real-time parts.

https://github.com/patinas/nordsvar

## Jobmarkedet i tal publishes every Monday

Jobmarkedet i tal publishes every Monday on the Jobseekers YouTube channel. The series is fully automated: it reads the platform's own numbers, writes a Danish script, records the narration, renders the video and uploads it. One longer episode and three Shorts a week. The week 50 episode went out on 7 December and counted 227 active listings that Monday.

https://www.youtube.com/@JobseekersDK

## The home lab

The home lab runs as usual. An Ubuntu server with Tailscale and Docker hosts the self-hosted services, and a small k3s cluster on a cloud VM takes the heavier jobs. The full setup is in [the home lab article](home-lab-managed-ubuntu.html).

## What I am open to

On the work side, I am open to IT broadly: AI automation and infrastructure, not only server operations. If you have a problem worth solving, my contact details are on [the front page](index.html#contact).
