// app.js - Stock Market Dashboard Core Logic

// ==========================================================================
// 1. Application State Setup
// ==========================================================================
let state = {
  stocks: [],
  watchlist: [],
  portfolio: {
    cash: 100000.00,
    holdings: {} // Format: { SYMBOL: { shares: 10, avgCost: 150.00 } }
  },
  alerts: [],
  currentSelectedSymbol: "AAPL",
  currentChartTimeframe: "1D",
  currentChartType: "candlestick",
  theme: "dark",
  
  // Quiz state
  quizCurrentIndex: 0,
  quizScore: 0,
  quizCompleted: false,
  
  // Charts instances
  charts: {
    main: null,
    portfolioLine: null,
    portfolioDonut: null
  }
};

// ==========================================================================
// 2. Initial Setup and Local Storage Sync
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initAppState();
  initTheme();
  setupEventListeners();
  startSimulation();
  
  // Default view
  switchTab("dashboard");
  loadStockDetails(state.currentSelectedSymbol);
  renderWatchlist();
  renderGainersLosers();
});

function initAppState() {
  // Deep copy stock profiles so we don't mutate data.js source
  state.stocks = JSON.parse(JSON.stringify(STOCK_PROFILES));
  
  // Load Watchlist from LocalStorage or seed defaults
  const cachedWatchlist = localStorage.getItem("stock_dashboard_watchlist");
  if (cachedWatchlist) {
    state.watchlist = JSON.parse(cachedWatchlist);
  } else {
    state.watchlist = ["AAPL", "MSFT", "NVDA", "TSLA"];
    saveWatchlist();
  }

  // Load Portfolio from LocalStorage or seed defaults
  const cachedPortfolio = localStorage.getItem("stock_dashboard_portfolio");
  if (cachedPortfolio) {
    state.portfolio = JSON.parse(cachedPortfolio);
  } else {
    // Seed an initial trade so the dashboard isn't empty and looks high-fidelity on load
    state.portfolio = {
      cash: 85200.00,
      holdings: {
        "AAPL": { shares: 50, avgCost: 178.50 },
        "NVDA": { shares: 10, avgCost: 820.00 },
        "MSFT": { shares: 15, avgCost: 395.00 }
      }
    };
    savePortfolio();
  }

  // Load Alerts
  const cachedAlerts = localStorage.getItem("stock_dashboard_alerts");
  if (cachedAlerts) {
    state.alerts = JSON.parse(cachedAlerts);
  } else {
    state.alerts = [
      { id: "1", symbol: "AAPL", condition: "above", target: 195.00 },
      { id: "2", symbol: "TSLA", condition: "below", target: 165.00 }
    ];
    saveAlerts();
  }
  
  // Load Theme
  const cachedTheme = localStorage.getItem("stock_dashboard_theme");
  if (cachedTheme) {
    state.theme = cachedTheme;
  }
}

function saveWatchlist() {
  localStorage.setItem("stock_dashboard_watchlist", JSON.stringify(state.watchlist));
}

function savePortfolio() {
  localStorage.setItem("stock_dashboard_portfolio", JSON.stringify(state.portfolio));
}

function saveAlerts() {
  localStorage.setItem("stock_dashboard_alerts", JSON.stringify(state.alerts));
}

// ==========================================================================
// 3. Theme Manager
// ==========================================================================
function initTheme() {
  document.body.setAttribute("data-theme", state.theme);
  const themeBtn = document.getElementById("theme-toggle");
  updateThemeIcon(themeBtn);
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem("stock_dashboard_theme", state.theme);
  document.body.setAttribute("data-theme", state.theme);
  
  const themeBtn = document.getElementById("theme-toggle");
  updateThemeIcon(themeBtn);
  
  // Re-render charts to adjust text/grid line colors for the new theme
  rebuildAllCharts();
}

function updateThemeIcon(btn) {
  if (!btn) return;
  if (state.theme === "light") {
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  } else {
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
  }
}

function getChartColors() {
  const isDark = state.theme === "dark";
  return {
    text: isDark ? "#9ca3af" : "#475569",
    grid: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
    tooltipBg: isDark ? "#0d1224" : "#ffffff",
    tooltipBorder: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)"
  };
}

function rebuildAllCharts() {
  if (state.charts.main) {
    state.charts.main.destroy();
    state.charts.main = null;
  }
  if (state.charts.portfolioLine) {
    state.charts.portfolioLine.destroy();
    state.charts.portfolioLine = null;
  }
  if (state.charts.portfolioDonut) {
    state.charts.portfolioDonut.destroy();
    state.charts.portfolioDonut = null;
  }
  
  // Reload current views to trigger chart re-creation
  loadStockDetails(state.currentSelectedSymbol);
  if (document.getElementById("tab-portfolio").classList.contains("active")) {
    renderPortfolioTab();
  }
}

