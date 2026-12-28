import { AppConfig, CandlePoint, CourseItem, StockItem, TimeRange } from '../types/trading';

export const BRAND_ASSETS = {
  logo: '/src/assets/images/primum_logo_1798449580139.jpg',
  bullBear: '/src/assets/images/splash_bull_bear_1798449580670.jpg',
  journeyBanner: '/src/assets/images/journey_banner_1798449579300.jpg',
  defaultAvatar: '/src/assets/images/trader_avatar_1798449579373.jpg',
};

export const DEFAULT_APP_CONFIG: AppConfig = {
  defaultVirtualBalance: 100000,
  maxVirtualTopUp: 50000,
  maintenanceMode: false,
  simulatorVolatility: 1.0,
  bannerTitle: 'Start Your Trading Journey',
  bannerSubtitle: 'Learn • Practice • Grow',
  leaderboardEnabled: true,
};

export const SIMULATED_USD_TO_INR = 84;

export const INITIAL_STOCKS: StockItem[] = [
  {
    symbol: 'XAUUSD',
    name: 'Gold Spot / US Dollar',
    exchange: 'COMMODITY',
    sector: 'Commodities',
    price: 2684.50,
    previousClose: 2651.20,
    open: 2656.80,
    high: 2692.40,
    low: 2648.10,
    volume: '184K oz',
    marketCap: 'Global Spot',
    peRatio: 0,
    week52High: 2790.15,
    week52Low: 1984.30,
    color: '#d97706',
    logoText: 'XAU',
    about: 'Simulated global Gold Spot vs US Dollar (XAU/USD) quote per troy ounce. Practice fractional lot orders (0.01–1.00 oz) converted automatically at ₹84/USD inside your virtual INR wallet.',
    active: true,
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    exchange: 'NSE',
    sector: 'IT Services',
    price: 3245.75,
    previousClose: 3111.55,
    open: 3210.50,
    high: 3265.80,
    low: 3198.20,
    volume: '2.84M',
    marketCap: '₹11.74L Cr',
    peRatio: 26.8,
    week52High: 3580.00,
    week52Low: 2890.40,
    color: '#0284c7',
    logoText: 'tcs',
    about: 'India’s largest IT services, consulting, and business solutions organization serving global enterprises across banking, retail, and technology.',
    active: true,
  },
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    exchange: 'NSE',
    sector: 'Energy & Retail',
    price: 2948.40,
    previousClose: 2856.70,
    open: 2882.00,
    high: 2964.25,
    low: 2875.60,
    volume: '5.12M',
    marketCap: '₹19.95L Cr',
    peRatio: 28.4,
    week52High: 3145.00,
    week52Low: 2320.00,
    color: '#d97706',
    logoText: 'RIL',
    about: 'Diversified conglomerate with leadership positions in digital services, retail, refining, petrochemicals, and renewable energy transition.',
    active: true,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Limited',
    exchange: 'NSE',
    sector: 'Banking',
    price: 1684.60,
    previousClose: 1637.30,
    open: 1648.00,
    high: 1692.40,
    low: 1641.20,
    volume: '8.76M',
    marketCap: '₹12.82L Cr',
    peRatio: 18.6,
    week52High: 1794.00,
    week52Low: 1363.50,
    color: '#dc2626',
    logoText: 'HDFC',
    about: 'Leading private sector bank in India providing retail banking, wholesale banking, treasury operations, and digital financial services.',
    active: true,
  },
  {
    symbol: 'INFY',
    name: 'Infosys Limited',
    exchange: 'NSE',
    sector: 'IT Services',
    price: 1582.30,
    previousClose: 1546.80,
    open: 1554.00,
    high: 1591.15,
    low: 1549.40,
    volume: '4.30M',
    marketCap: '₹6.57L Cr',
    peRatio: 24.9,
    week52High: 1732.00,
    week52Low: 1358.20,
    color: '#2563eb',
    logoText: 'INFY',
    about: 'Global leader in next-generation digital services and consulting enabling clients across more than 50 countries in cloud transformation.',
    active: true,
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Limited',
    exchange: 'NSE',
    sector: 'Banking',
    price: 1218.90,
    previousClose: 1196.40,
    open: 1201.00,
    high: 1226.50,
    low: 1195.80,
    volume: '6.94M',
    marketCap: '₹8.58L Cr',
    peRatio: 19.2,
    week52High: 1278.00,
    week52Low: 985.50,
    color: '#ea580c',
    logoText: 'ICIC',
    about: 'Full-service financial institution offering banking, insurance, asset management, and digital lending solutions across India.',
    active: true,
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    exchange: 'NSE',
    sector: 'Auto',
    price: 892.15,
    previousClose: 916.40,
    open: 914.00,
    high: 918.20,
    low: 886.45,
    volume: '9.42M',
    marketCap: '₹3.28L Cr',
    peRatio: 11.4,
    week52High: 1179.00,
    week52Low: 718.00,
    color: '#4f46e5',
    logoText: 'TATA',
    about: 'Major automotive manufacturer producing passenger cars, electric vehicles, commercial trucks, and luxury Jaguar Land Rover models.',
    active: true,
  },
  {
    symbol: 'WIPRO',
    name: 'Wipro Limited',
    exchange: 'NSE',
    sector: 'IT Services',
    price: 494.80,
    previousClose: 506.95,
    open: 505.20,
    high: 507.80,
    low: 491.30,
    volume: '3.65M',
    marketCap: '₹2.58L Cr',
    peRatio: 22.1,
    week52High: 579.00,
    week52Low: 412.60,
    color: '#7c3aed',
    logoText: 'WIP',
    about: 'Technology services and consulting company focused on building innovative solutions addressing complex digital transformation needs.',
    active: true,
  },
  {
    symbol: 'ITC',
    name: 'ITC Limited',
    exchange: 'NSE',
    sector: 'FMCG',
    price: 458.45,
    previousClose: 452.10,
    open: 453.00,
    high: 461.20,
    low: 451.70,
    volume: '7.18M',
    marketCap: '₹5.72L Cr',
    peRatio: 27.3,
    week52High: 499.70,
    week52Low: 399.35,
    color: '#0d9488',
    logoText: 'ITC',
    about: 'Multi-business conglomerate with strong presence in FMCG packaged foods, personal care, hotels, paperboards, and agribusiness.',
    active: true,
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    exchange: 'NSE',
    sector: 'Banking',
    price: 812.35,
    previousClose: 824.80,
    open: 823.50,
    high: 827.10,
    low: 808.90,
    volume: '11.20M',
    marketCap: '₹7.25L Cr',
    peRatio: 10.6,
    week52High: 912.00,
    week52Low: 600.65,
    color: '#0369a1',
    logoText: 'SBI',
    about: 'India’s largest public sector bank serving millions of retail, rural, SME, and corporate customers with an extensive branch network.',
    active: true,
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Limited',
    exchange: 'NSE',
    sector: 'Telecom',
    price: 1528.60,
    previousClose: 1498.10,
    open: 1502.40,
    high: 1536.90,
    low: 1499.00,
    volume: '3.92M',
    marketCap: '₹9.14L Cr',
    peRatio: 52.4,
    week52High: 1608.00,
    week52Low: 1042.00,
    color: '#e11d48',
    logoText: 'AIR',
    about: 'Leading global telecommunications company offering 5G mobile, broadband, digital TV, and enterprise cloud connectivity services.',
    active: true,
  },
  {
    symbol: 'BAJFINANCE',
    name: 'Bajaj Finance Limited',
    exchange: 'NSE',
    sector: 'Finance',
    price: 6842.50,
    previousClose: 7012.00,
    open: 6995.00,
    high: 7018.40,
    low: 6812.00,
    volume: '1.14M',
    marketCap: '₹4.23L Cr',
    peRatio: 29.5,
    week52High: 7829.00,
    week52Low: 6187.80,
    color: '#1d4ed8',
    logoText: 'BJF',
    about: 'Prominent non-banking financial company specializing in consumer lending, SME finance, commercial loans, and wealth management.',
    active: true,
  },
  {
    symbol: 'ASIANPAINT',
    name: 'Asian Paints Limited',
    exchange: 'NSE',
    sector: 'Consumer',
    price: 2491.20,
    previousClose: 2536.85,
    open: 2531.00,
    high: 2540.00,
    low: 2479.40,
    volume: '1.68M',
    marketCap: '₹2.39L Cr',
    peRatio: 46.2,
    week52High: 3394.90,
    week52Low: 2410.00,
    color: '#c026d3',
    logoText: 'APN',
    about: 'India’s largest decorative and industrial coatings company expanding rapidly into home decor, waterproofing, and interior services.',
    active: true,
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'stock-market-basics',
    title: 'Stock Market Foundations',
    description: 'Understand how stock exchanges work, what shares represent, and how buyers and sellers set prices in real time.',
    level: 'Beginner',
    durationMinutes: 25,
    category: 'Foundations',
    order: 1,
    published: true,
    lessons: [
      {
        id: 'smb-1',
        title: 'What Is a Stock?',
        duration: '6 min',
        summary: 'A stock represents fractional ownership in a public company. When you buy a share of TCS or Reliance in a market, you participate in the company’s long-term earnings growth and value changes.',
        keyTakeaways: [
          'Shares give holders partial ownership in a business.',
          'Returns come from capital appreciation and dividends.',
          'Simulated trading lets you practice with zero financial risk.',
        ],
      },
      {
        id: 'smb-2',
        title: 'NSE, BSE & Market Hours',
        duration: '7 min',
        summary: 'Exchanges act as regulated marketplaces matching buy and sell orders transparently. Understanding market sessions helps traders interpret volatility spikes at the open and close.',
        keyTakeaways: [
          'Indian equity markets operate via NSE and BSE.',
          'Order books match bids (buyers) and asks (sellers).',
          'Opening and closing minutes often show higher price swings.',
        ],
      },
      {
        id: 'smb-3',
        title: 'Market Cap & Sectors',
        duration: '12 min',
        summary: 'Companies are grouped by size (Large-Cap, Mid-Cap, Small-Cap) and industry sector such as IT, Banking, Auto, and FMCG. Diversifying across sectors reduces single-industry risk.',
        keyTakeaways: [
          'Market Cap = Share Price × Total Outstanding Shares.',
          'Large-cap leaders typically move more steadily than small-caps.',
          'Spreading virtual capital across sectors stabilizes portfolio swings.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does buying a single share of a company represent?',
        options: [
          'Lending money to the company with guaranteed interest',
          'Fractional ownership in the company',
          'A fixed monthly salary from the exchange',
          'Control over the board of directors',
        ],
        correctIndex: 1,
        explanation: 'A share (stock) represents partial equity ownership in the underlying company.',
      },
      {
        id: 'q2',
        question: 'How is a company’s Market Capitalization calculated?',
        options: [
          'Daily Volume × P/E Ratio',
          'Share Price × Total Outstanding Shares',
          'Annual Revenue minus Expenses',
          '52-Week High minus 52-Week Low',
        ],
        correctIndex: 1,
        explanation: 'Market cap equals the current share price multiplied by the total number of shares issued.',
      },
      {
        id: 'q3',
        question: 'Why do experienced investors diversify across multiple sectors?',
        options: [
          'To guarantee daily profits',
          'To eliminate brokerage charges completely',
          'To reduce the impact if one industry underperforms',
          'To double leverage automatically',
        ],
        correctIndex: 2,
        explanation: 'Diversification spreads risk so a downturn in one sector does not sink your entire portfolio.',
      },
    ],
  },
  {
    id: 'reading-candlesticks',
    title: 'Reading Candlestick Charts',
    description: 'Master OHLC bars, bullish and bearish candles, support and resistance zones, and multi-timeframe analysis.',
    level: 'Beginner',
    durationMinutes: 30,
    category: 'Technical Analysis',
    order: 2,
    published: true,
    lessons: [
      {
        id: 'rc-1',
        title: 'Anatomy of a Candlestick',
        duration: '10 min',
        summary: 'Every candlestick packs four critical prices: Open, High, Low, and Close (OHLC). Green candles mean buyers pushed the close above the open; red candles show sellers closed it lower.',
        keyTakeaways: [
          'Thick body shows the range between Open and Close.',
          'Thin wicks mark the session’s High and Low extremes.',
          'Long lower wicks often suggest buying support near lows.',
        ],
      },
      {
        id: 'rc-2',
        title: 'Timeframes: 1D to 1Y',
        duration: '10 min',
        summary: 'Intraday charts (1D) capture short-term noise, while 1M, 3M, and 1Y charts reveal the bigger trend. Always confirm short-term entries with higher timeframe direction.',
        keyTakeaways: [
          '1D highlights immediate momentum and intraday swings.',
          '1M–3M clarifies swing trend direction.',
          '1Y–ALL reveals structural cycles and major support levels.',
        ],
      },
      {
        id: 'rc-3',
        title: 'Volume Confirmation',
        duration: '10 min',
        summary: 'Price moves backed by strong trading volume carry more conviction than low-volume drifts. Watch for volume expansions at key breakout prices.',
        keyTakeaways: [
          'Volume measures how many shares changed hands.',
          'High-volume breakouts are less prone to quick reversals.',
          'Always combine price patterns with context and risk limits.',
        ],
      },
    ],
    quiz: [
      {
        id: 'rcq1',
        question: 'When is a candlestick colored green (bullish)?',
        options: [
          'When the closing price is higher than the opening price',
          'When the volume is lower than yesterday',
          'When the opening price equals the 52-week high',
          'When the upper wick is shorter than the lower wick',
        ],
        correctIndex: 0,
        explanation: 'A bullish green candle forms whenever buyers drive the close above the open price.',
      },
      {
        id: 'rcq2',
        question: 'What do the thin lines (wicks) above and below a candle body indicate?',
        options: [
          'Average purchase price of all holders',
          'Company dividends paid that day',
          'The highest and lowest prices reached during the interval',
          'Estimated next-day opening price',
        ],
        correctIndex: 2,
        explanation: 'Wicks show the intraday or period price extremes (High and Low) beyond the Open-Close body.',
      },
      {
        id: 'rcq3',
        question: 'Which timeframe helps best visualize structural multi-month trends?',
        options: ['1D only', '3M to 1Y', '1-minute ticks', 'Single candle'],
        correctIndex: 1,
        explanation: 'Higher timeframes like 3M and 1Y smooth out daily noise and reveal broader trend structure.',
      },
    ],
  },
  {
    id: 'risk-portfolio-management',
    title: 'Portfolio & Risk Management',
    description: 'Learn position sizing, average purchase pricing, simulated profit/loss tracking, and disciplined exit rules.',
    level: 'Intermediate',
    durationMinutes: 35,
    category: 'Risk Control',
    order: 3,
    published: true,
    lessons: [
      {
        id: 'rpm-1',
        title: 'Understanding Average Price',
        duration: '12 min',
        summary: 'When you buy the same stock across multiple prices, your weighted average cost per share updates automatically. Knowing your average price helps you measure unrealized profit and loss accurately.',
        keyTakeaways: [
          'Average Price = Total Cost Basis ÷ Total Shares Owned.',
          'Adding shares at lower prices lowers your average cost.',
          'Avoid averaging down blindly without thesis verification.',
        ],
      },
      {
        id: 'rpm-2',
        title: 'Position Sizing Rules',
        duration: '12 min',
        summary: 'Never put 100% of your virtual balance into one ticker. Allocating 5%–20% per position keeps any single loss manageable and encourages consistent decision making.',
        keyTakeaways: [
          'Size positions according to conviction and volatility.',
          'Maintain a cash buffer for high-probability setups.',
          'Track total invested capital vs available balance.',
        ],
      },
      {
        id: 'rpm-3',
        title: 'Managing Emotions in Trading',
        duration: '11 min',
        summary: 'Fear of missing out (FOMO) leads to chasing extended green candles, while panic drives selling at lows. Paper trading builds the muscle memory of following a written plan.',
        keyTakeaways: [
          'Plan entry and exit criteria before clicking Buy.',
          'Review completed transaction history weekly.',
          'Focus on process consistency, not single-trade luck.',
        ],
      },
    ],
    quiz: [
      {
        id: 'rpmq1',
        question: 'If you buy 5 shares at ₹100 and 5 shares at ₹120, what is your average purchase price?',
        options: ['₹100', '₹105', '₹110', '₹120'],
        correctIndex: 2,
        explanation: 'Total cost is ₹500 + ₹600 = ₹1,100 across 10 shares, giving an average price of ₹110.',
      },
      {
        id: 'rpmq2',
        question: 'What is the main benefit of limiting each position to 10%–20% of your portfolio?',
        options: [
          'It prevents a single stock drop from wiping out your account',
          'It eliminates volatility across the entire stock market',
          'It guarantees higher monthly leaderboard rank',
          'It skips order verification checks',
        ],
        correctIndex: 0,
        explanation: 'Proper position sizing caps downside exposure from any single unexpected price move.',
      },
    ],
  },
  {
    id: 'fundamental-ratios',
    title: 'Fundamental Valuation Essentials',
    description: 'Decode P/E ratios, revenue growth, balance sheet strength, and how long-term investors evaluate quality businesses.',
    level: 'Intermediate',
    durationMinutes: 28,
    category: 'Fundamentals',
    order: 4,
    published: true,
    lessons: [
      {
        id: 'fr-1',
        title: 'What the P/E Ratio Tells You',
        duration: '14 min',
        summary: 'The Price-to-Earnings (P/E) ratio compares a stock’s price to its annual earnings per share. Compare a company’s P/E against peers in the same sector rather than in isolation.',
        keyTakeaways: [
          'Higher P/E often reflects expectations of faster future growth.',
          'Sector comparisons matter: tech and banking trade at different multiples.',
          'A low P/E alone does not automatically mean a bargain.',
        ],
      },
      {
        id: 'fr-2',
        title: '52-Week Highs & Lows',
        duration: '14 min',
        summary: 'The 52-week range shows the lowest and highest simulated price over the past year, providing quick context on whether a stock trades near momentum highs or potential value lows.',
        keyTakeaways: [
          'Context matters when stocks revisit annual highs or lows.',
          'Strong earnings trends often sustain prices near 52-week highs.',
          'Pair valuation checks with technical chart structure.',
        ],
      },
    ],
    quiz: [
      {
        id: 'frq1',
        question: 'What is the best way to evaluate whether a stock’s P/E ratio is high or low?',
        options: [
          'Compare it to peers in the same industry sector',
          'Compare it to the stock’s ticker length',
          'Check if it is above 50 only',
          'Ignore earnings entirely',
        ],
        correctIndex: 0,
        explanation: 'Different industries carry different typical valuation multiples, so peer comparison is essential.',
      },
      {
        id: 'frq2',
        question: 'What does a stock’s 52-week high measure?',
        options: [
          'The average price over 52 months',
          'The highest price recorded during the past 52 weeks',
          'The maximum allowed trading quantity',
          'Total number of shareholders',
        ],
        correctIndex: 1,
        explanation: 'The 52-week high marks the peak price achieved by the stock over the prior year.',
      },
    ],
  },
];

