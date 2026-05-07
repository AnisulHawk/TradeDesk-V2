import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────
const WATCHLIST = [
  { ticker:"NVDA", name:"NVIDIA",              sector:"Semiconductors", entry:"$175–190", target:"$260–280", stop:"$160", upside:"~45%", tf:"2–6 mo", tag:"Core Hold",        tagColor:"#3b82f6", thesis:"Dominates AI GPU market with 80%+ share. 37% annual earnings growth forecast.", catalysts:["H200/B200 GPU demand","Q2 earnings","Blackwell ramp"] },
  { ticker:"MU",   name:"Micron Technology",   sector:"Semiconductors", entry:"$85–100",  target:"$140–160", stop:"$78",  upside:"~55%", tf:"3–9 mo", tag:"High Conviction",  tagColor:"#8b5cf6", thesis:"Morgan Stanley top semi pick 2026. HBM essential for AI. Earnings ~400% growth over 2 years.", catalysts:["HBM chip surge","AI data centers","$1T market cap path"] },
  { ticker:"AVGO", name:"Broadcom",             sector:"Semiconductors", entry:"$390–415", target:"$520–560", stop:"$365", upside:"~35%", tf:"3–6 mo", tag:"Steady Grower",    tagColor:"#22c55e", thesis:"AI chip division grew 106% YoY. CEO expects $100B+ revenue by 2027.", catalysts:["ASICs for Google/Meta","VMware synergy","Q2 earnings"] },
  { ticker:"MRVL", name:"Marvell Technology",   sector:"Semiconductors", entry:"$95–110",  target:"$160–190", stop:"$82",  upside:"~65%", tf:"2–5 mo", tag:"High Growth",      tagColor:"#f59e0b", thesis:"Nearly doubled YTD 2026. Powers AI data center networking. $2B NVIDIA boost.", catalysts:["Custom AI chips","Hyperscaler capex","Google/Nvidia deals"] },
  { ticker:"PLTR", name:"Palantir",             sector:"AI & Software",  entry:"$115–130", target:"$165–185", stop:"$100", upside:"~40%", tf:"1–4 mo", tag:"Known Winner",     tagColor:"#ec4899", thesis:"You hold this. Gov't AI + enterprise analytics leader. Strong momentum.", catalysts:["US gov AI contracts","AIP commercial","Earnings beats"] },
  { ticker:"TSM",  name:"Taiwan Semiconductor", sector:"AI & Software",  entry:"$175–195", target:"$260–290", stop:"$160", upside:"~50%", tf:"6–12 mo",tag:"Core Hold",        tagColor:"#3b82f6", thesis:"Makes chips for EVERYONE. AI chip revenue 50%+ CAGR to 2029.", catalysts:["AI fab demand","Raised guidance","India/US expansion"] },
  { ticker:"AXSM", name:"Axsome Therapeutics",  sector:"Biotech",        entry:"$160–185", target:"$260–300", stop:"$140", upside:"~60%", tf:"1–4 mo", tag:"Breakout",         tagColor:"#ef4444", thesis:"FDA approved Auvelity for Alzheimer's agitation May 2026. RSI score 15/15.", catalysts:["FDA Auvelity approval","Q1 earnings beat","Commercial expansion"] },
  { ticker:"NVCR", name:"NovoCure",             sector:"Biotech",        entry:"$22–28",   target:"$45–55",   stop:"$18",  upside:"~80%", tf:"3–9 mo", tag:"Under Radar",      tagColor:"#14b8a6", thesis:"FDA approved Optune Pax for pancreatic cancer. Market hasn't priced it in.", catalysts:["Pancreatic cancer ramp","Revenue +12% YoY","New trials"] },
  { ticker:"CCJ",  name:"Cameco",               sector:"Energy",         entry:"$45–55",   target:"$80–95",   stop:"$39",  upside:"~65%", tf:"3–9 mo", tag:"Mega Trend",       tagColor:"#f97316", thesis:"World's 2nd largest uranium miner. India $1.9B deal. Nuclear renaissance.", catalysts:["India $1.9B deal","Reactor boom","AI data centre power"] },
  { ticker:"BE",   name:"Bloom Energy",         sector:"Energy",         entry:"$18–24",   target:"$40–52",   stop:"$14",  upside:"~100%",tf:"3–9 mo", tag:"High Risk/Reward", tagColor:"#dc2626", thesis:"Hydrogen fuel cell tech powering the AI data centre energy surge.", catalysts:["AI data centre deals","H2 fuel adoption","Gov clean energy"] },
];

const SECTOR_ACCENT = { "Semiconductors":"#00d4ff","AI & Software":"#a78bfa","Biotech":"#34d399","Energy":"#fbbf24","Other":"#94a3b8" };
const SECTORS_ALL = ["All",...new Set(WATCHLIST.map(s=>s.sector))];

const YESTERDAY = [
  { ticker:"WDC",  name:"Western Digital",   sector:"Semiconductors", shares:1,    pct:17.40, value:346.53 },
  { ticker:"SNDK", name:"SanDisk Corp",       sector:"Semiconductors", shares:0.3,  pct:33.28, value:306.38 },
  { ticker:"STX",  name:"Seagate Technology", sector:"Semiconductors", shares:0.5,  pct:14.32, value:282.68 },
  { ticker:"AMD",  name:"Advanced Micro Dev.",sector:"Semiconductors", shares:1,    pct:6.66,  value:259.03 },
  { ticker:"PLTR", name:"Palantir",           sector:"AI & Software",  shares:2.01, pct:1.98,  value:199.50 },
  { ticker:"MU",   name:"Micron Technology",  sector:"Semiconductors", shares:0.41, pct:23.45, value:190.53 },
  { ticker:"TXN",  name:"Texas Instruments",  sector:"Semiconductors", shares:0.5,  pct:3.23,  value:103.18 },
  { ticker:"INTC", name:"Intel",              sector:"Semiconductors", shares:0.65, pct:1.99,  value:51.70  },
];

