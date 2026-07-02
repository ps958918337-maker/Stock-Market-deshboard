// data.js - Stock Market Dashboard Mock Data and Generators

// Initial set of stock profiles with baseline parameters
const STOCK_PROFILES = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    sector: "Technology",
    price: 182.63,
    change: 1.42,
    changePercent: 0.78,
    high: 183.92,
    low: 180.88,
    volume: "52.4M",
    open: 181.10,
    marketCap: "2.85T",
    peRatio: "28.4",
    dividendYield: "0.52%",
    description: "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company is known for its high brand loyalty, ecosystem integration, and robust services sector.",
    trend: "bullish",
    volatility: 0.012
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    sector: "Technology",
    price: 415.50,
    change: -2.35,
    changePercent: -0.56,
    high: 418.90,
    low: 413.20,
    volume: "24.1M",
    open: 417.80,
    marketCap: "3.08T",
    peRatio: "35.2",
    dividendYield: "0.72%",
    description: "Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide. Its productivity tools, cloud platform (Azure), and aggressive integration of OpenAI technologies drive its massive valuation.",
    trend: "steady",
    volatility: 0.01
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors",
    price: 875.12,
    change: 22.45,
    changePercent: 2.63,
    high: 880.00,
    low: 845.10,
    volume: "68.7M",
    open: 848.00,
    marketCap: "2.18T",
    peRatio: "74.8",
    dividendYield: "0.02%",
    description: "NVIDIA Corporation designs graphics processing units (GPUs) for the gaming and professional markets, as well as system on a chip units for the mobile computing and automotive market. It is the dominant force in AI hardware accelerators.",
    trend: "hyper-bullish",
    volatility: 0.035
  },
  {
    symbol: "TSLA",
    name: "Tesla, Inc.",
    sector: "Automotive",
    price: 175.46,
    change: -5.14,
    changePercent: -2.85,
    high: 181.50,
    low: 173.80,
    volume: "84.2M",
    open: 180.20,
    marketCap: "558.1B",
    peRatio: "42.1",
    dividendYield: "N/A",
    description: "Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems in the United States, China, and internationally. The stock is highly volatile and driven by retail sentiment.",
    trend: "volatile",
    volatility: 0.04
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    sector: "Technology",
    price: 151.75,
    change: 0.98,
    changePercent: 0.65,
    high: 152.40,
    low: 149.95,
    volume: "31.5M",
    open: 150.10,
    marketCap: "1.89T",
    peRatio: "25.6",
    dividendYield: "N/A",
    description: "Alphabet Inc. provides search, online advertising, cloud computing, software, hardware, and internet services worldwide. It is a dominant force in search engines, video delivery (YouTube), and AI research through Google DeepMind.",
    trend: "steady",
    volatility: 0.013
  },
  {
    symbol: "AMZN",
    name: "Amazon.com, Inc.",
    sector: "E-commerce",
    price: 178.42,
    change: 1.15,
    changePercent: 0.65,
    high: 179.43,
    low: 176.80,
    volume: "38.9M",
    open: 177.10,
    marketCap: "1.85T",
    peRatio: "61.3",
    dividendYield: "N/A",
    description: "Amazon.com, Inc. engages in the retail sale of consumer products and subscriptions in North America and internationally. It is also the global leader in cloud infrastructure through AWS (Amazon Web Services).",
    trend: "bullish",
    volatility: 0.015
  },
  {
    symbol: "META",
    name: "Meta Platforms, Inc.",
    sector: "Social Media",
    price: 495.80,
    change: -4.20,
    changePercent: -0.84,
    high: 502.40,
    low: 491.50,
    volume: "18.3M",
    open: 501.20,
    marketCap: "1.26T",
    peRatio: "32.8",
    dividendYield: "0.40%",
    description: "Meta Platforms, Inc. focuses on building products that enable people to connect and share through mobile devices, personal computers, virtual reality headsets, and wearables. It owns Facebook, Instagram, WhatsApp, and Threads.",
    trend: "bullish",
    volatility: 0.02
  },
  {
    symbol: "AMD",
    name: "Advanced Micro Devices",
    sector: "Semiconductors",
    price: 162.50,
    change: -3.80,
    changePercent: -2.29,
    high: 167.20,
    low: 160.40,
    volume: "51.2M",
    open: 166.50,
    marketCap: "262.8B",
    peRatio: "330.5",
    dividendYield: "N/A",
    description: "Advanced Micro Devices, Inc. operates as a semiconductor company worldwide. The company offers microprocessors, chipsets, GPUs, and development software, presenting a major alternative to NVIDIA and Intel in datacenter compute.",
    trend: "volatile",
    volatility: 0.03
  },
  {
    symbol: "NFLX",
    name: "Netflix, Inc.",
    sector: "Entertainment",
    price: 610.30,
    change: 4.80,
    changePercent: 0.79,
    high: 613.50,
    low: 602.10,
    volume: "4.2M",
    open: 604.50,
    marketCap: "263.5B",
    peRatio: "45.8",
    dividendYield: "N/A",
    description: "Netflix, Inc. provides entertainment services with paid memberships in approximately 190 countries, offering TV series, documentaries, feature films, and mobile games across various genres and languages.",
    trend: "steady",
    volatility: 0.018
  },
  {
    symbol: "COIN",
    name: "Coinbase Global, Inc.",
    sector: "Financial Services",
    price: 242.15,
    change: 12.80,
    changePercent: 5.58,
    high: 246.50,
    low: 228.10,
    volume: "12.6M",
    open: 229.00,
    marketCap: "58.4B",
    peRatio: "N/A",
    dividendYield: "N/A",
    description: "Coinbase Global, Inc. provides financial infrastructure and technology for the crypto-economy globally. Its performance is heavily linked to the trading volumes and price action of Bitcoin and other crypto assets.",
    trend: "hyper-volatile",
    volatility: 0.06
  }
];