export function isUsdQuoted(stock?: Pick<StockItem, 'symbol' | 'exchange' | 'sector'> | null): boolean {
  if (!stock) return false;
  return (
    stock.symbol === 'XAUUSD' ||
    stock.exchange === 'COMMODITY' ||
    stock.exchange === 'FOREX' ||
    stock.sector === 'Commodities'
  );
}

export function getInrUnitPrice(stock: StockItem): number {
  return isUsdQuoted(stock) ? Number((stock.price * SIMULATED_USD_TO_INR).toFixed(2)) : stock.price;
}

export function formatINR(value: number, showDecimals = false): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatUSD(value: number, showDecimals = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatAssetPrice(stock: StockItem, showDecimals = true): string {
  return isUsdQuoted(stock)
    ? formatUSD(stock.price, showDecimals)
    : formatINR(stock.price, showDecimals);
}

export function formatAssetAmount(stock: StockItem, value: number, showDecimals = true): string {
  return isUsdQuoted(stock)
    ? formatUSD(value, showDecimals)
    : formatINR(value, showDecimals);
}

export function getUnitLabel(symbolOrStock: string | Pick<StockItem, 'symbol' | 'exchange' | 'sector'> | undefined, qty = 1): string {
  const isGold =
    typeof symbolOrStock === 'string'
      ? symbolOrStock === 'XAUUSD'
      : isUsdQuoted(symbolOrStock);
  if (isGold) return 'oz';
  return qty === 1 ? 'share' : 'shares';
}

export function formatPct(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe > 0 ? '+' : '';
  return `${sign}${safe.toFixed(2)}%`;
}

export function getChangeStats(stock: StockItem): { change: number; changePct: number; isPositive: boolean } {
  const change = stock.price - stock.previousClose;
  const changePct = stock.previousClose > 0 ? (change / stock.previousClose) * 100 : 0;
  return { change, changePct, isPositive: change >= 0 };
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function makeRng(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function generateCandles(stock: StockItem, range: TimeRange): CandlePoint[] {
  const pointsMap: Record<TimeRange, number> = {
    '1m': 36,
    '5m': 32,
    '10m': 30,
    '15m': 28,
    '30m': 26,
    '1H': 24,
    '1D': 28,
    '1W': 26,
    '1M': 30,
    '3M': 32,
    '1Y': 32,
    'ALL': 36,
  };
  const volatilityMap: Record<TimeRange, number> = {
    '1m': 0.0018,
    '5m': 0.0032,
    '10m': 0.0044,
    '15m': 0.0052,
    '30m': 0.0066,
    '1H': 0.0085,
    '1D': 0.008,
    '1W': 0.015,
    '1M': 0.024,
    '3M': 0.036,
    '1Y': 0.052,
    'ALL': 0.068,
  };
  const minuteStepMap: Partial<Record<TimeRange, number>> = {
    '1m': 1,
    '5m': 5,
    '10m': 10,
    '15m': 15,
    '30m': 30,
    '1H': 60,
  };
  const count = pointsMap[range];
  const vol = volatilityMap[range];
  const minuteStep = minuteStepMap[range];
  const rng = makeRng(hashSeed(`${stock.symbol}-${range}`));

  const direction = stock.price >= stock.previousClose ? 1 : -1;
  const startPrice = minuteStep
    ? stock.price * (1 - direction * vol * Math.min(2.6, minuteStep >= 30 ? 2.2 : 1.4))
    : range === '1D'
      ? stock.open
      : stock.price * (range === 'ALL' ? 0.62 : range === '1Y' ? 0.78 : range === '3M' ? 0.88 : range === '1M' ? 0.93 : 0.96);

  const candles: CandlePoint[] = [];
  let prevClose = startPrice;
  const drift = (stock.price - startPrice) / count;
  const is24hMarket = isUsdQuoted(stock);

  // Align latest intraday candle end-time to session close (NSE 15:30) or rounded UTC-like clock for 24h Gold
  const now = new Date();
  const baseMinutes = is24hMarket
    ? Math.floor((now.getHours() * 60 + now.getMinutes()) / (minuteStep || 1)) * (minuteStep || 1)
    : 15 * 60 + 30;
  const startMinutes = baseMinutes - (count - 1) * (minuteStep || 1);

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const open = prevClose;
    const noise = (rng() - 0.46) * stock.price * vol;
    const close = isLast ? stock.price : Math.max(stock.price * 0.35, open + drift + noise);
    const wickUp = rng() * stock.price * vol * 0.7;
    const wickDown = rng() * stock.price * vol * 0.7;
    const high = Math.max(open, close) + wickUp;
    const low = Math.max(1, Math.min(open, close) - wickDown);

    let label = '';
    if (minuteStep) {
      let totalMins = startMinutes + i * minuteStep;
      // Keep NSE intraday timestamps within market hours
      if (!is24hMarket) {
        const sessionStart = 9 * 60 + 15;
        if (totalMins < sessionStart) {
          totalMins = sessionStart + i * Math.max(1, Math.floor((375) / count));
        }
      }
      const wrapped = ((totalMins % 1440) + 1440) % 1440;
      const hh = Math.floor(wrapped / 60);
      const mm = wrapped % 60;
      label = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    } else if (range === '1D') {
      const totalMins = 9 * 60 + 15 + i * 13;
      const hh = Math.floor(totalMins / 60);
      const mm = totalMins % 60;
      label = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    } else if (range === '1W') {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      label = `${days[i % 5]} ${Math.floor(i / 5) + 1}`;
    } else if (range === '1M') {
      label = `Day ${i + 1}`;
    } else if (range === '3M') {
      label = `W${Math.ceil((i + 1) / 2.5)}`;
    } else if (range === '1Y') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      label = months[i % 12];
    } else {
      label = `${2021 + Math.floor(i / 8)} Q${(i % 4) + 1}`;
    }

    candles.push({
      label,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.round(120000 + rng() * 680000),
    });
    prevClose = close;
  }

  return candles;
}

export function getSimulatedStockNews(stock: StockItem): { title: string; source: string; time: string; sentiment: 'Bullish' | 'Neutral' | 'Watch' }[] {
  const { isPositive } = getChangeStats(stock);
  if (isUsdQuoted(stock)) {
    return [
      {
        title: `${stock.symbol} spot gold ${isPositive ? 'edges higher on simulated safe-haven demand' : 'sees mild pullback near intraday resistance'}`,
        source: 'PRIMUM Commodities Desk',
        time: '1h ago',
        sentiment: isPositive ? 'Bullish' : 'Watch',
      },
      {
        title: `Key simulated levels: traders watch ${formatUSD(stock.low)} support and ${formatUSD(stock.high)} resistance`,
        source: 'Gold Chart Notes',
        time: '4h ago',
        sentiment: 'Neutral',
      },
      {
        title: `Macro education: US dollar moves and rate expectations commonly influence XAU/USD volatility`,
        source: 'Learning Desk',
        time: '1d ago',
        sentiment: 'Neutral',
      },
    ];
  }
  return [
    {
      title: `${stock.name} simulated session highlights ${isPositive ? 'strong institutional buying momentum' : 'healthy profit-booking pullback'}`,
      source: 'PRIMUM Market Desk',
      time: '2h ago',
      sentiment: isPositive ? 'Bullish' : 'Watch',
    },
    {
      title: `${stock.sector} sector watchlist: volume trends remain above 20-day simulated average`,
      source: 'Education Feed',
      time: '5h ago',
      sentiment: 'Neutral',
    },
    {
      title: `Valuation study: ${stock.symbol} trades at P/E ${stock.peRatio.toFixed(1)} with market cap ${stock.marketCap}`,
      source: 'Research Notes',
      time: '1d ago',
      sentiment: stock.peRatio < 25 ? 'Bullish' : 'Neutral',
    },
  ];
}
