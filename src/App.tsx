import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AdminDashboard } from "./components/AdminDashboard";
import { AuthModal } from "./components/AuthModal";
import { MaintenanceUpgradeScreen } from "./components/MaintenanceUpgradeScreen";
import { Language } from "./translations";

function AppContent() {
  const { isAdmin } = useAuth();
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fast_fx_lang");
      return saved === "en" ? "en" : "ar";
    }
    return "ar";
  });

  const [activeView, setActiveView] = useState<"maintenance" | "admin">("maintenance");
  const isAr = lang === "ar";

  // Sync document direction and title to 24-hour upgrade status
  useEffect(() => {
    localStorage.setItem("fast_fx_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = isAr
      ? "Fast FX | الموقع قيد التحديث لمدة 24 ساعة"
      : "Fast FX | 24-Hour Scheduled Maintenance & Upgrade";
  }, [lang, isAr]);

  return (
    <div className="min-h-screen bg-[#040711] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {isAdmin && activeView === "admin" ? (
        <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans">
          {/* Admin Top Management Ribbon */}
          <div className="bg-gradient-to-r from-amber-950/90 via-slate-900 to-amber-950/90 border-b border-amber-500/30 px-4 py-2.5 flex items-center justify-between text-xs font-mono sticky top-0 z-50 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-amber-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span className="font-bold">
                {isAr
                  ? "وضع التحديث المؤسسي نشط (الموقع مقفل لمدة 24 ساعة للمتصفحين)"
                  : "24-Hour Maintenance Active (Website locked for visitors)"}
              </span>
            </div>

            <button
              onClick={() => setActiveView("maintenance")}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition-all cursor-pointer text-xs shadow-md flex items-center gap-1.5"
            >
              <span>{isAr ? "← معاينة شاشة التحديث (24 ساعة)" : "← View Maintenance Screen"}</span>
            </button>
          </div>

          <main className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
            <AdminDashboard lang={lang} />
          </main>
        </div>
      ) : (
        <MaintenanceUpgradeScreen
          lang={lang}
          onLanguageChange={setLang}
          onAdminAccess={() => {
            if (isAdmin) {
              setActiveView("admin");
            }
          }}
        />
      )}

      {/* Auth Modal for Admin Clearance */}
      <AuthModal
        lang={lang}
        onLoginSuccess={(isAdminUser) => {
          if (isAdminUser) {
            setActiveView("admin");
          } else {
            setActiveView("maintenance");
          }
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

