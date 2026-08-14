<div align="center">

# 🪙 Nexus

### An offline-first personal finance panel for the real world — money in your pocket, in your browser, in BRL.

**Nexus is an _operational money dashboard_, not a spreadsheet.** Log a transaction in two taps, watch your cashflow, wallets, cards and goals update instantly — all stored locally in your browser. No account. No cloud. No tracking.

[![Live Demo](https://img.shields.io/badge/Live_Demo-financas.codennomad.com-8b7dff?style=for-the-badge&logo=pwa&logoColor=white)](https://financas.codennomad.com)

<br />

[![Stars](https://img.shields.io/github/stars/codennomad/Nexus?style=for-the-badge&color=fbbf24)](https://github.com/codennomad/Nexus/stargazers)
[![Forks](https://img.shields.io/github/forks/codennomad/Nexus?style=for-the-badge&color=34d399)](https://github.com/codennomad/Nexus/network/members)
[![License](https://img.shields.io/github/license/codennomad/Nexus?style=for-the-badge&color=2dd4bf)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/codennomad/Nexus?style=for-the-badge&color=8b7dff)](https://github.com/codennomad/Nexus/commits)
[![Top Language](https://img.shields.io/github/languages/top/codennomad/Nexus?style=for-the-badge&color=f97316)](https://github.com/codennomad/Nexus)

<br />

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-2D3748?style=for-the-badge&logo=react&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

</div>

---

## 💡 What & Why

Most budgeting apps are either a glorified spreadsheet or a cloud service that wants your bank login. Nexus is neither.

It's an **operational panel** for the money you actually move month to month: a fast quick-entry, a live dashboard, and per-wallet balances that always reconcile. Everything lives in your browser via **IndexedDB** — the app works fully **offline**, installs as a **PWA**, and your financial data never leaves your device.

Built for **BRL** with a domain engine that stores every value in **integer cents** (no floating-point rounding drift), and a **pure, unit-tested calculation core** so the numbers are always right.

## ✨ Features

- 📊 **Dashboard** — live cashflow chart, month totals, and an insight strip that surfaces what changed.
- ⚡ **Quick Entry** — log income/expense/transfer in seconds, with categories and wallet selection.
- 🔁 **Transactions** — searchable, filterable ledger with per-row detail and running balances.
- 🕒 **Timeline** — a chronological, commit-style view of your money history.
- 👛 **Wallets** — checking, cash, savings and investment accounts; balances update from transaction deltas.
- 💳 **Cards** — credit cards with statement/close logic handled by the engine.
- 🧾 **Bills** — recurring and one-off bills, with pay-from-wallet flow.
- 🎯 **Goals** — savings targets with progress rings.
- 📈 **Investments** — track positions and contributions.
- ♻️ **Subscriptions** — recurring charges at a glance.
- 🧩 **Installments** — parceled purchases split across months.
- 📅 **Reports** — calendar heatmap and category breakdowns.
- 🔒 **PIN lock** — optional local lock screen for the app.
- 🔐 **Encrypted sync** *(opt-in)* — end-to-end encrypted backup via a passphrase you choose.
- ⚙️ **Settings** — category manager, demo-data seeding, data export/wipe, PWA install.

> The app starts **empty** so you can enter real values immediately — an opt-in demo dataset is available from Settings.

## 🛠️ Tech Stack

| Layer | Choice |
|---|---|
| Framework | **React 19** + **TypeScript** |
| Build | **Vite 6** (+ `vite-plugin-pwa`) |
| Styling | **Tailwind CSS 4** (`@theme` in `index.css`, no config file) |
| State | **Zustand 5** |
| Charts | **Recharts** |
| Storage | **IndexedDB** via **`idb`** |
| UI primitives | **Radix UI** + **lucide-react** |
| Routing | **React Router 7** |
| Crypto | **Web Crypto API** (AES-GCM / PBKDF2) for encrypted sync |
| Testing | **Vitest** + Testing Library + `fake-indexeddb` |

## 🏗️ Architecture

Nexus follows a **feature-based / clean architecture** split — UI features never touch storage directly; they go through the domain and engine layers.

```
src/
├── app/          # App shell, router, Zustand stores, PIN lock
├── core/
│   ├── domain/   # Pure types + money helpers (money-in-cents)
│   ├── engine/   # Pure calculation engine (cashflow, cards, insights) + tests
│   └── data/     # IndexedDB (idb) repositories, seed, backup, sync engine
├── features/     # One folder per feature (dashboard, transactions, wallets…)
└── shared/       # UI kit, layout, hooks, crypto, PWA prompt
```

Principles:

- **Money in cents** — all amounts are integers; `money.ts` centralizes conversion & formatting so there's zero float drift.
- **Pure, tested engine** — `core/engine/` has no I/O and is fully unit-tested, so financial math is verifiable in isolation.
- **Repository pattern** — `core/data/repositories/` wraps IndexedDB behind typed repos; features depend on interfaces, not on `idb`.
- **Offline-first PWA** — a service worker (Workbox via `vite-plugin-pwa`) makes the app installable and usable with no network.

## 🚀 Getting Started

```bash
# 1. Clone
git clone https://github.com/codennomad/Nexus.git
cd Nexus

# 2. Install
npm install

# 3. Run the dev server → http://localhost:5173
npm run dev

# 4. Production build (type-check + bundle → dist/)
npm run build
npm run preview
```

Other scripts:

```bash
npm run lint      # ESLint
npm run format    # Prettier
```

## 🧪 Testing

The calculation engine and money helpers are covered by Vitest (run against `fake-indexeddb`):

```bash
npm test              # watch mode
npm run test:run      # single run
npm run test:coverage # coverage report
```

Test suites live in `src/core/engine/__tests__/` (`money`, `calculations`, `cards`).

## 📁 Project Structure

```
Nexus/
├── src/               # The Nexus finance PWA (this is the app)
│   ├── app/           # shell, router, stores, lock
│   ├── core/          # domain · engine · data
│   ├── features/      # dashboard, transactions, wallets, cards, ...
│   └── shared/        # ui, layout, hooks, crypto, pwa
├── public/            # icons & manifest assets
├── index.html
├── vite.config.ts     # Vite + PWA config
├── vitest.config.ts
└── tsconfig*.json
```

## 🔐 Privacy

Nexus is **offline-first and private by design**:

- All financial data is stored **locally in your browser** (IndexedDB) — nothing is sent to a server by default.
- There is **no account, no login, no analytics, no tracking**.
- An optional **PIN lock** guards the app on shared devices.
- The optional **sync** feature is **end-to-end encrypted** with a passphrase only you know (Web Crypto API) — the server never sees plaintext.
- You can **export or wipe** all data at any time from Settings.

Your money is your business. Nexus keeps it that way.

## 📸 Screenshots

> Screenshots coming soon.

## 📝 License

Released under the [MIT License](./LICENSE) © 2026 **codennomad**.

<div align="center">
<br />
<sub>Built with ☕ and integer cents.</sub>
</div>