// Curated market news articles with beautiful images related to finance (using premium Unsplash stock photography)
const NEWS_ARTICLES = [
  {
    id: 1,
    title: "NVIDIA Unveils Blackwell AI Architecture to Solve Multi-Trillion Parameter Scale",
    source: "TechPulse Financial",
    time: "2 hours ago",
    summary: "At its global developer conference, NVIDIA announced its next-generation architecture, promising 30x faster performance than H100 chips for massive AI model deployment, boosting GPU sector sentiment.",
    image: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&w=600&q=80",
    url: "#"
  },
  {
    id: 2,
    title: "Federal Reserve Holds Interest Rates Steady, Forecasts Three Rate Cuts This Year",
    source: "Federal Reserve Bulletin",
    time: "5 hours ago",
    summary: "Fed Chairman Jerome Powell confirmed interest rates will remain in the 5.25%-5.50% range for now. However, policy makers continue to project three 25-basis-point rate cuts by the end of December.",
    image: "https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?auto=format&fit=crop&w=600&q=80",
    url: "#"
  },
  {
    id: 3,
    title: "Apple Plans Breakthrough iOS 18 Update Integrating On-Device Generative AI Models",
    source: "Silicon Insider",
    time: "8 hours ago",
    summary: "Leaked briefings indicate Apple is finalising a deal with top cloud firms while designing high-speed, local LLM infrastructure for the next line of iPhones, aiming to boost consumer device hardware upgrades.",
    image: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=600&q=80",
    url: "#"
  },
  {
    id: 4,
    title: "Global EV Sales Growth Decelerates, Prompting Carmakers to Shift Strategy to Hybrids",
    source: "AutoTrends Weekly",
    time: "1 day ago",
    summary: "Facing consumer fatigue on charging networks and premium price tiers, major automakers are shifting capacity to hybrid vehicle lines, raising competition for pure electric vehicle manufacturers.",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80",
    url: "#"
  },
  {
    id: 5,
    title: "Nasdaq Hits All-Time High Led by Semiconductor Rally and Tech Conglomerate Growth",
    source: "MarketWatch Express",
    time: "1 day ago",
    summary: "Equities index records another historic close as technology firms benefit from continuous capital inflow. Institutional funds appear to be heavily overweighting technology sectors amid solid balance sheet performance.",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80",
    url: "#"
  },
  {
    id: 6,
    title: "Financial Institutions Increase Treasury Allocations Amid Macroeconomic Uncertainty",
    source: "Capital Debt Advisor",
    time: "2 days ago",
    summary: "Yield curves remain moderately inverted as major asset managers transfer capital from high-yield corporate bonds to high-quality short-term US Treasury Bills, highlighting cautious corporate outlooks.",
    image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=600&q=80",
    url: "#"
  }
];