const DEFAULT_PORTFOLIO = [
  { ticker:"PLTR", name:"Palantir",             sector:"AI & Software",  shares:3.01, avgPrice:65.20, costBasis:196.25, currentValue:303.99, watchMode:false },
  { ticker:"INTC", name:"Intel",                sector:"Semiconductors", shares:1.01, avgPrice:77.33, costBasis:78.91,  currentValue:112.14, watchMode:false },
  { ticker:"MU",   name:"Micron Technology",    sector:"Semiconductors", shares:0.01, avgPrice:375.00,costBasis:3.75,   currentValue:4.69,   watchMode:true, entryZone:"$85–$100",       entryLow:85,   entryHigh:100  },
  { ticker:"WDC",  name:"Western Digital",      sector:"Semiconductors", shares:0.01, avgPrice:296.00,costBasis:2.96,   currentValue:3.35,   watchMode:true, entryZone:"$440–$470",      entryLow:440,  entryHigh:470  },
  { ticker:"AMD",  name:"Advanced Micro Dev.",  sector:"Semiconductors", shares:0.01, avgPrice:242.00,costBasis:2.42,   currentValue:2.96,   watchMode:true, entryZone:"$340–$360",      entryLow:340,  entryHigh:360  },
  { ticker:"SNDK", name:"SanDisk Corp",         sector:"Semiconductors", shares:0.01, avgPrice:766.00,costBasis:7.66,   currentValue:1.93,   watchMode:true, entryZone:"$1,300–$1,400", entryLow:1300, entryHigh:1400 },
  { ticker:"HUMA", name:"Humacyte",             sector:"Biotech",        shares:1,    avgPrice:0.74,  costBasis:0.74,   currentValue:0.78,   watchMode:false },
  { ticker:"KYTX", name:"Kyverna Therapeutics", sector:"Biotech",        shares:0.1,  avgPrice:8.88,  costBasis:0.89,   currentValue:0.68,   watchMode:false },
];

const CASH_BALANCE = 1773.05;
const REFRESH_INTERVAL = 30; // seconds between fetches

// ─────────────────────────────────────────────────────────────────────────────
// MARKET HOURS HELPER  (US market: 9:30–16:00 ET, Mon–Fri)
// ─────────────────────────────────────────────────────────────────────────────
function getMarketStatus() {
  const now = new Date();
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = et.getDay(); // 0=Sun,6=Sat
  const h = et.getHours(), m = et.getMinutes();
  const mins = h * 60 + m;
  const isWeekday = day >= 1 && day <= 5;
  const isOpen = isWeekday && mins >= 570 && mins < 960; // 9:30=570, 16:00=960
  const isPreMarket  = isWeekday && mins >= 240 && mins < 570;  // 4:00–9:30
  const isAfterHours = isWeekday && mins >= 960 && mins < 1200; // 16:00–20:00
  let label = "Market closed";
  let color = "#64748b";
  if (isOpen)        { label = "Market open";   color = "#22c55e"; }
  else if (isPreMarket)  { label = "Pre-market";    color = "#f59e0b"; }
  else if (isAfterHours) { label = "After hours";   color = "#a78bfa"; }
  // London time string
  const londonTime = now.toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour:"2-digit", minute:"2-digit", second:"2-digit" });
  const etTime = et.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit", hour12:true });
  return { isOpen, isPreMarket, isAfterHours, isLive: isOpen || isPreMarket || isAfterHours, label, color, londonTime, etTime };
}

// ─────────────────────────────────────────────────────────────────────────────
// CENTRALISED PRICE STORE  (fetches all tickers at once, polls every 30s)
// ─────────────────────────────────────────────────────────────────────────────
const PriceCtx = createContext({});

const ALL_TICKERS = [
  ...new Set([
    ...WATCHLIST.map(s=>s.ticker),
    ...DEFAULT_PORTFOLIO.map(p=>p.ticker),
  ])
];

