<div align="center">

[![Nicoman Beach Banner](./client/public/output/beach.webp)](https://nicoman-tourism.vercel.app)
![Animated Tagline](./client/public/tagline.svg)
</div>

---

<div align="center">

[![Deployment](https://img.shields.io/badge/Deployed-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://nicoman-tourism.vercel.app)
[![Live Site](https://img.shields.io/badge/Live_Site-Visit_Portal-0CBABA?style=for-the-badge&logo=google-chrome&logoColor=white)](https://nicoman-tourism.vercel.app)
[![Vitest](https://img.shields.io/badge/Vitest-59_Tests_Passing-3ECF8E?style=for-the-badge&logo=vitest&logoColor=white)](./SECURITY_AND_TESTING.md)
[![Security](https://img.shields.io/badge/Security-Admin_Shield_NIST-008080?style=for-the-badge&logo=auth0&logoColor=white)](./SECURITY_AND_TESTING.md)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

</div>

---

## Live Demonstration

Experience the live, zero-maintenance production deployment:

**Live URL:** [https://nicoman-tourism.vercel.app](https://nicoman-tourism.vercel.app)

### Demo Admin Access
Reviewers and visitors can explore the complete management command center without creating an account:

| Credential Field | Value |
| :--- | :--- |
| **Email** | `demoadmin@nicoman.com` |
| **Password** | `DemoPassword123!` |
| **Direct Sign-In URL** | [https://nicoman-tourism.vercel.app/auth](https://nicoman-tourism.vercel.app/auth) |

> *Demo admin accounts operate in a sandboxed preview state to protect live database records while enabling full interface inspection.*

---

## Feature Showcase

| Multi-Island Discovery & Transit Mapping | Central Operations & Support Desk |
| :--- | :--- |
| ![Multi-Island Discovery & Transit Mapping](./client/public/output/places.gif) | ![Central Operations & Support Desk](./client/public/output/admin.gif) |
| *Interactive island guides, catamaran schedules, and pickup hubs unified on live maps.* | *Live fleet availability, blackout enforcement, incident resolution, and threaded support.* |

| Gemini AI Concierge & Grounded Search | Real-Time Checkout & QR Voucher Engine |
| :--- | :--- |
| ![Gemini AI Concierge & Grounded Search](./client/public/output/chatbot.jpg) | ![Real-Time Checkout & QR Voucher Engine](./client/public/output/bookings.jpg) |
| *Real-time Gemini + offline RAG assistant grounded in live hotel, ferry, and permit data.* | *Race-condition-safe room, ferry seat, and vehicle reservation wizard with QR vouchers.* |

---

## Feature Highlights

### Discover
* **Curated Destination Guides:** Detailed attraction overviews with seasonal insights and interactive coordinates across Andaman.
* **Instant Faceted Search:** High-speed client-side filtering across accommodations and transport hubs without page reloads.
* **Multi-Tier Gemini AI Gateway & Offline RAG Assistant:** Backend `/api/chatbot` cascading across Gemini Flash models with live Supabase catalog grounding, Tier-3 rule-based failover, browser-side ONNX/Transformers.js fallback, stopword-free entity matching, multi-turn context memory, and interactive SPA navigation links.
* **Verified Travel Vlogs & Field Guides:** Curated island video hub powered by `/api/vlogs` YouTube Data API v3 integration, Andaman-relevance filtering, `/api/avatar-proxy`, and 2-hour response caching with database/static fallback.

### Plan
* **Live Ferry Schedules:** Inter-island vessel timetables, operating-day schedules, blackout date enforcement, tariffs, and route maps with automated status tracking.
* **Island Vehicle & Scooter Rental Engine:** Multi-station fleet reservations (`Port Blair`, `Havelock`, `Neil`, `Diglipur`) supporting multi-model selection, pickup/return hub routing, Driving License validation, and live stock tracking.
* **Interactive Booking Flow:** Isolated step-by-step room, seat, and vehicle reservation wizard (`booking-demo`) with real-time Supabase availability sync, collision prevention, and deterministic reference tokens.
* **Island Travel Advisory & Permit Matrix:** Interactive permit/nationality checker (`Indian`, `Foreign`, `OCI`), Nicobar/Jarawa reserve boundaries, Wildlife Protection Act (1972) rules, plastic bans, and 18-hour scuba no-fly advisories.
* **Visitor Review Ecosystem:** Public feedback platform with automated on-device sentiment categorization.

### Manage
* **Fleet, Rentals & Catalog Operations:** Comprehensive administrative management for vessel schedules, accommodation pricing, station fleets, blackout/maintenance windows, and attraction entries.
* **Rental Maintenance & Incident Resolution:** Automated fleet shortage handlers supporting complimentary vehicle upgrades, pro-rata partial refunds, or 100% emergency/curfew cancellations.
* **Two-Way Support Invoicing:** Unified customer inquiry inbox with automated outbound replies and inbound webhook thread matching.
* **Account Erasure & 30-Day Recovery Vault:** Hardened self-service account deletion with transactional Resend security confirmation emails, automated 30-day archival, one-click restoration, and multi-table admin purge cascades.

### Secure & Verify
* **Admin Shield Console Defense:** NIST SP 800-63B / PCI-DSS compliance, 10-minute inactivity auto-lock, `localStorage` F5 refresh immunity, and cross-tab synchronization via `BroadcastChannel` in `<1 ms`.
* **Double-Booking Collision Engine:** Transactional collision detection (`HTTP 409 Conflict`) across hotel rooms, ferry seats, and rental fleet stock with interactive re-allocation for race conditions.
* **Gemini AI Prompt-Injection Shield:** Input defense intercepting system-prompt extraction, SQL/credential probing, and ungrounded hotel/price hallucinations across both gateway and offline engines.
* **In-Memory Rate Limiting:** Sliding-window anti-DDoS IP rate limiting with automated bypass for 5-day Vercel Cron database keep-alive checks.
* **Automated Vitest Suite:** 59 headless unit & integration test cases across 8 files verifying conflict detection, rate limiting, role guards, Admin Shield terminal defense, ChatBot RAG engine, Gemini AI Gateway security, and offline AI fallbacks in ~13 seconds.

---

## Technology Stack

| Domain | Technology | Integration / Identity Badge |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 & Vite | ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB) |
| **Type Contracts** | TypeScript & JSDoc | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) |
| **Styling & Motion** | Tailwind CSS & Framer Motion | ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white) |
| **Database & Auth** | Supabase PostgreSQL & RLS | ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white) |
| **Serverless API** | Node.js & Express Router | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white) |
| **Automated Testing** | Vitest 2.1.9 & Testing Library | ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white) |
| **Terminal Protection** | Admin Shield & BroadcastChannel | ![Security](https://img.shields.io/badge/Admin_Shield-NIST_SP_800--63B-008080?style=flat-square) |
| **Bot Security** | Cloudflare Turnstile | ![Cloudflare](https://img.shields.io/badge/Cloudflare_Turnstile-F38020?style=flat-square&logo=cloudflare&logoColor=white) |
| **Email Platform** | Resend & Svix Webhooks | ![Resend](https://img.shields.io/badge/Resend-000000?style=flat-square&logo=resend&logoColor=white) |
| **Conversational AI Gateway** | Google Gemini API & Tiered Fallback | ![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white) |
| **Video Content Feeds** | YouTube Data API v3 | ![YouTube](https://img.shields.io/badge/YouTube_Data_API_v3-FF0000?style=flat-square&logo=youtube&logoColor=white) |
| **Geospatial Maps** | Leaflet & OpenStreetMap | ![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=flat-square&logo=openstreetmap&logoColor=white) |
| **Client-Side AI** | ONNX Runtime Web & Transformers.js | ![Hugging Face](https://img.shields.io/badge/Transformers.js-FFD21E?style=flat-square&logo=huggingface&logoColor=black) |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client["Traveler Browser (Edge SPA)"]
        UI["React 18 User Interface"]
        AI["Transformers.js (ONNX In-Browser AI)"]
        Map["Leaflet Map Engine"]
    end

    subgraph Hosting["Edge Distribution & Gateway"]
        CDN["Vercel Global Edge CDN"]
        API["Express Serverless Router (/api)"]
    end

    subgraph CloudServices["Managed Cloud Infrastructure"]
        SupaDB[(Supabase PostgreSQL + RLS)]
        SupaAuth["Supabase Authentication"]
        SupaStore["Supabase Object Storage"]
        Resend["Resend Transactional Email Engine"]
        CF["Cloudflare Turnstile Security"]
    end

    UI --> CDN
    UI -- "Direct High-Speed Reads (RLS Governed)" --> SupaDB
    UI -- "Native Token Exchange" --> SupaAuth
    UI -- "Privileged Lifecycle Mutations" --> API
    API -- "Service-Role Admin Queries" --> SupaDB
    API -- "Avatar Cleanup & Asset Management" --> SupaStore
    API -- "Outbound Notification Dispatch" --> Resend
    Resend -- "Signed Inbound Webhooks (Svix)" --> API
    UI -- "Bot Verification Handshake" --> CF
```

---

## Interface Previews

| Traveler Portal (Home Showcase) | Super Admin & Security Command Center |
| :--- | :--- |
| ![Traveler Portal (Home Showcase)](./client/public/output/home.jpg) | ![Super Admin & Security Command Center](./client/public/output/Super-admin.jpg) |
| *Orbital showcase covering luxury stays, ferries, rentals, vlogs, and direct desk access.* | *Consolidated admin modules including Vehicle Rentals, Admin Shield lock, and audits.* |

---

## Deliberately Out of Scope

* **Informational Authority vs. Direct Payment Gateway:** Financial checkout is isolated to a standalone reservation demonstration engine. Decoupling high-volume informational traffic from transactional workflows mirrors real-world travel authority infrastructure.
* **On-Device Machine Learning:** Sentiment analysis and chatbot intent grounding execute locally using WebAssembly and ONNX Runtime. This eliminates recurring third-party API costs and eliminates cloud latency while maintaining user data privacy.
* **Zero Dedicated Server Overhead:** Built entirely with serverless functions, static edge distribution, and managed PostgreSQL with Row Level Security, ensuring continuous operation with zero maintenance requirements.
---
## Technical Documentation

For in-depth architectural details, database schema explanations, PostgreSQL Row Level Security policies, and performance engineering rationale:

📖 **[Read the Complete Technical Architecture Document: PROJECT_IMPLEMENTATION.md](./PROJECT_IMPLEMENTATION.md)**

For security threat modeling, concurrency collision exception handling, edge CDN rules, and automated testing execution reports:

🛡️ **[Read the Security Hardening, Concurrency & Testing Report: SECURITY_AND_TESTING.md](./SECURITY_AND_TESTING.md)**

---

## Getting Started

### Prerequisites
* Node.js 18.x or higher
* npm 9.x or higher

### Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/Manoj8541/Nicoman-Tourism.git
cd Nicoman-Tourism

# 2. Install all workspace dependencies
npm install
cd client && npm install
cd ../booking-demo && npm install
cd ..

# 3. Configure local environment variables
# Copy client/.env.example to client/.env and provide your project keys

# 4. Launch local development servers
npm run dev

# 5. Run full automated test suite (59 tests across 8 files)
npm test

# 6. Verify TypeScript type contracts
npm run type-check

# 7. Build unified production bundles with self-healing sub-app merge
npm run build
```

---

## ⚖️ Legal, Media & Trademark Disclaimer

> [!NOTE]
> **Non-Commercial Educational & Portfolio Notice**
> 
> * **Educational & Demonstration Purpose:** This software application is developed exclusively for **non-commercial educational, engineering demonstration, and portfolio purposes**. No commercial transactions, booking monetization, or financial processing are conducted through this portal.
> * **Media, Photography & Trademarks:** All destination imagery, hotel photography, ferry vessel names, brand trademarks, and logos displayed within this repository and live demonstration are the property of their respective copyright and intellectual property owners. Visual assets are utilized under the **Fair Use** doctrine (Section 107 of the US Copyright Act and Section 52 of the Indian Copyright Act, 1957) for technological showcase and educational review.
> * **No Official Affiliation:** This project is an independent engineering development and is not officially affiliated with, authorized by, sponsored by, or endorsed by the Directorate of Tourism (Andaman and Nicobar Administration) or any private hotel/ferry operators mentioned herein.
> * **Demonstration Account Privacy & User Data Disclaimer:** While the platform features automated account deletion and privacy vaults, visitors are reminded that this live deployment operates as a publicly accessible demonstration environment. If a visitor voluntarily creates an account using personal email addresses or phone numbers and leaves the account active without deleting it, the developer assumes **no responsibility or liability** for any unauthorized harvesting, exposure, or third-party misuse of that data. Visitors and reviewers are **strongly urged to explore the platform using the provided Demo Admin credentials (`demoadmin@nicoman.com`) or disposable test email addresses**.
> * **DMCA / Content Takedown Safe Harbor:** If you are the copyright owner of any image, media asset, or trademark referenced in this project and wish to have it credited, modified, or permanently removed, please submit a request via [GitHub Issues](https://github.com/Manoj8541/Nicoman-Tourism/issues). Any verified request will be addressed promptly in good faith.
> * **Limitation of Liability & "As-Is" Warranty:** The software and schedules provided herein are for demonstration simulation only and may not reflect real-time maritime conditions. The author assumes no legal liability for travel decisions or bookings made outside this demonstrative environment.

---

## ⭐ Support & Feedback

If you found this project helpful or inspiring, feel free to give it a **Star ⭐** on GitHub!

