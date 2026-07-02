# FinPulse — Stock Market Dashboard

> **Internship Submission Project** | Full-Featured Client-Side FinTech Web Application

---

## 📌 Project Overview

**FinPulse** is a premium, real-time Stock Market Dashboard built entirely with vanilla HTML, CSS, and JavaScript. It simulates the core features of a professional trading terminal — complete with live price simulations, interactive charting, a virtual portfolio simulator, smart price alerts, financial news, and an educational quiz module.

No backend, no build tools, no dependencies. Just open `index.html` in any modern browser and it runs instantly.

---

## 🚀 Features

### 1. 📊 Live Market Dashboard
- **Scrolling Ticker Strip** — Real-time prices for major indices (S&P 500, NASDAQ, Dow Jones, FTSE 100) and top stocks cycling across the top
- **10+ Stock Profiles** — AAPL, MSFT, NVDA, TSLA, GOOGL, AMZN, META, AMD, NFLX, COIN, each with full metadata
- **Interactive ApexCharts** — Candlestick and Area chart modes with **1D / 1W / 1M / 1Y** timeframe switching
- **Key Statistics Panel** — Open price, Day High/Low, Volume, Market Cap, P/E Ratio, Dividend Yield
- **Analyst Technical Rating** — Gradient gauge showing Buy/Sell/Neutral consensus per stock

### 2. 💼 Virtual Portfolio Simulator
- Start with **$100,000 virtual cash** (seeded with demo positions on first load)
- **Buy & Sell orders** with real-time balance and holdings validation
- **30-Day Performance Chart** — Area chart showing your portfolio trajectory
- **Asset Allocation Donut Chart** — Visual breakdown of holdings vs cash
- **Live Holdings Table** — Showing Avg Cost, Current Price, Market Value, and Unrealized P&L — all **updating live** every 1.5 seconds

### 3. ⭐ Customizable Watchlist
- Pin any stock to your personal watchlist from the chart pane
- Watchlist persists across browser sessions via **LocalStorage**
- Click any watchlist item to instantly load that stock's chart

### 4. 🔔 Smart Price Alert Engine
- Create alerts for any stock with **above / below** price conditions
- Alerts fire as **toast notifications** when the simulation price crosses the threshold
- Triggered alerts auto-remove themselves
- Full CRUD: create and delete alerts at any time

### 5. 📰 Market News Feed
- Six curated financial news articles with real Unsplash financial imagery
- Stories cover AI chip market, Fed rate policy, Apple AI, EV sector, and market indices

### 6. 📚 Interactive FinTech Quiz
- 5 carefully designed questions covering P/E ratios, short selling, diversification, bull markets, and order types
- Instant answer feedback with detailed explanations
- Score tracking and results summary with title/certificate

### 7. 🌗 Dark & Light Mode
- Professional dark-mode glassmorphism default
- Smooth toggle to a clean, bright light mode
- Theme persists across sessions via LocalStorage
- Charts auto-update their colors when theme changes

---

## 🗂 Project Structure

```
int4/
├── index.html      ← Main application shell & HTML layout
├── styles.css      ← Design system, layout, animations, components
├── data.js         ← Stock data, news articles, quiz questions, chart generator
├── app.js          ← Core logic: simulation, charts, trading, alerts, quiz
└── README.md       ← This file
```

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| **HTML5 / Semantic CSS** | Application structure and layout |
| **Vanilla CSS** | Design system, glassmorphism, animations |
| **Vanilla JavaScript (ES6+)** | All logic — simulation, state, DOM |
| **ApexCharts (CDN)** | Professional interactive charting library |
| **Google Fonts (Inter, Outfit)** | Premium typography |
| **Browser LocalStorage** | Persistent portfolio, watchlist, alerts, theme |

---

## 📦 How to Run

**Method 1 (Simplest): Open directly in browser**
1. Download / extract the project folder
2. Double-click `index.html` to open in Chrome, Edge, or Firefox

> ⚠️ Note: For `fetch()` requests and some CDN loads, some browsers may require a local server due to CORS. Method 2 is recommended.

**Method 2 (Recommended): Use a local HTTP server**

If you have Node.js installed:
```bash
npx serve .
# OR
npx http-server .
```

If you have Python installed:
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your browser.

---

## 📐 Architecture Decisions

### Brownian-Motion Price Simulation
Stock prices update every **1,500ms** using a random walk algorithm:
```
New Price = Old Price × (1 + random change)
random change ∈ [-volatility, +volatility] + trend_bias
```
Each stock has a defined `volatility` (0.01 – 0.06) and `trend` (bullish, steady, volatile, etc.) which governs its behavior.

### Data Flow
```
STOCK_PROFILES (data.js)
    ↓ deep-cloned into
state.stocks (app.js)
    ↓ mutated every 1.5s by
startSimulation() tick
    ↓ UI reads from state.stocks
    ↓ also checked by
checkPriceAlerts() → showToast()
```

### LocalStorage Persistence
All user data (portfolio, watchlist, alerts, theme) is saved to LocalStorage on every mutation. The app hydrates from LocalStorage on load.

---

## 📊 Stock Coverage

| Symbol | Company | Sector |
|---|---|---|
| AAPL | Apple Inc. | Technology |
| MSFT | Microsoft Corporation | Technology |
| NVDA | NVIDIA Corporation | Semiconductors |
| TSLA | Tesla, Inc. | Automotive |
| GOOGL | Alphabet Inc. | Technology |
| AMZN | Amazon.com, Inc. | E-commerce |
| META | Meta Platforms, Inc. | Social Media |
| AMD | Advanced Micro Devices | Semiconductors |
| NFLX | Netflix, Inc. | Entertainment |
| COIN | Coinbase Global, Inc. | Financial Services |

---

## 🎨 Design System

- **Color Palette**: HSL-curated deep navy (dark) / slate (light) with indigo primary and emerald/rose accents
- **Typography**: Outfit (headings) + Inter (body) from Google Fonts
- **Effects**: CSS `backdrop-filter` glassmorphism, gradient fills, neon box-shadows
- **Animations**: Marquee scroll, fade-in transitions, slide-up entrance, smooth chart updates
- **Responsive**: Works on desktop, tablet, and mobile (sidebar collapses on small screens)

---

## 👨‍💻 Developer Notes

- **No API Keys Required** — All data is locally simulated
- **No npm / build step** — Pure static files; works offline after first CDN load
- **Browser compatibility** — Chrome 80+, Edge 80+, Firefox 75+, Safari 14+

---

*Built with ❤️ as an internship project demonstration of real-world FinTech dashboard design and development.*