function PriceProvider({ children }) {
  const [prices, setPrices]       = useState({});       // { TICKER: { price, pct, prev, change, flash } }
  const [lastFetch, setLastFetch] = useState(null);
  const [fetching, setFetching]   = useState(false);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const [error, setError]         = useState(false);
  const prevPrices                = useRef({});
  const countdownRef              = useRef(null);

  const fetchAll = useCallback(async (tickers) => {
    setFetching(true);
    setError(false);
    const results = {};
    // Batch into groups of 5 to avoid rate limits
    const chunks = [];
    for (let i = 0; i < tickers.length; i += 5) chunks.push(tickers.slice(i, i+5));
    for (const chunk of chunks) {
      await Promise.all(chunk.map(async (ticker) => {
        try {
          const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=2d`;
          const r = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
          const j = await r.json();
          const meta = JSON.parse(j.contents)?.chart?.result?.[0]?.meta;
          if (!meta) return;
          const price  = meta.regularMarketPrice;
          const prev   = meta.previousClose || meta.chartPreviousClose;
          const change = price - prev;
          const pct    = (change / prev) * 100;
          const flash  = prevPrices.current[ticker]
            ? price > prevPrices.current[ticker].price ? "up"
              : price < prevPrices.current[ticker].price ? "down" : null
            : null;
          results[ticker] = { price, prev, change, pct, flash };
          prevPrices.current[ticker] = { price };
        } catch {}
      }));
    }
    setPrices(p => ({ ...p, ...results }));
    setLastFetch(new Date());
    setFetching(false);
    // Clear flash after 1.5s
    setTimeout(() => {
      setPrices(p => {
        const c = { ...p };
        Object.keys(c).forEach(k => { if (c[k].flash) c[k] = { ...c[k], flash: null }; });
        return c;
      });
    }, 1500);
  }, []);

  // Initial fetch + polling
  useEffect(() => {
    fetchAll(ALL_TICKERS);
    const interval = setInterval(() => {
      fetchAll(ALL_TICKERS);
      setCountdown(REFRESH_INTERVAL);
    }, REFRESH_INTERVAL * 1000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  // Countdown ticker
  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setCountdown(c => c <= 1 ? REFRESH_INTERVAL : c - 1);
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  const manualRefresh = useCallback(() => {
    fetchAll(ALL_TICKERS);
    setCountdown(REFRESH_INTERVAL);
  }, [fetchAll]);

  return (
    <PriceCtx.Provider value={{ prices, lastFetch, fetching, countdown, manualRefresh, error }}>
      {children}
    </PriceCtx.Provider>
  );
}

function usePrices() { return useContext(PriceCtx); }

// ─────────────────────────────────────────────────────────────────────────────
// STORAGE
// ─────────────────────────────────────────────────────────────────────────────
async function loadPortfolio() { try { const r=await window.storage.get("ptf_v5"); return r?JSON.parse(r.value):null; } catch { return null; } }
async function savePortfolio(d) { try { await window.storage.set("ptf_v5",JSON.stringify(d)); } catch {} }
async function loadTrades() { try { const r=await window.storage.get("trd_v5"); return r?JSON.parse(r.value):[]; } catch { return []; } }
async function saveTrades(d) { try { await window.storage.set("trd_v5",JSON.stringify(d)); } catch {} }

// ─────────────────────────────────────────────────────────────────────────────
// PRICE CELL  (flash green/red on change)
// ─────────────────────────────────────────────────────────────────────────────
function PriceCell({ ticker, shares, costBasis, showPnl = false }) {
  const { prices } = usePrices();
  const d = prices[ticker];

  if (!d) return (
    <div style={{ textAlign:"right" }}>
      <div style={{ fontSize:13, color:"var(--color-text-tertiary)" }}>—</div>
    </div>
  );

  const up = d.pct >= 0;
  const flashBg = d.flash === "up" ? "#22c55e18" : d.flash === "down" ? "#ef444418" : "transparent";
  const liveVal = shares ? shares * d.price : null;
  const pnl     = (liveVal && costBasis) ? liveVal - costBasis : null;
  const pnlPct  = (pnl !== null && costBasis > 0) ? (pnl / costBasis) * 100 : null;

  return (
    <div style={{ textAlign:"right", background:flashBg, borderRadius:6, padding:"2px 4px", transition:"background 0.3s" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"flex-end", gap:4 }}>
        <span style={{ fontWeight:600, fontSize:14, color:"var(--color-text-primary)" }}>${d.price.toFixed(2)}</span>
        <span style={{ fontSize:11, fontWeight:600, color:up?"#22c55e":"#ef4444" }}>
          {up?"▲":"▼"}{Math.abs(d.pct).toFixed(2)}%
        </span>
      </div>
      {showPnl && liveVal !== null && (
        <div style={{ fontSize:11, color:"var(--color-text-tertiary)" }}>
          £{liveVal.toFixed(2)}
          {pnl !== null && (
            <span style={{ marginLeft:4, fontWeight:600, color:pnl>=0?"#22c55e":"#ef4444" }}>
              {pnl>=0?"+":""}{pnlPct.toFixed(2)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE TOOLBAR
// ─────────────────────────────────────────────────────────────────────────────
function LiveToolbar() {
  const { lastFetch, fetching, countdown, manualRefresh } = usePrices();
  const [marketStatus, setMarketStatus] = useState(getMarketStatus());

  useEffect(() => {
    const t = setInterval(() => setMarketStatus(getMarketStatus()), 1000);
    return () => clearInterval(t);
  }, []);

  const { label, color, londonTime, etTime, isLive } = marketStatus;

  return (
    <div style={{
      display:"flex", alignItems:"center", gap:8, flexWrap:"wrap",
      padding:"8px 12px", borderRadius:"var(--border-radius-md)",
      background:"var(--color-background-secondary)",
      border:"0.5px solid var(--color-border-tertiary)",
      marginBottom:14, fontSize:11,
    }}>
      {/* Market status */}
      <span style={{ display:"flex", alignItems:"center", gap:5 }}>
        <span style={{
          width:7, height:7, borderRadius:"50%", background:color, display:"inline-block",
          boxShadow: isLive ? `0 0 0 2px ${color}33` : "none",
          animation: isLive ? "pulse 2s infinite" : "none",
        }}/>
        <span style={{ fontWeight:600, color }}>{label}</span>
      </span>
      <span style={{ color:"var(--color-text-tertiary)" }}>·</span>
      {/* Clocks */}
      <span style={{ color:"var(--color-text-secondary)", fontFamily:"monospace" }}>🇬🇧 {londonTime}</span>
      <span style={{ color:"var(--color-text-tertiary)" }}>·</span>
      <span style={{ color:"var(--color-text-secondary)", fontFamily:"monospace" }}>🇺🇸 {etTime}</span>
      <span style={{ color:"var(--color-text-tertiary)", marginLeft:"auto" }}>·</span>
      {/* Last update */}
      <span style={{ color:"var(--color-text-tertiary)" }}>
        {fetching ? "Updating…" : lastFetch ? `Updated ${lastFetch.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}` : "Loading…"}
      </span>
      {/* Countdown */}
      {!fetching && (
        <span style={{
          display:"flex", alignItems:"center", gap:4,
          padding:"2px 8px", borderRadius:20, fontSize:10,
          background:"var(--color-background-primary)",
          border:"0.5px solid var(--color-border-tertiary)",
          color:"var(--color-text-tertiary)", fontFamily:"monospace",
        }}>
          ↻ {countdown}s
        </span>
      )}
      {/* Manual refresh */}
      <button onClick={manualRefresh} disabled={fetching} style={{
        padding:"3px 10px", borderRadius:20, fontSize:10, cursor:"pointer",
        background: fetching ? "var(--color-background-secondary)" : "var(--color-background-info)",
        border:`0.5px solid var(--color-border-info)`,
        color:"var(--color-text-info)", fontWeight:500,
        opacity: fetching ? 0.5 : 1,
      }}>
        {fetching ? "…" : "Refresh now"}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PORTFOLIO SUMMARY  (live values from price store)
// ─────────────────────────────────────────────────────────────────────────────
function PortfolioSummary({ portfolio }) {
  const { prices } = usePrices();

  const { liveValue, totalCost } = portfolio.reduce((acc, p) => {
    const d = prices[p.ticker];
    const lv = d ? p.shares * d.price : p.currentValue;
    return { liveValue: acc.liveValue + lv, totalCost: acc.totalCost + p.costBasis };
  }, { liveValue: 0, totalCost: 0 });

  const gain = liveValue - totalCost;
  const pct  = totalCost > 0 ? (gain / totalCost) * 100 : 0;

  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
      {[
        { label:"Total ISA",     value:`£${(liveValue + CASH_BALANCE).toFixed(2)}`, color:"var(--color-text-primary)" },
        { label:"Invested P&L",  value:`${gain>=0?"+":""}£${gain.toFixed(2)} (${pct>=0?"+":""}${pct.toFixed(2)}%)`, color:gain>=0?"#22c55e":"#ef4444" },
        { label:"Cash (ISA)",    value:`£${CASH_BALANCE.toFixed(2)}`,             color:"var(--color-text-secondary)" },
      ].map(({ label, value, color }) => (
        <div key={label} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"12px 10px" }}>
          <div style={{ fontSize:10, color:"var(--color-text-tertiary)", marginBottom:4 }}>{label}</div>
          <div style={{ fontSize:14, fontWeight:500, color, lineHeight:1.3 }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAGS + HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function Tag({ label, color }) {
  return <span style={{ fontSize:9, padding:"2px 7px", borderRadius:8, background:color+"22", color, border:`1px solid ${color}44`, letterSpacing:"0.5px", textTransform:"uppercase", fontWeight:700, whiteSpace:"nowrap" }}>{label}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// WATCHLIST PANEL
// ─────────────────────────────────────────────────────────────────────────────
function WatchlistPanel() {
  const [filter, setFilter] = useState("All");
  const [open, setOpen]     = useState(null);
  const list = filter === "All" ? WATCHLIST : WATCHLIST.filter(s => s.sector === filter);

  return (
    <div>
      <LiveToolbar />
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
        {SECTORS_ALL.map(s => (
          <button key={s} onClick={() => { setFilter(s); setOpen(null); }} style={{
            padding:"4px 12px", borderRadius:20, fontSize:11, cursor:"pointer",
            border:`0.5px solid ${filter===s?"var(--color-border-info)":"var(--color-border-tertiary)"}`,
            background:filter===s?"var(--color-background-info)":"var(--color-background-secondary)",
            color:filter===s?"var(--color-text-info)":"var(--color-text-secondary)",
          }}>{s}</button>
        ))}
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        {list.map(stock => {
          const isOpen = open === stock.ticker;
          const acc = SECTOR_ACCENT[stock.sector] || "#888";
          return (
            <div key={stock.ticker} onClick={() => setOpen(isOpen ? null : stock.ticker)} style={{
              borderRadius:"var(--border-radius-lg)",
              border:`0.5px solid ${isOpen ? acc+"60" : "var(--color-border-tertiary)"}`,
              background:"var(--color-background-primary)", cursor:"pointer", overflow:"hidden", transition:"all 0.15s",
            }}>
              <div style={{ display:"flex", alignItems:"center", padding:"11px 14px", gap:10 }}>
                <div style={{ minWidth:46, height:32, borderRadius:8, background:acc+"18", border:`0.5px solid ${acc}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <span style={{ color:acc, fontSize:10, fontWeight:700, letterSpacing:1 }}>{stock.ticker}</span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
                    <span style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{stock.name}</span>
                    <Tag label={stock.tag} color={stock.tagColor} />
                  </div>
                  <div style={{ fontSize:10, color:"var(--color-text-tertiary)", marginTop:1 }}>{stock.sector} · {stock.tf}</div>
                </div>
                <PriceCell ticker={stock.ticker} />
                <div style={{ textAlign:"right", marginLeft:6, flexShrink:0 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"#22c55e" }}>{stock.upside}</div>
                  <div style={{ fontSize:9, color:"var(--color-text-tertiary)" }}>upside</div>
                </div>
                <span style={{ color:"var(--color-text-tertiary)", fontSize:10, marginLeft:4, transform:isOpen?"rotate(180deg)":"none", transition:"transform 0.15s", flexShrink:0 }}>▼</span>
              </div>
              {isOpen && (
                <div style={{ padding:"0 14px 14px", borderTop:`0.5px solid ${acc}20` }}>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, margin:"12px 0 10px" }}>
                    {[
                      { label:"Entry zone", value:stock.entry, color:"#22c55e" },
                      { label:"Target",     value:stock.target, color:acc },
                      { label:"Stop loss",  value:stock.stop,   color:"#ef4444" },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{ background:"var(--color-background-secondary)", borderRadius:8, padding:"8px", border:"0.5px solid var(--color-border-tertiary)", textAlign:"center" }}>
                        <div style={{ fontSize:9, color:"var(--color-text-tertiary)", marginBottom:3, textTransform:"uppercase", letterSpacing:1 }}>{label}</div>
                        <div style={{ fontSize:12, fontWeight:600, color }}>{value}</div>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize:12, color:"var(--color-text-secondary)", lineHeight:1.7, margin:"0 0 10px" }}>{stock.thesis}</p>
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                    {stock.catalysts.map(c => (
                      <span key={c} style={{ fontSize:10, padding:"2px 8px", borderRadius:6, background:acc+"18", color:acc, border:`0.5px solid ${acc}30` }}>{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD TRADE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function AddTradeModal({ onClose, onSave }) {
  const [mode, setMode]       = useState("manual");
  const [type, setType]       = useState("BUY");
  const [ticker, setTicker]   = useState("");
  const [name, setName]       = useState("");
  const [shares, setShares]   = useState("");
  const [price, setPrice]     = useState("");
  const [sector, setSector]   = useState("Semiconductors");
  const [imgB64, setImgB64]   = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed]   = useState(null);
  const [err, setErr]         = useState("");
  const fileRef = useRef();

  const handleFile = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const b64 = ev.target.result.split(",")[1];
      setImgB64(b64); setParsing(true); setErr(""); setParsed(null);
      try {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:500,
            messages:[{ role:"user", content:[
              { type:"image", source:{ type:"base64", media_type:file.type||"image/png", data:b64 }},
              { type:"text", text:`Stock trade screenshot. Return ONLY valid JSON: {"type":"BUY or SELL","ticker":"","name":"","shares":0,"price":0,"sector":"Semiconductors or AI & Software or Biotech or Energy or Other"}. Numbers for shares/price. null if unknown.` }
            ]}]
          })
        });
        const data = await res.json();
        const text = data.content?.map(c=>c.text||"").join("")||"";
        const obj = JSON.parse(text.replace(/```json|```/g,"").trim());
        setParsed(obj);
        if (obj.type)   setType(obj.type);
        if (obj.ticker) setTicker(obj.ticker);
        if (obj.name)   setName(obj.name);
        if (obj.shares) setShares(String(obj.shares));
        if (obj.price)  setPrice(String(obj.price));
        if (obj.sector) setSector(obj.sector);
      } catch { setErr("Could not parse. Please fill manually."); setMode("manual"); }
      finally { setParsing(false); }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!ticker||!shares||!price) { setErr("Please fill ticker, shares and price."); return; }
    onSave({ type, ticker:ticker.toUpperCase(), name:name||ticker.toUpperCase(), shares:parseFloat(shares), price:parseFloat(price), sector, date:new Date().toLocaleDateString("en-GB") });
    onClose();
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000 }} onClick={e=>{ if (e.target===e.currentTarget) onClose(); }}>
      <div style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-xl)", padding:"24px", width:440, maxWidth:"95vw", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
          <h2 style={{ margin:0, fontSize:16, fontWeight:500 }}>Add trade</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:"var(--color-text-secondary)" }}>✕</button>
        </div>
        <div style={{ display:"flex", gap:6, marginBottom:16 }}>
          {["manual","ai"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{ flex:1, padding:"8px", borderRadius:"var(--border-radius-md)", border:`0.5px solid ${mode===m?"var(--color-border-info)":"var(--color-border-tertiary)"}`, background:mode===m?"var(--color-background-info)":"var(--color-background-secondary)", color:mode===m?"var(--color-text-info)":"var(--color-text-secondary)", cursor:"pointer", fontSize:12 }}>
              {m==="manual" ? "✏️ Manual" : "📷 Screenshot (AI)"}
            </button>
          ))}
        </div>
        {mode==="ai" && (
          <div style={{ marginBottom:14 }} onClick={() => fileRef.current?.click()}>
            <div style={{ border:"1px dashed var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)", padding:"20px", textAlign:"center", cursor:"pointer", background:"var(--color-background-secondary)" }}>
              {parsing ? <div style={{ color:"var(--color-text-secondary)", fontSize:13 }}>Analysing screenshot with AI…</div>
               : imgB64 ? <div><img src={`data:image/png;base64,${imgB64}`} alt="Trade" style={{ maxWidth:"100%", maxHeight:100, borderRadius:6, marginBottom:6 }}/>{parsed && <div style={{ fontSize:11, color:"#22c55e" }}>✓ Parsed — review below</div>}</div>
               : <div style={{ color:"var(--color-text-tertiary)", fontSize:12 }}><i className="ti ti-upload" style={{ fontSize:22, display:"block", marginBottom:4 }} aria-hidden="true"/>Upload trade screenshot<br/><span style={{ fontSize:10 }}>AI extracts details automatically</span></div>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFile}/>
          </div>
        )}
        {(mode==="manual" || parsed) && (
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <div style={{ display:"flex", gap:6 }}>
              {["BUY","SELL"].map(t => (
                <button key={t} onClick={() => setType(t)} style={{ flex:1, padding:"8px", borderRadius:"var(--border-radius-md)", cursor:"pointer", border:`0.5px solid ${type===t?(t==="BUY"?"#22c55e66":"#ef444466"):"var(--color-border-tertiary)"}`, background:type===t?(t==="BUY"?"#22c55e18":"#ef444418"):"var(--color-background-secondary)", color:type===t?(t==="BUY"?"#22c55e":"#ef4444"):"var(--color-text-secondary)", fontWeight:600, fontSize:13 }}>{t}</button>
              ))}
            </div>
            <input value={ticker} onChange={e=>setTicker(e.target.value.toUpperCase())} placeholder="Ticker (e.g. NVDA)" style={{ padding:"8px 12px", width:"100%" }}/>
            <input value={name}   onChange={e=>setName(e.target.value)}   placeholder="Company name (optional)" style={{ padding:"8px 12px", width:"100%" }}/>
            <div style={{ display:"flex", gap:8 }}>
              <input value={shares} onChange={e=>setShares(e.target.value)} placeholder="Shares" type="number" style={{ padding:"8px 12px", flex:1 }}/>
              <input value={price}  onChange={e=>setPrice(e.target.value)}  placeholder="Price (£)" type="number" style={{ padding:"8px 12px", flex:1 }}/>
            </div>
            <select value={sector} onChange={e=>setSector(e.target.value)} style={{ padding:"8px 12px" }}>
              {["Semiconductors","AI & Software","Biotech","Energy","Other"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}
        {err && <div style={{ fontSize:12, color:"#ef4444", marginTop:6 }}>{err}</div>}
        <div style={{ display:"flex", gap:8, marginTop:16 }}>
          <button onClick={onClose} style={{ flex:1, padding:"10px", borderRadius:"var(--border-radius-md)", cursor:"pointer", background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-secondary)", color:"var(--color-text-secondary)", fontSize:13 }}>Cancel</button>
          <button onClick={handleSave} style={{ flex:2, padding:"10px", borderRadius:"var(--border-radius-md)", cursor:"pointer", background:"var(--color-background-info)", border:"0.5px solid var(--color-border-info)", color:"var(--color-text-info)", fontWeight:500, fontSize:13 }}>Save trade</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// RE-ENTRY WATCH SECTION
// ─────────────────────────────────────────────────────────────────────────────
function ReentryWatchSection({ portfolio, onRemove }) {
  const { prices } = usePrices();
  const watchPositions = portfolio.filter(p => p.watchMode);
  if (watchPositions.length === 0) return null;

  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:8, display:"flex", alignItems:"center", gap:6 }}>
        <span style={{ width:7, height:7, borderRadius:"50%", background:"#f59e0b", display:"inline-block" }}/>
        Watching for re-entry ({watchPositions.length})
        <span style={{ fontSize:10, color:"var(--color-text-tertiary)", fontWeight:400 }}>— placeholder positions tracking price</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
        {watchPositions.map(pos => {
          const acc = SECTOR_ACCENT[pos.sector] || "#888";
          const d = prices[pos.ticker];
          const price = d ? d.price : null;
          const inZone    = price && pos.entryLow && price >= pos.entryLow && price <= pos.entryHigh;
          const belowZone = price && pos.entryLow && price < pos.entryLow;
          const aboveZone = price && pos.entryHigh && price > pos.entryHigh;
          let zoneLabel = "", zoneColor = "#64748b";
          if (inZone)    { zoneLabel = "⚡ In entry zone — consider buying now"; zoneColor = "#22c55e"; }
          else if (belowZone) { zoneLabel = "↓ Below entry zone — getting cheaper, monitor"; zoneColor = "#3b82f6"; }
          else if (aboveZone) { zoneLabel = "↑ Above entry zone — wait for a pullback"; zoneColor = "#f59e0b"; }
          return (
            <div key={pos.ticker} style={{
              background: inZone ? "#22c55e08" : "var(--color-background-primary)",
              border: `0.5px solid ${inZone ? "#22c55e40" : "var(--color-border-tertiary)"}`,
              borderRadius:"var(--border-radius-lg)", padding:"11px 13px", transition:"all 0.3s",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:42, height:32, borderRadius:8, flexShrink:0, background:acc+"18", border:`0.5px solid ${acc}40`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <span style={{ fontSize:9, fontWeight:700, color:acc }}>{pos.ticker}</span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
                    <span style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{pos.name}</span>
                    <span style={{ fontSize:9, padding:"2px 7px", borderRadius:8, background:"#f59e0b22", color:"#f59e0b", border:"1px solid #f59e0b44", fontWeight:700, letterSpacing:"0.5px", textTransform:"uppercase" }}>Re-entry watch</span>
                  </div>
                  <div style={{ fontSize:10, color:"var(--color-text-tertiary)", marginTop:1 }}>
                    Entry zone: <span style={{ color:"#22c55e", fontWeight:600 }}>{pos.entryZone}</span>
                  </div>
                </div>
                <PriceCell ticker={pos.ticker} />
                <button onClick={() => onRemove(pos.ticker)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--color-text-tertiary)", padding:4, fontSize:14, flexShrink:0 }}>
                  <i className="ti ti-trash" aria-hidden="true"/>
                </button>
              </div>
              {zoneLabel && (
                <div style={{ marginTop:8, padding:"5px 10px", borderRadius:6, background: inZone ? "#22c55e15" : "#f59e0b0a", display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ fontSize:11, fontWeight:600, color:zoneColor }}>{zoneLabel}</span>
                  {price && pos.entryLow && (
                    <span style={{ fontSize:10, color:"var(--color-text-tertiary)", marginLeft:"auto" }}>
                      {belowZone ? `$${(pos.entryLow - price).toFixed(2)} below entry` :
                       aboveZone ? `$${(price - pos.entryHigh).toFixed(2)} above entry` :
                       `$${(pos.entryHigh - price).toFixed(2)} from top of zone`}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// PORTFOLIO PANEL
// ─────────────────────────────────────────────────────────────────────────────
function PortfolioPanel({ portfolio, trades, onAddTrade, onRemove }) {
  const [showYesterday, setShowYesterday] = useState(false);

  return (
    <div>
      <LiveToolbar />
      <PortfolioSummary portfolio={portfolio} />

      {/* Context banner */}
      <div style={{ background:"var(--color-background-secondary)", borderLeft:"3px solid var(--color-border-info)", borderRadius:"var(--border-radius-md)", padding:"12px 14px", marginBottom:14 }}>
        <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-info)", marginBottom:4 }}>📊 Portfolio update</div>
        <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:0, lineHeight:1.75 }}>
          Took profit on WDC, SNDK, STX, AMD, TXN. Held Intel, added PLTR, opened HUMA + KYTX. Portfolio grew <strong>£2,002 → £2,144</strong>. <strong>Latest:</strong> bought 0.36 INTC @ £111.03 — Intel now <strong>1.01 shares</strong>, avg price <strong>£77.33</strong>.
        </p>
      </div>

      {/* Add trade */}
      <button onClick={onAddTrade} style={{ width:"100%", padding:"10px", borderRadius:"var(--border-radius-md)", border:"0.5px dashed var(--color-border-secondary)", background:"var(--color-background-secondary)", color:"var(--color-text-secondary)", cursor:"pointer", fontSize:13, marginBottom:14, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
        <i className="ti ti-plus" style={{ fontSize:16 }} aria-hidden="true"/> Add trade / upload screenshot
      </button>

      {/* Active Positions */}
      <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:8, display:"flex", alignItems:"center", gap:6 }}>
        <span style={{ width:7, height:7, borderRadius:"50%", background:"#22c55e", display:"inline-block" }}/>
        Active positions ({portfolio.filter(p=>!p.watchMode).length})
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:16 }}>
        {portfolio.filter(p => !p.watchMode).map(pos => {
          const acc = SECTOR_ACCENT[pos.sector] || "#888";
          return (
            <div key={pos.ticker} style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"11px 13px", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:42, height:32, borderRadius:8, flexShrink:0, background:acc+"18", border:`0.5px solid ${acc}40`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <span style={{ fontSize:9, fontWeight:700, color:acc }}>{pos.ticker}</span>
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{pos.name}</div>
                <div style={{ fontSize:10, color:"var(--color-text-tertiary)" }}>{pos.shares} sh · avg £{pos.avgPrice.toFixed(2)}</div>
              </div>
              <PriceCell ticker={pos.ticker} shares={pos.shares} costBasis={pos.costBasis} showPnl />
              <button onClick={() => onRemove(pos.ticker)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--color-text-tertiary)", padding:4, fontSize:14, flexShrink:0 }}>
                <i className="ti ti-trash" aria-hidden="true"/>
              </button>
            </div>
          );
        })}
      </div>

      {/* Re-entry Watch Positions */}
      <ReentryWatchSection portfolio={portfolio} onRemove={onRemove} />

      {/* Yesterday collapsible */}
      <button onClick={() => setShowYesterday(v => !v)} style={{ width:"100%", padding:"10px 14px", borderRadius:"var(--border-radius-md)", border:"0.5px solid var(--color-border-tertiary)", background:"var(--color-background-secondary)", cursor:"pointer", fontSize:12, color:"var(--color-text-secondary)", display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:showYesterday?8:0 }}>
        <span>📅 Yesterday's snapshot — £2,002.21 (+12.57%)</span>
        <span style={{ transform:showYesterday?"rotate(180deg)":"none", transition:"transform 0.15s", fontSize:10 }}>▼</span>
      </button>
      {showYesterday && (
        <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:16 }}>
          {YESTERDAY.map(pos => {
            const acc = SECTOR_ACCENT[pos.sector] || "#888";
            return (
              <div key={pos.ticker} style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", padding:"10px 13px", display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:38, height:28, borderRadius:6, background:acc+"18", border:`0.5px solid ${acc}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <span style={{ color:acc, fontSize:9, fontWeight:700 }}>{pos.ticker}</span>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-primary)" }}>{pos.name}</div>
                  <div style={{ fontSize:10, color:"var(--color-text-tertiary)" }}>{pos.shares} shares</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>£{pos.value.toFixed(2)}</div>
                  <div style={{ fontSize:11, fontWeight:600, color:"#22c55e" }}>+{pos.pct.toFixed(2)}%</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Trade log */}
      {trades.length > 0 && (
        <div style={{ marginTop:16 }}>
          <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:8 }}>Trade log</div>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            {[...trades].reverse().slice(0, 15).map((t, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", borderRadius:"var(--border-radius-md)", background:"var(--color-background-secondary)", fontSize:12 }}>
                <span style={{ padding:"2px 8px", borderRadius:6, fontSize:10, fontWeight:700, background:t.type==="BUY"?"#22c55e22":"#ef444422", color:t.type==="BUY"?"#22c55e":"#ef4444" }}>{t.type}</span>
                <span style={{ fontWeight:500, color:"var(--color-text-primary)" }}>{t.ticker}</span>
                <span style={{ color:"var(--color-text-secondary)" }}>{t.shares} sh @ £{t.price.toFixed(2)}</span>
                <span style={{ marginLeft:"auto", color:"var(--color-text-tertiary)" }}>{t.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────────────────────────────────────
function AppInner() {
  const [tab, setTab]             = useState("portfolio");
  const [portfolio, setPortfolio] = useState(null);
  const [trades, setTrades]       = useState([]);
  const [modal, setModal]         = useState(false);
  const [loaded, setLoaded]       = useState(false);
  const { prices }                = usePrices();

  useEffect(() => {
    Promise.all([loadPortfolio(), loadTrades()]).then(([p, t]) => {
      setPortfolio(p ?? DEFAULT_PORTFOLIO);
      const seed = { type:"BUY", ticker:"INTC", name:"Intel", shares:0.36, price:111.03, sector:"Semiconductors", date:new Date().toLocaleDateString("en-GB") };
      setTrades(t.length > 0 ? t : [seed]);
      setLoaded(true);
    });
  }, []);

  const handleSaveTrade = useCallback(async (trade) => {
    const newTrades = [...trades, trade];
    setPortfolio(prev => {
      const upd = [...prev];
      const idx = upd.findIndex(p => p.ticker === trade.ticker);
      if (trade.type === "BUY") {
        if (idx >= 0) {
          const ts = upd[idx].shares + trade.shares;
          const tc = upd[idx].costBasis + (trade.shares * trade.price);
          upd[idx] = { ...upd[idx], shares:ts, avgPrice:tc/ts, costBasis:tc, currentValue:ts*trade.price };
        } else {
          upd.push({ ticker:trade.ticker, name:trade.name, sector:trade.sector, shares:trade.shares, avgPrice:trade.price, costBasis:trade.shares*trade.price, currentValue:trade.shares*trade.price });
        }
      } else if (trade.type === "SELL" && idx >= 0) {
        const rem = upd[idx].shares - trade.shares;
        if (rem <= 0) upd.splice(idx, 1);
        else upd[idx] = { ...upd[idx], shares:rem, costBasis:rem*upd[idx].avgPrice, currentValue:rem*trade.price };
      }
      savePortfolio(upd);
      return upd;
    });
    setTrades(newTrades);
    await saveTrades(newTrades);
  }, [trades]);

  const handleRemove = useCallback(async (ticker) => {
    const upd = (portfolio || []).filter(p => p.ticker !== ticker);
    setPortfolio(upd);
    await savePortfolio(upd);
  }, [portfolio]);

  if (!loaded) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:300, color:"var(--color-text-tertiary)", fontSize:13 }}>
      Loading your TradeDesk…
    </div>
  );

  const ptf = portfolio || [];

  // Live portfolio value from price store for header
  const liveTotal = ptf.reduce((s, p) => {
    const d = prices[p.ticker];
    return s + (d ? p.shares * d.price : p.currentValue);
  }, 0);
  const totalCost = ptf.reduce((s, p) => s + p.costBasis, 0);
  const liveGain  = liveTotal - totalCost;

  return (
    <div style={{ maxWidth:680, margin:"0 auto", paddingBottom:48 }}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>

      {/* Header */}
      <div style={{ borderBottom:"0.5px solid var(--color-border-tertiary)", marginBottom:0 }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", padding:"18px 0 14px" }}>
          <div>
            <div style={{ fontSize:22, fontWeight:500, color:"var(--color-text-primary)", letterSpacing:-0.5 }}>TradeDesk</div>
            <div style={{ fontSize:11, color:"var(--color-text-tertiary)", marginTop:2 }}>Your personal trading dashboard</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:11, color:"var(--color-text-tertiary)", marginBottom:2 }}>ISA total (live)</div>
            <div style={{ fontSize:22, fontWeight:500, color:"var(--color-text-primary)" }}>£{(liveTotal + CASH_BALANCE).toFixed(2)}</div>
            <div style={{ fontSize:12, fontWeight:500, color:liveGain>=0?"#22c55e":"#ef4444" }}>
              {liveGain>=0?"+":""}£{liveGain.toFixed(2)} P&L
            </div>
          </div>
        </div>
        <div style={{ display:"flex" }}>
          {[
            { id:"portfolio", icon:"ti-briefcase", label:`Portfolio (${ptf.length})` },
            { id:"watchlist", icon:"ti-eye",        label:"Watchlist (10)" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex:1, padding:"11px 0", background:"none", cursor:"pointer", border:"none", borderBottom:tab===t.id?"2px solid var(--color-text-primary)":"2px solid transparent", color:tab===t.id?"var(--color-text-primary)":"var(--color-text-tertiary)", fontSize:13, fontWeight:tab===t.id?500:400, display:"flex", alignItems:"center", justifyContent:"center", gap:6, transition:"all 0.15s" }}>
              <i className={`ti ${t.icon}`} style={{ fontSize:16 }} aria-hidden="true"/>{t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ paddingTop:18 }}>
        {tab==="portfolio" && <PortfolioPanel portfolio={ptf} trades={trades} onAddTrade={() => setModal(true)} onRemove={handleRemove} />}
        {tab==="watchlist" && <WatchlistPanel />}
      </div>

      {modal && <AddTradeModal onClose={() => setModal(false)} onSave={handleSaveTrade} />}

      <div style={{ marginTop:24, fontSize:10, color:"var(--color-text-tertiary)", textAlign:"center", lineHeight:1.7 }}>
        ⚠ Not financial advice · Prices via Yahoo Finance, refreshed every 30s · Data saved locally
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PriceProvider>
      <AppInner />
    </PriceProvider>
  );
}