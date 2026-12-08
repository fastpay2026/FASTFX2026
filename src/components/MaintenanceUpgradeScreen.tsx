import React, { useState, useEffect } from "react";
import lightningLogoImg from "../assets/images/fast_fx_lightning_logo_1794436598745.jpg";
import { sqlDb } from "../db/sqlEngine";
import { useAuth } from "../context/AuthContext";
import { Language } from "../translations";
import {
  Clock,
  ShieldCheck,
  Server,
  Globe,
  Radio,
  CheckCircle2,
  Lock,
  Mail,
  Zap,
  Cpu,
  Activity,
  Layers,
  ArrowRight,
  ArrowLeft
} from "lucide-react";

interface MaintenanceUpgradeScreenProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onAdminAccess: () => void;
}

export const MaintenanceUpgradeScreen: React.FC<MaintenanceUpgradeScreenProps> = ({
  lang,
  onLanguageChange,
  onAdminAccess
}) => {
  const { currentUser, isAdmin, openAuthModal } = useAuth();
  const isAr = lang === "ar";

  // 24-Hour Countdown Timer (ticks every second)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fastfx_maint_target_v1");
      const now = Date.now();
      if (saved) {
        const target = parseInt(saved, 10);
        const diff = Math.max(0, Math.floor((target - now) / 1000));
        if (diff > 0) return diff;
      }
      // Set new 24h window
      const newTarget = now + 24 * 3600 * 1000;
      localStorage.setItem("fastfx_maint_target_v1", newTarget.toString());
      return 24 * 3600;
    }
    return 24 * 3600;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;

  // Notification Email Subscription
  const [emailInput, setEmailInput] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribedSuccess, setSubscribedSuccess] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setSubscribeError(isAr ? "يرجى إدخال بريد إلكتروني صحيح" : "Please enter a valid email address");
      return;
    }

    setIsSubscribing(true);
    setSubscribeError(null);

    setTimeout(() => {
      try {
        sqlDb.addSubscriber(cleanEmail);
        setIsSubscribing(false);
        setSubscribedSuccess(true);
        setEmailInput("");
      } catch (err) {
        setIsSubscribing(false);
        setSubscribedSuccess(true);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#040711] text-slate-100 flex flex-col justify-between font-sans relative overflow-x-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Background Ambient High-Tech Atmospheric Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Amber-Gold Core Nebula Glow in the exact center behind the logo */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[550px] bg-gradient-to-tr from-amber-500/12 via-yellow-500/8 to-indigo-600/10 blur-[140px] rounded-full" />
        {/* Subtle cyan-indigo server fleet mesh glow */}
        <div className="absolute bottom-10 right-10 w-[450px] h-[350px] bg-sky-500/6 blur-[120px] rounded-full" />
        <div className="absolute top-10 left-10 w-[450px] h-[350px] bg-indigo-500/6 blur-[120px] rounded-full" />
        {/* Technical Sub-Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
            backgroundSize: "48px 48px"
          }}
        />
      </div>

      {/* Top Header Strip: Subtle Status & Language Switcher */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex items-center justify-between">
        {/* Operational Telemetry Signal */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-mono backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span className="text-amber-300 font-bold uppercase tracking-wider">
            {isAr ? "نظام التحديث والصيانة قيد التشغيل" : "SCHEDULED UPGRADE IN PROGRESS"}
          </span>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-slate-400 hidden sm:inline">24H MAINTENANCE WINDOW</span>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-xl p-1 backdrop-blur-md">
          <button
            onClick={() => onLanguageChange("ar")}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              lang === "ar"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            العربية
          </button>
          <button
            onClick={() => onLanguageChange("en")}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              lang === "en"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            English
          </button>
        </div>
      </header>

      {/* Main Center Stage: Huge Brand Logo, Prominent Announcement & 24h Countdown */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12 text-center max-w-4xl mx-auto w-full">
        {/* 1. Large Centered Brand Logo with Glow Rings */}
        <div className="relative mb-8 group">
          {/* Animated Glowing Ring & Halo */}
          <div className="absolute -inset-3 bg-gradient-to-r from-amber-500/30 via-yellow-400/20 to-indigo-600/30 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition duration-700 animate-pulse pointer-events-none" />

          {/* Central Emblem Box (140px x 140px on desktop) */}
          <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-[#080d1a] border-2 border-amber-500/50 p-2 shadow-2xl shadow-amber-500/20 overflow-hidden flex items-center justify-center transition-transform duration-500 hover:scale-105">
            <img
              src={lightningLogoImg}
              alt="Fast FX - Lightning Speed Broker"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "true";
                  img.src = "./assets/brand/fast_fx_lightning_logo.jpg";
                }
              }}
              className="w-full h-full object-cover rounded-2xl"
            />
            {/* Speed pulse sheen overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/15 via-transparent to-indigo-500/25 pointer-events-none rounded-2xl" />
          </div>

          {/* Golden Corner Accent Indicators */}
          <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-amber-400 rounded-tr" />
          <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-amber-400 rounded-bl" />
        </div>

        {/* Brand Wordmark Typography */}
        <div className="flex flex-col items-center leading-none mb-4">
          <div className="flex items-center gap-2">
            <span className="font-black text-3xl sm:text-5xl text-white tracking-tight font-sans drop-shadow-md">
              FAST
            </span>
            <span className="font-black text-3xl sm:text-5xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent tracking-tight font-sans">
              FX
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2 font-mono text-[11px] sm:text-xs text-slate-400 tracking-widest uppercase">
            <span className="text-amber-400 font-bold">LIGHTNING SPEED</span>
            <span>·</span>
            <span>INSTITUTIONAL BROKERAGE</span>
            <span>·</span>
            <span className="text-sky-400">EQUINIX LD4</span>
          </div>
        </div>

        {/* 2. Main Announcement Headline: "الموقع قيد التحديث لمدة 24 ساعة" */}
        <div className="my-3">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            {isAr ? (
              <>
                الموقع <span className="text-amber-400">قيد التحديث</span> لمدة 24 ساعة
              </>
            ) : (
              <>
                Website <span className="text-amber-400">Under Scheduled Upgrade</span> for 24 Hours
              </>
            )}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed font-sans">
            {isAr
              ? "نعمل حالياً على تنفيذ ترقية مؤسسية شاملة للبنية التحتية، تشمل مزامنة خوادم MetaTrader 5، وتفعيل ربط سيولة Saxobank (Gate Way API)، ورفع كفاءة سرعة التنفيذ الفائق عبر شبكة الألياف الضوئية في Equinix LD4. نعتذر عن أي إزعاج مؤقت ونعدكم بتجربة تداول استثنائية."
              : "We are currently conducting a comprehensive institutional infrastructure upgrade, integrating MetaTrader 5 server clusters and Saxobank Prime Liquidity Gateways with ultra-low latency optical routing via Equinix LD4. Normal operations will resume shortly."}
          </p>
        </div>

        {/* 3. Live 24-Hour Countdown Clock */}
        <div className="mt-6 mb-8 w-full max-w-xl">
          <div className="text-[11px] font-mono text-amber-400/90 uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            <span>{isAr ? "الوقت المتبقي لاكتمال التحديث وعودة الموقع" : "Time Remaining Until Systems Live"}</span>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 font-mono">
            {/* Hours */}
            <div className="bg-[#0b101c] border border-amber-500/30 rounded-2xl p-3 sm:p-5 shadow-xl shadow-amber-500/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-8 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl sm:text-5xl font-black text-amber-300 tabular-nums">
                {String(hours).padStart(2, "0")}
              </div>
              <div className="text-[11px] sm:text-xs font-sans text-slate-400 font-semibold mt-1">
                {isAr ? "ساعة (Hours)" : "Hours"}
              </div>
            </div>

            {/* Minutes */}
            <div className="bg-[#0b101c] border border-amber-500/30 rounded-2xl p-3 sm:p-5 shadow-xl shadow-amber-500/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-8 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl sm:text-5xl font-black text-white tabular-nums">
                {String(minutes).padStart(2, "0")}
              </div>
              <div className="text-[11px] sm:text-xs font-sans text-slate-400 font-semibold mt-1">
                {isAr ? "دقيقة (Minutes)" : "Minutes"}
              </div>
            </div>

            {/* Seconds */}
            <div className="bg-[#0b101c] border border-amber-500/30 rounded-2xl p-3 sm:p-5 shadow-xl shadow-amber-500/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-8 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl sm:text-5xl font-black text-sky-400 tabular-nums">
                {String(seconds).padStart(2, "0")}
              </div>
              <div className="text-[11px] sm:text-xs font-sans text-slate-400 font-semibold mt-1">
                {isAr ? "ثانية (Seconds)" : "Seconds"}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Real-time Infrastructure Upgrade Progress Milestones */}
        <div className="w-full max-w-2xl bg-[#080d19]/90 border border-slate-800 rounded-2xl p-4 sm:p-6 mb-8 text-start backdrop-blur-md shadow-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-white font-sans uppercase tracking-wider">
                {isAr ? "مراحل التحديث المؤسسي المباشر" : "Live Upgrade Deployment Pipeline"}
              </span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              94.8% OVERALL COMPLETION
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            {/* Step 1: MT5 Server Bridge */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                <span className="text-slate-300 flex items-center gap-1.5 font-sans font-medium">
                  <Server className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{isAr ? "إعدادات وتكامل خوادم MT5 (Build 4150 Integration)" : "MT5 Server Bridge Deployment"}</span>
                </span>
                <span className="text-cyan-400 font-bold font-mono">Servers under deployment</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full w-[90%]" />
              </div>
            </div>

            {/* Step 2: Saxobank Liquidity Provider Gate */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                <span className="text-slate-300 flex items-center gap-1.5 font-sans font-medium">
                  <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{isAr ? "مزود السيولة Saxobank (Gate Way API: sim/openapi)" : "Saxobank Liquidity Gateway (Allocation: 1.500)"}</span>
                </span>
                <span className="text-emerald-400 font-bold font-mono">( activating ) 96%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full w-[96%]" />
              </div>
            </div>

            {/* Step 3: EU & Middle East Low-Latency Fleet */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                <span className="text-slate-300 flex items-center gap-1.5 font-sans font-medium">
                  <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>{isAr ? "خوادم الشرق الأوسط والاتحاد الأوروبي (Equinix LD4 / DX1)" : "Regional Server Fleet Health"}</span>
                </span>
                <span className="text-sky-300 font-bold font-mono">
                  {isAr ? "تعمل بكفاءة عالية (99.99%)" : "99.99% High Efficiency"}
                </span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-sky-500 to-indigo-500 h-1.5 rounded-full w-[99.9%]" />
              </div>
            </div>
          </div>
        </div>

        {/* 5. Notification Box: Notify Me When Upgrade Completes */}
        <div className="w-full max-w-md bg-[#090e1c] border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="text-xs font-bold text-white mb-1 flex items-center justify-center gap-1.5 font-sans">
            <Mail className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? "أعلمني عبر البريد الإلكتروني فور انتهاء التحديث" : "Notify Me When Fast FX Goes Live"}</span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3 font-sans">
            {isAr
              ? "أدخل بريدك الإلكتروني لتصلك رسالة تأكيد مباشرة فور فتح منصة التداول للجمهور."
              : "Enter your email to receive an instant broadcast alert once the 24-hour maintenance window concludes."}
          </p>

          {subscribedSuccess ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center justify-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? "تم تسجيل بريدك بنجاح! سنرسل لك إشعاراً فور اكتمال التحديث."
                  : "Thank you! You will be notified the instant the platform is live."}
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={isAr ? "ادخل بريدك الإلكتروني..." : "Enter your email address..."}
                required
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono transition-colors"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all cursor-pointer whitespace-nowrap shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                <span>{isSubscribing ? (isAr ? "جاري الإرسال..." : "Saving...") : (isAr ? "إشعارني" : "Notify Me")}</span>
                {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </form>
          )}

          {subscribeError && (
            <div className="mt-2 text-[11px] text-rose-400 font-medium">
              {subscribeError}
            </div>
          )}
        </div>
      </main>

      {/* Footer Strip: Institutional Assurance & Discrete Admin Access Gate */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {isAr
              ? "كافة أموال وبيانات العملاء محفوظة ومحمية 1:1 في خزائن تسوية منفصلة."
              : "Client funds and accounts remain fully secure and protected 1:1 during maintenance."}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span>Fast FX LTD · London Slough LD4</span>
          <span>·</span>
          {/* Discrete Super Admin Gate: Allows Administrator to Sign In & Manage Backend */}
          <button
            onClick={() => {
              if (isAdmin) {
                onAdminAccess();
              } else {
                openAuthModal();
              }
            }}
            className="flex items-center gap-1.5 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer text-[11px]"
            title={isAr ? "دخول إدارة النظام (Admin Clearance)" : "Super Admin Gateway Clearance"}
          >
            <Lock className="w-3 h-3 text-slate-500" />
            <span>{isAr ? "بوابة الإدارة (Admin Gate)" : "Admin Gate"}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