// Interactive educational fintech quiz data
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does 'P/E Ratio' stand for and represent?",
    options: [
      "Portfolio to Equity Ratio - The total value of assets compared to corporate debt.",
      "Price to Earnings Ratio - A metric comparing a company's share price to its earnings per share.",
      "Percentage of Earnings Ratio - The dividend portion distributed back to shareholders.",
      "Price to Equity Ratio - The leverage ratio of corporate assets to equity capital."
    ],
    answer: 1,
    explanation: "The Price-to-Earnings (P/E) ratio is a standard metric used to value a company. It is calculated by dividing the market price per share by the company's annual Earnings Per Share (EPS)."
  },
  {
    id: 2,
    question: "What does it mean to 'short' a stock?",
    options: [
      "Holding a stock in your portfolio for less than a single business day.",
      "Selling shares you own immediately to prevent further losses.",
      "Borrowing shares to sell them immediately, planning to buy them back cheaper later.",
      "Purchasing stock options that expire within 30 days."
    ],
    answer: 2,
    explanation: "Short selling involves borrowing a security and selling it on the open market, planning to buy it back later for less money (covering the short) and keeping the difference as profit."
  },
  {
    id: 3,
    question: "What is diversification in portfolio management?",
    options: [
      "Investing all capital into the single highest-performing tech company.",
      "Spreading investments across different asset classes or sectors to reduce risk.",
      "Trading stocks on multiple exchanges (e.g. NYSE and NASDAQ) simultaneously.",
      "Having multiple bank accounts to fund a single investment account."
    ],
    answer: 1,
    explanation: "Diversification is a risk management strategy that mixes a wide variety of investments within a portfolio, helping to minimize the impact of any single asset's poor performance."
  },
  {
    id: 4,
    question: "What is a 'Bull Market'?",
    options: [
      "A period of declining prices, typically defined as a drop of 20% or more from recent highs.",
      "A stock market sector specialized in agriculture and livestock commodities.",
      "A financial market characterized by rising prices, investor optimism, and economic growth.",
      "An unregulated shadow-banking currency trading exchange."
    ],
    answer: 2,
    explanation: "A Bull Market is characterized by rising prices and optimism. A Bear Market, conversely, is characterized by falling prices and widespread pessimism."
  },
  {
    id: 5,
    question: "Which of the following describes a 'Limit Order'?",
    options: [
      "An order to buy or sell a stock immediately at the best available current market price.",
      "An order to buy or sell a stock only at a specific price or better.",
      "A regulatory order restricting the maximum number of shares an individual can purchase.",
      "An order that automatically cancels if not filled within exactly 60 seconds."
    ],
    answer: 1,
    explanation: "A Limit Order guarantees that your trade will only execute at the price you specify (or better). A Market Order executes immediately at whatever price the market is currently offering."
  }
];

// Helper to generate historical data points for ApexCharts (Candlestick and Area charts)
// Supports timeframes: '1D' (intraday), '1W' (weekly), '1M' (monthly), '1Y' (yearly)
function generateHistoricalData(symbol, timeframe, basePrice, volatility, trend) {
  const data = [];
  let currentPrice = basePrice;
  let pointsCount = 30; // Default
  let timeStep = 24 * 60 * 60 * 1000; // Default 1 day in milliseconds
  let now = new Date();
  
  if (timeframe === '1D') {
    pointsCount = 24; // 24 hours of data
    timeStep = 60 * 60 * 1000; // Hourly
  } else if (timeframe === '1W') {
    pointsCount = 7; // 7 days
    timeStep = 24 * 60 * 60 * 1000; // Daily
  } else if (timeframe === '1M') {
    pointsCount = 30; // 30 days
    timeStep = 24 * 60 * 60 * 1000; // Daily
  } else if (timeframe === '1Y') {
    pointsCount = 52; // 52 weeks
    timeStep = 7 * 24 * 60 * 60 * 1000; // Weekly
  }

  // Create starting point back in time
  let timeStamp = now.getTime() - (pointsCount * timeStep);
  
  // Set up trend bias
  let trendBias = 0;
  if (trend === 'bullish') trendBias = 0.002;
  else if (trend === 'hyper-bullish') trendBias = 0.008;
  else if (trend === 'steady') trendBias = 0.0005;
  else if (trend === 'volatile') trendBias = -0.001;
  else if (trend === 'hyper-volatile') trendBias = 0.003;

  for (let i = 0; i < pointsCount; i++) {
    timeStamp += timeStep;
    
    // Random walk equation: NextPrice = Price * (1 + change)
    // Random factor between -volatility and +volatility
    const change = (Math.random() - 0.48 + trendBias) * volatility;
    const oldPrice = currentPrice;
    currentPrice = currentPrice * (1 + change);
    
    // Standardize price levels to be non-negative
    if (currentPrice < 1.0) currentPrice = 1.0;

    // Generate Candlestick components
    const open = oldPrice;
    const close = currentPrice;
    
    // Spread for high and low
    const spread = currentPrice * volatility * 0.6;
    const high = Math.max(open, close) + (Math.random() * spread);
    const low = Math.max(0.1, Math.min(open, close) - (Math.random() * spread));
    
    data.push({
      x: timeStamp,
      y: [
        parseFloat(open.toFixed(2)), 
        parseFloat(high.toFixed(2)), 
        parseFloat(low.toFixed(2)), 
        parseFloat(close.toFixed(2))
      ]
    });
  }
  
  return data;
}
