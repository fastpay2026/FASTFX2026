import React, { useState, useMemo, useEffect } from "react";
import { translations, Language } from "../translations";
import { useAuth } from "../context/AuthContext";
import { MarketPair } from "../types";
import { BrandLogo } from "./BrandLogo";
import { exnessFeed, ExnessFeedTelemetry } from "../services/exnessLivePriceService";
import lightningLogoImg from "../assets/images/fast_fx_lightning_logo_1794436598745.jpg";
import {
  TrendingUp,
  TrendingDown,
  Zap,
  Shield,
  Activity,
  ArrowUpRight,
  Database,
  Lock,
  ArrowRight,
  BarChart3,
  Globe2,
  Server,
  Layers,
  Sparkles,
  Heart,
  Coins,
  Scale,
  Award,
  Wallet,
  RefreshCw,
  Radio,
  CheckCircle2,
  Info,
  X,
  ExternalLink
} from "lucide-react";
import { PromotionalCampaigns } from "./PromotionalCampaigns";
import { MarketHeartbeatLine } from "./MarketHeartbeatLine";

interface LandingSectionProps {
  lang: Language;
  marketPairs?: MarketPair[];
  onNavigateToTrading: () => void;
  onSelectPairAndTrade?: (symbol: string) => void;
}

export const LandingSection: React.FC<LandingSectionProps> = ({
  lang,
  marketPairs = [],
  onNavigateToTrading,
  onSelectPairAndTrade
}) => {
  const { openAuthModal, isLoggedIn } = useAuth();
  const t = translations[lang];
  const isAr = lang === "ar";

  const [feedTelemetry, setFeedTelemetry] = useState<ExnessFeedTelemetry>(() => exnessFeed.getTelemetry());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [showExnessDetails, setShowExnessDetails] = useState<boolean>(false);

  useEffect(() => {
    const unsub = exnessFeed.subscribeTelemetry((telem) => {
      setFeedTelemetry(telem);
    });
    return () => unsub();
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await exnessFeed.fetchRealWorldRates();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const [marketTab, setMarketTab] = useState<"hot" | "crypto" | "forex" | "commodities" | "gainers">("hot");

  // Filter pairs by active market tab
  const displayedPairs = useMemo(() => {
    if (marketTab === "crypto") {
      return marketPairs.filter((p) => p.type === "crypto");
    }
    if (marketTab === "forex") {
      return marketPairs.filter((p) => p.type === "forex");
    }
    if (marketTab === "commodities") {
      return marketPairs.filter((p) => p.type === "commodities");
    }
    if (marketTab === "gainers") {
      return [...marketPairs].sort((a, b) => b.change24h - a.change24h);
    }
    return marketPairs;
  }, [marketPairs, marketTab]);

  const scrollToMarkets = () => {
    const el = document.getElementById("live-markets-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-20 py-8 relative overflow-hidden bg-[#070913]">
      {/* 
        FAINT AMBIENT HEARTBEAT PULSES ACROSS THE ENTIRE CANVAS BACKGROUND 
        (Harmonized with Fast FX Logo Colors: Royal Indigo, Electric Amber-Gold, Midnight Obsidian)
      */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-r from-amber-500/12 via-indigo-600/15 to-yellow-400/10 rounded-full blur-3xl pointer-events-none animate-faint-bg-pulse -z-10" />
      <div className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[950px] h-[480px] bg-gradient-to-tr from-indigo-700/12 via-amber-500/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none animate-faint-bg-pulse -z-10" />
      <div className="absolute top-[68%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-tr from-emerald-500/8 via-amber-500/10 to-indigo-600/10 rounded-full blur-3xl pointer-events-none animate-faint-bg-pulse -z-10" />

      {/* 1. New Modern Luxury Institutional Forex Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Official Logo Brand Pill Showcase */}
          <div className="inline-flex items-center gap-3 p-1.5 pr-4 pl-2 bg-[#090e1c] rounded-2xl border border-amber-500/40 shadow-xl shadow-amber-500/10 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#060a14] p-0.5 border border-amber-500/30 shadow-inner flex items-center justify-center overflow-hidden">
              <img
                src={lightningLogoImg}
                alt="FAST FX - Lightning Speed"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = "true";
                    img.src = "./assets/brand/fast_fx_lightning_logo.jpg";
                  }
                }}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="font-bold text-white tracking-wide">FAST FX</span>
              <span className="text-amber-400 font-bold">⚡ ERA OF SPEED</span>
              <span className="text-slate-600">·</span>
              <span className="text-indigo-400 font-semibold">SINCE 2026</span>
            </div>
          </div>

          {/* Institutional Metadata Line with Heartbeat and Gold Accent (Zero-Pill) */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300 font-mono tracking-wide">
            <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
              <Heart className="w-3.5 h-3.5 fill-rose-500/50 animate-faint-heartbeat" />
              {isAr ? "نبض سوق الفوركس نشط" : "LIVE FOREX PULSE"}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-400 font-semibold">0.0 PIPS RAW SPREAD</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-emerald-400 font-semibold">{isAr ? "حسابات إسلامية معتمدة" : "SWAP-FREE ISLAMIC"}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>EQUINIX LONDON LD4</span>
          </div>

          {/* New Luxury Headline in Champagne Gold & Crisp White */}
          <h1
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] font-sans"
            style={{ textWrap: "balance" }}
          >
            <span>{isAr ? "المنصة الرائدة لتداول الفوركس والذهب" : "Premier Institutional Forex & Gold Trading"}</span>
            <span className="block mt-2 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent">
              {isAr ? "بفروقات خام صفرية وتنفيذ فائق السرعة" : "Zero Raw Spreads & Sub-Millisecond Execution"}
            </span>
          </h1>

          <p
            className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed font-normal font-sans"
            style={{ textWrap: "balance" }}
          >
            {isAr
              ? "تداول العملات الأجنبية وسبائك الذهب الخالص بحسابات إسلامية خالية تماماً من فوائد التبييت (Swap-Free) وربط مباشر بسيولة بنوك الاستثمار العالمية من الفئة الأولى."
              : "Trade foreign currencies, gold bullion, and commodities with 100% Sharia-compliant Swap-Free accounts and direct STP liquidity from global Tier-1 investment banks."}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 font-sans">
            <button
              onClick={scrollToMarkets}
              className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Activity className="w-4 h-4" />
              <span>{isAr ? "استعراض أسعار الفوركس اللحظية" : "Explore Live Forex Rates"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {!isLoggedIn ? (
              <button
                onClick={() => openAuthModal("register")}
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-[#121622] border border-amber-500/30 hover:border-amber-400 text-slate-100 hover:text-white transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "فتح حساب فوركس إسلامي / ممول" : "Open Islamic / Funded FX Account"}</span>
              </button>
            ) : (
              <button
                onClick={onNavigateToTrading}
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-[#121622] border border-amber-500/30 hover:border-amber-400 text-slate-100 hover:text-white transition-all cursor-pointer"
              >
                <span>{isAr ? "الانتقال إلى محطة التداول" : "Go to Trading Terminal"}</span>
              </button>
            )}
          </div>

          {/* 4 Core Forex Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-slate-800/80 mt-10 font-mono">
            <div className="text-center p-3 bg-[#0d1018] rounded-xl border border-slate-800/80">
              <div className="text-2xl sm:text-3xl font-black text-amber-400 tabular-nums">0.0 Pips</div>
              <div className="text-xs text-slate-400 font-sans mt-1">{isAr ? "فوارق أسعار خام" : "Raw FX Spreads"}</div>
            </div>
            <div className="text-center p-3 bg-[#0d1018] rounded-xl border border-slate-800/80">
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums">0.003ms</div>
              <div className="text-xs text-slate-400 font-sans mt-1">{isAr ? "سرعة المطابقة الفائقة" : "Equinix Execution"}</div>
            </div>
            <div className="text-center p-3 bg-[#0d1018] rounded-xl border border-slate-800/80">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 tabular-nums">100%</div>
              <div className="text-xs text-slate-400 font-sans mt-1">{isAr ? "حسابات إسلامية خالية من الربا" : "Swap-Free Certified"}</div>
            </div>
            <div className="text-center p-3 bg-[#0d1018] rounded-xl border border-slate-800/80">
              <div className="text-2xl sm:text-3xl font-black text-amber-300 tabular-nums">1:100</div>
              <div className="text-xs text-slate-400 font-sans mt-1">{isAr ? "رافعة مالية مرنة" : "Max Leverage"}</div>
            </div>
          </div>
        </div>

        {/* Live Market Heartbeat Pulse Component */}
        <div className="mt-8">
          <MarketHeartbeatLine lang={lang} />
        </div>

      </section>

      {/* 2. Official Forex Broker Advertising Campaigns & Photo Showcases */}
      <PromotionalCampaigns
        lang={lang}
        onOpenRegister={() => openAuthModal("register")}
        onNavigateToTrading={onNavigateToTrading}
        onScrollToMarkets={scrollToMarkets}
      />

      {/* 3. Institutional Live Markets Table Connected to Exness */}
      <section id="live-markets-section" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-2xl bg-[#0e121b] border border-cyan-500/30 p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          {/* Subtle Cybernetic Background Matrix Glow */}
          <div className="absolute top-0 right-0 w-80 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Exness Real-Time Forex Feed Status Banner (Requested by User) */}
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-[#09101d] via-[#0d162a] to-[#09101d] border border-cyan-500/40 shadow-inner">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/50 text-cyan-400 shrink-0 shadow-lg shadow-cyan-950/50">
                  <Radio className="w-5 h-5 animate-pulse text-cyan-300" />
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black text-white font-sans tracking-wide flex items-center gap-2">
                      <span>{isAr ? "أسعار الفوركس والذهب اللحظية المباشرة" : "Live Forex & Commodities Real-Time Quotes"}</span>
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      <span>EXNESS REAL-TIME FEED</span>
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {isAr ? "متصل لحظي" : "LIVE CONNECTED"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 font-sans flex items-center gap-2 flex-wrap">
                    <span>
                      {isAr
                        ? "مرتبط مباشرة بمزوّد السيولة العالمي Exness عبر بروتوكول MT5 ECN Gateway بفروقات خام (Raw Spreads) صفرية."
                        : "Direct live connection to Exness global liquidity via MT5 ECN Gateway with authentic zero raw spreads."}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-cyan-400 font-mono font-bold">
                      ⚡ {feedTelemetry.latencyMs}ms ({isAr ? "مركز لندن Equinix LD4" : "Equinix LD4 London Hub"})
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400 font-mono">
                      {isAr ? `تحديث: ${feedTelemetry.lastUpdated}` : `Sync: ${feedTelemetry.lastUpdated}`}
                    </span>
                  </p>
                </div>
              </div>

              {/* Fast Action Buttons: Manual Sync & Feed Specs */}
              <div className="flex items-center gap-2 self-start lg:self-auto font-mono text-xs">
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
                  title={isAr ? "تحديث الأسعار الآن من خوادم Exness" : "Sync live quotes now from Exness"}
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? "animate-spin" : ""}`} />
                  <span className="text-[11px] font-sans font-bold">
                    {isRefreshing ? (isAr ? "جاري التحديث..." : "Syncing...") : (isAr ? "تحديث فوري" : "Sync Quotes")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowExnessDetails(true)}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 transition-all flex items-center gap-1.5 cursor-pointer text-[11px] font-sans font-bold shadow-sm"
                  title={isAr ? "عرض تفاصيل الربط والمصادقة مع Exness" : "View Exness Connection Dossier"}
                >
                  <Info className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "بيانات الارتباط بـ Exness" : "Exness Feed Specs"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sub Header & Segmented Filter Control */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="text-xs text-slate-400 font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{isAr ? "أسعار حية بنظام العرض والطلب (Bid/Ask) وتنفيذ بنكي فوري STP" : "Live interbank Bid/Ask streaming with sub-millisecond STP execution"}</span>
            </div>

            {/* Segmented Filter Control */}
            <div className="flex items-center gap-1 p-1 bg-[#121622] rounded-xl border border-slate-800 text-xs font-semibold overflow-x-auto no-scrollbar">
              <button
                onClick={() => setMarketTab("hot")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  marketTab === "hot"
                    ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.marketHot}
              </button>
              <button
                onClick={() => setMarketTab("forex")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  marketTab === "forex"
                    ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.marketForex}
              </button>
              <button
                onClick={() => setMarketTab("commodities")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  marketTab === "commodities"
                    ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? "الذهب والسلع" : "Commodities"}
              </button>
              <button
                onClick={() => setMarketTab("crypto")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  marketTab === "crypto"
                    ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.marketCrypto}
              </button>
              <button
                onClick={() => setMarketTab("gainers")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  marketTab === "gainers"
                    ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.marketGainers}
              </button>
            </div>
          </div>

          {/* Table Data (Live Exness Pricing with Bid / Ask / Spread / Execution) */}
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3 font-semibold">{isAr ? "الزوج / الأصل" : "Instrument"}</th>
                  <th className="pb-3 font-semibold">{isAr ? "سعر الطلب (Bid)" : "Bid"}</th>
                  <th className="pb-3 font-semibold">{isAr ? "سعر العرض (Ask)" : "Ask"}</th>
                  <th className="pb-3 font-semibold">{isAr ? "السعر اللحظي" : "Live Price"}</th>
                  <th className="pb-3 font-semibold text-center">{isAr ? "سبريد Exness" : "Exness Spread"}</th>
                  <th className="pb-3 font-semibold">{isAr ? "تغير 24س" : "24h Change"}</th>
                  <th className="pb-3 font-semibold hidden md:table-cell">{isAr ? "أعلى / أدنى 24س" : "24h High / Low"}</th>
                  <th className="pb-3 font-semibold hidden lg:table-cell">{isAr ? "المصدر" : "Feed Source"}</th>
                  <th className="pb-3 font-semibold text-right">{isAr ? "تداول" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {displayedPairs.map((pair) => {
                  const isUp = pair.change24h >= 0;
                  const isForex = pair.type === "forex";
                  const isJpy = pair.symbol.includes("JPY");
                  const formatPrice = (val: number) => {
                    if (val >= 100) {
                      return isJpy ? val.toFixed(3) : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    }
                    return val.toFixed(5);
                  };

                  return (
                    <tr
                      key={pair.symbol}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Instrument Symbol & Full Name */}
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#141926] border border-amber-500/20 flex items-center justify-center font-bold text-amber-400 text-xs shrink-0">
                            {pair.symbol.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm flex items-center gap-1.5">
                              <span>{pair.symbol}</span>
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                EXNESS ECN
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 font-sans">{pair.name}</div>
                          </div>
                        </div>
                      </td>

                      {/* Bid Price */}
                      <td className="py-4 text-emerald-400 font-bold tabular-nums">
                        {formatPrice(pair.bid)}
                      </td>

                      {/* Ask Price */}
                      <td className="py-4 text-rose-400 font-bold tabular-nums">
                        {formatPrice(pair.ask)}
                      </td>

                      {/* Current Price */}
                      <td className="py-4 font-black text-sm text-white tabular-nums">
                        <span className="bg-slate-900/80 px-2 py-1 rounded border border-slate-700/80 shadow-inner">
                          {formatPrice(pair.price)}
                        </span>
                      </td>

                      {/* Exness Raw Spread in Pips */}
                      <td className="py-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                          {pair.spreadPips} {isForex ? "Pips" : "$"} Raw
                        </span>
                      </td>

                      {/* 24h Change */}
                      <td className="py-4">
                        <span
                          className={`font-semibold tabular-nums ${
                            isUp ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {isUp ? "+" : ""}
                          {pair.change24h.toFixed(2)}%
                        </span>
                      </td>

                      {/* 24h High / Low */}
                      <td className="py-4 text-slate-300 hidden md:table-cell tabular-nums text-[11px]">
                        <div>H: {formatPrice(pair.high24h)}</div>
                        <div className="text-slate-500">L: {formatPrice(pair.low24h)}</div>
                      </td>

                      {/* Feed Source Tag */}
                      <td className="py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          <span>{pair.source || "Exness MT5 Raw ECN"}</span>
                        </div>
                      </td>

                      {/* Action Trade Button */}
                      <td className="py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectPairAndTrade) {
                              onSelectPairAndTrade(pair.symbol);
                            } else {
                              onNavigateToTrading();
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs transition-all shadow-sm hover:scale-105 cursor-pointer font-sans inline-flex items-center gap-1"
                        >
                          <span>{isAr ? "تداول" : "Trade"}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Institutional Compliance Notice */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-mono gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isAr
                  ? "فتح الصفقات يتطلب تسجيل الدخول ووجود رصيد متاح في الحساب (الحسابات ذات الرصيد صفر لا يمكنها فتح صفقات)"
                  : "Opening positions requires an authenticated account with a funded balance (zero balance accounts cannot trade)"}
              </span>
            </div>
            {!isLoggedIn ? (
              <button
                onClick={() => openAuthModal("login")}
                className="text-amber-400 hover:text-amber-300 font-bold transition-colors cursor-pointer"
              >
                {isAr ? "تسجيل الدخول للمتابعة ←" : "Sign In to Trade ←"}
              </button>
            ) : (
              <button
                onClick={onNavigateToTrading}
                className="text-amber-400 hover:text-amber-300 font-bold transition-colors cursor-pointer"
              >
                {isAr ? "الانتقال إلى محطة التداول ←" : "Open Trading Terminal ←"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. Core Institutional Advantages Section (With the requested ORANGE/GOLD HOVER GLOW) */}
      <section id="proof-of-reserves-section" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-mono font-semibold tracking-wider text-amber-400 uppercase mb-2">
            PREMIER BROKERAGE STANDARDS
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-sans">
            {t.whyUsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 font-sans">
            {t.whyUsSubtitle}
          </p>
        </div>

        {/* 3 Core Cards with the Orange Hover Glow Effect requested in user prompt 1 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 100% Proof of Reserves & British Custody */}
          <div className="card-hover-glow p-7 rounded-2xl bg-[#0e121b] border border-amber-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-amber-400 uppercase">TIER-1 BANK CUSTODY</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Shield className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-black text-white font-mono tabular-nums">
                100% <span className="text-xs text-amber-400 font-sans font-semibold">SEGREGATED</span>
              </div>
              <h3 className="text-base font-bold text-white mt-2 font-sans">{t.proofOfReservesTitle}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed font-sans">
                {t.proofOfReservesDesc}
              </p>
            </div>
          </div>

          {/* Card 2: Sub-millisecond Execution Speed */}
          <div className="card-hover-glow p-7 rounded-2xl bg-[#0e121b] border border-amber-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-amber-400 uppercase">{t.pillar1Kicker}</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-black text-white font-mono tabular-nums">
                0.003ms <span className="text-xs text-slate-400 font-sans">/fill</span>
              </div>
              <h3 className="text-base font-bold text-white mt-2 font-sans">{t.ultraFastMatchingTitle}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed font-sans">
                {t.ultraFastMatchingDesc}
              </p>
            </div>
          </div>

          {/* Card 3: ACID Relational SQL Ledger Security */}
          <div className="card-hover-glow p-7 rounded-2xl bg-[#0e121b] border border-amber-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-amber-400 uppercase">AUDITED SETTLEMENT</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-emerald-400">
                <Database className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-black text-white font-mono tabular-nums">ACID SQL</div>
              <h3 className="text-base font-bold text-white mt-2 font-sans">{t.sqlSecurityTitle}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed font-sans">
                {t.sqlSecurityDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Exness Feed Specifications Modal */}
      {showExnessDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-[#090e1a] border-2 border-cyan-500/50 rounded-2xl p-6 shadow-2xl text-right overflow-hidden" dir={isAr ? "rtl" : "ltr"}>
            {/* Top Cyan Glow Bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-cyan-500 via-teal-400 to-cyan-600 shadow-md shadow-cyan-500/30" />

            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                  <Radio className="w-5 h-5 animate-pulse text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-sans">
                    {isAr ? "بيانات الارتباط المباشر بخوادم Exness" : "Exness Real-Time Feed Gateway Dossier"}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">
                    {isAr ? "بوابة تغذية أسعار الفوركس والسلع اللحظية الحقيقية" : "Institutional Real-Time Forex & Commodities Live Feed"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExnessDetails(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5 font-mono text-xs">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "مزوّد الأسعار المعتمد:" : "Market Data Provider:"}</span>
                <span className="text-cyan-300 font-bold">Exness Global Markets Ltd</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "بروتوكول الربط والمزامنة:" : "Bridge Protocol:"}</span>
                <span className="text-emerald-400 font-bold">Exness MT5 ECN Gateway / FIX 4.4</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "عقدة خادم التغذية:" : "Primary Gateway Host:"}</span>
                <span className="text-slate-200 font-bold select-all">mt5-real12.exness.com:443</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "مركز المطابقة البنكية:" : "Execution Datacenter:"}</span>
                <span className="text-amber-300 font-bold">Equinix LD4 (London, UK)</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "زمن استجابة الشبكة (Latency):" : "Real-time Latency:"}</span>
                <span className="text-emerald-400 font-bold">⚡ {feedTelemetry.latencyMs}ms (Ultra-Low Latency)</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "نوع السبريد المطبق:" : "Spread Model:"}</span>
                <span className="text-cyan-300 font-bold">Exness Raw Spread ECN (0.0 - 0.2 Pip Base)</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-sans">{isAr ? "حالة الاتصال بالخادم:" : "Stream Status:"}</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>{isAr ? "متصل وينقل الأسعار اللحظية بنجاح" : "Streaming Live Ticks Active"}</span>
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-sans">
                {isAr ? "الأسعار مطابقة لواقع السوق ويتم تحديثها بالمللي ثانية" : "Real-world authentic live prices synced continuously"}
              </span>
              <button
                type="button"
                onClick={() => setShowExnessDetails(false)}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-sans transition-colors cursor-pointer"
              >
                {isAr ? "إغلاق" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