// ==========================================================================
// 4. Tab Routing & UI Updates
// ==========================================================================
function setupEventListeners() {
  // Sidebar Tabs Navigation
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      const tabName = e.currentTarget.getAttribute("data-tab");
      switchTab(tabName);
      
      // Close sidebar on mobile after clicking
      document.querySelector(".sidebar").classList.remove("active");
    });
  });

  // Mobile menu toggle
  const menuToggle = document.getElementById("mobile-menu-toggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      document.querySelector(".sidebar").classList.toggle("active");
    });
  }

  // Theme Toggle Button
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
  }

  // Search autocomplete
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");
  
  searchInput.addEventListener("keyup", (e) => {
    const val = e.target.value.trim().toLowerCase();
    if (val.length < 1) {
      searchResults.style.display = "none";
      return;
    }
    
    const matches = state.stocks.filter(s => 
      s.symbol.toLowerCase().includes(val) || 
      s.name.toLowerCase().includes(val)
    );
    
    if (matches.length > 0) {
      searchResults.innerHTML = matches.map(s => `
        <div class="search-item" onclick="selectStock('${s.symbol}')">
          <div>
            <span class="search-item-symbol">${s.symbol}</span>
            <span class="search-item-name">${s.name}</span>
          </div>
          <span class="trend-indicator ${s.change >= 0 ? 'trend-up' : 'trend-down'}">
            $${s.price.toFixed(2)}
          </span>
        </div>
      `).join("");
      searchResults.style.display = "block";
    } else {
      searchResults.innerHTML = `<div class="search-item" style="color: var(--text-muted)">No matching stocks found</div>`;
      searchResults.style.display = "block";
    }
  });

  // Close search overlay when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-box")) {
      searchResults.style.display = "none";
    }
  });

  // Chart Timeframe toggles
  document.querySelectorAll(".timeframe-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".timeframe-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      state.currentChartTimeframe = e.target.getAttribute("data-timeframe");
      updateMainChart();
    });
  });

  // Chart Type toggles
  document.querySelectorAll(".chart-type-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".chart-type-btn").forEach(b => b.classList.remove("active"));
      const targetBtn = e.target.closest(".chart-type-btn");
      targetBtn.classList.add("active");
      state.currentChartType = targetBtn.getAttribute("data-type");
      updateMainChart();
    });
  });

  // Watchlist pinning/unpinning button
  const pinBtn = document.getElementById("stock-pin-btn");
  if (pinBtn) {
    pinBtn.addEventListener("click", () => {
      const idx = state.watchlist.indexOf(state.currentSelectedSymbol);
      if (idx > -1) {
        state.watchlist.splice(idx, 1);
        showToast("Watchlist", `${state.currentSelectedSymbol} removed from watchlist`, "danger");
      } else {
        state.watchlist.push(state.currentSelectedSymbol);
        showToast("Watchlist", `${state.currentSelectedSymbol} added to watchlist`, "success");
      }
      saveWatchlist();
      renderWatchlist();
      updatePinButtonState();
    });
  }

  // Order Executions Buy/Sell Tabs
  document.querySelectorAll(".order-tab").forEach(tab => {
    tab.addEventListener("click", (e) => {
      document.querySelectorAll(".order-tab").forEach(t => t.classList.remove("active"));
      e.target.classList.add("active");
      
      const orderType = e.target.getAttribute("data-order-type");
      const btn = document.getElementById("order-execute-btn");
      
      if (orderType === "buy") {
        btn.textContent = "Place Buy Order";
        btn.className = "btn-execute buy";
      } else {
        btn.textContent = "Place Sell Order";
        btn.className = "btn-execute sell";
      }
      updateOrderCalculations();
    });
  });

  // Order Quantities Inputs
  const orderQtyInput = document.getElementById("order-qty");
  if (orderQtyInput) {
    orderQtyInput.addEventListener("input", updateOrderCalculations);
  }

  // Execute Simulated Order
  const orderExecuteBtn = document.getElementById("order-execute-btn");
  if (orderExecuteBtn) {
    orderExecuteBtn.addEventListener("click", executeSimulatedOrder);
  }

  // Alert configuration form
  const alertForm = document.getElementById("alert-create-form");
  if (alertForm) {
    alertForm.addEventListener("submit", createPriceAlert);
  }

  // Quiz Navigation buttons
  const quizNextBtn = document.getElementById("quiz-next-btn");
  if (quizNextBtn) {
    quizNextBtn.addEventListener("click", loadNextQuizQuestion);
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  
  // Update nav-links
  document.querySelectorAll(".nav-link").forEach(link => {
    if (link.getAttribute("data-tab") === tabName) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Switch display elements
  document.querySelectorAll(".tab-content").forEach(tab => {
    tab.classList.remove("active");
  });
  
  const currentTabEl = document.getElementById(`tab-${tabName}`);
  if (currentTabEl) {
    currentTabEl.classList.add("active");
  }

  // Trigger tab-specific loaders
  if (tabName === "portfolio") {
    renderPortfolioTab();
  } else if (tabName === "news") {
    renderNewsTab();
  } else if (tabName === "alerts") {
    renderAlertsTab();
  } else if (tabName === "learn") {
    renderQuizTab();
  }
  
  // Render user top bar info
  updateHeaderStats();
}

function updateHeaderStats() {
  const cashValEl = document.getElementById("header-cash-value");
  if (cashValEl) {
    cashValEl.textContent = `$${state.portfolio.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

// Global click handler helper for searches
window.selectStock = function(symbol) {
  document.getElementById("search-input").value = "";
  document.getElementById("search-results").style.display = "none";
  switchTab("dashboard");
  loadStockDetails(symbol);
};

// ==========================================================================
// 5. Dashboard Pane & Stock Loading
// ==========================================================================
function loadStockDetails(symbol) {
  state.currentSelectedSymbol = symbol;
  const stock = state.stocks.find(s => s.symbol === symbol);
  if (!stock) return;

  // Set descriptions, info
  document.getElementById("stock-ticker").textContent = stock.symbol;
  document.getElementById("stock-name").textContent = stock.name;
  document.getElementById("stock-desc-text").textContent = stock.description;
  document.getElementById("stock-sector").textContent = stock.sector;

  // Update dynamic values
  updateStockDetailValues(stock);
  updatePinButtonState();
  updateOrderCalculations();

  // Create chart
  updateMainChart();
}

function updateStockDetailValues(stock) {
  const priceDisplay = document.getElementById("stock-price-val");
  const changeDisplay = document.getElementById("stock-change-val");
  
  if (priceDisplay) priceDisplay.textContent = `$${stock.price.toFixed(2)}`;
  
  if (changeDisplay) {
    const isUp = stock.change >= 0;
    changeDisplay.className = `price-change-pct ${isUp ? 'trend-up' : 'trend-down'}`;
    changeDisplay.innerHTML = `
      ${isUp ? '▲' : '▼'} $${Math.abs(stock.change).toFixed(2)} (${isUp ? '+' : ''}${stock.changePercent.toFixed(2)}%)
    `;
  }

  // Key Statistics
  const updateStat = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  updateStat("stat-open", `$${stock.open.toFixed(2)}`);
  updateStat("stat-high", `$${stock.high.toFixed(2)}`);
  updateStat("stat-low", `$${stock.low.toFixed(2)}`);
  updateStat("stat-volume", stock.volume);
  updateStat("stat-market-cap", stock.marketCap);
  updateStat("stat-pe", stock.peRatio);
  updateStat("stat-dividend", stock.dividendYield);
  
  // Technical indicator rating
  let score = 50; // Neutral default
  if (stock.trend === 'hyper-bullish') score = 92;
  else if (stock.trend === 'bullish') score = 78;
  else if (stock.trend === 'steady') score = 56;
  else if (stock.trend === 'volatile') score = 45;
  else if (stock.trend === 'hyper-volatile') score = 38;
  
  const ratingFill = document.getElementById("tech-rating-fill");
  if (ratingFill) ratingFill.style.width = `${score}%`;
  
  const ratingBadge = document.getElementById("tech-rating-badge");
  if (ratingBadge) {
    if (score >= 75) {
      ratingBadge.textContent = "STRONG BUY";
      ratingBadge.className = "rating-badge trend-up-bg trend-up";
    } else if (score >= 55) {
      ratingBadge.textContent = "BUY / ACCUMULATE";
      ratingBadge.className = "rating-badge trend-up-bg trend-up";
    } else if (score >= 45) {
      ratingBadge.textContent = "HOLD / NEUTRAL";
      ratingBadge.className = "rating-badge";
      ratingBadge.style.color = "var(--text-secondary)";
      ratingBadge.style.background = "rgba(255,255,255,0.03)";
    } else {
      ratingBadge.textContent = "STRONG SELL";
      ratingBadge.className = "rating-badge trend-down-bg trend-down";
    }
  }
}

function updatePinButtonState() {
  const pinBtn = document.getElementById("stock-pin-btn");
  if (!pinBtn) return;
  const isPinned = state.watchlist.includes(state.currentSelectedSymbol);
  
  if (isPinned) {
    pinBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    pinBtn.title = "Remove from Watchlist";
  } else {
    pinBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    pinBtn.title = "Add to Watchlist";
  }
}

// ==========================================================================
// 6. ApexCharts Configurations
// ==========================================================================
function updateMainChart() {
  const stock = state.stocks.find(s => s.symbol === state.currentSelectedSymbol);
  if (!stock) return;
  
  // Programmatically fetch chart data from data.js generator
  const rawData = generateHistoricalData(
    stock.symbol, 
    state.currentChartTimeframe, 
    stock.price, 
    stock.volatility, 
    stock.trend
  );
  
  const chartColors = getChartColors();
  const upColor = "#10b981";
  const downColor = "#f43f5e";
  
  let seriesData = [];
  if (state.currentChartType === 'candlestick') {
    seriesData = rawData; // Format is already { x: timestamp, y: [O,H,L,C] }
  } else {
    // Format for Area Chart is { x: timestamp, y: closePrice }
    seriesData = rawData.map(pt => ({
      x: pt.x,
      y: pt.y[3] // Close price
    }));
  }

  const options = {
    series: [{
      name: stock.symbol,
      data: seriesData
    }],
    chart: {
      type: state.currentChartType,
      height: 350,
      background: 'transparent',
      toolbar: {
        show: false
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 200
        }
      }
    },
    theme: {
      mode: state.theme
    },
    stroke: {
      width: state.currentChartType === 'area' ? 2.5 : 1,
      colors: state.currentChartType === 'area' ? [state.theme === 'dark' ? '#6366f1' : '#4f46e5'] : undefined
    },
    fill: {
      type: 'gradient',
      gradient: state.currentChartType === 'area' ? {
        shadeIntensity: 1,
        opacityFrom: 0.35,
        opacityTo: 0.02,
        stops: [0, 90, 100],
        colorStops: []
      } : undefined
    },
    grid: {
      borderColor: chartColors.grid,
      strokeDashArray: 4,
      xaxis: {
        lines: { show: false }
      },
      yaxis: {
        lines: { show: true }
      }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        style: {
          colors: chartColors.text,
          fontSize: '11px',
          fontFamily: 'Inter'
        }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        formatter: function (value) {
          return "$" + value.toFixed(2);
        },
        style: {
          colors: chartColors.text,
          fontSize: '11px',
          fontFamily: 'Inter'
        }
      }
    },
    tooltip: {
      theme: state.theme,
      x: {
        format: state.currentChartTimeframe === '1D' ? 'dd MMM HH:mm' : 'dd MMM yyyy'
      },
      style: {
        fontFamily: 'Inter',
        fontSize: '12px'
      }
    },
    colors: state.currentChartType === 'candlestick' ? [
      function({ value }) {
        // High fidelity candle coloring
        return upColor;
      }
    ] : [state.theme === 'dark' ? '#6366f1' : '#4f46e5'],
    plotOptions: state.currentChartType === 'candlestick' ? {
      candlestick: {
        colors: {
          upward: upColor,
          downward: downColor
        },
        wick: {
          useFillColor: true
        }
      }
    } : {}
  };

  const chartContainer = document.getElementById("main-stock-chart");
  if (!chartContainer) return;
  
  if (state.charts.main) {
    state.charts.main.updateOptions(options);
  } else {
    state.charts.main = new ApexCharts(chartContainer, options);
    state.charts.main.render();
  }
}

// ==========================================================================
// 7. Watchlists & Tickers Render
// ==========================================================================
function renderWatchlist() {
  const watchlistContainer = document.getElementById("watchlist-items-list");
  if (!watchlistContainer) return;

  if (state.watchlist.length === 0) {
    watchlistContainer.innerHTML = `<div style="text-align:center; padding:20px; color:var(--text-muted); font-size:0.85rem;">Watchlist is empty. Search a stock and click Star to pin.</div>`;
    return;
  }

  watchlistContainer.innerHTML = state.watchlist.map(sym => {
    const stock = state.stocks.find(s => s.symbol === sym);
    if (!stock) return '';
    
    const isUp = stock.change >= 0;
    
    return `
      <div class="watchlist-item" onclick="selectStock('${stock.symbol}')">
        <div class="watchlist-item-left">
          <span class="watchlist-symbol">${stock.symbol}</span>
          <span class="watchlist-name">${stock.name}</span>
        </div>
        <div class="watchlist-item-right">
          <span class="watchlist-price">$${stock.price.toFixed(2)}</span>
          <span class="watchlist-change ${isUp ? 'trend-up' : 'trend-down'}">
            ${isUp ? '+' : ''}${stock.changePercent.toFixed(2)}%
          </span>
        </div>
      </div>
    `;
  }).join("");
}

function renderGainersLosers() {
  const gainerTab = document.getElementById("gainers-tab");
  const loserTab = document.getElementById("losers-tab");
  const listContainer = document.getElementById("gain-lose-list-container");
  
  if (!listContainer) return;

  // Sorting
  const sortedStocks = [...state.stocks].sort((a, b) => b.changePercent - a.changePercent);
  
  const showGainers = gainerTab.classList.contains("active");
  const filtered = showGainers ? sortedStocks.slice(0, 4) : sortedStocks.reverse().slice(0, 4);

  listContainer.innerHTML = filtered.map(s => {
    const isUp = s.change >= 0;
    return `
      <div class="gain-lose-row" onclick="selectStock('${s.symbol}')">
        <span class="gain-lose-row-symbol">${s.symbol}</span>
        <span class="gain-lose-row-price">$${s.price.toFixed(2)}</span>
        <span class="trend-indicator ${isUp ? 'trend-up' : 'trend-down'} ${isUp ? 'trend-up-bg' : 'trend-down-bg'}">
          ${isUp ? '+' : ''}${s.changePercent.toFixed(2)}%
        </span>
      </div>
    `;
  }).join("");

  // Setup tab click event bindings
  gainerTab.onclick = () => {
    gainerTab.classList.add("active");
    loserTab.classList.remove("active");
    renderGainersLosers();
  };
  loserTab.onclick = () => {
    loserTab.classList.add("active");
    gainerTab.classList.remove("active");
    renderGainersLosers();
  };
}

function updateTickerStrip() {
  const tickerContent = document.getElementById("ticker-content-container");
  if (!tickerContent) return;

  // Render indices and some stock tickers
  const marketIndices = [
    { name: "S&P 500", val: 5130.20, change: 48.30, changePct: 0.95 },
    { name: "NASDAQ", val: 16274.90, change: 180.12, changePct: 1.12 },
    { name: "DOW JONES", val: 39087.38, change: -68.42, changePct: -0.17 },
    { name: "FTSE 100", val: 7684.30, change: 25.10, changePct: 0.33 }
  ];

  // We map indices and top stocks
  let tickerHtml = marketIndices.map(ind => {
    const isUp = ind.change >= 0;
    return `
      <div class="ticker-item">
        <span class="ticker-name">${ind.name}</span>
        <span class="ticker-val">${ind.val.toLocaleString()}</span>
        <span class="ticker-change ${isUp ? 'trend-up' : 'trend-down'}">
          ${isUp ? '▲' : '▼'} ${ind.changePct.toFixed(2)}%
        </span>
      </div>
    `;
  }).join("");

  // Add major stock tags
  state.stocks.slice(0, 5).forEach(s => {
    const isUp = s.change >= 0;
    tickerHtml += `
      <div class="ticker-item">
        <span class="ticker-name">${s.symbol}</span>
        <span class="ticker-val">$${s.price.toFixed(2)}</span>
        <span class="ticker-change ${isUp ? 'trend-up' : 'trend-down'}">
          ${isUp ? '▲' : '▼'} ${s.changePercent.toFixed(2)}%
        </span>
      </div>
    `;
  });

  tickerContent.innerHTML = tickerHtml + tickerHtml; // Double up to create continuous loop
}

// ==========================================================================
// 8. Simulated Trading Logic
// ==========================================================================
function updateOrderCalculations() {
  const stock = state.stocks.find(s => s.symbol === state.currentSelectedSymbol);
  if (!stock) return;

  const qtyInput = document.getElementById("order-qty");
  const qty = parseInt(qtyInput.value) || 0;
  
  const price = stock.price;
  const total = qty * price;
  
  const activeTabEl = document.querySelector(".order-tab.active");
  const orderType = activeTabEl ? activeTabEl.getAttribute("data-order-type") : "buy";
  
  // Bind values to simulator card text
  document.getElementById("order-est-price").textContent = `$${price.toFixed(2)}`;
  document.getElementById("order-est-total").textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const powerLabel = document.getElementById("buying-power-label");
  const powerVal = document.getElementById("buying-power-value");

  if (orderType === "buy") {
    powerLabel.textContent = "Buying Power:";
    powerVal.textContent = `$${state.portfolio.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } else {
    powerLabel.textContent = "Shares Owned:";
    const owned = state.portfolio.holdings[stock.symbol];
    powerVal.textContent = owned ? `${owned.shares} shares` : "0 shares";
  }
}

function executeSimulatedOrder() {
  const stock = state.stocks.find(s => s.symbol === state.currentSelectedSymbol);
  if (!stock) return;

  const qtyInput = document.getElementById("order-qty");
  const qty = parseInt(qtyInput.value) || 0;

  if (qty <= 0) {
    showToast("Trading Desk", "Please enter a valid quantity of shares.", "danger");
    return;
  }

  const price = stock.price;
  const cost = qty * price;
  
  const activeTabEl = document.querySelector(".order-tab.active");
  const orderType = activeTabEl ? activeTabEl.getAttribute("data-order-type") : "buy";

  if (orderType === "buy") {
    // Check cash balance
    if (state.portfolio.cash < cost) {
      showToast("Trading Desk", `Insufficient funds. Cost is $${cost.toFixed(2)}, but you only have $${state.portfolio.cash.toFixed(2)}`, "danger");
      return;
    }

    // Execute Buy
    state.portfolio.cash -= cost;
    
    if (state.portfolio.holdings[stock.symbol]) {
      const currentHolding = state.portfolio.holdings[stock.symbol];
      const newShares = currentHolding.shares + qty;
      const newAvg = ((currentHolding.shares * currentHolding.avgCost) + cost) / newShares;
      
      currentHolding.shares = newShares;
      currentHolding.avgCost = newAvg;
    } else {
      state.portfolio.holdings[stock.symbol] = {
        shares: qty,
        avgCost: price
      };
    }

    showToast("Trading Desk", `Successfully bought ${qty} shares of ${stock.symbol} at $${price.toFixed(2)}`, "success");

  } else {
    // Check owned shares
    const owned = state.portfolio.holdings[stock.symbol];
    if (!owned || owned.shares < qty) {
      showToast("Trading Desk", `Insufficient shares. You want to sell ${qty} but own ${owned ? owned.shares : 0} of ${stock.symbol}`, "danger");
      return;
    }

    // Execute Sell
    state.portfolio.cash += cost;
    owned.shares -= qty;
    
    if (owned.shares === 0) {
      delete state.portfolio.holdings[stock.symbol];
    }

    showToast("Trading Desk", `Successfully sold ${qty} shares of ${stock.symbol} at $${price.toFixed(2)}`, "success");
  }

  // Clear inputs and reload
  qtyInput.value = 1;
  savePortfolio();
  updateHeaderStats();
  updateOrderCalculations();
  
  // If user is on portfolio page, refresh charts and holdings
  if (state.activeTab === "portfolio") {
    renderPortfolioTab();
  }
}

// ==========================================================================
// 9. Portfolio Tab Rendering
// ==========================================================================
function renderPortfolioTab() {
  updateHeaderStats();

  // Calculate holdings equity and totals
  let totalEquity = 0;
  let totalCost = 0;
  const holdingsList = [];

  for (const sym in state.portfolio.holdings) {
    const hold = state.portfolio.holdings[sym];
    const stock = state.stocks.find(s => s.symbol === sym);
    if (!stock) continue;

    const currentVal = hold.shares * stock.price;
    const currentCost = hold.shares * hold.avgCost;
    const profitLoss = currentVal - currentCost;
    const plPercent = currentCost > 0 ? (profitLoss / currentCost) * 100 : 0;

    totalEquity += currentVal;
    totalCost += currentCost;

    holdingsList.push({
      symbol: sym,
      name: stock.name,
      shares: hold.shares,
      avgCost: hold.avgCost,
      currentPrice: stock.price,
      currentVal: currentVal,
      profitLoss: profitLoss,
      plPercent: plPercent
    });
  }

  const portfolioValue = totalEquity + state.portfolio.cash;
  const totalPL = portfolioValue - (totalCost + state.portfolio.cash);
  const totalPLPercent = totalCost > 0 ? (totalPL / totalCost) * 100 : 0;

  // Bind portfolio summary elements
  document.getElementById("port-total-value").textContent = `$${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById("port-cash-balance").textContent = `$${state.portfolio.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById("port-holdings-value").textContent = `$${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const plEl = document.getElementById("port-total-pl");
  if (plEl) {
    const isUp = totalPL >= 0;
    plEl.className = `analytics-card-val ${isUp ? 'trend-up' : 'trend-down'}`;
    plEl.innerHTML = `
      $${totalPL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
      <span style="font-size:0.9rem; font-weight:600;">(${isUp ? '+' : ''}${totalPLPercent.toFixed(2)}%)</span>
    `;
  }

  // Render holdings table
  const tbody = document.getElementById("portfolio-holdings-body");
  if (tbody) {
    if (holdingsList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:var(--text-muted)">No active holdings. Buy stocks on the Dashboard.</td></tr>`;
    } else {
      tbody.innerHTML = holdingsList.map(h => {
        const isUp = h.profitLoss >= 0;
        return `
          <tr style="cursor: pointer;" onclick="selectStock('${h.symbol}')">
            <td>
              <div class="holdings-symbol-block">
                <span class="holdings-badge">${h.symbol}</span>
                <span class="holdings-name">${h.name}</span>
              </div>
            </td>
            <td>${h.shares}</td>
            <td>$${h.avgCost.toFixed(2)}</td>
            <td>$${h.currentPrice.toFixed(2)}</td>
            <td><strong>$${h.currentVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
            <td>
              <span class="${isUp ? 'trend-up' : 'trend-down'}" style="font-weight: 600;">
                ${isUp ? '+' : ''}$${h.profitLoss.toFixed(2)}
              </span>
              <div class="holdings-pl-percent ${isUp ? 'trend-up' : 'trend-down'}">
                ${isUp ? '+' : ''}${h.plPercent.toFixed(2)}%
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  // Render portfolio charts
  renderPortfolioPerformanceChart(portfolioValue);
  renderPortfolioDonutChart(holdingsList);
}

function renderPortfolioPerformanceChart(currentVal) {
  const chartContainer = document.getElementById("portfolio-line-chart");
  if (!chartContainer) return;

  // Generate 30 days of mock portfolio history ending with current value
  const pointsCount = 30;
  const historyData = [];
  let baseValue = currentVal * 0.92; // Assume a nice 8% overall gain
  let timeStep = 24 * 60 * 60 * 1000;
  let now = new Date();
  let timeStamp = now.getTime() - (pointsCount * timeStep);

  for (let i = 0; i < pointsCount - 1; i++) {
    timeStamp += timeStep;
    // Walk slowly towards current balance
    const stepDiff = (currentVal - baseValue) / (pointsCount - i);
    baseValue += stepDiff + (Math.random() - 0.45) * (currentVal * 0.01);
    historyData.push({
      x: timeStamp,
      y: parseFloat(baseValue.toFixed(2))
    });
  }

  // End exactly on current value
  historyData.push({
    x: now.getTime(),
    y: parseFloat(currentVal.toFixed(2))
  });

  const chartColors = getChartColors();
  const options = {
    series: [{
      name: "Portfolio Balance",
      data: historyData
    }],
    chart: {
      type: 'area',
      height: 250,
      background: 'transparent',
      toolbar: { show: false }
    },
    stroke: {
      width: 2.5,
      colors: [state.theme === 'dark' ? '#6366f1' : '#4f46e5']
    },
    grid: {
      borderColor: chartColors.grid,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        style: {
          colors: chartColors.text,
          fontFamily: 'Inter',
          fontSize: '10px'
        }
      }
    },
    yaxis: {
      labels: {
        formatter: function(val) {
          return "$" + val.toLocaleString('en-US', { maximumFractionDigits: 0 });
        },
        style: {
          colors: chartColors.text,
          fontFamily: 'Inter',
          fontSize: '10px'
        }
      }
    },
    tooltip: {
      theme: state.theme,
      style: { fontFamily: 'Inter', fontSize: '11px' }
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.3,
        opacityTo: 0.01,
        stops: [0, 95]
      }
    }
  };

  if (state.charts.portfolioLine) {
    state.charts.portfolioLine.updateOptions(options);
  } else {
    state.charts.portfolioLine = new ApexCharts(chartContainer, options);
    state.charts.portfolioLine.render();
  }
}

function renderPortfolioDonutChart(holdingsList) {
  const chartContainer = document.getElementById("portfolio-donut-chart");
  if (!chartContainer) return;

  const labels = holdingsList.map(h => h.symbol);
  const series = holdingsList.map(h => parseFloat(h.currentVal.toFixed(2)));

  // Add Cash as its own slice
  labels.push("CASH");
  series.push(parseFloat(state.portfolio.cash.toFixed(2)));

  const isDark = state.theme === "dark";
  const options = {
    series: series,
    chart: {
      type: 'donut',
      height: 250,
      background: 'transparent'
    },
    labels: labels,
    stroke: {
      show: true,
      width: 2,
      colors: [isDark ? '#12192f' : '#ffffff']
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      position: 'bottom',
      fontSize: '11px',
      fontFamily: 'Inter',
      labels: {
        colors: isDark ? "#9ca3af" : "#475569"
      }
    },
    tooltip: {
      theme: state.theme
    },
    colors: [
      '#6366f1', // Indigo
      '#10b981', // Emerald
      '#f59e0b', // Amber
      '#ec4899', // Pink
      '#8b5cf6', // Violet
      '#14b8a6', // Teal
      '#3b82f6'  // Blue (often Cash)
    ]
  };

  if (state.charts.portfolioDonut) {
    state.charts.portfolioDonut.updateOptions(options);
  } else {
    state.charts.portfolioDonut = new ApexCharts(chartContainer, options);
    state.charts.portfolioDonut.render();
  }
}

// ==========================================================================
// 10. News Feed Rendering
// ==========================================================================
function renderNewsTab() {
  const newsContainer = document.getElementById("news-feed-container");
  if (!newsContainer) return;

  newsContainer.innerHTML = NEWS_ARTICLES.map(art => `
    <div class="card news-card">
      <div class="news-image" style="background-image: url('${art.image}')">
        <span class="news-meta-badge">${art.source}</span>
      </div>
      <div class="news-content">
        <div class="news-date">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${art.time}
        </div>
        <h3 class="news-heading">${art.title}</h3>
        <p class="news-snippet">${art.summary}</p>
        <a href="${art.url}" class="news-link" onclick="event.preventDefault(); showToast('News Reader', 'Full article loading simulated successfully.', 'success');">
          Read Full Story →
        </a>
      </div>
    </div>
  `).join("");
}

// ==========================================================================
// 11. Smart Price Alerts Engine
// ==========================================================================
function renderAlertsTab() {
  // Populate stock dropdown selector in creation form
  const select = document.getElementById("alert-symbol-select");
  if (select) {
    select.innerHTML = state.stocks.map(s => `
      <option value="${s.symbol}">${s.symbol} - ${s.name}</option>
    `).join("");
  }
  
  renderActiveAlertsList();
}

function renderActiveAlertsList() {
  const list = document.getElementById("active-alerts-items");
  if (!list) return;

  if (state.alerts.length === 0) {
    list.innerHTML = `<div style="text-align:center; padding:30px; color:var(--text-muted); font-size:0.85rem;">No active price alerts. Use the left panel to configure alerts.</div>`;
    return;
  }

  list.innerHTML = state.alerts.map(a => {
    const condWord = a.condition === "above" ? "goes above" : "drops below";
    return `
      <div class="alert-card-item">
        <div class="alert-card-details">
          <div class="alert-type-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
          </div>
          <div>
            <div class="alert-text">Trigger alert if <strong>${a.symbol}</strong> ${condWord} <strong>$${a.target.toFixed(2)}</strong></div>
            <div class="alert-subtext">Active monitoring...</div>
          </div>
        </div>
        <button class="btn-delete-alert" onclick="deleteAlert('${a.id}')" title="Delete Alert">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
        </button>
      </div>
    `;
  }).join("");
}

function createPriceAlert(e) {
  e.preventDefault();
  
  const symbol = document.getElementById("alert-symbol-select").value;
  const condition = document.getElementById("alert-condition-select").value;
  const targetInput = document.getElementById("alert-target-price");
  const target = parseFloat(targetInput.value);

  if (isNaN(target) || target <= 0) {
    showToast("Alerts Manager", "Please enter a valid target price.", "danger");
    return;
  }

  const newAlert = {
    id: Date.now().toString(),
    symbol: symbol,
    condition: condition,
    target: target
  };

  state.alerts.push(newAlert);
  saveAlerts();
  
  targetInput.value = "";
  renderActiveAlertsList();
  showToast("Alerts Manager", `Price alert created for ${symbol} when price goes ${condition} $${target.toFixed(2)}`, "success");
}

window.deleteAlert = function(id) {
  state.alerts = state.alerts.filter(a => a.id !== id);
  saveAlerts();
  renderActiveAlertsList();
  showToast("Alerts Manager", "Price alert removed.", "danger");
};

// ==========================================================================
// 12. Learning and Quiz Module
// ==========================================================================
function renderQuizTab() {
  state.quizCurrentIndex = 0;
  state.quizScore = 0;
  state.quizCompleted = false;
  
  loadQuizQuestion();
}

function loadQuizQuestion() {
  const container = document.getElementById("quiz-module-container");
  if (!container) return;

  const currentQ = QUIZ_QUESTIONS[state.quizCurrentIndex];
  const progressPercent = (state.quizCurrentIndex / QUIZ_QUESTIONS.length) * 100;

  container.innerHTML = `
    <div class="card quiz-card">
      <div class="quiz-header">
        <div class="quiz-progress-container">
          <div class="quiz-progress-text">
            <span>QUESTION ${state.quizCurrentIndex + 1} OF ${QUIZ_QUESTIONS.length}</span>
            <span>${Math.round(progressPercent)}% Complete</span>
          </div>
          <div class="quiz-progress-bar">
            <div class="quiz-progress-fill" style="width: ${progressPercent}%"></div>
          </div>
        </div>
        <div class="quiz-score-badge">SCORE: ${state.quizScore}/${QUIZ_QUESTIONS.length}</div>
      </div>
      <h3 class="quiz-question-title">${currentQ.question}</h3>
      <div class="quiz-options-list">
        ${currentQ.options.map((opt, idx) => `
          <div class="quiz-option" onclick="handleQuizAnswer(${idx})">
            <span class="quiz-option-letter">${String.fromCharCode(65 + idx)}</span>
            <span>${opt}</span>
          </div>
        `).join("")}
      </div>
      <div class="quiz-explanation-box" id="quiz-explanation">
        <strong>Explanation:</strong> <span id="quiz-explanation-text"></span>
      </div>
      <div class="quiz-action-bar">
        <button class="btn-next-quiz" id="quiz-next-btn" style="display:none;" onclick="loadNextQuizQuestion()">
          Next Question →
        </button>
      </div>
    </div>
  `;
}

window.handleQuizAnswer = function(selectedIndex) {
  const currentQ = QUIZ_QUESTIONS[state.quizCurrentIndex];
  const optionsEls = document.querySelectorAll(".quiz-option");
  
  // Disable further clicks
  optionsEls.forEach(el => el.onclick = null);

  const correctIdx = currentQ.answer;
  const isCorrect = selectedIndex === correctIdx;

  if (isCorrect) {
    state.quizScore++;
    optionsEls[selectedIndex].classList.add("correct");
    showToast("Quiz Module", "Correct Answer! Well done.", "success");
  } else {
    optionsEls[selectedIndex].classList.add("wrong");
    optionsEls[correctIdx].classList.add("correct");
    showToast("Quiz Module", "Incorrect Answer.", "danger");
  }

  // Render score badge
  const scoreBadge = document.querySelector(".quiz-score-badge");
  if (scoreBadge) scoreBadge.textContent = `SCORE: ${state.quizScore}/${QUIZ_QUESTIONS.length}`;

  // Show explanation
  const explanationBox = document.getElementById("quiz-explanation");
  const explanationText = document.getElementById("quiz-explanation-text");
  if (explanationBox && explanationText) {
    explanationText.textContent = currentQ.explanation;
    explanationBox.style.display = "block";
  }

  // Show next button
  const nextBtn = document.getElementById("quiz-next-btn");
  if (nextBtn) nextBtn.style.display = "block";
};

window.loadNextQuizQuestion = function() {
  state.quizCurrentIndex++;
  
  if (state.quizCurrentIndex < QUIZ_QUESTIONS.length) {
    loadQuizQuestion();
  } else {
    renderQuizResults();
  }
};

function renderQuizResults() {
  const container = document.getElementById("quiz-module-container");
  if (!container) return;

  const scorePct = (state.quizScore / QUIZ_QUESTIONS.length) * 100;
  let title = "Stock Market Novice";
  let desc = "You are starting your investment journey. Study terms like P/E and diversification to improve!";
  
  if (scorePct === 100) {
    title = "FinTech Wall Street Guru!";
    desc = "Perfect score! You fully grasp fundamental market valuation, hedging, risk management, and order structures.";
  } else if (scorePct >= 80) {
    title = "Pro Portfolio Manager";
    desc = "Outstanding performance. You have a solid grasp of financial concepts and indicators.";
  } else if (scorePct >= 50) {
    title = "Smart Retail Trader";
    desc = "Good effort. You understand the basics, but review key metrics before trading real cash.";
  }

  container.innerHTML = `
    <div class="card quiz-card quiz-result-view">
      <div class="quiz-result-icon">🎓</div>
      <h2 class="quiz-result-title">${title}</h2>
      <p style="color:var(--text-secondary); max-width: 450px; line-height: 1.5;">${desc}</p>
      <div class="quiz-result-score">${state.quizScore} / ${QUIZ_QUESTIONS.length}</div>
      <p style="color:var(--text-muted); font-size:0.85rem;">Score percentage: ${Math.round(scorePct)}%</p>
      <button class="btn-restart-quiz" onclick="renderQuizTab()">Take Quiz Again</button>
    </div>
  `;
}

// ==========================================================================
// 13. Brownian-Motion Stock Prices Simulation Engine
// ==========================================================================
function startSimulation() {
  // Update values instantly on load
  updateTickerStrip();
  
  setInterval(() => {
    state.stocks.forEach(s => {
      // Small random walk (price change)
      // Base volatility modifier
      let trendBias = 0;
      if (s.trend === 'hyper-bullish') trendBias = 0.005;
      else if (s.trend === 'bullish') trendBias = 0.0015;
      else if (s.trend === 'steady') trendBias = 0.0003;
      else if (s.trend === 'volatile') trendBias = -0.0008;
      else if (s.trend === 'hyper-volatile') trendBias = 0.002;

      const changeFactor = (Math.random() - 0.485 + trendBias) * s.volatility;
      const oldPrice = s.price;
      s.price = parseFloat((oldPrice * (1 + changeFactor)).toFixed(2));
      
      // Ensure positive values
      if (s.price < 0.5) s.price = 0.5;

      // Update calculations
      s.change = parseFloat((s.price - s.open).toFixed(2));
      s.changePercent = parseFloat(((s.change / s.open) * 100).toFixed(2));
      
      if (s.price > s.high) s.high = s.price;
      if (s.price < s.low) s.low = s.price;

      // Active alert checker
      checkPriceAlerts(s);
    });

    // 1. Update ticker scroll values
    updateTickerStrip();

    // 2. Update current stock display if active in dashboard
    if (state.activeTab === "dashboard") {
      const currentStock = state.stocks.find(s => s.symbol === state.currentSelectedSymbol);
      if (currentStock) {
        updateStockDetailValues(currentStock);
        updateOrderCalculations();
        
        // Dynamically nudge the last chart point to follow simulated price ticks
        if (state.charts.main) {
          const series = state.charts.main.w.globals.series[0];
          if (series && series.length > 0) {
            const seriesData = state.charts.main.w.config.series[0].data;
            const lastIndex = seriesData.length - 1;
            
            if (lastIndex >= 0) {
              if (state.currentChartType === 'candlestick') {
                // Update close & high/low of last candle
                const lastCandle = [...seriesData[lastIndex].y]; // [open, high, low, close]
                lastCandle[3] = currentStock.price; // Update close
                if (currentStock.price > lastCandle[1]) lastCandle[1] = currentStock.price; // High
                if (currentStock.price < lastCandle[2]) lastCandle[2] = currentStock.price; // Low
                seriesData[lastIndex].y = lastCandle;
              } else {
                // Update close price
                seriesData[lastIndex].y = currentStock.price;
              }
              // Lightweight update (non-intrusive)
              state.charts.main.updateSeries([{ data: seriesData }], false); // false disables reset animation
            }
          }
        }
      }
      
      // Update watchlist widget prices
      renderWatchlist();
      renderGainersLosers();
    }

    // 3. Update portfolio tab metrics and tables if portfolio tab active
    if (state.activeTab === "portfolio") {
      // Re-run portfolio calculations to update changing equity live!
      let totalEquity = 0;
      let totalCost = 0;
      const holdingsList = [];

      for (const sym in state.portfolio.holdings) {
        const hold = state.portfolio.holdings[sym];
        const stock = state.stocks.find(s => s.symbol === sym);
        if (!stock) continue;

        const currentVal = hold.shares * stock.price;
        const currentCost = hold.shares * hold.avgCost;
        const profitLoss = currentVal - currentCost;
        const plPercent = currentCost > 0 ? (profitLoss / currentCost) * 100 : 0;

        totalEquity += currentVal;
        totalCost += currentCost;

        holdingsList.push({
          symbol: sym,
          shares: hold.shares,
          avgCost: hold.avgCost,
          currentPrice: stock.price,
          currentVal: currentVal,
          profitLoss: profitLoss,
          plPercent: plPercent
        });
      }

      const portfolioValue = totalEquity + state.portfolio.cash;
      const totalPL = portfolioValue - (totalCost + state.portfolio.cash);
      const totalPLPercent = totalCost > 0 ? (totalPL / totalCost) * 100 : 0;

      // Update text fields live
      document.getElementById("port-total-value").textContent = `$${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      document.getElementById("port-holdings-value").textContent = `$${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      
      const plEl = document.getElementById("port-total-pl");
      if (plEl) {
        const isUp = totalPL >= 0;
        plEl.className = `analytics-card-val ${isUp ? 'trend-up' : 'trend-down'}`;
        plEl.innerHTML = `
          $${totalPL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
          <span style="font-size:0.9rem; font-weight:600;">(${isUp ? '+' : ''}${totalPLPercent.toFixed(2)}%)</span>
        `;
      }

      // Update prices on the holdings table lines
      const tbody = document.getElementById("portfolio-holdings-body");
      if (tbody && holdingsList.length > 0) {
        holdingsList.forEach((h, index) => {
          const row = tbody.rows[index];
          if (row && row.cells[0].innerText.includes(h.symbol)) {
            const isUp = h.profitLoss >= 0;
            // Update current price
            row.cells[3].innerText = `$${h.currentPrice.toFixed(2)}`;
            // Update current value
            row.cells[4].innerHTML = `<strong>$${h.currentVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>`;
            // Update P/L
            row.cells[5].innerHTML = `
              <span class="${isUp ? 'trend-up' : 'trend-down'}" style="font-weight: 600;">
                ${isUp ? '+' : ''}$${h.profitLoss.toFixed(2)}
              </span>
              <div class="holdings-pl-percent ${isUp ? 'trend-up' : 'trend-down'}">
                ${isUp ? '+' : ''}${h.plPercent.toFixed(2)}%
              </div>
            `;
          }
        });
      }
    }
  }, 1500);
}

function checkPriceAlerts(stock) {
  const triggeredAlerts = [];
  
  state.alerts.forEach((alert) => {
    if (alert.symbol === stock.symbol) {
      if (alert.condition === "above" && stock.price >= alert.target) {
        triggeredAlerts.push(alert);
      } else if (alert.condition === "below" && stock.price <= alert.target) {
        triggeredAlerts.push(alert);
      }
    }
  });

  if (triggeredAlerts.length > 0) {
    triggeredAlerts.forEach(alert => {
      const condText = alert.condition === "above" ? "exceeded" : "dropped below";
      showToast(
        "PRICE ALERT!", 
        `${alert.symbol} has ${condText} $${alert.target.toFixed(2)} (Current price: $${stock.price.toFixed(2)})`, 
        alert.condition === "above" ? "success" : "danger"
      );
      
      // Remove triggered alert
      state.alerts = state.alerts.filter(a => a.id !== alert.id);
    });
    
    saveAlerts();
    if (state.activeTab === "alerts") {
      renderActiveAlertsList();
    }
  }
}

// ==========================================================================
// 14. Toast Notification UI Module
// ==========================================================================
function showToast(title, message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div style="flex-grow: 1;">
      <div class="toast-message-title">${title}</div>
      <div class="toast-message-body">${message}</div>
    </div>
  `;

  container.appendChild(toast);

  // Automatically fade out and remove after 4.5 seconds
  setTimeout(() => {
    toast.style.animation = "slideInRight 0.3s reverse cubic-bezier(0.16, 1, 0.3, 1)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4500);
}
