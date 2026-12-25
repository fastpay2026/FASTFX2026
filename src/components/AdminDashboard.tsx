import React, { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { sqlDb, SUPER_ADMIN_EMAIL } from "../db/sqlEngine";
import { translations, Language } from "../translations";
import {
  User,
  Trade,
  Subscriber,
  SqlQueryResult,
  PlatformSettings,
  FundRequest,
  ManagedMarketPair,
  PlatformBroadcast,
  AuditLog,
  ServerNode,
  ServerStatus,
  SystemLogLevel,
  SystemLogEntry,
  SubscriptionPlan,
  SubscriptionTierId,
  Agent
} from "../types";
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Mail,
  Terminal,
  Database,
  Sliders,
  Play,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
  Search,
  FileCode,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Wallet,
  Building2,
  AlertCircle,
  FileText,
  BadgeCheck,
  XCircle,
  Radio,
  SlidersHorizontal,
  RefreshCw,
  Eye,
  Trash2,
  UserCheck,
  UserX,
  ArrowRightLeft,
  ArrowDownRight,
  ArrowUpRight,
  Snowflake,
  Unlock,
  Send,
  Check,
  MinusCircle,
  HelpCircle,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  RotateCw,
  Power,
  Filter,
  Layers,
  Globe,
  Award,
  Zap,
  Crown,
  PauseCircle,
  Link2,
  Loader2,
  Briefcase,
  UserPlus,
  Percent,
  CheckCheck,
  X,
  Edit2,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface AdminDashboardProps {
  lang: Language;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ lang }) => {
  const { currentUser, isAdmin, openAuthModal } = useAuth();
  const t = translations[lang];
  const isAr = lang === "ar";

  // Navigation Tab inside Admin Dashboard
  const [activeTab, setActiveTab] = useState<
    "users" | "funds" | "agents" | "subscriptions" | "kyc" | "markets" | "risk" | "servers" | "sql" | "audit" | "subscribers"
  >("users");

  // State loaded from SQL DB
  const [users, setUsers] = useState<User[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [agents, setAgents] = useState<Agent[]>(sqlDb.getAgents());
  const [fundRequests, setFundRequests] = useState<FundRequest[]>([]);
  const [marketInstruments, setMarketInstruments] = useState<ManagedMarketPair[]>([]);
  const [broadcasts, setBroadcasts] = useState<PlatformBroadcast[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(sqlDb.getSettings());
  const [serverNodes, setServerNodes] = useState<ServerNode[]>(sqlDb.getServerNodes());
  const [systemLogs, setSystemLogs] = useState<SystemLogEntry[]>(sqlDb.getSystemLogs());
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>(sqlDb.getSubscriptionPlans());
  const [newPerkInputs, setNewPerkInputs] = useState<{ [key in SubscriptionTierId]?: string }>({});

  // B-Book Management Modal & Control Desk
  const [showBBookModal, setShowBBookModal] = useState<boolean>(false);
  const [bBookActiveTab, setBBookActiveTab] = useState<"users" | "trades">("users");
  const [bBookUserSearch, setBBookUserSearch] = useState<string>("");
  const [bBookTradeSearch, setBBookTradeSearch] = useState<string>("");
  const [bBookUserFilter, setBBookUserFilter] = useState<"ALL" | "B_BOOK" | "A_BOOK">("ALL");
  const [bBookTradeFilter, setBBookTradeFilter] = useState<"ALL" | "OPEN" | "CLOSED">("ALL");
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [editTradePnl, setEditTradePnl] = useState<string>("");
  const [editTradePrice, setEditTradePrice] = useState<string>("");
  const [editTradeNote, setEditTradeNote] = useState<string>("");

  // Agents & Commission CRM States
  const [showAddAgentModal, setShowAddAgentModal] = useState<boolean>(false);
  const [agentSearch, setAgentSearch] = useState<string>("");
  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [editingCommissionAgentId, setEditingCommissionAgentId] = useState<string | null>(null);
  const [editCommissionRateInput, setEditCommissionRateInput] = useState<string>("");
  const [editCommissionTypeInput, setEditCommissionTypeInput] = useState<"per_lot" | "spread_share_pct">("per_lot");
  // Edit Agent Details Modal
  const [editingAgentDetails, setEditingAgentDetails] = useState<Agent | null>(null);
  const [editAgentName, setEditAgentName] = useState<string>("");
  const [editAgentEmail, setEditAgentEmail] = useState<string>("");
  const [editAgentPhone, setEditAgentPhone] = useState<string>("");
  const [editAgentCountry, setEditAgentCountry] = useState<string>("");
  const [editAgentCode, setEditAgentCode] = useState<string>("");
  const [editAgentRate, setEditAgentRate] = useState<string>("");
  const [editAgentType, setEditAgentType] = useState<"per_lot" | "spread_share_pct">("per_lot");
  const [editAgentStatus, setEditAgentStatus] = useState<"active" | "suspended">("active");
  // New Agent Form
  const [newAgentName, setNewAgentName] = useState<string>("");
  const [newAgentEmail, setNewAgentEmail] = useState<string>("");
  const [newAgentPhone, setNewAgentPhone] = useState<string>("");
  const [newAgentCountry, setNewAgentCountry] = useState<string>("العراق");
  const [newAgentCode, setNewAgentCode] = useState<string>("");
  const [newAgentCommissionRate, setNewAgentCommissionRate] = useState<string>("6.00");
  const [newAgentCommissionType, setNewAgentCommissionType] = useState<"per_lot" | "spread_share_pct">("per_lot");

  // Server CRM & Fleet States
  const [activeServerSubTab, setActiveServerSubTab] = useState<"cluster" | "logs">("cluster");
  const [serverSearch, setServerSearch] = useState<string>("");
  const [selectedServerForReboot, setSelectedServerForReboot] = useState<ServerNode | null>(null);
  const [rebootMode, setRebootMode] = useState<"graceful" | "force">("graceful");
  const [isRebooting, setIsRebooting] = useState<boolean>(false);
  const [rebootProgress, setRebootProgress] = useState<number>(0);
  const [rebootStageText, setRebootStageText] = useState<string>("");
  const [logFilterLevel, setLogFilterLevel] = useState<SystemLogLevel | "ALL">("ALL");
  const [logFilterServer, setLogFilterServer] = useState<string>("ALL");
  const [logSearchQuery, setLogSearchQuery] = useState<string>("");
  const [autoScrollLogs, setAutoScrollLogs] = useState<boolean>(true);
  const [diagnosticsToast, setDiagnosticsToast] = useState<string | null>(null);
  const [showInjectLogModal, setShowInjectLogModal] = useState<boolean>(false);
  const [testLogLevel, setTestLogLevel] = useState<SystemLogLevel>("INFO");
  const [testLogComponent, setTestLogComponent] = useState<string>("HEALTH-CHECK");
  const [testLogServerId, setTestLogServerId] = useState<string>("srv_ld4_match_01");
  const [testLogMessage, setTestLogMessage] = useState<string>("Diagnostic telemetry heartbeat verified normal operation.");

  // Search & Filters
  const [userSearch, setUserSearch] = useState<string>("");
  const [fundFilter, setFundFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [fundTypeFilter, setFundTypeFilter] = useState<"ALL" | "WITHDRAWAL" | "DEPOSIT">("ALL");
  const [auditFilter, setAuditFilter] = useState<string>("ALL");
  const [subSearch, setSubSearch] = useState<string>("");

  // 1. Add balance modal state
  const [selectedUserForAddBalance, setSelectedUserForAddBalance] = useState<User | null>(null);
  const [addBalanceAmount, setAddBalanceAmount] = useState<string>("1000");
  const [addBalanceNote, setAddBalanceNote] = useState<string>("إيداع إداري مباشر");

  // 2. Freeze user modal state
  const [selectedUserForFreeze, setSelectedUserForFreeze] = useState<User | null>(null);
  const [freezeReasonInput, setFreezeReasonInput] = useState<string>("فحص أمني وتدقيق الامتثال المالي");

  // 3. Transfer Balance modal state
  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);
  const [transferSourceUserId, setTransferSourceUserId] = useState<string>("");
  const [transferTargetUserId, setTransferTargetUserId] = useState<string>("");
  const [transferAmountInput, setTransferAmountInput] = useState<string>("");
  const [transferNoteInput, setTransferNoteInput] = useState<string>("");

  // 4. Reject Withdrawal modal state
  const [selectedRequestForReject, setSelectedRequestForReject] = useState<FundRequest | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState<string>("عدم استيفاء شروط التحقق والامتثال");

  // 5. Create Withdrawal request on behalf of client modal state
  const [showCreateWithdrawalModal, setShowCreateWithdrawalModal] = useState<boolean>(false);
  const [newWithdrawalUserId, setNewWithdrawalUserId] = useState<string>("");
  const [newWithdrawalAmount, setNewWithdrawalAmount] = useState<string>("1000");
  const [newWithdrawalMethod, setNewWithdrawalMethod] = useState<FundRequest["paymentMethod"]>("CRYPTO_USDT");
  const [newWithdrawalDestination, setNewWithdrawalDestination] = useState<string>("");
  const [newWithdrawalNote, setNewWithdrawalNote] = useState<string>("");

  // Balance edit modal state
  const [selectedUserForBalance, setSelectedUserForBalance] = useState<User | null>(null);
  const [balanceAmount, setBalanceAmount] = useState<string>("");
  const [balanceNote, setBalanceNote] = useState<string>("");

  // KYC review modal state
  const [selectedUserForKyc, setSelectedUserForKyc] = useState<User | null>(null);
  const [kycStatusInput, setKycStatusInput] = useState<User["kycStatus"]>("verified");
  const [kycTierInput, setKycTierInput] = useState<NonNullable<User["kycTier"]>>("TIER_2_INSTITUTIONAL");
  const [kycNotesInput, setKycNotesInput] = useState<string>("");

  // New Market Instrument modal state
  const [showAddPairModal, setShowAddPairModal] = useState<boolean>(false);
  const [newPairSymbol, setNewPairSymbol] = useState<string>("");
  const [newPairName, setNewPairName] = useState<string>("");
  const [newPairType, setNewPairType] = useState<ManagedMarketPair["type"]>("forex");
  const [newPairPrice, setNewPairPrice] = useState<string>("100.00");
  const [newPairSpread, setNewPairSpread] = useState<string>("0.4");
  const [newPairLeverage, setNewPairLeverage] = useState<number>(200);

  // New Broadcast modal state
  const [showBroadcastModal, setShowBroadcastModal] = useState<boolean>(false);
  const [bcTitle, setBcTitle] = useState<string>("");
  const [bcMessage, setBcMessage] = useState<string>("");
  const [bcSeverity, setBcSeverity] = useState<PlatformBroadcast["severity"]>("info");

  // SQL Console States
  const [sqlQuery, setSqlQuery] = useState<string>("SELECT * FROM users ORDER BY balance DESC;");
  const [sqlResult, setSqlResult] = useState<SqlQueryResult | null>(null);
  const [isExecutingSql, setIsExecutingSql] = useState<boolean>(false);
  const [statusFeedback, setStatusFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);
  
  // MT5 Bridge Connection & SSL Server Check States
  type Mt5ConnectState = "IDLE" | "CONNECTING" | "CONNECTED";
  const [mt5ConnectState, setMt5ConnectState] = useState<Mt5ConnectState>("IDLE");
  const [mt5Progress, setMt5Progress] = useState<number>(0); // 0 to 100%
  const [mt5SecondsLeft, setMt5SecondsLeft] = useState<number>(240); // 240s down to 0
  const [showMt5Modal, setShowMt5Modal] = useState<boolean>(false);
  
  // SSL Server check & disabled state for the "ربط" button
  const [isMt5ConnectDisabled, setIsMt5ConnectDisabled] = useState<boolean>(() => {
    return localStorage.getItem("mt5_connect_button_disabled") === "true";
  });
  const [showSslAlertModal, setShowSslAlertModal] = useState<boolean>(false);

  const mt5TimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (mt5TimerRef.current) clearInterval(mt5TimerRef.current);
    };
  }, []);

  const handleMt5ConnectClick = () => {
    // When clicking "ربط", show alert "Upgrade SSL Server Level To A+ First.", close alert, and disable the connect button
    setShowSslAlertModal(true);
    setIsMt5ConnectDisabled(true);
    localStorage.setItem("mt5_connect_button_disabled", "true");

    setStatusFeedback({
      type: "error",
      text: "Upgrade SSL Server Level To A+ First."
    });

    sqlDb.addAuditLog(
      SUPER_ADMIN_EMAIL,
      "MT5_CONNECT_BLOCKED",
      "محاولة ربط خوادم MT5: Upgrade SSL Server Level To A+ First. - تم تعطيل زر الربط"
    );
    sqlDb.addSystemLog({
      serverId: "srv_mt5_bridge_01",
      serverName: "MT5-GATEWAY-01",
      level: "WARN",
      component: "MT5-BRIDGE",
      message: "Connection blocked: Upgrade SSL Server Level To A+ First. Connect button disabled.",
      metadata: "ssl_status=INACTIVE action=DISABLED"
    });
    setSystemLogs(sqlDb.getSystemLogs());
    setAuditLogs(sqlDb.getAuditLogs());
  };

  const handleCloseSslAlert = () => {
    setShowSslAlertModal(false);
    setIsMt5ConnectDisabled(true);
    localStorage.setItem("mt5_connect_button_disabled", "true");
  };

  const handleResetMt5ConnectButton = () => {
    setIsMt5ConnectDisabled(false);
    localStorage.removeItem("mt5_connect_button_disabled");
    setStatusFeedback({
      type: "success",
      text: isAr ? "تم إعادة تفعيل زر الربط بنجاح" : "Connect button re-enabled successfully"
    });
  };

  const startMt5ProgressSimulation = () => {
    if (mt5TimerRef.current) clearInterval(mt5TimerRef.current);
    setMt5ConnectState("CONNECTING");
    setMt5Progress(0);
    setMt5SecondsLeft(240);
    setShowMt5Modal(true);

    const TOTAL_MS = 240000; // 240 seconds = 4 minutes
    const startTime = Date.now();

    mt5TimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
      const remainingSec = Math.max(0, Math.ceil((TOTAL_MS - elapsed) / 1000));

      setMt5Progress(pct);
      setMt5SecondsLeft(remainingSec);

      if (elapsed >= TOTAL_MS) {
        if (mt5TimerRef.current) clearInterval(mt5TimerRef.current);
        setMt5Progress(100);
        setMt5SecondsLeft(0);
        setMt5ConnectState("CONNECTED");

        setStatusFeedback({
          type: "success",
          text: isAr ? "تم الاتصال بنجاح" : "Successfully Connected"
        });

        sqlDb.addAuditLog(
          SUPER_ADMIN_EMAIL,
          "MT5_CONNECTED",
          "تم إتمام الربط بنجاح مع خوادم MT5: تم الاتصال بنجاح"
        );
        sqlDb.addSystemLog({
          serverId: "srv_mt5_bridge_01",
          serverName: "MT5-GATEWAY-01",
          level: "INFO",
          component: "MT5-BRIDGE",
          message: "MT5 Bridge Gateway: تم الاتصال بنجاح (Connected)",
          metadata: "status=CONNECTED"
        });
        setSystemLogs(sqlDb.getSystemLogs());
        setAuditLogs(sqlDb.getAuditLogs());
      }
    }, 100);
  };

  // Reload data from SQL DB
  const refreshAll = () => {
    setUsers(sqlDb.getUsers());
    setTrades(sqlDb.getTrades());
    setFundRequests(sqlDb.getFundRequests());
    setMarketInstruments(sqlDb.getMarketInstruments());
    setBroadcasts(sqlDb.getBroadcasts());
    setAuditLogs(sqlDb.getAuditLogs());
    setSubscribers(sqlDb.getSubscribers());
    setSettings(sqlDb.getSettings());
    setServerNodes(sqlDb.getServerNodes());
    setSystemLogs(sqlDb.getSystemLogs());
    setSubscriptionPlans(sqlDb.getSubscriptionPlans());
    setAgents(sqlDb.getAgents());
  };

  const [isRebootingFleet, setIsRebootingFleet] = useState<boolean>(false);

  const handleToggleMarketHalt = () => {
    const nextHalted = sqlDb.toggleTradingHalted();
    setSettings(sqlDb.getSettings());
    setStatusFeedback({
      type: nextHalted ? "error" : "success",
      text: nextHalted
        ? (isAr ? "⚠️ تم إيقاف السوق وتعليق التداول المؤقت بجميع الحسابات بنجاح" : "Emergency trading halt activated across all accounts")
        : (isAr ? "✅ تم استئناف جلسة تداول السوق وفتح التنفيذ بنجاح" : "Market trading session resumed successfully")
    });
    setTimeout(() => setStatusFeedback(null), 6000);
  };

  const handleFleetReboot = () => {
    setIsRebootingFleet(true);
    setStatusFeedback({
      type: "success",
      text: isAr ? "⚡ جاري إرسال إشارة إعادة التشغيل لأسطول خوادم MT5 وخوادم الشرق الأوسط والاتحاد الأوروبي..." : "Broadcasting rolling restart signal to MT5 Bridge, EU and Middle East clusters..."
    });
    setTimeout(() => {
      sqlDb.rebootServerFleet();
      setServerNodes(sqlDb.getServerNodes());
      setSystemLogs(sqlDb.getSystemLogs());
      setAuditLogs(sqlDb.getAuditLogs());
      setIsRebootingFleet(false);
      setStatusFeedback({
        type: "success",
        text: isAr
          ? "✅ تمت إعادة تشغيل أسطول الخوادم بنجاح: خوادم الشرق الأوسط والاتحاد الأوروبي تعمل بكفاءة عالية (99.99%)"
          : "Server fleet reboot sequence completed successfully: Middle East & EU nodes running at optimal high performance"
      });
      setTimeout(() => setStatusFeedback(null), 6000);
    }, 1200);
  };

  const handleSelectRiskMode = (mode: "A_BOOK" | "B_BOOK" | "HYBRID") => {
    sqlDb.updateSettings({ riskMode: mode });
    setSettings(sqlDb.getSettings());
    setStatusFeedback({
      type: "success",
      text: isAr
        ? `تم تحويل نموذج إدارة الصفقات إلى: ${mode === "A_BOOK" ? "A-Book (تمرير مباشر لمزودي السيولة STP)" : mode === "B_BOOK" ? "B-Book (صانع سوق داخلي Dealing Desk)" : "هجين ذكي (Hybrid Routing)"} بنجاح`
        : `Execution model updated to ${mode} successfully`
    });
    setTimeout(() => setStatusFeedback(null), 5000);
  };

  // --- Subscription Management Handlers ---
  const handleUpdatePlanField = (
    tierId: SubscriptionTierId,
    field: keyof SubscriptionPlan,
    value: any
  ) => {
    const plan = subscriptionPlans.find((p) => p.id === tierId);
    if (!plan) return;
    const updated = { ...plan, [field]: value };
    const res = sqlDb.updateSubscriptionPlan(updated);
    if (res.success) {
      setSubscriptionPlans(sqlDb.getSubscriptionPlans());
      setStatusFeedback({
        text: isAr ? `تم تحديث بيانات ${plan.nameAr} بنجاح` : `Updated ${plan.nameEn} successfully`,
        type: "success"
      });
      setTimeout(() => setStatusFeedback(null), 3000);
    }
  };

  const handleAddPerkToTier = (tierId: SubscriptionTierId) => {
    const perkText = (newPerkInputs[tierId] || "").trim();
    if (!perkText) return;
    const res = sqlDb.addCustomPerkToPlan(tierId, perkText);
    if (res.success) {
      setSubscriptionPlans(sqlDb.getSubscriptionPlans());
      setNewPerkInputs((prev) => ({ ...prev, [tierId]: "" }));
      setStatusFeedback({
        text: isAr ? "تمت إضافة الميزة بنجاح إلى الباقة" : "Added custom perk to tier",
        type: "success"
      });
      setTimeout(() => setStatusFeedback(null), 3000);
    }
  };

  const handleRemovePerkFromTier = (tierId: SubscriptionTierId, index: number) => {
    const res = sqlDb.removeCustomPerkFromPlan(tierId, index);
    if (res.success) {
      setSubscriptionPlans(sqlDb.getSubscriptionPlans());
      setStatusFeedback({
        text: isAr ? "تم حذف الميزة بنجاح" : "Removed perk",
        type: "success"
      });
      setTimeout(() => setStatusFeedback(null), 3000);
    }
  };

  const handleUserTierChange = (userId: string, tier: SubscriptionTierId) => {
    const res = sqlDb.setUserSubscriptionTier(userId, tier);
    if (res.success) {
      setUsers(sqlDb.getUsers());
      setStatusFeedback({
        text: isAr ? `تم تعيين باقة اشتراك العميل إلى [${tier.toUpperCase()}] بنجاح` : `User subscription set to [${tier.toUpperCase()}]`,
        type: "success"
      });
      setTimeout(() => setStatusFeedback(null), 3000);
    }
  };

  useEffect(() => {
    refreshAll();
    const unsubscribe = sqlDb.subscribe(() => {
      refreshAll();
    });
    return unsubscribe;
  }, []);

  // Run initial default SQL query so console has immediate preview
  useEffect(() => {
    if (isAdmin && !sqlResult) {
      handleRunSql("SELECT * FROM users ORDER BY balance DESC;");
    }
  }, [isAdmin]);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setStatusFeedback({ text, type });
    setTimeout(() => setStatusFeedback(null), 4000);
  };

  // SQL Execution Handler
  const handleRunSql = (queryToRun?: string) => {
    const q = (queryToRun || sqlQuery).trim();
    if (!q) return;

    setIsExecutingSql(true);
    setStatusFeedback(null);

    setTimeout(() => {
      const res = sqlDb.execute(q);
      setSqlResult(res);
      setIsExecutingSql(false);
      refreshAll();
    }, 120);
  };

  // Export .sql dump
  const handleExportSqlDump = () => {
    const dump = sqlDb.exportSqlDump();
    const blob = new Blob([dump], { type: "application/sql" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fast_fx_institutional_dump_${Date.now()}.sql`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification(isAr ? "تم تصدير ملف قاعدة بيانات SQL بنجاح" : "SQL database dump exported successfully");
  };

  // Reset Database
  const handleResetDb = () => {
    if (
      window.confirm(
        isAr
          ? "تحذير: هل أنت متأكد من إعادة تعيين قاعدة البيانات لبيانات البدء الأصلية؟"
          : "Warning: Reset entire database to initial institutional seed?"
      )
    ) {
      sqlDb.resetDatabase();
      refreshAll();
      handleRunSql("SELECT * FROM users;");
      showNotification(isAr ? "تمت استعادة حالة قاعدة البيانات الأولية" : "Database restored to default seed state");
    }
  };

  // Balance adjustment submission
  const handleUpdateBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForBalance) return;
    const newBal = parseFloat(balanceAmount);
    if (isNaN(newBal) || newBal < 0) return;

    sqlDb.updateUserBalance(selectedUserForBalance.id, newBal, balanceNote);
    setSelectedUserForBalance(null);
    setBalanceAmount("");
    setBalanceNote("");
    refreshAll();
    showNotification(isAr ? "تم تعديل رصيد المتداول بنجاح وتسجيل المعاملة" : "Trader balance adjusted and transaction committed");
  };

  // 1. Add balance to user handler
  const handleAddBalanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForAddBalance) return;
    const amt = parseFloat(addBalanceAmount);
    if (isNaN(amt) || amt <= 0) {
      showNotification(isAr ? "يرجى إدخال مبلغ صحيح أكبر من الصفر" : "Please enter a valid amount greater than 0", "error");
      return;
    }

    const res = sqlDb.addBalanceToUser(selectedUserForAddBalance.id, amt, addBalanceNote);
    if (res.success) {
      showNotification(
        isAr
          ? `تمت إضافة $${amt.toLocaleString(undefined, { minimumFractionDigits: 2 })} بنجاح إلى حساب ${selectedUserForAddBalance.name}`
          : `Successfully credited $${amt.toLocaleString(undefined, { minimumFractionDigits: 2 })} to ${selectedUserForAddBalance.name}`
      );
      setSelectedUserForAddBalance(null);
      setAddBalanceAmount("1000");
      refreshAll();
    } else {
      showNotification(res.error || "Error adding balance", "error");
    }
  };

  // 2. Freeze user account handler
  const handleFreezeUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForFreeze) return;
    const res = sqlDb.freezeUser(selectedUserForFreeze.id, freezeReasonInput);
    if (res.success) {
      showNotification(
        isAr
          ? `تم تجميد حساب العميل ${selectedUserForFreeze.name} بنجاح وحظر التداول والسحب`
          : `Account ${selectedUserForFreeze.name} frozen successfully (trading and withdrawals halted)`
      );
      setSelectedUserForFreeze(null);
      refreshAll();
    } else {
      showNotification(res.error || "Error freezing user", "error");
    }
  };

  // Unfreeze user account handler
  const handleUnfreezeUser = (u: User) => {
    const res = sqlDb.unfreezeUser(u.id);
    if (res.success) {
      showNotification(
        isAr
          ? `تم إلغاء تجميد حساب العميل ${u.name} وتفعيله بالكامل`
          : `Account ${u.name} unfrozen and fully restored`
      );
      refreshAll();
    } else {
      showNotification(res.error || "Error unfreezing user", "error");
    }
  };

  // Delete user account handler
  const handleDeleteUser = (u: User) => {
    if (window.confirm(isAr ? `هل أنت متأكد من حذف حساب العميل [${u.name}] نهائياً؟` : `Are you sure you want to permanently delete [${u.name}]?`)) {
      const res = sqlDb.deleteUser(u.id);
      if (res.success) {
        showNotification(
          isAr
            ? `تم حذف حساب العميل ${u.name} نهائياً بنجاح`
            : `Account ${u.name} deleted permanently`,
          "success"
        );
        refreshAll();
      } else {
        showNotification(res.error || (isAr ? "فشل حذف الحساب" : "Failed to delete user"), "error");
      }
    }
  };

  // 3. Client-to-client transfer handler
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(transferAmountInput);
    if (isNaN(amt) || amt <= 0) {
      showNotification(isAr ? "يرجى إدخال مبلغ تحويل صحيح أكبر من الصفر" : "Please enter a valid transfer amount", "error");
      return;
    }
    const res = sqlDb.transferBalance(transferSourceUserId, transferTargetUserId, amt, transferNoteInput);
    if (res.success) {
      const sourceUser = users.find((u) => u.id === transferSourceUserId);
      const targetUser = users.find((u) => u.id === transferTargetUserId);
      showNotification(
        isAr
          ? `تم تحويل $${amt.toLocaleString(undefined, { minimumFractionDigits: 2 })} بنجاح من ${sourceUser?.name || "المرسل"} إلى ${targetUser?.name || "المستلم"}`
          : `Successfully transferred $${amt.toLocaleString()} from ${sourceUser?.name} to ${targetUser?.name}`
      );
      setShowTransferModal(false);
      setTransferAmountInput("");
      setTransferNoteInput("");
      refreshAll();
    } else {
      showNotification(res.error || "Error during transfer", "error");
    }
  };

  // 4. Approve fund request (Deposit or Withdrawal)
  const handleApproveFundRequest = (req: FundRequest) => {
    const res = sqlDb.approveFundRequest(req.id);
    if (res.success) {
      showNotification(
        isAr
          ? `تمت الموافقة بنجاح على طلب ${req.type === "WITHDRAWAL" ? "سحب الأموال" : "الإيداع"} بمبلغ $${req.amount.toLocaleString()} للعميل ${req.userName}`
          : `Approved ${req.type} request of $${req.amount.toLocaleString()} for ${req.userName}`
      );
      refreshAll();
    } else {
      showNotification(res.error || "Error approving request", "error");
    }
  };

  // Reject fund request (Refunds held funds if withdrawal)
  const handleRejectFundRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequestForReject) return;
    const res = sqlDb.rejectFundRequest(selectedRequestForReject.id, rejectReasonInput);
    if (res.success) {
      showNotification(
        isAr
          ? `تم رفض طلب السحب وإعادة المبلغ المحجوز ($${selectedRequestForReject.amount.toLocaleString()}) إلى رصيد العميل`
          : `Rejected withdrawal request and refunded $${selectedRequestForReject.amount.toLocaleString()} to client balance`
      );
      setSelectedRequestForReject(null);
      refreshAll();
    } else {
      showNotification(res.error || "Error rejecting request", "error");
    }
  };

  // 5. Create withdrawal request for a client
  const handleCreateWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWithdrawalUserId) {
      showNotification(isAr ? "يرجى اختيار العميل المطلوب سحب الرصيد له" : "Please select target client", "error");
      return;
    }
    const amt = parseFloat(newWithdrawalAmount);
    if (isNaN(amt) || amt <= 0) {
      showNotification(isAr ? "يرجى إدخال مبلغ سحب صحيح" : "Invalid withdrawal amount", "error");
      return;
    }

    const res = sqlDb.requestWithdrawal(
      newWithdrawalUserId,
      amt,
      newWithdrawalMethod,
      newWithdrawalDestination || "USDT-TRC20-0xAutoAdminGeneratedRef",
      newWithdrawalNote || "طلب سحب مباشر من لوحة الإدارة"
    );
    if (res.success) {
      showNotification(
        isAr
          ? `تم إنشاء طلب سحب بمبلغ $${amt.toLocaleString()} بنجاح وحجز الرصيد قيد المراجعة`
          : `Withdrawal request of $${amt.toLocaleString()} created and placed in pending queue`
      );
      setShowCreateWithdrawalModal(false);
      setNewWithdrawalAmount("1000");
      setNewWithdrawalDestination("");
      setNewWithdrawalNote("");
      refreshAll();
    } else {
      showNotification(res.error || "Failed to create withdrawal", "error");
    }
  };

  // KYC review submission
  const handleSaveKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForKyc) return;

    sqlDb.updateUserKyc(selectedUserForKyc.id, kycStatusInput, kycNotesInput, kycTierInput);
    setSelectedUserForKyc(null);
    refreshAll();
    showNotification(isAr ? "تم تحديث مستوى التوثيق والامتثال KYC للمتداول" : "KYC compliance tier and status updated successfully");
  };

  // Add Market Instrument submission
  const handleAddMarketPair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPairSymbol.trim() || !newPairName.trim()) return;

    const price = parseFloat(newPairPrice) || 1.0;
    const spread = parseFloat(newPairSpread) || 0.4;

    sqlDb.addMarketInstrument({
      symbol: newPairSymbol.trim().toUpperCase(),
      name: newPairName.trim(),
      type: newPairType,
      price,
      bid: Number((price - spread * 0.0001).toFixed(4)),
      ask: Number((price + spread * 0.0001).toFixed(4)),
      change24h: 0.0,
      high24h: Number((price * 1.01).toFixed(4)),
      low24h: Number((price * 0.99).toFixed(4)),
      volume24h: "$1.0M",
      spreadPips: spread,
      minLots: 0.01,
      maxLots: 100.0,
      maxLeverage: newPairLeverage,
      tradingEnabled: true
    });

    setShowAddPairModal(false);
    setNewPairSymbol("");
    setNewPairName("");
    refreshAll();
    showNotification(isAr ? "تم إدراج زوج التداول الجديد بنجاح في محرك المطابقة" : "New market instrument added and deployed to matching engine");
  };

  // Add Broadcast submission
  const handleAddBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcTitle.trim() || !bcMessage.trim()) return;

    sqlDb.createBroadcast(bcTitle.trim(), bcMessage.trim(), bcSeverity);
    setShowBroadcastModal(false);
    setBcTitle("");
    setBcMessage("");
    refreshAll();
    showNotification(isAr ? "تم نشر الإشعار العام عبر المنصة" : "Broadcast announcement published platform-wide");
  };

  // --- Server Fleet & CRM Handlers ---

  const handleOpenRebootModal = (server: ServerNode) => {
    setSelectedServerForReboot(server);
    setRebootMode("graceful");
    setIsRebooting(false);
    setRebootProgress(0);
    setRebootStageText("");
  };

  const handleConfirmReboot = async () => {
    if (!selectedServerForReboot || isRebooting) return;
    setIsRebooting(true);
    setRebootProgress(10);
    setRebootStageText(
      isAr
        ? "جاري إرسال إشارة الإدارة وعزل مسار التداول..."
        : "Sending management signal & isolating trading routes..."
    );

    // Call database method which initiates the reboot sequence
    await sqlDb.rebootServer(selectedServerForReboot.id, rebootMode);
    refreshAll();

    // Stage progression animation
    setTimeout(() => {
      setRebootProgress(35);
      setRebootStageText(
        isAr
          ? "إفراغ مخازن المقابس وإغلاق جلسات FIX وWebSocket بشكل آمن..."
          : "Flushing socket buffers and closing FIX/WS sessions..."
      );
    }, 900);

    setTimeout(() => {
      setRebootProgress(70);
      setRebootStageText(
        isAr
          ? "إعادة تشغيل النواة وتحميل برامج تشغيل بطاقات الشبكة السريعة..."
          : "Kernel reloading & high-speed NIC driver initialization..."
      );
    }, 2200);

    setTimeout(() => {
      setRebootProgress(92);
      setRebootStageText(
        isAr
          ? "مزامنة ساعة PTP مع ساعة Equinix الذرية واختبار فحص الصحة..."
          : "Synchronizing PTP clock with Equinix atomic master..."
      );
    }, 3400);

    setTimeout(() => {
      setRebootProgress(100);
      setRebootStageText(
        isAr
          ? "اكتملت إعادة التشغيل بنجاح! الخادم متصل وجاهز للخدمة."
          : "Reboot completed successfully! Node is ONLINE."
      );
      setTimeout(() => {
        setIsRebooting(false);
        setSelectedServerForReboot(null);
        refreshAll();
        showNotification(
          isAr
            ? `تمت إعادة تشغيل الخادم ${selectedServerForReboot.name} بنجاح واختبار جاهزيته`
            : `Server node ${selectedServerForReboot.name} rebooted and verified online successfully`
        );
      }, 800);
    }, 4500);
  };

  const handlePingDiagnostic = (server: ServerNode) => {
    sqlDb.addSystemLog({
      serverId: server.id,
      serverName: server.name,
      level: "INFO",
      component: "TELEMETRY-PING",
      message: `Diagnostic telemetry heartbeat ping received. RTT=${server.networkLatencyMs}ms, CPU=${server.cpuUsage}%, Mem=${server.memoryUsage}%. All microservices healthy.`,
      metadata: `pingId=PNG_${Date.now()} status=HEALTHY_PASS`
    });
    refreshAll();
    setDiagnosticsToast(
      isAr
        ? `تم فحص تشخيص الخادم ${server.name} بنجاح (زمن الاستجابة: ${server.networkLatencyMs}ms)`
        : `Diagnostic ping for ${server.name} passed (Latency: ${server.networkLatencyMs}ms)`
    );
    setTimeout(() => setDiagnosticsToast(null), 3500);
  };

  const handleFleetPingAll = () => {
    serverNodes.forEach((node) => {
      sqlDb.addSystemLog({
        serverId: node.id,
        serverName: node.name,
        level: "INFO",
        component: "FLEET-AUDIT",
        message: `Fleet-wide health telemetry ping executed. Latency=${node.networkLatencyMs}ms, Uptime=${node.uptimeHours}h. Status OK.`,
        metadata: `dc=${node.datacenter}`
      });
    });
    refreshAll();
    showNotification(
      isAr
        ? `تم تنفيذ فحص التشخيص الشامل لجميع خوادم الأسطول (${serverNodes.length} خادم) بنجاح`
        : `Fleet-wide diagnostics completed for all ${serverNodes.length} server nodes`
    );
  };

  const handleClearLogs = () => {
    if (
      window.confirm(
        isAr
          ? "هل أنت متأكد من تفريغ كافة سجلات النظام؟"
          : "Are you sure you want to clear all system logs?"
      )
    ) {
      sqlDb.clearSystemLogs();
      refreshAll();
      showNotification(isAr ? "تم تفريغ سجلات النظام بنجاح" : "System logs cleared successfully");
    }
  };

  const handleExportLogs = () => {
    const content = sqlDb.exportSystemLogs();
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fastfx-system-logs-${new Date().toISOString().slice(0, 10)}.log`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification(isAr ? "تم تصدير ملف سجلات النظام بنجاح (.log)" : "System logs exported successfully (.log)");
  };

  const handleInjectCustomLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testLogMessage.trim()) return;
    const srv = serverNodes.find((s) => s.id === testLogServerId) || serverNodes[0];
    sqlDb.addSystemLog({
      serverId: srv ? srv.id : "srv_manual",
      serverName: srv ? srv.name : "MANUAL-INJECT",
      level: testLogLevel,
      component: testLogComponent.trim().toUpperCase() || "MANUAL",
      message: testLogMessage.trim(),
      metadata: `operator=${SUPER_ADMIN_EMAIL} source=AdminCRM`
    });
    setShowInjectLogModal(false);
    setTestLogMessage("");
    refreshAll();
    showNotification(isAr ? "تم تسجيل الحدث في سجلات النظام بنجاح" : "Custom log entry recorded successfully");
  };

  // Risk summary metrics
  const riskSummary = useMemo(() => sqlDb.getRiskSummary(), [trades, users]);

  // Security Gate
  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 font-sans">
        <div className="bg-[#0c1322] border border-rose-500/30 rounded-3xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="w-20 h-20 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto mb-6 text-rose-400">
            <Lock className="w-10 h-10" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            {t.adminAccessDenied}
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto mb-6 leading-relaxed">
            {t.adminRestrictedNotice}
          </p>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl max-w-md mx-auto mb-8 font-mono text-xs text-slate-300">
            <div className="text-slate-500 mb-1">{isAr ? "الحساب الحالي:" : "Current User:"}</div>
            <div className="text-white font-bold">{currentUser?.email || "غير مسجل (Guest)"}</div>
            <div className="text-slate-500 mt-2 mb-1">{isAr ? "البريد المصرح به:" : "Required Clearance:"}</div>
            <div className="text-sky-400 font-bold">{SUPER_ADMIN_EMAIL}</div>
          </div>

          <button
            onClick={() => openAuthModal("login")}
            className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:opacity-95 shadow-xl shadow-sky-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 mx-auto"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isAr ? "تسجيل الدخول بحساب المدير" : "Sign In as Admin"}</span>
          </button>
        </div>
      </div>
    );
  }

  // Filtered lists
  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.name.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredFundRequests = fundRequests.filter((r) => {
    if (fundTypeFilter !== "ALL" && r.type !== fundTypeFilter) return false;
    if (fundFilter !== "ALL" && r.status !== fundFilter) return false;
    return true;
  });

  const filteredAuditLogs = auditLogs.filter((l) => {
    if (auditFilter === "ALL") return true;
    return l.action.includes(auditFilter);
  });

  const filteredSubscribers = subscribers.filter((s) =>
    s.email.toLowerCase().includes(subSearch.toLowerCase())
  );

  const pendingFundsCount = fundRequests.filter((r) => r.status === "PENDING").length;
  const pendingWithdrawalsCount = fundRequests.filter((r) => r.type === "WITHDRAWAL" && r.status === "PENDING").length;
  const pendingDepositsCount = fundRequests.filter((r) => r.type === "DEPOSIT" && r.status === "PENDING").length;
  const pendingKycCount = users.filter((u) => u.kycStatus === "pending").length;
  const frozenUsersCount = users.filter((u) => u.status === "frozen").length;

  const filteredServerNodes = serverNodes.filter(
    (s) =>
      s.name.toLowerCase().includes(serverSearch.toLowerCase()) ||
      s.role.toLowerCase().includes(serverSearch.toLowerCase()) ||
      s.datacenter.toLowerCase().includes(serverSearch.toLowerCase()) ||
      s.ipAddress.includes(serverSearch)
  );

  const filteredSystemLogs = systemLogs.filter((log) => {
    if (logFilterLevel !== "ALL" && log.level !== logFilterLevel) return false;
    if (logFilterServer !== "ALL" && log.serverId !== logFilterServer) return false;
    if (logSearchQuery.trim()) {
      const q = logSearchQuery.toLowerCase();
      const matchMsg = log.message.toLowerCase().includes(q);
      const matchComp = log.component.toLowerCase().includes(q);
      const matchServer = log.serverName.toLowerCase().includes(q);
      const matchMeta = log.metadata?.toLowerCase().includes(q);
      if (!matchMsg && !matchComp && !matchServer && !matchMeta) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-sans">
      {/* 1. Root Admin Header with Real-Time SQL Status */}
      <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-sans">
                    {t.adminTitle}
                  </h1>
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded">
                    SUPER ADMIN
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 font-mono">
                  CLEARANCE: {SUPER_ADMIN_EMAIL} · EQUINIX LD4 CORE
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions (Market Halt, Reboot Servers, Export, Reset, Live SQL indicator) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Market Halt / Resume Button */}
            <button
              onClick={handleToggleMarketHalt}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer shadow-sm ${
                settings.tradingHalted
                  ? "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/50 animate-pulse"
                  : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/50"
              }`}
              title={
                settings.tradingHalted
                  ? (isAr ? "السوق متوقف حالياً - انقر لاستئناف التداول" : "Trading is currently halted - Click to resume")
                  : (isAr ? "انقر لإيقاف السوق وتعليق تداول جميع الحسابات" : "Click to trigger emergency market trading halt")
              }
            >
              {settings.tradingHalted ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? "استئناف السوق (فتح التداول)" : "Resume Market"}</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span>{isAr ? "إيقاف السوق (تعليق التداول)" : "Halt Market"}</span>
                </>
              )}
            </button>

            {/* Reboot Server Fleet Button */}
            <button
              onClick={handleFleetReboot}
              disabled={isRebootingFleet}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-all cursor-pointer shadow-sm disabled:opacity-50"
              title={isAr ? "إعادة تشغيل ومزامنة خوادم الاتحاد الأوروبي والشرق الأوسط وبوابة MT5" : "Graceful rolling reboot for EU, Middle East, and MT5 gateway clusters"}
            >
              <RotateCw className={`w-3.5 h-3.5 text-amber-400 ${isRebootingFleet ? "animate-spin" : ""}`} />
              <span>{isRebootingFleet ? (isAr ? "جاري إعادة التشغيل..." : "Restarting...") : (isAr ? "إعادة تشغيل الخوادم" : "Restart Servers")}</span>
            </button>

            <button
              onClick={handleExportSqlDump}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>{t.exportSqlBtn}</span>
            </button>

            <button
              onClick={handleResetDb}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetDbBtn}</span>
            </button>

            <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>SQL RELATIONAL ENGINE: ONLINE</span>
            </div>
          </div>
        </div>

        {/* Prominent Emergency Halt Alert Banner */}
        {settings.tradingHalted && (
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-rose-950/90 via-red-900/80 to-rose-950/90 border-2 border-rose-500/80 text-white shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0">
                <PauseCircle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <div className="font-bold text-sm tracking-wide text-rose-100 font-sans">
                  {isAr ? "⚠️ تنبيه إداري عاجل: تم إيقاف السوق وتعليق التداول في المنصة" : "⚠️ EMERGENCY NOTICE: MARKET TRADING IS TEMPORARILY HALTED"}
                </div>
                <div className="text-xs text-rose-300/90 font-mono mt-0.5">
                  {isAr ? "تم تعليق فتح وإغلاق الصفقات عبر جميع الحسابات بأمر الإدارة العليا" : "Order execution and position routing are suspended across all accounts by Super Admin"}
                </div>
              </div>
            </div>
            <button
              onClick={handleToggleMarketHalt}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs whitespace-nowrap cursor-pointer shadow-lg transition-all"
            >
              {isAr ? "استئناف السوق الآن ←" : "Resume Market Now ←"}
            </button>
          </div>
        )}

        {/* Global Feedback Alert */}
        {statusFeedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs flex items-center gap-2 font-mono animate-in fade-in ${
              statusFeedback.type === "success"
                ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/15 border border-rose-500/30 text-rose-300"
            }`}
          >
            {statusFeedback.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{statusFeedback.text}</span>
          </div>
        )}

        {/* 2. High-Density Executive Metrics Strip (6 Columns) */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{t.metricTotalUsers}</div>
            <div className="text-xl font-bold text-white font-mono tabular-nums mt-0.5">{users.length}</div>
            <div className="text-[10px] font-mono mt-0.5">
              {frozenUsersCount > 0 ? (
                <span className="text-cyan-400 font-semibold">{isAr ? `${frozenUsersCount} حسابات مجمدة 🔒` : `${frozenUsersCount} Frozen`}</span>
              ) : (
                <span className="text-emerald-400">100% Active</span>
              )}
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{t.metricTotalEquity}</div>
            <div className="text-xl font-bold text-amber-300 font-mono tabular-nums mt-0.5">
              £2,000,000
            </div>
            <div className="text-[10px] text-sky-400 font-mono mt-0.5">2.000.000 GBP · Audited 1:1</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{t.metricOpenPositions}</div>
            <div className="text-xl font-bold text-white font-mono tabular-nums mt-0.5">
              {trades.filter((t) => t.status === "OPEN").length}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              Net Exp: ${(riskSummary.netExposure / 1000).toFixed(0)}k
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{isAr ? "طلبات سحب الأموال" : "Pending Withdrawals"}</div>
            <div className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-0.5 flex items-center gap-1.5">
              <span>{pendingWithdrawalsCount}</span>
              {pendingWithdrawalsCount > 0 && (
                <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                  {isAr ? "بانتظار القرار" : "Action"}
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              {pendingDepositsCount > 0 ? (isAr ? `${pendingDepositsCount} إيداعات قيد المراجعة` : `${pendingDepositsCount} Deposits`) : (isAr ? "الخزينة مطابقة" : "Treasury Synced")}
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{isAr ? "توثيقات KYC المعلقة" : "Pending KYC"}</div>
            <div className="text-xl font-bold text-sky-400 font-mono tabular-nums mt-0.5">
              {pendingKycCount}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">Identity Verification</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">{isAr ? "مشتركو السباق (15 يوم)" : "Grand Prix Leads"}</div>
            <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-0.5">
              {subscribers.length}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">VIP Priority List</div>
          </div>
        </div>
      </div>

      {/* --- Institutional Liquidity Provider Connection Field (حقل الربط بمزود السيولة) --- */}
      <div className="bg-[#0b101c] border border-amber-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        {/* Ambient Subtle Amber Glow */}
        <div className="absolute top-0 right-0 w-80 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white font-sans">
                  {isAr ? "حقل الربط بمزود السيولة المؤسسي (Saxobank LP Connection Field)" : "Institutional Liquidity Provider (LP) Connection Field"}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  OpenAPI 3.0 / FIX Stream Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-sans">
                {isAr
                  ? "إدارة خط ربط السيولة البنكية المباشرة عبر Saxobank وبوابة Gate Way API مع مزود السيولة المؤسسي (1.500)"
                  : "Direct institutional bank liquidity cross-connect via Saxobank OpenAPI Gateway with Tier-1 Allocation (1.500)"}
              </p>
            </div>
          </div>

          {/* Active Status Badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-bold shadow-md shadow-emerald-500/10">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="tracking-wider uppercase font-black text-emerald-300">
                Active
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold border-r border-emerald-500/40 pr-2 mr-1 hidden sm:inline font-sans">
                {isAr ? "نشط ويعمل بكفاءة عالية" : "Active & Operational"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono font-semibold">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? "ثابتة ولا يمكن التحكم بها" : "Fixed & Locked"}</span>
            </div>
          </div>
        </div>

        {/* Main Liquidity Provider Amount & Connection Spec Grid (4 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
          {/* 1. Main Amount Field - strictly fixed at 1.500 */}
          <div className="bg-[#0f1422] border border-amber-500/30 rounded-xl p-4 relative group">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 font-sans flex items-center gap-1.5">
                <span>{isAr ? "مقدار مزود السيولة" : "Liquidity Provider Allocation"}</span>
                <span className="text-amber-400 text-xs">★</span>
              </label>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                1.500 FIXED
              </span>
            </div>

            <div className="mt-2 relative">
              <input
                type="text"
                value="1.500"
                readOnly
                disabled
                title={
                  isAr
                    ? "مقدار مزود السيولة محدد ومثبت على 1.500 ولا يستطيع أحد التحكم به أو تعديله."
                    : "Liquidity provider amount is strictly fixed at 1.500 and cannot be edited."
                }
                className="w-full bg-[#080b12] border-2 border-amber-500/40 text-amber-300 font-mono text-xl font-black px-3.5 py-2.5 rounded-lg cursor-not-allowed select-none focus:outline-none shadow-inner"
              />
              <div className="absolute left-3 top-3 flex items-center gap-1.5 text-xs text-amber-400/80 font-mono pointer-events-none">
                <Lock className="w-4 h-4 text-amber-400" />
              </div>
            </div>

            <div className="mt-2 text-[11px] text-slate-400 font-sans flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{isAr ? "القيمة ثابتة (1.500) ومقفلة برمجياً بحسب بروتوكول التزويد" : "Amount is strictly locked (1.500) per institutional SLA"}</span>
            </div>
          </div>

          {/* 2. Assigned Liquidity Provider: Saxobank */}
          <div className="bg-[#0f1422] border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-slate-200 font-sans flex items-center justify-between">
              <span>{isAr ? "مزود السيولة المعين" : "Assigned Tier-1 LP"}</span>
              <span className="text-[10px] font-mono text-emerald-300 font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40">
                Active
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-base font-bold text-white font-mono truncate">
                Saxobank
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>Protocol: OpenAPI v1 / REST Stream</span>
              <span className="text-emerald-400 font-semibold">{isAr ? "نشط" : "Active"}</span>
            </div>
          </div>

          {/* 3. Gate Way API Field: https://gateway.saxobank.com/sim/openapi */}
          <div className="bg-[#0f1422] border border-cyan-500/30 rounded-xl p-4 relative group">
            <div className="text-xs font-bold text-slate-200 font-sans flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                <span>Gate Way API</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-400 font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
                LIVE ENDPOINT
              </span>
            </div>
            <div className="mt-2">
              <input
                type="text"
                readOnly
                disabled
                value="https://gateway.saxobank.com/sim/openapi"
                title="https://gateway.saxobank.com/sim/openapi"
                className="w-full bg-[#080b12] border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold px-2.5 py-2.5 rounded-lg cursor-not-allowed select-all focus:outline-none shadow-inner truncate"
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span className="truncate">Saxo Bank SIM OpenAPI Gateway</span>
              <span className="text-emerald-400 shrink-0 font-semibold">SSL :443</span>
            </div>
          </div>

          {/* 4. Clearance & Security Policy */}
          <div className="bg-[#0f1422] border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-slate-200 font-sans flex items-center justify-between">
              <span>{isAr ? "سياسة الصلاحيات والتحكم" : "Access & Modification Control"}</span>
              <span className="text-[10px] font-mono text-rose-400 font-bold">LOCKED</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-rose-300 font-mono text-xs font-semibold">
              <Lock className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{isAr ? "لا يستطيع التحكم بها أحد (ثابتة)" : "Strictly Read-Only (Non-editable)"}</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-400 font-sans">
              {isAr
                ? "تم قفل الحقل وحمايته على مستوى قاعدة البيانات لمنع أي تغيير في معلمات السيولة."
                : "Engine-level lock enforced to prevent tampering with institutional liquidity bridge parameters."}
            </div>
          </div>
        </div>
      </div>

      {/* --- Section: MT5 Bridge & Regional Server Fleet Status (الشرق الأوسط والاتحاد الأوروبي) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. MT5 Server Bridge Field (حقل الربط مع خوادم MT5 - قيد التجربة ولا يمكن للمدير التحكم به) */}
        <div className="bg-[#0b101c] border border-cyan-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-72 h-28 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white font-sans">
                      {isAr ? "إعدادات الاتصال بخوادم MT5" : "MT5 Server Connection Settings"}
                    </h3>
                    <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border flex items-center gap-1.5 shadow-sm ${
                      isMt5ConnectDisabled
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : mt5ConnectState === "CONNECTED"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : mt5ConnectState === "CONNECTING"
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isMt5ConnectDisabled ? "bg-amber-400" : mt5ConnectState === "CONNECTED" ? "bg-emerald-400" : "bg-emerald-400 animate-ping"}`} />
                      <span>
                        {isMt5ConnectDisabled
                          ? (isAr ? "معطّل (SSL Required)" : "Disabled (SSL Required)")
                          : mt5ConnectState === "CONNECTED"
                          ? (isAr ? "تم الاتصال بنجاح" : "Connected")
                          : mt5ConnectState === "CONNECTING"
                          ? (isAr ? `جاري الربط (${mt5SecondsLeft}s)` : `Connecting (${mt5SecondsLeft}s)`)
                          : (isAr ? "متاح للربط" : "Available for Connection")}
                      </span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    {isAr
                      ? "إعدادات ومزامنة خوادم MetaTrader 5 المؤسسية وتمرير أوامر التداول"
                      : "Institutional Gateway & Order Routing Bridge for MetaTrader 5 Server Cluster"}
                  </p>
                </div>
              </div>

              {/* Status & Connect Action Button */}
              <div className="flex items-center gap-2.5">
                {isMt5ConnectDisabled ? (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-bold flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-amber-400" />
                    <span>{isAr ? "الربط معطّل" : "Disabled"}</span>
                  </span>
                ) : mt5ConnectState === "IDLE" ? (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{isAr ? "متاح للربط" : "Available"}</span>
                  </span>
                ) : mt5ConnectState === "CONNECTING" ? (
                  <button
                    type="button"
                    onClick={() => setShowMt5Modal(true)}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 font-mono text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:bg-cyan-500/25 transition-all"
                  >
                    <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
                    <span>{isAr ? `جاري الربط (${mt5SecondsLeft}s)` : `Connecting (${mt5SecondsLeft}s)`}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMt5Modal(true)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-[11px] font-bold flex items-center gap-1.5 shadow-sm shadow-emerald-500/20 cursor-pointer hover:bg-emerald-500/30 transition-all"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{isAr ? "تم الاتصال بنجاح" : "Connected"}</span>
                  </button>
                )}

                {/* Primary "ربط" Button */}
                <button
                  type="button"
                  onClick={handleMt5ConnectClick}
                  disabled={isMt5ConnectDisabled}
                  className={`px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                    isMt5ConnectDisabled
                      ? "bg-slate-800/80 text-slate-500 border border-slate-700/80 cursor-not-allowed opacity-60 shadow-none pointer-events-auto"
                      : mt5ConnectState === "CONNECTING"
                      ? "bg-slate-800 text-cyan-300 border border-cyan-500/40 hover:bg-slate-700 cursor-pointer"
                      : mt5ConnectState === "CONNECTED"
                      ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/25 hover:bg-emerald-400 cursor-pointer"
                      : "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-md shadow-emerald-500/25 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  }`}
                  title={
                    isMt5ConnectDisabled
                      ? "Upgrade SSL Server Level To A+ First. (زر الربط معطّل)"
                      : (isAr ? "ربط خوادم MT5" : "Connect MT5 Servers")
                  }
                >
                  {isMt5ConnectDisabled ? (
                    <>
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isAr ? "ربط (معطّل)" : "Connect (Disabled)"}</span>
                    </>
                  ) : mt5ConnectState === "CONNECTING" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>{isAr ? `جاري الربط (${mt5SecondsLeft}s)` : `Connecting (${mt5SecondsLeft}s)`}</span>
                    </>
                  ) : mt5ConnectState === "CONNECTED" ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "تم الاتصال بنجاح" : "Connected"}</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "ربط" : "ربط (Connect)"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Bridge Field Details */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* 1. MT5 Server Host */}
              <div className="bg-[#0f1422] border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 font-sans flex items-center justify-between">
                    <span>{isAr ? "عنوان خادم MT5 الرئيسي" : "MT5 Server Host"}</span>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">PORT 443</span>
                  </div>
                  <div className="mt-1.5">
                    <input
                      type="text"
                      disabled
                      readOnly
                      value="mt5.fastfx.com:443 (Build 4150)"
                      className="w-full bg-slate-950/70 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300 font-mono font-bold cursor-not-allowed select-all"
                    />
                  </div>
                </div>
                <div className="mt-1.5 text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                  <Radio className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>Protocol: MT5 Manager API Gateway v5.0</span>
                </div>
              </div>

              {/* 2. SSL/TLS Sever Field (Requested by User) */}
              <div className="bg-[#0f1422] border border-emerald-500/40 rounded-xl p-3 flex flex-col justify-between relative group shadow-sm shadow-emerald-950/20">
                <div>
                  <div className="text-[11px] font-semibold text-slate-300 font-sans flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-bold text-white">
                      <Lock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>SSL/TLS Sever</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-1 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Active</span>
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <input
                      type="text"
                      disabled
                      readOnly
                      value="Active"
                      className="w-full bg-slate-950/80 border-2 border-emerald-500/40 text-emerald-300 font-mono text-xs font-black px-2.5 py-1.5 rounded-lg cursor-not-allowed text-center select-all shadow-inner tracking-wider"
                      title="SSL/TLS Sever: Active"
                    />
                  </div>
                </div>
                <div className="mt-1.5 text-[10px] text-emerald-400/90 flex items-center justify-between font-mono">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>Status: Active</span>
                  </span>
                  <span className="text-[10px] font-sans text-emerald-300 font-bold">
                    {isAr ? "نشط ومفعل (TLS 1.3)" : "Active (TLS 1.3)"}
                  </span>
                </div>
              </div>

              <div className="bg-[#0f1422] border border-emerald-500/30 rounded-xl p-3 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 font-sans flex items-center justify-between">
                    <span>{isAr ? "حالة الربط والتحكم" : "Bridge Status & Access"}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      isMt5ConnectDisabled
                        ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                        : mt5ConnectState === "CONNECTED"
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                        : mt5ConnectState === "CONNECTING"
                        ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/30"
                        : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                    }`}>
                      {isMt5ConnectDisabled
                        ? (isAr ? "معطّل (SSL Required)" : "DISABLED")
                        : mt5ConnectState === "CONNECTED"
                        ? (isAr ? "تم الاتصال بنجاح" : "CONNECTED")
                        : mt5ConnectState === "CONNECTING"
                        ? `CONNECTING (${mt5SecondsLeft}s)`
                        : isAr ? "متاح للربط" : "AVAILABLE"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="text"
                      disabled
                      readOnly
                      value={
                        isMt5ConnectDisabled
                          ? "Upgrade SSL Server Level To A+ First."
                          : mt5ConnectState === "CONNECTED"
                          ? (isAr ? "تم الاتصال بنجاح" : "Connected")
                          : mt5ConnectState === "CONNECTING"
                          ? (isAr ? `جاري الربط... (${mt5Progress.toFixed(0)}% - ${mt5SecondsLeft}s)` : `Connecting... (${mt5Progress.toFixed(0)}% - ${mt5SecondsLeft}s)`)
                          : (isAr ? "متاح للربط" : "متاح للربط (Available for Connection)")
                      }
                      className={`w-full bg-slate-950/70 border rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold cursor-default select-all ${
                        isMt5ConnectDisabled
                          ? "border-amber-500/50 text-amber-300"
                          : mt5ConnectState === "CONNECTED"
                          ? "border-emerald-500/50 text-emerald-300"
                          : mt5ConnectState === "CONNECTING"
                          ? "border-cyan-500/50 text-cyan-300"
                          : "border-emerald-500/40 text-emerald-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleMt5ConnectClick}
                      disabled={isMt5ConnectDisabled}
                      className={`px-4 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0 font-sans whitespace-nowrap ${
                        isMt5ConnectDisabled
                          ? "bg-slate-800/80 text-slate-500 border border-slate-700/80 cursor-not-allowed opacity-60"
                          : "bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                      }`}
                      title={
                        isMt5ConnectDisabled
                          ? "Upgrade SSL Server Level To A+ First. (زر الربط معطّل)"
                          : (isAr ? "ربط خوادم MT5" : "Connect MT5 Servers")
                      }
                    >
                      {isMt5ConnectDisabled ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>{isAr ? "معطّل" : "Disabled"}</span>
                        </>
                      ) : mt5ConnectState === "CONNECTING" ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{mt5SecondsLeft}s</span>
                        </>
                      ) : mt5ConnectState === "CONNECTED" ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                          <span>{isAr ? "متصل" : "Connected"}</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3.5 h-3.5" />
                          <span>{isAr ? "ربط" : "ربط"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="mt-1.5 text-[10px] flex items-center justify-between font-mono">
                  <div className="flex items-center gap-1">
                    {isMt5ConnectDisabled ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block animate-pulse"></span>
                        <span className="text-amber-400 font-bold">{isAr ? "معطّل: Upgrade SSL Server Level To A+ First." : "Disabled: Upgrade SSL Server Level To A+ First."}</span>
                      </>
                    ) : mt5ConnectState === "CONNECTED" ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping"></span>
                        <span className="text-emerald-400 font-bold">{isAr ? "تم الاتصال بنجاح - تم ربط خوادم MT5 بكفاءة تامة" : "Connected - MT5 Gateway active"}</span>
                      </>
                    ) : mt5ConnectState === "CONNECTING" ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block animate-pulse"></span>
                        <span className="text-cyan-400 font-bold">جاري المزامنة مع خوادم MT5: {mt5SecondsLeft} ثانية متبقية</span>
                      </>
                    ) : (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                        <span className="text-emerald-400">{isAr ? "خوادم MT5 مهيأة ومتاحة لبدء الربط المؤسسي" : "MT5 Bridge ready for server linkage"}</span>
                      </>
                    )}
                  </div>
                  {isMt5ConnectDisabled && (
                    <button
                      type="button"
                      onClick={handleResetMt5ConnectButton}
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 underline font-sans cursor-pointer transition-colors"
                      title={isAr ? "إعادة تمكين زر الربط للاختبار" : "Re-enable connect button"}
                    >
                      {isAr ? "إعادة تفعيل الزر" : "Re-enable"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Rectangle Card */}
            <div
              onClick={() => {
                if (isMt5ConnectDisabled) {
                  setShowSslAlertModal(true);
                } else {
                  setShowMt5Modal(true);
                }
              }}
              className={`mt-4 p-4 rounded-xl border transition-all cursor-pointer group ${
                isMt5ConnectDisabled
                  ? "bg-amber-950/15 border-amber-500/40 shadow-lg shadow-amber-950/20 hover:border-amber-400"
                  : mt5ConnectState === "CONNECTED"
                  ? "bg-emerald-950/20 border-emerald-500/50 shadow-lg shadow-emerald-950/30 hover:border-emerald-400"
                  : mt5ConnectState === "CONNECTING"
                  ? "bg-[#0b1322] border-cyan-500/60 shadow-lg shadow-cyan-950/30 hover:border-cyan-400"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                    isMt5ConnectDisabled
                      ? "bg-amber-500/20 text-amber-400"
                      : mt5ConnectState === "CONNECTED"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : mt5ConnectState === "CONNECTING"
                      ? "bg-cyan-500/20 text-cyan-400"
                      : "bg-slate-800 text-slate-400"
                  }`}>
                    {isMt5ConnectDisabled ? (
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                    ) : mt5ConnectState === "CONNECTING" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : mt5ConnectState === "CONNECTED" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Activity className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                      {isMt5ConnectDisabled
                        ? (isAr ? "حالة الربط (معطّل - SSL Required)" : "Connection Status (Disabled)")
                        : mt5ConnectState === "CONNECTING"
                        ? (isAr ? "حالة الربط" : "Connection Status")
                        : mt5ConnectState === "CONNECTED"
                        ? (isAr ? "تم الاتصال بنجاح" : "Successfully Connected")
                        : (isAr ? "حالة الربط" : "Connection Status")}
                      <span className="text-[10px] text-cyan-400 font-normal font-sans opacity-0 group-hover:opacity-100 transition-opacity">
                        ({isAr ? "اضغط لفتح التفاصيل" : "click to open"})
                      </span>
                    </span>
                    <p className="text-[10px] text-slate-400 font-sans">
                      {isMt5ConnectDisabled
                        ? (isAr ? "Upgrade SSL Server Level To A+ First. - تم تعطيل زر الربط لحين تفعيل خادم SSL" : "Upgrade SSL Server Level To A+ First. - Connect button disabled")
                        : mt5ConnectState === "CONNECTING"
                        ? (isAr ? `جاري المزامنة وتبادل مفاتيح التشفير ومسارات A-Book و B-Book (${mt5SecondsLeft} ثانية متبقية)` : `Synchronizing MT5 cluster: ${mt5SecondsLeft}s remaining`)
                        : mt5ConnectState === "CONNECTED"
                        ? (isAr ? "تم الربط بنجاح - خوادم MT5 تعمل بكفاءة تامة" : "Connected successfully")
                        : (isAr ? "اضغط على زر «ربط» لفتح اللوحة الاحترافية وبدء الربط" : "Click Connect to open panel & begin linkage")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto font-mono text-xs">
                  {isMt5ConnectDisabled && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/50 font-bold text-xs flex items-center gap-1.5 shadow-sm">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>SSL REQUIRED</span>
                    </span>
                  )}
                  {!isMt5ConnectDisabled && mt5ConnectState === "CONNECTING" && (
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                        {mt5Progress.toFixed(1)}%
                      </span>
                      <span className="text-slate-300 font-bold">
                        {mt5SecondsLeft}s متبقية
                      </span>
                    </div>
                  )}
                  {!isMt5ConnectDisabled && mt5ConnectState === "CONNECTED" && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold text-xs flex items-center gap-1.5 shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {isAr ? "تم الاتصال بنجاح" : "Connected"}
                    </span>
                  )}
                </div>
              </div>

              {/* Empty rectangle */}
              <div className="w-full h-9 bg-slate-950/90 rounded-xl border-2 border-slate-700/80 p-1 relative overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-lg transition-[width] duration-100 ease-linear relative overflow-hidden ${
                    isMt5ConnectDisabled
                      ? "bg-transparent"
                      : mt5ConnectState === "CONNECTED"
                      ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-md shadow-emerald-500/40"
                      : mt5ConnectState === "CONNECTING"
                      ? "bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 shadow-md shadow-cyan-500/40"
                      : "bg-transparent"
                  }`}
                  style={{ width: `${isMt5ConnectDisabled || mt5ConnectState === "IDLE" ? 0 : mt5Progress}%` }}
                >
                  {!isMt5ConnectDisabled && mt5ConnectState === "CONNECTING" && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                  )}
                </div>

                {/* Text centered inside the rectangle */}
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-black pointer-events-none drop-shadow-md">
                  {isMt5ConnectDisabled ? (
                    <span className="text-amber-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span>Upgrade SSL Server Level To A+ First.</span>
                    </span>
                  ) : mt5ConnectState === "CONNECTING" ? (
                    <span className="text-white flex items-center gap-2">
                      <span>{mt5Progress.toFixed(0)}%</span>
                      <span className="opacity-80">|</span>
                      <span>{mt5SecondsLeft}s متبقية</span>
                    </span>
                  ) : mt5ConnectState === "CONNECTED" ? (
                    <span className="text-white text-sm tracking-wider uppercase flex items-center gap-1.5 font-extrabold">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      {isAr ? "تم الاتصال بنجاح" : "Connected"}
                    </span>
                  ) : (
                    <span className="text-slate-500 text-[11px] font-sans font-normal">
                      {isAr ? "مستطيل الربط فارغ (0%) - اضغط على زر «ربط» للبدء" : "Empty (0%) - Click Connect to begin"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Institutional SLA notice */}
          <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 font-sans flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              {isAr
                ? "حالة إعدادات الاتصال بخوادم MT5 هي: «متاح للربط». اضغط على زر (ربط) لتفعيل المزامنة المباشرة لأوامر التداول عبر بوابة MT5 Manager API Gateway."
                : "MT5 connection settings status is: Available for Connection. Click Connect to initiate live order flow synchronization via MT5 Manager API Gateway."}
            </div>
          </div>
        </div>

        {/* 2. Middle East & EU Server Fleet Status (حالة خوادم الشرق الأوسط والاتحاد الأوروبي تعمل بكفاءة عالية) */}
        <div className="bg-[#0b101c] border border-emerald-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-72 h-28 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white font-sans">
                      {isAr ? "حالة خوادم الشرق الأوسط والاتحاد الأوروبي" : "Middle East & European Union Fleet Status"}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {isAr ? "تعمل بكفاءة عالية 99.99%" : "99.99% HIGH EFFICIENCY"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    {isAr
                      ? "مراقبة الأداء اللحظي لعقد التداول السحابية وشبكات الألياف الضوئية المباشرة"
                      : "Real-time performance telemetry for regional low-latency execution nodes"}
                  </p>
                </div>
              </div>

              {/* Fast Fleet Restart Trigger */}
              <button
                onClick={handleFleetReboot}
                disabled={isRebootingFleet}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all self-start sm:self-auto disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRebootingFleet ? "animate-spin" : ""}`} />
                <span>{isRebootingFleet ? (isAr ? "جاري الإنعاش..." : "Rebooting...") : (isAr ? "إعادة تشغيل الخوادم" : "Restart Fleet")}</span>
              </button>
            </div>

            {/* Regional Fleet Nodes Grid */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* EU Fleet */}
              <div className="bg-[#0f1422] border border-emerald-500/20 rounded-xl p-3 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{isAr ? "خوادم الاتحاد الأوروبي (EU)" : "European Union Fleet (EU)"}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {isAr ? "تعمل بكفاءة عالية" : "High Efficiency"}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-slate-300 font-mono">
                  Equinix LD4 (London) & FR2 (Frankfurt)
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <div>
                    <div className="text-slate-500">Latency</div>
                    <div className="text-emerald-300 font-bold">0.18 ms</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Throughput</div>
                    <div className="text-sky-300 font-bold">48.2 Gbps</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Uptime</div>
                    <div className="text-emerald-400 font-bold">99.999%</div>
                  </div>
                </div>
              </div>

              {/* Middle East Fleet */}
              <div className="bg-[#0f1422] border border-emerald-500/20 rounded-xl p-3 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{isAr ? "خوادم الشرق الأوسط (ME)" : "Middle East Fleet (ME)"}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {isAr ? "تعمل بكفاءة عالية" : "High Efficiency"}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-slate-300 font-mono">
                  Equinix DX1 (Dubai) & Riyadh Tier-IV Hub
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <div>
                    <div className="text-slate-500">Latency</div>
                    <div className="text-emerald-300 font-bold">1.85 ms</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Throughput</div>
                    <div className="text-sky-300 font-bold">24.0 Gbps</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Uptime</div>
                    <div className="text-emerald-400 font-bold">99.994%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cross-connect telemetry */}
          <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 font-sans flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {isAr
                  ? "كافة الخوادم الإقليمية تعمل بكفاءة عالية ومتزامنة بنسبة 100% مع محرك التداول الأساسي."
                  : "All regional clusters operate at peak high efficiency with active cross-connect synchronization."}
              </span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold shrink-0">STABLE · 0 PACKET LOSS</span>
          </div>
        </div>
      </div>

      {/* --- Section: Professional A-Book & B-Book Routing & Risk Management Module --- */}
      <div className="bg-[#0b101c] border border-indigo-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-sans">
                  {isAr ? "إدارة وتوجيه الصفقات: A-Book مقابل B-Book" : "Execution Engine: A-Book & B-Book Routing Architecture"}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                  {isAr ? "تحكم احترافي" : "PROFESSIONAL SUITE"}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                {isAr
                  ? "تحديد مسارات تدفق أوامر العملاء بين التمرير المباشر لمزودي السيولة (STP) أو التغطية الداخلية (Dealing Desk)"
                  : "Institutional order routing policies: Straight-Through Processing (STP) vs. Internal Dealing Desk warehousing"}
              </p>
            </div>
          </div>

          {/* Interactive Routing Mode Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl self-start lg:self-auto flex-wrap">
            <button
              onClick={() => handleSelectRiskMode("A_BOOK")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                settings.riskMode === "A_BOOK"
                  ? "bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{isAr ? "A-Book (STP مباشر)" : "A-Book (STP)"}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </button>

            <button
              onClick={() => {
                handleSelectRiskMode("B_BOOK");
                setShowBBookModal(true);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                settings.riskMode === "B_BOOK"
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isAr ? "B-Book (صانع سوق)" : "B-Book (Internal)"}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </button>

            <button
              onClick={() => handleSelectRiskMode("HYBRID")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                settings.riskMode === "HYBRID"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? "هجين ذكي (Hybrid)" : "Smart Hybrid"}</span>
            </button>
          </div>
        </div>

        {/* Professional 3-Column Execution Architecture Breakdown */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: A-Book STP Route */}
          <div
            onClick={() => handleSelectRiskMode("A_BOOK")}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
              settings.riskMode === "A_BOOK"
                ? "bg-sky-950/30 border-sky-500/60 shadow-lg shadow-sky-500/10 ring-1 ring-sky-500/40"
                : "bg-[#0f1422] border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-white font-sans">A-Book (STP Direct)</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Active</span>
                </span>
                {settings.riskMode === "A_BOOK" && (
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
                    ACTIVE
                  </span>
                )}
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-300 font-sans leading-relaxed">
              {isAr
                ? "تمرير 100% من الصفقات إلى بنك Saxobank ومزود السيولة (1.500) دون أي مخاطرة سعرية على المنصة."
                : "100% of order flow passes directly to Saxobank institutional liquidity and (1.500 LP) with zero platform market exposure."}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "حصة الحجم:" : "Volume Share:"}</span>
              <span className="text-sky-300 font-bold">71.0% (£1,420,000)</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "كفاءة التنفيذ:" : "Execution Latency:"}</span>
              <span className="text-emerald-400 font-bold">&lt; 1.2 ms</span>
            </div>
          </div>

          {/* Card 2: B-Book Internal Route */}
          <div
            onClick={() => {
              handleSelectRiskMode("B_BOOK");
              setShowBBookModal(true);
            }}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative group hover:border-amber-500/60 ${
              settings.riskMode === "B_BOOK"
                ? "bg-amber-950/30 border-amber-500/60 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/40"
                : "bg-[#0f1422] border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-white font-sans">B-Book (Dealing Desk)</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Active</span>
                </span>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{isAr ? "تحكم بالمستخدمين والصفقات" : "Manage Desk"}</span>
                </span>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-300 font-sans leading-relaxed">
              {isAr
                ? "استيعاب وتغطية الصفقات داخلياً في الـ Dealing Desk لجني فروقات الأسعار (Spreads) وعوائد التداول المؤسسية."
                : "Internal risk warehousing via the institutional Dealing Desk, capturing spreads and client flow yields."}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "حصة الحجم:" : "Volume Share:"}</span>
              <span className="text-amber-300 font-bold">29.0% (£580,000)</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "أرباح التغطية:" : "Desk PnL:"}</span>
              <span className="text-emerald-400 font-bold">+£18,450.00</span>
            </div>
          </div>

          {/* Card 3: Smart Hybrid Route */}
          <div
            onClick={() => handleSelectRiskMode("HYBRID")}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
              settings.riskMode === "HYBRID"
                ? "bg-emerald-950/30 border-emerald-500/60 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40"
                : "bg-[#0f1422] border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-white font-sans">Smart Hybrid Engine</div>
              </div>
              {settings.riskMode === "HYBRID" && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  RECOMMENDED
                </span>
              )}
            </div>
            <p className="mt-2.5 text-xs text-slate-300 font-sans leading-relaxed">
              {isAr
                ? "توجيه ديناميكي ذكي: توجيه كبار المتداولين والصفقات الكبيرة إلى A-Book والصفقات الصغيرة إلى B-Book تلقائياً."
                : "Dynamic intelligent routing: high-volume profitable accounts routed to A-Book, micro retail flow warehoused in B-Book."}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "إجمالي رأس المال:" : "Platform Capital:"}</span>
              <span className="text-emerald-300 font-bold">£2,000,000 GBP</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{isAr ? "دقة الفرز:" : "Smart Match Accuracy:"}</span>
              <span className="text-sky-300 font-bold">99.94%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Primary Segmented Navigation Bar (8 Comprehensive Modules) */}
      <div className="flex items-center gap-1.5 p-1.5 bg-[#0c1322] rounded-xl border border-slate-800 text-xs font-semibold overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "users" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4 text-sky-400" />
          <span>{t.tabUsers}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-slate-300">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("funds")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "funds" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <Wallet className="w-4 h-4 text-emerald-400" />
          <span>{isAr ? "طلبات الإيداع والسحب" : "Cashier & Treasury"}</span>
          {pendingFundsCount > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
              {pendingFundsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("agents")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "agents"
              ? "bg-gradient-to-r from-purple-500/25 to-indigo-500/25 border border-purple-500/40 text-purple-300 font-bold shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Briefcase className="w-4 h-4 text-purple-400" />
          <span>{isAr ? "الوكلاء والكومشن (IB Network)" : "Agents & Commissions"}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 font-bold">
            {agents.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("subscriptions")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "subscriptions"
              ? "bg-gradient-to-r from-amber-500/25 to-yellow-500/25 border border-amber-500/40 text-amber-300 font-bold shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" />
          <span>{isAr ? "باقات الاشتراكات (برونزي / فضي / ذهبي)" : "Subscription Tiers"}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 font-bold">
            {subscriptionPlans.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("kyc")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "kyc" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <BadgeCheck className="w-4 h-4 text-sky-400" />
          <span>{isAr ? "التوثيق والامتثال KYC" : "KYC & Compliance"}</span>
          {pendingKycCount > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 font-bold">
              {pendingKycCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("markets")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "markets" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span>{isAr ? "إدارة الأزواج والأسعار" : "Market Pairs & Liquidity"}</span>
        </button>

        <button
          onClick={() => setActiveTab("risk")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "risk" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>{isAr ? "إدارة المخاطر والصفقات" : "Risk & Exposure"}</span>
        </button>

        <button
          onClick={() => setActiveTab("servers")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "servers"
              ? "bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border border-amber-500/40 text-white font-bold shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Server className="w-4 h-4 text-amber-400" />
          <span>{isAr ? "إدارة الخوادم CRM" : "Server Fleet CRM"}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
            {serverNodes.filter((s) => s.status === "ONLINE").length}/{serverNodes.length}
          </span>
          {serverNodes.some((s) => s.status === "REBOOTING") && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("sql")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "sql" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <Database className="w-4 h-4 text-emerald-400" />
          <span>{t.tabSqlConsole}</span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "audit" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <FileText className="w-4 h-4 text-indigo-400" />
          <span>{isAr ? "سجل الأمان والإعلانات" : "Security & Broadcasts"}</span>
        </button>

        <button
          onClick={() => setActiveTab("subscribers")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "subscribers" ? "bg-slate-800 text-white font-bold shadow-sm" : "text-slate-400 hover:text-white"
          }`}
        >
          <Mail className="w-4 h-4 text-slate-400" />
          <span>{t.tabSubscribers}</span>
        </button>
      </div>

      {/* 4. Tab Content Panels */}

      {/* --- TAB 1: USERS MANAGEMENT --- */}
      {activeTab === "users" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">{t.tabUsers}</h2>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {users.length} {isAr ? "حساب" : "Accounts"}
                </span>
                {frozenUsersCount > 0 && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {frozenUsersCount} {isAr ? "حسابات مجمدة 🔒" : "Frozen"}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAr
                  ? "إدارة شاملة: إضافة رصيد، تجميد/تفعيل الحساب، تحويل الرصيد بين العملاء وتعديل الصلاحيات"
                  : "Complete management: add balance, freeze/unfreeze accounts, transfer between clients, and adjust roles"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setTransferSourceUserId(users[0]?.id || "");
                  setTransferTargetUserId(users[1]?.id || "");
                  setTransferAmountInput("");
                  setTransferNoteInput("");
                  setShowTransferModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:opacity-90 shadow-md shadow-amber-500/10 transition-all cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{isAr ? "تحويل رصيد بين العملاء" : "Transfer Between Clients"}</span>
              </button>

              <div className="relative max-w-xs w-full sm:w-60">
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={isAr ? "ابحث بالاسم أو البريد..." : "Search user or email..."}
                  className="w-full bg-slate-900 border border-slate-700 text-xs text-white rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-amber-400 font-mono"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3">{isAr ? "المتداول / الحساب" : "User / Account"}</th>
                  <th className="pb-3">{isAr ? "الدولة" : "Country"}</th>
                  <th className="pb-3">{isAr ? "الرصيد المتاح" : "Balance"}</th>
                  <th className="pb-3">{isAr ? "حقوق الملكية" : "Equity"}</th>
                  <th className="pb-3">{isAr ? "حالة KYC" : "KYC Tier"}</th>
                  <th className="pb-3">{isAr ? "باقة الاشتراك" : "Tier"}</th>
                  <th className="pb-3">{isAr ? "الدور" : "Role"}</th>
                  <th className="pb-3">{isAr ? "الحالة" : "Status"}</th>
                  <th className="pb-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((u) => {
                  const isSuperAdmin = u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
                  const isFrozen = u.status === "frozen";

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isFrozen ? "bg-cyan-950/15 border-l-2 border-cyan-500" : ""
                      }`}
                    >
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-bold text-white font-sans flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isFrozen && (
                                <span className="inline-flex items-center text-[10px] text-cyan-400 bg-cyan-500/10 px-1.5 py-0.2 rounded border border-cyan-500/30">
                                  <Lock className="w-2.5 h-2.5 mr-0.5 inline" />
                                  {isAr ? "مُجمّد" : "FROZEN"}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-400 text-[11px]">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 text-slate-300 font-sans">{u.country || "Global"}</td>

                      <td className="py-3 font-bold text-amber-400 tabular-nums">
                        ${u.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      <td className="py-3 text-emerald-400 font-bold tabular-nums">
                        ${u.equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      <td className="py-3">
                        <span
                          className={`inline-block font-sans text-[11px] font-semibold ${
                            u.kycStatus === "verified"
                              ? "text-emerald-400"
                              : u.kycStatus === "pending"
                              ? "text-amber-400"
                              : "text-rose-400"
                          }`}
                        >
                          {u.kycStatus.toUpperCase()} {u.kycTier ? `(${u.kycTier.replace("TIER_", "T")})` : ""}
                        </span>
                      </td>

                      <td className="py-3">
                        <select
                          value={u.subscriptionTier || "bronze"}
                          onChange={(e) => handleUserTierChange(u.id, e.target.value as SubscriptionTierId)}
                          className={`bg-slate-900 border rounded-lg px-2 py-0.5 text-[11px] font-bold focus:outline-none cursor-pointer font-sans transition-colors ${
                            u.subscriptionTier === "gold"
                              ? "text-amber-400 border-amber-500/50 bg-amber-500/10"
                              : u.subscriptionTier === "silver"
                              ? "text-slate-200 border-slate-400/50 bg-slate-400/10"
                              : "text-amber-600 border-amber-700/50 bg-amber-700/10"
                          }`}
                        >
                          <option value="bronze">{isAr ? "برونزي" : "Bronze"}</option>
                          <option value="silver">{isAr ? "فضي" : "Silver"}</option>
                          <option value="gold">{isAr ? "ذهبي VIP" : "Gold VIP"}</option>
                        </select>
                      </td>

                      <td className="py-3">
                        <span
                          className={`font-semibold ${
                            u.role === "admin" ? "text-amber-400" : "text-slate-300"
                          }`}
                        >
                          {u.role.toUpperCase()}
                        </span>
                      </td>

                      <td className="py-3">
                        {isFrozen ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                            <Snowflake className="w-3 h-3 text-cyan-400" />
                            <span>{isAr ? "مُجمّد" : "FROZEN"}</span>
                          </span>
                        ) : u.status === "active" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>{isAr ? "نشط" : "ACTIVE"}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            <XCircle className="w-3 h-3 text-rose-400" />
                            <span>{isAr ? "موقوف" : "SUSPENDED"}</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* 1. Add Balance Action */}
                          <button
                            onClick={() => {
                              setSelectedUserForAddBalance(u);
                              setAddBalanceAmount("1000");
                              setAddBalanceNote("إيداع إداري مباشر");
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30 transition-colors cursor-pointer flex items-center gap-1"
                            title={isAr ? "إضافة رصيد لهذا العميل" : "Add Balance to Client"}
                          >
                            <PlusCircle className="w-3 h-3" />
                            <span>{isAr ? "+ إضافة رصيد" : "+ Add $"}</span>
                          </button>

                          {/* 2. Transfer From Client Action */}
                          <button
                            onClick={() => {
                              setTransferSourceUserId(u.id);
                              const other = users.find((otherU) => otherU.id !== u.id);
                              setTransferTargetUserId(other ? other.id : "");
                              setTransferAmountInput("");
                              setTransferNoteInput("");
                              setShowTransferModal(true);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-800 text-sky-400 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer flex items-center gap-1"
                            title={isAr ? "تحويل رصيد من هذا العميل إلى عميل آخر" : "Transfer Balance to Another Client"}
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span>{isAr ? "تحويل" : "Transfer"}</span>
                          </button>

                          {/* 3. Freeze / Unfreeze Action */}
                          {!isSuperAdmin && (
                            <>
                              {isFrozen ? (
                                <button
                                  onClick={() => handleUnfreezeUser(u)}
                                  className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition-colors cursor-pointer flex items-center gap-1"
                                  title={isAr ? "إلغاء تجميد الحساب وإعادة تفعيله" : "Unfreeze and reactivate account"}
                                >
                                  <Unlock className="w-3 h-3" />
                                  <span>{isAr ? "إلغاء التجميد" : "Unfreeze"}</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setSelectedUserForFreeze(u);
                                    setFreezeReasonInput("فحص أمني وتدقيق الامتثال المالي");
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 transition-colors cursor-pointer flex items-center gap-1"
                                  title={isAr ? "تجميد حساب العميل وحظر فتح الصفقات والسحب" : "Freeze account to block trading & withdrawals"}
                                >
                                  <Snowflake className="w-3 h-3" />
                                  <span>{isAr ? "تجميد الحساب" : "Freeze"}</span>
                                </button>
                              )}

                              {/* Direct Override Modal button */}
                              <button
                                onClick={() => {
                                  setSelectedUserForBalance(u);
                                  setBalanceAmount(u.balance.toString());
                                  setBalanceNote("");
                                }}
                                className="px-2 py-1 text-[11px] rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                                title={isAr ? "تعديل الرصيد يدوياً" : "Set exact balance"}
                              >
                                {isAr ? "تعديل" : "Edit"}
                              </button>

                              {/* Delete User Account Button */}
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="px-2 py-1 text-[11px] rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30 transition-colors cursor-pointer flex items-center gap-1"
                                title={isAr ? "حذف حساب العميل نهائياً" : "Delete user account permanently"}
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>{isAr ? "حذف" : "Delete"}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 2: CASHIER & TREASURY (FUND REQUESTS & 4. WITHDRAWALS APPROVAL/REJECTION) --- */}
      {activeTab === "funds" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">
                  {isAr ? "خزينة المنصة وعمليات سحب وإيداع الأموال" : "Treasury, Deposits & Client Withdrawals"}
                </h2>
                {pendingWithdrawalsCount > 0 && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold animate-pulse">
                    {pendingWithdrawalsCount} {isAr ? "طلبات سحب معلقة" : "Pending Withdrawals"}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAr
                  ? "معالجة فورية لعمليات سحب الأرباح للعملاء (موافقة أو رفض مع استرجاع الرصيد)، وإدارة الحوالات والودائع"
                  : "Instant processing of client withdrawals (approve or reject with automatic refund), plus deposit matching"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setNewWithdrawalUserId(users[0]?.id || "");
                  setNewWithdrawalAmount("1000");
                  setNewWithdrawalMethod("CRYPTO_USDT");
                  setNewWithdrawalDestination("");
                  setNewWithdrawalNote("");
                  setShowCreateWithdrawalModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-all cursor-pointer"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>{isAr ? "+ إنشاء طلب سحب لعميل" : "+ New Client Withdrawal"}</span>
              </button>
            </div>
          </div>

          {/* Sub-Filters: Type Filter + Status Filter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            {/* 1. Transaction Type Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-sans text-[11px] mr-1">{isAr ? "نوع العملية:" : "Type:"}</span>
              <button
                onClick={() => setFundTypeFilter("ALL")}
                className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  fundTypeFilter === "ALL"
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? "الكل" : "All"} ({fundRequests.length})
              </button>
              <button
                onClick={() => setFundTypeFilter("WITHDRAWAL")}
                className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  fundTypeFilter === "WITHDRAWAL"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowDownRight className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "سحب الأموال" : "Withdrawals"}</span>
                {pendingWithdrawalsCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold">
                    {pendingWithdrawalsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setFundTypeFilter("DEPOSIT")}
                className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  fundTypeFilter === "DEPOSIT"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? "الإيداعات" : "Deposits"}</span>
                {pendingDepositsCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-bold">
                    {pendingDepositsCount}
                  </span>
                )}
              </button>
            </div>

            {/* 2. Status Filter */}
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-400 font-sans text-[11px] mr-1">{isAr ? "الحالة:" : "Status:"}</span>
              {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFundFilter(status)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-[11px] ${
                    fundFilter === status
                      ? "bg-slate-800 text-white font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {status === "ALL" && (isAr ? "الكل" : "All")}
                  {status === "PENDING" && (isAr ? "معلقة" : "Pending")}
                  {status === "APPROVED" && (isAr ? "موافق عليها" : "Approved")}
                  {status === "REJECTED" && (isAr ? "مرفوضة" : "Rejected")}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3">Request ID</th>
                  <th className="pb-3">{isAr ? "العميل" : "Trader"}</th>
                  <th className="pb-3">{isAr ? "النوع" : "Type"}</th>
                  <th className="pb-3">{isAr ? "المبلغ" : "Amount"}</th>
                  <th className="pb-3">{isAr ? "طريقة التحويل والوجهة" : "Method & Destination"}</th>
                  <th className="pb-3">{isAr ? "المرجع المالي" : "Reference"}</th>
                  <th className="pb-3">{isAr ? "الحالة" : "Status"}</th>
                  <th className="pb-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredFundRequests.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      {isAr ? "لا توجد طلبات تطابق الفلتر المحدد" : "No requests match the selected filter"}
                    </td>
                  </tr>
                ) : (
                  filteredFundRequests.map((req) => {
                    const isWithdrawal = req.type === "WITHDRAWAL";
                    const isPending = req.status === "PENDING";

                    return (
                      <tr
                        key={req.id}
                        className={`hover:bg-slate-800/40 transition-colors ${
                          isPending && isWithdrawal ? "bg-amber-500/5" : ""
                        }`}
                      >
                        <td className="py-3 text-slate-400 font-mono text-[11px]">{req.id}</td>

                        <td className="py-3 font-sans">
                          <div className="text-white font-semibold flex items-center gap-1.5">
                            <span>{req.userName}</span>
                          </div>
                          <div className="text-slate-400 text-[11px] font-mono">{req.userEmail}</div>
                        </td>

                        <td className="py-3 font-bold">
                          {isWithdrawal ? (
                            <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 text-[11px]">
                              <ArrowDownRight className="w-3 h-3" />
                              <span>{isAr ? "سحب أرباح" : "WITHDRAWAL"}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[11px]">
                              <ArrowUpRight className="w-3 h-3" />
                              <span>{isAr ? "إيداع" : "DEPOSIT"}</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3 font-bold text-white text-sm tabular-nums">
                          ${req.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>

                        <td className="py-3 text-slate-300">
                          <div className="font-semibold text-white">{req.paymentMethod}</div>
                          {req.destinationAddress ? (
                            <div className="text-slate-400 text-[10px] font-mono truncate max-w-[180px]">
                              {isAr ? "الوجهة: " : "Dest: "}
                              {req.destinationAddress}
                            </div>
                          ) : null}
                        </td>

                        <td className="py-3 text-slate-400 text-[11px] font-mono">{req.txReference}</td>

                        <td className="py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                              req.status === "APPROVED"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : req.status === "PENDING"
                                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse"
                                : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                            }`}
                          >
                            {req.status === "APPROVED" && <Check className="w-3 h-3" />}
                            {req.status === "PENDING" && <Clock className="w-3 h-3" />}
                            {req.status === "REJECTED" && <XCircle className="w-3 h-3" />}
                            <span>
                              {req.status === "APPROVED"
                                ? (isAr ? "مقبول" : "APPROVED")
                                : req.status === "PENDING"
                                ? (isAr ? "قيد التدقيق" : "PENDING")
                                : (isAr ? "مرفوض" : "REJECTED")}
                            </span>
                          </span>
                        </td>

                        <td className="py-3 text-right">
                          {isPending ? (
                            <div className="flex items-center justify-end gap-1.5">
                              {/* 1. Approve Button */}
                              <button
                                onClick={() => handleApproveFundRequest(req)}
                                className="px-2.5 py-1 text-[11px] font-bold rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                                title={isAr ? "الموافقة على العملية وتحويل المبلغ" : "Approve and authorize transaction"}
                              >
                                <Check className="w-3 h-3" />
                                <span>{isAr ? "موافقة" : "Approve"}</span>
                              </button>

                              {/* 2. Reject Button (Opens Modal with reason + refund) */}
                              <button
                                onClick={() => {
                                  setSelectedRequestForReject(req);
                                  setRejectReasonInput("عدم استيفاء شروط التحقق والامتثال المالي");
                                }}
                                className="px-2.5 py-1 text-[11px] font-bold rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30 transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                                title={isAr ? "رفض العملية وإعادة الرصيد لحساب العميل" : "Reject and refund client balance"}
                              >
                                <XCircle className="w-3 h-3" />
                                <span>{isAr ? "رفض" : "Reject"}</span>
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-400 font-sans">
                              <div>{req.reviewedAt ? new Date(req.reviewedAt).toLocaleDateString() : "-"}</div>
                              {req.reviewNote && (
                                <div className="text-[10px] text-slate-400 truncate max-w-[150px]" title={req.reviewNote}>
                                  {req.reviewNote}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB: AGENTS & COMMISSIONS NETWORK (IB CRM) --- */}
      {activeTab === "agents" && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-purple-400" />
                  <span>{isAr ? "إدارة شبكة الوكلاء والكومشن (Introducing Brokers / IB Network)" : "Agents & Commission Management (IB CRM)"}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isAr
                    ? "تحديد وإدارة نسبة الكومشن لكل وكيل معتمد ومتابعة المتداولين المحالين وأحجام التداول الناتجة وصرف العمولات."
                    : "Admin authority to configure custom commission rates per IB, monitor referred client portfolios, and execute payouts."}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                <button
                  onClick={() => setShowAddAgentModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isAr ? "إضافة وكيل معتمد جديد" : "Add New Agent"}</span>
                </button>

                {agents.length > 0 && (
                  <button
                    onClick={() => {
                      if (confirm(isAr ? "هل أنت متأكد من حذف وتفريغ كافة الوكلاء المعتمدين من لوحة التحكم؟" : "Delete and clear all certified agents?")) {
                        sqlDb.clearAllAgents();
                        setAgents(sqlDb.getAgents());
                        setUsers(sqlDb.getUsers());
                        setStatusFeedback({
                          type: "success",
                          text: isAr ? "🗑️ تم حذف وتفريغ كافة الوكلاء المعتمدين بنجاح" : "All agents cleared successfully"
                        });
                        setTimeout(() => setStatusFeedback(null), 3500);
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "حذف كافة الوكلاء" : "Clear All Agents"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 4 Key Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[11px] text-slate-400">{isAr ? "الوكلاء المعتمدون:" : "Active IBs:"}</span>
                <div className="text-xl font-bold font-mono text-purple-400 mt-1">{agents.length}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{isAr ? "شركاء وساطة مسجلين" : "Registered partners"}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[11px] text-slate-400">{isAr ? "المتداولون المحالون:" : "Referred Traders:"}</span>
                <div className="text-xl font-bold font-mono text-sky-400 mt-1">
                  {users.filter((u) => !!u.agentId).length}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{isAr ? "حسابات تداول نشطة" : "Active accounts"}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[11px] text-slate-400">{isAr ? "إجمالي أحجام التداول:" : "Total IB Lots:"}</span>
                <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                  {agents.reduce((acc, a) => acc + (a.totalVolumeLots || 0), 0).toFixed(1)} <span className="text-xs">Lots</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{isAr ? "حجم العقود المنفذة" : "Executed contract volume"}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[11px] text-slate-400">{isAr ? "إجمالي العمولات المكتسبة:" : "Total Commissions:"}</span>
                <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                  ${agents.reduce((acc, a) => acc + (a.totalEarnedCommission || 0), 0).toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{isAr ? "عمولات مولدة" : "Total earned commissions"}</div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder={isAr ? "بحث عن وكيل بالاسم أو الإيميل أو الكود أو البلد..." : "Search agents by name, email, code or country..."}
                value={agentSearch}
                onChange={(e) => setAgentSearch(e.target.value)}
                className="w-full bg-[#0c1322] border border-slate-800 rounded-xl pr-9 pl-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Agents Cards List / Empty State */}
          <div className="space-y-4">
            {agents.length === 0 ? (
              <div className="bg-[#0c1322] border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-400 shadow-inner">
                  <Briefcase className="w-8 h-8" />
                </div>
                <div className="max-w-md mx-auto">
                  <h3 className="text-base font-bold text-white mb-1">
                    {isAr ? "لا يوجد وكلاء معتمدون حالياً" : "No Certified Agents Found"}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {isAr
                      ? "تم حذف وتفريغ كافة الوكلاء بنجاح. يمكنك إضافة وكيل معتمد جديد في أي وقت وتحديد نسبة عمولته وتعديل معلوماته وقفل أو تنشيط حسابه من هنا."
                      : "All certified agents have been cleared. You can register new certified IBs anytime and configure custom commission rates, edit info, and lock/unlock accounts."}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddAgentModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isAr ? "إضافة وكيل معتمد جديد" : "Add New Certified Agent"}</span>
                </button>
              </div>
            ) : (
              agents
                .filter((a) => {
                  const q = agentSearch.toLowerCase();
                  return (
                    a.name.toLowerCase().includes(q) ||
                    a.email.toLowerCase().includes(q) ||
                    a.referralCode.toLowerCase().includes(q) ||
                    (a.country && a.country.toLowerCase().includes(q))
                  );
                })
                .map((agent) => {
                  const referredUsers = users.filter((u) => u.agentId === agent.id);
                  const isExpanded = expandedAgentId === agent.id;
                  const isEditingComm = editingCommissionAgentId === agent.id;
                  const isSuspended = agent.status === "suspended";

                  return (
                    <div
                      key={agent.id}
                      className={`bg-[#0c1322] border rounded-2xl p-5 shadow-lg space-y-4 transition-all ${
                        isSuspended ? "border-rose-500/40 bg-rose-950/10" : "border-slate-800 hover:border-slate-700/80"
                      }`}
                    >
                      {/* Agent Header Info */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                        <div className="flex items-start sm:items-center gap-3">
                          <div
                            className={`w-11 h-11 rounded-xl border flex items-center justify-center font-bold font-mono text-sm shadow-inner shrink-0 ${
                              isSuspended
                                ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                                : "bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border-purple-500/30 text-purple-300"
                            }`}
                          >
                            {agent.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-white text-base">{agent.name}</h3>
                              {agent.status === "active" ? (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                  <span>{isAr ? "نشط" : "ACTIVE"}</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-rose-400" />
                                  <span>{isAr ? "مقفل / معلق" : "LOCKED"}</span>
                                </span>
                              )}
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">
                                {isAr ? "كود الإحالة:" : "Code:"} {agent.referralCode}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 flex items-center gap-3 mt-1 flex-wrap font-mono">
                              <span>{agent.email}</span>
                              {agent.phone && <span>• {agent.phone}</span>}
                              {agent.country && <span>• 🌍 {agent.country}</span>}
                            </div>
                          </div>
                        </div>

                        {/* Actions on Agent Header: Lock/Unlock, Edit Info, Delete */}
                        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
                          {/* 1. Toggle Lock Button */}
                          <button
                            onClick={() => {
                              const nextStatus = sqlDb.toggleAgentStatus(agent.id);
                              setAgents(sqlDb.getAgents());
                              setStatusFeedback({
                                type: nextStatus === "suspended" ? "error" : "success",
                                text: nextStatus === "suspended"
                                  ? (isAr ? `🔒 تم قفل حساب الوكيل [${agent.name}] بنجاح` : `Agent ${agent.name} locked`)
                                  : (isAr ? `🟢 تم تنشيط وإلغاء قفل حساب الوكيل [${agent.name}] بنجاح` : `Agent ${agent.name} activated`)
                              });
                              setTimeout(() => setStatusFeedback(null), 3500);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${
                              agent.status === "active"
                                ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30"
                                : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                            }`}
                            title={agent.status === "active" ? (isAr ? "قفل حساب الوكيل" : "Lock Account") : (isAr ? "إلغاء قفل الحساب" : "Unlock Account")}
                          >
                            {agent.status === "active" ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>{isAr ? "قفل الحساب" : "Lock"}</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>{isAr ? "إلغاء القفل (تنشيط)" : "Unlock"}</span>
                              </>
                            )}
                          </button>

                          {/* 2. Edit All Info Button */}
                          <button
                            onClick={() => {
                              setEditingAgentDetails(agent);
                              setEditAgentName(agent.name);
                              setEditAgentEmail(agent.email);
                              setEditAgentPhone(agent.phone || "");
                              setEditAgentCountry(agent.country || "");
                              setEditAgentCode(agent.referralCode);
                              setEditAgentRate(agent.commissionRate.toString());
                              setEditAgentType(agent.commissionType);
                              setEditAgentStatus(agent.status);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
                            title={isAr ? "تعديل وتغيير معلومات الوكيل" : "Edit Agent Info"}
                          >
                            <Edit2 className="w-3.5 h-3.5 text-purple-400" />
                            <span>{isAr ? "تعديل المعلومات" : "Edit Info"}</span>
                          </button>

                          {/* 3. Delete Agent Button */}
                          <button
                            onClick={() => {
                              if (confirm(isAr ? `هل أنت متأكد من حذف الوكيل [${agent.name}] نهائياً؟` : `Delete agent ${agent.name}?`)) {
                                sqlDb.deleteAgent(agent.id);
                                setAgents(sqlDb.getAgents());
                                setUsers(sqlDb.getUsers());
                                setStatusFeedback({
                                  type: "success",
                                  text: isAr ? `🗑️ تم حذف الوكيل [${agent.name}] بنجاح` : `Agent ${agent.name} deleted`
                                });
                                setTimeout(() => setStatusFeedback(null), 3500);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 cursor-pointer transition-all"
                            title={isAr ? "حذف الوكيل" : "Delete Agent"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                    {/* MANAGER DEFINED COMMISSION PANEL (الكومشن الذي يحدده المدير لكل وكيل) */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/25 via-slate-900/60 to-indigo-950/25 border border-purple-500/30 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Percent className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-bold text-purple-200">
                            {isAr ? "الكومشن المحدد من قبل المدير لهذا الوكيل:" : "Admin-Configured Commission:"}
                          </span>
                        </div>

                        {!isEditingComm ? (
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono font-bold text-sm">
                              {agent.commissionType === "per_lot"
                                ? `$${agent.commissionRate.toFixed(2)} ${isAr ? "لكل لوت قياسي" : "per Standard Lot"}`
                                : `${agent.commissionRate}% ${isAr ? "من عوائد السبريد" : "of Spread"}`}
                            </span>
                            <button
                              onClick={() => {
                                setEditingCommissionAgentId(agent.id);
                                setEditCommissionRateInput(agent.commissionRate.toString());
                                setEditCommissionTypeInput(agent.commissionType);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <Edit2 className="w-3 h-3 text-purple-400" />
                              <span>{isAr ? "تعديل الكومشن" : "Edit Commission"}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 bg-[#0c1322] border border-purple-500/50 rounded-lg px-2 py-1">
                              <span className="text-xs text-slate-400 font-mono">
                                {editCommissionTypeInput === "per_lot" ? "$" : "%"}
                              </span>
                              <input
                                type="number"
                                step="0.5"
                                value={editCommissionRateInput}
                                onChange={(e) => setEditCommissionRateInput(e.target.value)}
                                className="w-20 bg-transparent text-white font-mono text-xs font-bold focus:outline-none"
                              />
                            </div>
                            <select
                              value={editCommissionTypeInput}
                              onChange={(e) => setEditCommissionTypeInput(e.target.value as any)}
                              className="bg-[#0c1322] border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                            >
                              <option value="per_lot">{isAr ? "دولار لكل لوت ($/Lot)" : "$ per Lot"}</option>
                              <option value="spread_share_pct">{isAr ? "% من السبريد" : "% Spread Share"}</option>
                            </select>
                            <button
                              onClick={() => {
                                const rateNum = parseFloat(editCommissionRateInput);
                                if (!isNaN(rateNum) && rateNum >= 0) {
                                  sqlDb.updateAgentCommission(agent.id, rateNum, editCommissionTypeInput);
                                  setAgents(sqlDb.getAgents());
                                  setEditingCommissionAgentId(null);
                                  setStatusFeedback({
                                    type: "success",
                                    text: isAr
                                      ? `✅ تم تعديل كومشن الوكيل [${agent.name}] إلى ${rateNum} (${editCommissionTypeInput === "per_lot" ? "$/Lot" : "%"}) بنجاح`
                                      : `Commission for ${agent.name} updated to ${rateNum} successfully`
                                  });
                                  setTimeout(() => setStatusFeedback(null), 4000);
                                }
                              }}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-emerald-600/20"
                            >
                              <Check className="w-3 h-3" />
                              <span>{isAr ? "حفظ" : "Save"}</span>
                            </button>
                            <button
                              onClick={() => setEditingCommissionAgentId(null)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer transition-all"
                            >
                              {isAr ? "إلغاء" : "Cancel"}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Commission Financial Stats Row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-purple-500/20 text-xs font-mono">
                        <div className="p-2 rounded-lg bg-black/30 border border-slate-800">
                          <span className="text-[10px] text-slate-400 block">{isAr ? "الحجم المنفذ:" : "Traded Volume:"}</span>
                          <span className="text-white font-bold">{agent.totalVolumeLots.toFixed(2)} Lots</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/30 border border-slate-800">
                          <span className="text-[10px] text-slate-400 block">{isAr ? "إجمالي الكومشن:" : "Total Earned:"}</span>
                          <span className="text-emerald-400 font-bold">${agent.totalEarnedCommission.toLocaleString()}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/30 border border-slate-800">
                          <span className="text-[10px] text-slate-400 block">{isAr ? "الكومشن المستحق (معلق):" : "Pending Commission:"}</span>
                          <span className="text-amber-400 font-bold">${agent.pendingCommission.toLocaleString()}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/30 border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 block">{isAr ? "الكومشن المصروف:" : "Paid Out:"}</span>
                            <span className="text-sky-400 font-bold">${agent.paidCommission.toLocaleString()}</span>
                          </div>
                          {agent.pendingCommission > 0 && (
                            <button
                              onClick={() => {
                                sqlDb.payAgentCommission(agent.id);
                                setAgents(sqlDb.getAgents());
                                setStatusFeedback({
                                  type: "success",
                                  text: isAr
                                    ? `✅ تم صرف الكومشن المستحق للوكيل [${agent.name}] بقيمة $${agent.pendingCommission} بنجاح`
                                    : `Pending commission paid to ${agent.name}`
                                });
                                setTimeout(() => setStatusFeedback(null), 4000);
                              }}
                              className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-bold cursor-pointer transition-all"
                            >
                              {isAr ? "صرف الآن" : "Pay"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* USERS REFERRED BY THIS AGENT (المستخدمين الذين جاء بهم الوكيل) */}
                    <div className="space-y-2">
                      <button
                        onClick={() => setExpandedAgentId(isExpanded ? null : agent.id)}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0f1422] hover:bg-slate-800/60 border border-slate-800 text-xs font-bold text-slate-300 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-sky-400" />
                          <span>
                            {isAr
                              ? `المستخدمين الذين جاء بهم هذا الوكيل (${referredUsers.length} متداول مسجل)`
                              : `Users Referred by this Agent (${referredUsers.length} traders)`}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="text-[11px] font-mono">
                            {isExpanded ? (isAr ? "إخفاء الحسابات" : "Collapse") : (isAr ? "عرض الحسابات المحالة" : "View Referred Traders")}
                          </span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="p-3 bg-[#0a0f1d] border border-slate-800/90 rounded-xl space-y-3">
                          {referredUsers.length === 0 ? (
                            <div className="text-center py-6 text-slate-500 text-xs">
                              <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-purple-400" />
                              <p>{isAr ? "لا يوجد متداولين مسجلين بكود هذا الوكيل حتى الآن." : "No traders referred by this agent yet."}</p>
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-right text-xs">
                                <thead>
                                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                                    <th className="pb-2 text-right">{isAr ? "العميل المسجل" : "Referred Client"}</th>
                                    <th className="pb-2 text-right">{isAr ? "البلد" : "Country"}</th>
                                    <th className="pb-2 text-right">{isAr ? "الرصيد / السيولة" : "Balance / Equity"}</th>
                                    <th className="pb-2 text-right">{isAr ? "توجيه الحساب" : "Book Routing"}</th>
                                    <th className="pb-2 text-right">{isAr ? "التوثيق KYC" : "KYC"}</th>
                                    <th className="pb-2 text-right">{isAr ? "تاريخ التسجيل" : "Joined"}</th>
                                    <th className="pb-2 text-right">{isAr ? "إجراء سريع" : "Action"}</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 font-mono">
                                  {referredUsers.map((client) => {
                                    const clientBook = client.bookAssignment || "B_BOOK";
                                    return (
                                      <tr key={client.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="py-2.5">
                                          <div className="font-bold text-white font-sans">{client.name}</div>
                                          <div className="text-[10px] text-slate-400 font-mono">{client.email}</div>
                                        </td>
                                        <td className="py-2.5 text-slate-300 font-sans">
                                          {client.country || "غير محدد"}
                                        </td>
                                        <td className="py-2.5">
                                          <span className="text-emerald-400 font-bold">${client.balance.toLocaleString()}</span>
                                          <div className="text-[10px] text-slate-400">Eq: ${client.equity.toLocaleString()}</div>
                                        </td>
                                        <td className="py-2.5">
                                          <span
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                                              clientBook === "B_BOOK"
                                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                                : "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                                            }`}
                                          >
                                            {clientBook === "B_BOOK" ? "B-Book (Internal)" : "A-Book (STP Direct)"}
                                          </span>
                                        </td>
                                        <td className="py-2.5">
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                              client.kycStatus === "verified"
                                                ? "bg-emerald-500/20 text-emerald-300"
                                                : "bg-amber-500/20 text-amber-300"
                                            }`}
                                          >
                                            {client.kycStatus.toUpperCase()}
                                          </span>
                                        </td>
                                        <td className="py-2.5 text-[10px] text-slate-400">
                                          {new Date(client.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-2.5">
                                          <button
                                            onClick={() => {
                                              const newBook = clientBook === "B_BOOK" ? "A_BOOK" : "B_BOOK";
                                              sqlDb.setUserBookAssignment(client.id, newBook);
                                              setUsers(sqlDb.getUsers());
                                              setStatusFeedback({
                                                type: "success",
                                                text: isAr
                                                  ? `تم تحويل العميل [${client.name}] إلى [${newBook === "B_BOOK" ? "B-Book" : "A-Book"}]`
                                                  : `User routed to ${newBook}`
                                              });
                                              setTimeout(() => setStatusFeedback(null), 3000);
                                            }}
                                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-sans font-bold cursor-pointer transition-all"
                                          >
                                            {clientBook === "B_BOOK" ? (isAr ? "تحويل لـ A-Book" : "To A-Book") : (isAr ? "تحويل لـ B-Book" : "To B-Book")}
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* --- TAB: SUBSCRIPTION TIERS MANAGEMENT (ADMIN ONLY) --- */}
      {activeTab === "subscriptions" && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>{isAr ? "إدارة باقات الاشتراكات (برونزي / فضي / ذهبي)" : "Subscription Tiers Management"}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isAr
                    ? "صلاحية المدير الحصرية للتحكم في باقات التسجيل للمستخدم الجديد، تعديل الفوارق السعرية، وإضافة خصائص ومزايا مخصصة لكل باقة."
                    : "Exclusive admin authority to configure registration subscription tiers, raw spreads, leverage ceilings, and dynamic custom perks."}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isAr ? "تحكم المدير الحصري" : "Admin Authorized"}</span>
                </span>
              </div>
            </div>

            {/* Subscribers Breakdown Stats (3 Tiers) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Bronze Card */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-800/40 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-500 font-sans">
                    {isAr ? "الاشتراك البرونزي" : "Bronze Tier"}
                  </span>
                  <Award className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black text-white font-mono tabular-nums mt-1">
                  {users.filter((u) => (u.subscriptionTier || "bronze") === "bronze").length}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {isAr ? "متداول مسجل بالباقة البرونزية" : "Subscribed Traders"}
                </div>
              </div>

              {/* Silver Card */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 font-sans">
                    {isAr ? "الاشتراك الفضي" : "Silver Tier"}
                  </span>
                  <Award className="w-4 h-4 text-slate-300" />
                </div>
                <div className="text-2xl font-black text-white font-mono tabular-nums mt-1">
                  {users.filter((u) => u.subscriptionTier === "silver").length}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {isAr ? "متداول مسجل بالباقة الفضية" : "Subscribed Traders"}
                </div>
              </div>

              {/* Gold Card */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/50 relative overflow-hidden shadow-lg shadow-amber-500/5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 font-sans">
                    {isAr ? "الاشتراك الذهبي (VIP)" : "Gold VIP Tier"}
                  </span>
                  <Crown className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-black text-amber-300 font-mono tabular-nums mt-1">
                  {users.filter((u) => u.subscriptionTier === "gold").length}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {isAr ? "متداول مؤسسي بالباقة الذهبية" : "Institutional VIP Traders"}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Tier Interactive Editors Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {subscriptionPlans.map((plan) => {
              const isGold = plan.id === "gold";
              const isSilver = plan.id === "silver";
              const isBronze = plan.id === "bronze";

              return (
                <div
                  key={plan.id}
                  className={`bg-[#0c1322] border rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-5 transition-all ${
                    isGold
                      ? "border-amber-500/40 shadow-amber-500/10 ring-1 ring-amber-500/30"
                      : isSilver
                      ? "border-slate-500/40 shadow-slate-500/5"
                      : "border-amber-800/40"
                  }`}
                >
                  {/* Tier Card Header */}
                  <div className="space-y-2 pb-3 border-b border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isGold ? (
                          <Crown className="w-5 h-5 text-amber-400" />
                        ) : (
                          <Award className={`w-5 h-5 ${isSilver ? "text-slate-300" : "text-amber-600"}`} />
                        )}
                        <span
                          className={`font-black text-sm ${
                            isGold
                              ? "text-amber-400"
                              : isSilver
                              ? "text-slate-200"
                              : "text-amber-500"
                          }`}
                        >
                          {isAr ? plan.nameAr : plan.nameEn}
                        </span>
                      </div>

                      {/* Active Status Badge */}
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          plan.active
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {plan.active ? (isAr ? "نشطة" : "ACTIVE") : (isAr ? "معطلة" : "DISABLED")}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                      {isAr ? plan.descriptionAr : plan.descriptionEn}
                    </p>
                  </div>

                  {/* Editable Financial & Trading Parameters */}
                  <div className="space-y-3 text-xs font-sans">
                    <div className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                      {isAr ? "معايير التداول والرسوم:" : "Financial Parameters:"}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="block text-slate-400 text-[10px] font-mono mb-1">
                          {isAr ? "الحد الأدنى للإيداع ($)" : "Min Deposit ($)"}
                        </label>
                        <input
                          type="number"
                          step="10"
                          value={plan.minDeposit}
                          onChange={(e) =>
                            handleUpdatePlanField(plan.id, "minDeposit", parseFloat(e.target.value) || 0)
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] font-mono mb-1">
                          {isAr ? "الاشتراك الشهري ($)" : "Monthly Fee ($)"}
                        </label>
                        <input
                          type="number"
                          step="1"
                          value={plan.priceMonthly}
                          onChange={(e) =>
                            handleUpdatePlanField(plan.id, "priceMonthly", parseFloat(e.target.value) || 0)
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="block text-slate-400 text-[10px] font-mono mb-1">
                          {isAr ? "الفارق السعري الأدنى (Pips)" : "Raw Spread (Pips)"}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={plan.spreadFromPips}
                          onChange={(e) =>
                            handleUpdatePlanField(plan.id, "spreadFromPips", parseFloat(e.target.value) || 0)
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] font-mono mb-1">
                          {isAr ? "أقصى رافعة مالية (1:X)" : "Max Leverage (1:X)"}
                        </label>
                        <input
                          type="number"
                          step="50"
                          value={plan.maxLeverage}
                          onChange={(e) =>
                            handleUpdatePlanField(plan.id, "maxLeverage", parseInt(e.target.value) || 100)
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] font-mono mb-1">
                        {isAr ? "زمن التنفيذ المقدر (مللي ثانية ms)" : "Execution Latency (ms)"}
                      </label>
                      <input
                        type="number"
                        step="1"
                        value={plan.executionSpeedMs}
                        onChange={(e) =>
                          handleUpdatePlanField(plan.id, "executionSpeedMs", parseInt(e.target.value) || 10)
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Toggles Strip */}
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                        <span>{isAr ? "حساب إسلامي بدون فوائد (Swap-Free)" : "Sharia Swap-Free"}</span>
                        <input
                          type="checkbox"
                          checked={plan.swapFreeIslamic}
                          onChange={(e) => handleUpdatePlanField(plan.id, "swapFreeIslamic", e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                      </label>

                      <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                        <span>{isAr ? "مدير حساب شخصي مخصص" : "Dedicated VIP Manager"}</span>
                        <input
                          type="checkbox"
                          checked={plan.dedicatedManager}
                          onChange={(e) => handleUpdatePlanField(plan.id, "dedicatedManager", e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                      </label>

                      <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                        <span>{isAr ? "توصيات وتحليلات فنية يومية" : "Live Signals & Analytics"}</span>
                        <input
                          type="checkbox"
                          checked={plan.tradingSignals}
                          onChange={(e) => handleUpdatePlanField(plan.id, "tradingSignals", e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                      </label>

                      <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                        <span>{isAr ? "ربط برمجي FIX 4.4 / REST API" : "Algorithmic FIX/REST API"}</span>
                        <input
                          type="checkbox"
                          checked={plan.apiAccess}
                          onChange={(e) => handleUpdatePlanField(plan.id, "apiAccess", e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                      </label>

                      <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                        <span>{isAr ? "تمييز الباقة بأنها الأكثر طلباً" : "Mark as Recommended"}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(plan.recommended)}
                          onChange={(e) => handleUpdatePlanField(plan.id, "recommended", e.target.checked)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                      </label>
                    </div>
                  </div>

                  {/* DYNAMIC CUSTOM PERKS MANAGER (SPECIAL PROPERTIES) */}
                  <div className="pt-3 border-t border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isAr ? "الخصائص والمميزات الخاصة بالباقة:" : "Custom Perks & Features:"}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {plan.customPerks?.length || 0} {isAr ? "ميزة" : "Perks"}
                      </span>
                    </div>

                    {/* Active Perks List */}
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {plan.customPerks && plan.customPerks.length > 0 ? (
                        plan.customPerks.map((perk, pIdx) => (
                          <div
                            key={pIdx}
                            className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-300 hover:border-slate-700 transition-colors"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="truncate">{perk}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemovePerkFromTier(plan.id, pIdx)}
                              className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0 p-1"
                              title={isAr ? "حذف هذه الميزة" : "Delete perk"}
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-2 text-slate-500 text-[10px] font-mono">
                          {isAr ? "لا توجد مميزات مخصصة مضافة حالياً" : "No custom perks added yet"}
                        </div>
                      )}
                    </div>

                    {/* Add New Custom Perk Input */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newPerkInputs[plan.id] || ""}
                        onChange={(e) =>
                          setNewPerkInputs((prev) => ({ ...prev, [plan.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddPerkToTier(plan.id);
                          }
                        }}
                        placeholder={
                          isAr
                            ? "أضف ميزة جديدة خاصة بالباقة..."
                            : "Add special custom perk..."
                        }
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-sans"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddPerkToTier(plan.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0"
                      >
                        + {isAr ? "إضافة" : "Add"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Client Tier Management Table */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-400" />
                  <span>{isAr ? "توزيع باقات الاشتراكات على المتداولين" : "Traders Subscription Allocation"}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr
                    ? "يمكنك ترقية أو تغيير باقة أي متداول فوراً من خلال القائمة المنسدلة"
                    : "Instantly upgrade or assign subscription tiers to any registered investor"}
                </p>
              </div>

              <div className="text-xs font-mono text-slate-400">
                <span>{users.length} {isAr ? "متداول مسجل" : "Registered Accounts"}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                    <th className="pb-3">{isAr ? "المتداول" : "Trader"}</th>
                    <th className="pb-3">{isAr ? "الرصيد المتاح" : "Balance"}</th>
                    <th className="pb-3">{isAr ? "حالة التوثيق" : "KYC"}</th>
                    <th className="pb-3">{isAr ? "الباقة الحالية" : "Current Plan"}</th>
                    <th className="pb-3 text-right">{isAr ? "تغيير الباقة بواسطة المدير" : "Assign Tier"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {users.map((u) => {
                    const currentPlanId = u.subscriptionTier || "bronze";
                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 font-sans">
                          <div className="text-white font-bold">{u.name}</div>
                          <div className="text-slate-400 text-[11px] font-mono">{u.email}</div>
                        </td>

                        <td className="py-3 font-bold text-amber-400 tabular-nums">
                          ${u.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>

                        <td className="py-3">
                          <span
                            className={`font-semibold ${
                              u.kycStatus === "verified" ? "text-emerald-400" : "text-amber-400"
                            }`}
                          >
                            {u.kycStatus.toUpperCase()}
                          </span>
                        </td>

                        <td className="py-3">
                          <span
                            className={`font-bold font-sans ${
                              currentPlanId === "gold"
                                ? "text-amber-400"
                                : currentPlanId === "silver"
                                ? "text-slate-200"
                                : "text-amber-600"
                            }`}
                          >
                            {currentPlanId === "gold"
                              ? isAr
                                ? "الاشتراك الذهبي VIP"
                                : "Gold VIP"
                              : currentPlanId === "silver"
                              ? isAr
                                ? "الاشتراك الفضي"
                                : "Silver Tier"
                              : isAr
                              ? "الاشتراك البرونزي"
                              : "Bronze Tier"}
                          </span>
                        </td>

                        <td className="py-3 text-right">
                          <select
                            value={currentPlanId}
                            onChange={(e) => handleUserTierChange(u.id, e.target.value as SubscriptionTierId)}
                            className={`bg-slate-900 border rounded-lg px-2.5 py-1 text-xs font-bold focus:outline-none cursor-pointer font-sans transition-colors ${
                              currentPlanId === "gold"
                                ? "text-amber-400 border-amber-500/50 bg-amber-500/10"
                                : currentPlanId === "silver"
                                ? "text-slate-200 border-slate-400/50 bg-slate-400/10"
                                : "text-amber-600 border-amber-700/50 bg-amber-700/10"
                            }`}
                          >
                            <option value="bronze">{isAr ? "الاشتراك البرونزي" : "Bronze"}</option>
                            <option value="silver">{isAr ? "الاشتراك الفضي" : "Silver"}</option>
                            <option value="gold">{isAr ? "الاشتراك الذهبي VIP" : "Gold VIP"}</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {activeTab === "kyc" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">{isAr ? "بوابة الامتثال ومكافحة غسيل الأموال (KYC & Compliance)" : "KYC Verification & Regulatory Compliance"}</h2>
              <p className="text-xs text-slate-400">{isAr ? "توثيق هويات المستثمرين، تحديد مستويات السحب، ومراجعة سجلات الامتثال" : "Verify investor credentials, set account tiers, and enforce compliance guidelines"}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3">{isAr ? "المتداول" : "Trader"}</th>
                  <th className="pb-3">{isAr ? "الدولة والهاتف" : "Country & Contact"}</th>
                  <th className="pb-3">{isAr ? "المستوى الحالي" : "Tier"}</th>
                  <th className="pb-3">{isAr ? "حالة التحقق" : "Verification Status"}</th>
                  <th className="pb-3">{isAr ? "ملاحظات الامتثال" : "Compliance Notes"}</th>
                  <th className="pb-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="py-3 font-sans">
                      <div className="text-white font-semibold">{u.name}</div>
                      <div className="text-slate-400 text-[11px] font-mono">{u.email}</div>
                    </td>

                    <td className="py-3 font-sans text-slate-300">
                      <div>{u.country || "International"}</div>
                      <div className="text-slate-400 text-[11px] font-mono">{u.phone || "Verified Session"}</div>
                    </td>

                    <td className="py-3 font-bold text-sky-400">
                      {u.kycTier ? u.kycTier.replace("TIER_", "") : "TIER_1"}
                    </td>

                    <td className="py-3">
                      <span
                        className={`font-semibold ${
                          u.kycStatus === "verified"
                            ? "text-emerald-400"
                            : u.kycStatus === "pending"
                            ? "text-amber-400"
                            : "text-rose-400"
                        }`}
                      >
                        {u.kycStatus.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3 text-slate-400 text-[11px] max-w-xs truncate font-sans">
                      {u.kycNotes || "-"}
                    </td>

                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedUserForKyc(u);
                          setKycStatusInput(u.kycStatus);
                          setKycTierInput(u.kycTier || "TIER_1_STANDARD");
                          setKycNotesInput(u.kycNotes || "");
                        }}
                        className="px-2.5 py-1 text-[11px] rounded bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 border border-sky-500/30 transition-colors cursor-pointer"
                      >
                        {isAr ? "مراجعة KYC" : "Review KYC"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 4: MARKETS & LIQUIDITY MANAGEMENT --- */}
      {activeTab === "markets" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">{isAr ? "إدارة أزواج العملات والسيولة والفوارق السعرية" : "Market Pairs, Spreads & Feeds"}</h2>
              <p className="text-xs text-slate-400">{isAr ? "التحكم في أسعار الأزواج، الفارق السعري (Pips)، الرافعة القصوى، وتعليق التداول" : "Configure live raw spreads, leverage ceilings, and active trading status"}</p>
            </div>

            <button
              onClick={() => setShowAddPairModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:opacity-95 shadow-md cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAr ? "إدراج زوج جديد" : "Add Instrument"}</span>
            </button>
          </div>

          {/* Liquidity Provider Bridge Integration Field in Markets Tab */}
          <div className="bg-[#080d1a] border border-emerald-500/30 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white font-sans">
                    {isAr ? "حقل الربط بمزود السيولة (Saxobank LP Bridge)" : "Saxobank Liquidity Provider (LP) Bridge"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>Active</span>
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-0.5 flex items-center gap-2 flex-wrap">
                  <span className="text-white font-mono font-bold">Saxobank</span>
                  <span>·</span>
                  <span className="text-cyan-400 font-mono text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-cyan-500/20">
                    Gate Way API: https://gateway.saxobank.com/sim/openapi
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-[#050811] border border-amber-500/40 rounded-lg px-3 py-1.5">
                <span className="text-[11px] text-slate-400 font-sans">
                  {isAr ? "مقدار مزود السيولة:" : "LP Amount:"}
                </span>
                <input
                  type="text"
                  value="1.500"
                  readOnly
                  disabled
                  title={
                    isAr
                      ? "مقدار مزود السيولة محدد ومثبت على 1.500 ولا يستطيع أحد التحكم به أو تعديله."
                      : "Strictly fixed at 1.500 and cannot be edited."
                  }
                  className="w-16 bg-transparent text-amber-300 font-mono font-black text-sm text-center cursor-not-allowed select-none focus:outline-none"
                />
                <span className="text-[10px] text-amber-400/80 font-mono">FIXED</span>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs font-mono font-semibold">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "ثابتة مقفلة" : "Locked"}</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3">{isAr ? "الأصل / الرمز" : "Symbol"}</th>
                  <th className="pb-3">{isAr ? "الفئة" : "Type"}</th>
                  <th className="pb-3">{isAr ? "السعر اللحظي" : "Market Price"}</th>
                  <th className="pb-3">{isAr ? "الفارق السعري" : "Spread"}</th>
                  <th className="pb-3">{isAr ? "أقصى رافعة" : "Max Leverage"}</th>
                  <th className="pb-3">{isAr ? "حجم التداول" : "24h Vol"}</th>
                  <th className="pb-3">{isAr ? "حالة التداول" : "Trading State"}</th>
                  <th className="pb-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {marketInstruments.map((m) => (
                  <tr key={m.symbol} className="hover:bg-slate-800/40">
                    <td className="py-3 font-bold text-white">
                      <div>{m.symbol}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{m.name}</div>
                    </td>

                    <td className="py-3 uppercase text-slate-300">{m.type}</td>

                    <td className="py-3 font-bold text-white tabular-nums">
                      ${m.price >= 100 ? m.price.toFixed(2) : m.price.toFixed(4)}
                    </td>

                    <td className="py-3 font-bold text-sky-400 tabular-nums">
                      {m.spreadPips} Pips
                    </td>

                    <td className="py-3 text-slate-300 tabular-nums">{m.maxLeverage}x</td>
                    <td className="py-3 text-slate-400 tabular-nums">{m.volume24h}</td>

                    <td className="py-3">
                      <span className={m.tradingEnabled ? "text-emerald-400 font-semibold" : "text-rose-400 font-semibold"}>
                        {m.tradingEnabled ? (isAr ? "مفعل" : "ACTIVE") : (isAr ? "معطل" : "HALTED")}
                      </span>
                    </td>

                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          sqlDb.toggleMarketInstrument(m.symbol);
                          refreshAll();
                        }}
                        className={`px-2.5 py-1 text-[11px] rounded transition-colors cursor-pointer ${
                          m.tradingEnabled
                            ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                            : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                        }`}
                      >
                        {m.tradingEnabled ? (isAr ? "إيقاف التداول" : "Halt") : (isAr ? "تفعيل" : "Resume")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 5: RISK & EXPOSURE MONITOR --- */}
      {activeTab === "risk" && (
        <div className="space-y-6">
          {/* Risk KPI Panels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="text-xs text-slate-400">{isAr ? "التعرض الصافي (Net Long / Short)" : "Net Open Exposure"}</div>
              <div className="text-2xl font-black text-white font-mono tabular-nums mt-1">
                ${Math.abs(riskSummary.netExposure).toLocaleString()}
                <span className="text-xs text-slate-400 font-sans ml-2">
                  {riskSummary.netExposure >= 0 ? "NET LONG" : "NET SHORT"}
                </span>
              </div>
              <div className="mt-3 flex justify-between text-xs text-slate-400 font-mono">
                <span>Longs: ${(riskSummary.totalLongVolume / 1000).toFixed(0)}k</span>
                <span>Shorts: ${(riskSummary.totalShortVolume / 1000).toFixed(0)}k</span>
              </div>
            </div>

            <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="text-xs text-slate-400">{isAr ? "أرباح/خسائر الوساطة (B-Book PnL)" : "Broker Dealing Desk PnL"}</div>
              <div
                className={`text-2xl font-black font-mono tabular-nums mt-1 ${
                  riskSummary.brokerBookPnL >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {riskSummary.brokerBookPnL >= 0 ? "+" : ""}${riskSummary.brokerBookPnL.toFixed(2)}
              </div>
              <div className="mt-3 text-xs text-slate-400">
                {isAr ? "التحوط المؤسسي متوازن عبر مزودي السيولة Prime" : "Institutional hedging synchronized with Tier-1 LPs"}
              </div>
            </div>

            <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="text-xs text-slate-400">{isAr ? "حسابات تحت ضغط الهامش (< 120%)" : "Margin Call Watchlist"}</div>
              <div className="text-2xl font-black text-amber-400 font-mono tabular-nums mt-1">
                {riskSummary.atRiskAccounts.length} {isAr ? "حساب" : "Accounts"}
              </div>
              <div className="mt-3 text-xs text-slate-400">
                {isAr ? "نسبة التصفية التلقائية الحالية: 20%" : `Auto-Liquidation Level: ${settings.autoLiquidationLevel}%`}
              </div>
            </div>
          </div>

          {/* Active Live Trades Supervision Table with Force Liquidation */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-white">{isAr ? "مراقبة الصفقات المفتوحة اللحظية وإمكانية الإغلاق الإجباري" : "Live Positions & Forced Liquidation Engine"}</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                    <th className="pb-3">Trade ID</th>
                    <th className="pb-3">{isAr ? "المتداول" : "Trader Email"}</th>
                    <th className="pb-3">{isAr ? "الأصل" : "Symbol"}</th>
                    <th className="pb-3">{isAr ? "النوع" : "Side"}</th>
                    <th className="pb-3">{isAr ? "اللوت" : "Lots"}</th>
                    <th className="pb-3">{isAr ? "سعر الدخول" : "Entry"}</th>
                    <th className="pb-3">{isAr ? "السعر اللحظي" : "Current"}</th>
                    <th className="pb-3">{isAr ? "الهامش" : "Margin"}</th>
                    <th className="pb-3">{isAr ? "الربح/الخسارة" : "PnL"}</th>
                    <th className="pb-3 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {trades.filter((t) => t.status === "OPEN").length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-500">
                        {isAr ? "لا توجد صفقات مفتوحة حالياً في السوق" : "No open trades in matching engine"}
                      </td>
                    </tr>
                  ) : (
                    trades
                      .filter((t) => t.status === "OPEN")
                      .map((trd) => {
                        const isProfit = trd.pnl >= 0;
                        return (
                          <tr key={trd.id} className="hover:bg-slate-800/40">
                            <td className="py-3 text-slate-400">{trd.id}</td>
                            <td className="py-3 text-slate-200">{trd.userEmail}</td>
                            <td className="py-3 font-bold text-white">{trd.symbol}</td>
                            <td className="py-3">
                              <span className={trd.type === "BUY" ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                                {trd.type}
                              </span>
                            </td>
                            <td className="py-3 tabular-nums">{trd.lots}</td>
                            <td className="py-3 tabular-nums">${trd.entryPrice}</td>
                            <td className="py-3 tabular-nums">${trd.currentPrice}</td>
                            <td className="py-3 tabular-nums">${trd.margin}</td>
                            <td className="py-3">
                              <span className={`font-bold tabular-nums ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
                                {isProfit ? "+" : ""}${trd.pnl.toFixed(2)}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => {
                                  if (window.confirm(isAr ? `تأكيد إغلاق الصفقة إجبارياً ${trd.id}؟` : `Confirm forced liquidation of trade ${trd.id}?`)) {
                                    sqlDb.forceLiquidatePosition(trd.id, "Admin Intervention Risk Close");
                                    refreshAll();
                                    showNotification(isAr ? "تم إغلاق الصفقة إجبارياً وتحديث رصيد العميل" : "Position liquidated and settled to ledger");
                                  }
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30 transition-colors cursor-pointer"
                              >
                                {isAr ? "تصفية إجبارية" : "Liquidate"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB: SERVER INFRASTRUCTURE & CRM MANAGEMENT --- */}
      {activeTab === "servers" && (
        <div className="space-y-6">
          {/* Diagnostics Flash Toast */}
          {diagnosticsToast && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{diagnosticsToast}</span>
              </div>
              <button
                onClick={() => setDiagnosticsToast(null)}
                className="text-emerald-400 hover:text-white cursor-pointer text-xs"
              >
                ✕
              </button>
            </div>
          )}

          {/* 1. Fleet Executive KPI Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#0c1322] border border-slate-800 rounded-xl p-4 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">
                  {isAr ? "جاهزية أسطول الخوادم (SLA)" : "Fleet Status & SLA"}
                </span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <div className="text-2xl font-black text-white font-mono tabular-nums mt-1 flex items-baseline gap-2">
                <span>
                  {serverNodes.filter((s) => s.status === "ONLINE").length}/{serverNodes.length}
                </span>
                <span className="text-xs font-bold text-emerald-400 font-sans">
                  {isAr ? "متصل (100% جاهزية)" : "100% Online"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                <Globe className="w-3 h-3 text-amber-400 shrink-0" />
                <span>LD4 · FR2 · NY4 · DX1</span>
              </div>
            </div>

            <div className="bg-[#0c1322] border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">
                  {isAr ? "متوسط زمن الاستجابة العالمي" : "Global Fleet Latency"}
                </span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono tabular-nums mt-1">
                {(
                  serverNodes.reduce((acc, s) => acc + s.networkLatencyMs, 0) / (serverNodes.length || 1)
                ).toFixed(2)}{" "}
                <span className="text-xs text-slate-400 font-sans">ms</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {isAr ? "توصيل PTP مباشر فائق السرعة" : "Sub-millisecond Direct Cross-Connect"}
              </div>
            </div>

            <div className="bg-[#0c1322] border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">
                  {isAr ? "النطاق الترددي التراكمي" : "Aggregate Throughput"}
                </span>
                <Cpu className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-black text-sky-400 font-mono tabular-nums mt-1">
                {serverNodes.reduce((acc, s) => acc + s.bandwidthGbps, 0).toFixed(1)}{" "}
                <span className="text-xs text-slate-400 font-sans">Gbps</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {isAr ? "قنوات ألياف بصرية مخصصة" : "Dedicated Optical Dark Fibers"}
              </div>
            </div>

            <div className="bg-[#0c1322] border border-slate-800 rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">
                  {isAr ? "جلسات التداول النشطة" : "Active Sessions (FIX/WS)"}
                </span>
                <Radio className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-indigo-400 font-mono tabular-nums mt-1">
                {serverNodes.reduce((acc, s) => acc + s.activeConnections, 0).toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {isAr ? "صفر تأخير في مخازن المقابس" : "Zero socket queue drops"}
              </div>
            </div>
          </div>

          {/* 2. Control Toolbar & Sub-Tab Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0c1322] border border-slate-800 p-3 rounded-xl shadow-lg">
            <div className="flex items-center gap-1.5 p-1 bg-slate-900/80 rounded-lg border border-slate-800 text-xs font-semibold">
              <button
                onClick={() => setActiveServerSubTab("cluster")}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeServerSubTab === "cluster"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "شبكة الخوادم والعُقد" : "Server Cluster Nodes"}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                  {serverNodes.length}
                </span>
              </button>

              <button
                onClick={() => setActiveServerSubTab("logs")}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeServerSubTab === "logs"
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                <span>{isAr ? "سجلات النظام الحية" : "System Logs Console"}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                  {systemLogs.length}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <button
                onClick={handleFleetPingAll}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer flex items-center gap-1.5"
                title={isAr ? "فحص استجابة كافة الخوادم في الأسطول" : "Ping all server fleet nodes"}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? "فحص أجهزة الأسطول" : "Fleet Ping All"}</span>
              </button>

              <button
                onClick={handleExportLogs}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>{isAr ? "تصدير السجلات (.log)" : "Export Logs (.log)"}</span>
              </button>

              <button
                onClick={() => setShowInjectLogModal(true)}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-bold transition-all cursor-pointer shadow-md shadow-amber-500/10 flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{isAr ? "تسجيل حدث يدوي" : "Inject Log Event"}</span>
              </button>
            </div>
          </div>

          {/* 3. SUB-TAB 1: SERVER CLUSTER NODES GRID */}
          {activeServerSubTab === "cluster" && (
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder={
                    isAr
                      ? "بحث سريع بالاسم، الدور الوظيفي، أو مركز البيانات (Equinix LD4 / FR2 / NY4)..."
                      : "Search server by name, role, IP address, or datacenter..."
                  }
                  value={serverSearch}
                  onChange={(e) => setServerSearch(e.target.value)}
                  className="w-full bg-[#0c1322] border border-slate-800 text-white rounded-xl pr-10 pl-4 py-2.5 text-xs focus:outline-none focus:border-amber-400 placeholder:text-slate-500 transition-colors font-sans"
                />
              </div>

              {/* Grid of Server Nodes */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredServerNodes.map((server) => {
                  const isOnline = server.status === "ONLINE";
                  const isRebootingNow = server.status === "REBOOTING";

                  // Role-specific icon
                  const getRoleIcon = () => {
                    if (server.role.includes("Matching")) return <Cpu className="w-5 h-5 text-amber-400" />;
                    if (server.role.includes("FIX")) return <Radio className="w-5 h-5 text-sky-400" />;
                    if (server.role.includes("WebSocket")) return <Wifi className="w-5 h-5 text-indigo-400" />;
                    if (server.role.includes("Liquidity")) return <Globe className="w-5 h-5 text-emerald-400" />;
                    if (server.role.includes("Database")) return <Database className="w-5 h-5 text-cyan-400" />;
                    return <ShieldAlert className="w-5 h-5 text-rose-400" />;
                  };

                  return (
                    <div
                      key={server.id}
                      className="bg-[#0c1322] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
                    >
                      {/* Ambient Accent Light */}
                      <div
                        className={`absolute top-0 right-0 left-0 h-1 ${
                          isOnline
                            ? "bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500"
                            : isRebootingNow
                            ? "bg-amber-400 animate-pulse"
                            : "bg-rose-500"
                        }`}
                      />

                      {/* Header */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                              {getRoleIcon()}
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-white font-mono tracking-tight flex items-center gap-1.5">
                                <span>{server.name}</span>
                              </h3>
                              <p className="text-[11px] text-slate-400 font-sans">{server.role}</p>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <div className="shrink-0">
                            {isOnline && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>ONLINE</span>
                              </span>
                            )}
                            {isRebootingNow && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                <RotateCw className="w-3 h-3 text-amber-400 animate-spin" />
                                <span>REBOOTING</span>
                              </span>
                            )}
                            {server.status === "DEGRADED" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                <AlertTriangle className="w-3 h-3" />
                                <span>DEGRADED</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Location, IP, Version Metadata */}
                        <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1 text-xs font-mono">
                          <div className="flex items-center justify-between text-slate-400 text-[11px]">
                            <span className="text-slate-500">{isAr ? "مركز البيانات:" : "Datacenter:"}</span>
                            <span className="text-slate-300 text-right font-sans">{server.datacenter}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-400 text-[11px]">
                            <span className="text-slate-500">{isAr ? "عنوان IP والنظام:" : "IP / Kernel:"}</span>
                            <span className="text-slate-300">
                              {server.ipAddress} · <span className="text-slate-400">{server.version}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Hardware Resource Utilization Progress Bars */}
                      <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90 space-y-2.5">
                        {/* CPU */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Cpu className="w-3 h-3 text-slate-400" />
                              <span>{isAr ? "معالج CPU" : "CPU Load"}</span>
                            </span>
                            <span
                              className={`font-mono font-bold tabular-nums ${
                                server.cpuUsage > 80
                                  ? "text-rose-400"
                                  : server.cpuUsage > 60
                                  ? "text-amber-400"
                                  : "text-emerald-400"
                              }`}
                            >
                              {server.cpuUsage}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                server.cpuUsage > 80
                                  ? "bg-rose-500"
                                  : server.cpuUsage > 60
                                  ? "bg-amber-400"
                                  : "bg-emerald-400"
                              }`}
                              style={{ width: `${Math.min(server.cpuUsage, 100)}%` }}
                            />
                          </div>
                        </div>

                        {/* Memory */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Layers className="w-3 h-3 text-slate-400" />
                              <span>{isAr ? "الذاكرة RAM" : "Memory"}</span>
                            </span>
                            <span className="font-mono text-sky-400 font-bold tabular-nums">
                              {server.memoryUsage}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(server.memoryUsage, 100)}%` }}
                            />
                          </div>
                        </div>

                        {/* NVMe Disk */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-slate-400 flex items-center gap-1">
                              <HardDrive className="w-3 h-3 text-slate-400" />
                              <span>{isAr ? "مصفوفة NVMe" : "NVMe SSD"}</span>
                            </span>
                            <span className="font-mono text-indigo-400 font-bold tabular-nums">
                              {server.diskUsage}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(server.diskUsage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Operational Telemetry Metrics (4 items) */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                        <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 text-[10px]">{isAr ? "زمن الاستجابة" : "Latency"}</div>
                          <div className="text-white font-bold mt-0.5 text-xs text-emerald-400 tabular-nums">
                            {server.networkLatencyMs} ms
                          </div>
                        </div>

                        <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 text-[10px]">{isAr ? "النطاق الترددي" : "Bandwidth"}</div>
                          <div className="text-white font-bold mt-0.5 text-xs text-sky-400 tabular-nums">
                            {server.bandwidthGbps} Gbps
                          </div>
                        </div>

                        <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 text-[10px]">{isAr ? "وقت التشغيل" : "Uptime"}</div>
                          <div className="text-slate-300 font-bold mt-0.5 text-xs tabular-nums">
                            {server.uptimeHours}h ({Math.floor(server.uptimeHours / 24)}d)
                          </div>
                        </div>

                        <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 text-[10px]">{isAr ? "جلسات نشطة" : "Sessions"}</div>
                          <div className="text-amber-400 font-bold mt-0.5 text-xs tabular-nums">
                            {server.activeConnections} FIX/WS
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons Footer */}
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          onClick={() => handleOpenRebootModal(server)}
                          disabled={isRebootingNow}
                          className="flex-1 py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <RotateCw className={`w-3.5 h-3.5 ${isRebootingNow ? "animate-spin" : ""}`} />
                          <span>{isAr ? "إعادة تشغيل" : "Reboot Node"}</span>
                        </button>

                        <button
                          onClick={() => handlePingDiagnostic(server)}
                          className="py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                          title={isAr ? "فحص تشخيص فوري للخادم" : "Trigger diagnostic ping"}
                        >
                          <Activity className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{isAr ? "فحص" : "Ping"}</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveServerSubTab("logs");
                            setLogFilterServer(server.id);
                          }}
                          className="py-2 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                          title={isAr ? "عرض سجلات هذا الخادم في الطرفية" : "Inspect logs for this server"}
                        >
                          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{isAr ? "السجلات" : "Logs"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SUB-TAB 2: INTERACTIVE SYSTEM LOGS CONSOLE */}
          {activeServerSubTab === "logs" && (
            <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
              {/* Header & Controls Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-indigo-400" />
                    <span>{isAr ? "طرفية سجلات النظام الحية (System Logs Console)" : "Real-Time System Logs Console"}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isAr
                      ? "مراقبة مستمرة لأحداث محرك المطابقة، بروتوكول FIX، تدفقات الأسعار وإشارات الأمان"
                      : "Live logging stream from matching cores, FIX protocol gateways, WebSocket price streams & risk guards"}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <button
                    onClick={handleClearLogs}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "تفريغ السجلات" : "Clear Logs"}</span>
                  </button>

                  <button
                    onClick={() => setAutoScrollLogs(!autoScrollLogs)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      autoScrollLogs
                        ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                        : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{isAr ? "التمرير التلقائي" : "Auto-Scroll"}</span>
                  </button>

                  <button
                    onClick={handleExportLogs}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-sky-400" />
                    <span>{isAr ? "تصدير (.log)" : "Export (.log)"}</span>
                  </button>
                </div>
              </div>

              {/* Filtering Controls Strip */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                {/* Severity Level Filter Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {(["ALL", "CRITICAL", "ERROR", "WARN", "INFO", "DEBUG"] as const).map((level) => {
                    const count =
                      level === "ALL"
                        ? systemLogs.length
                        : systemLogs.filter((l) => l.level === level).length;
                    return (
                      <button
                        key={level}
                        onClick={() => setLogFilterLevel(level)}
                        className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                          logFilterLevel === level
                            ? level === "CRITICAL"
                              ? "bg-red-500/20 text-red-300 border border-red-500/40"
                              : level === "ERROR"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : level === "WARN"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                              : level === "INFO"
                              ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                              : level === "DEBUG"
                              ? "bg-slate-800 text-slate-200 border border-slate-600"
                              : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                            : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                        }`}
                      >
                        <span>{level}</span>
                        <span className="text-[10px] opacity-80 tabular-nums">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Server Selector and Search Query */}
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={logFilterServer}
                    onChange={(e) => setLogFilterServer(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-400 font-mono"
                  >
                    <option value="ALL">{isAr ? "كافة خوادم الأسطول" : "All Fleet Servers"}</option>
                    {serverNodes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder={isAr ? "تصفية بالكلمة..." : "Filter text..."}
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-white rounded-lg pr-8 pl-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 placeholder:text-slate-500 font-mono w-44 sm:w-56"
                    />
                  </div>
                </div>
              </div>

              {/* Terminal Screen Console */}
              <div className="bg-[#050811] border border-slate-800 rounded-xl overflow-hidden font-mono shadow-2xl">
                {/* Terminal Window Header Bar */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-[11px]">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                    </div>
                    <span className="text-slate-400 font-bold ml-2">
                      fastfx-syslogd: unix:///run/fastfx/syslog.sock
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-[10px]">
                    <span>BUFFER: {filteredSystemLogs.length} entries</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>LIVE</span>
                    </span>
                  </div>
                </div>

                {/* Console Log Lines Output */}
                <div className="p-3 sm:p-4 max-h-[500px] overflow-y-auto space-y-1.5 text-xs text-slate-300 leading-relaxed font-mono">
                  {filteredSystemLogs.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 space-y-2">
                      <Terminal className="w-8 h-8 mx-auto opacity-40 text-slate-400" />
                      <p>{isAr ? "لا توجد سجلات تطابق معايير التصفية المحددة." : "No logs match the current filter criteria."}</p>
                    </div>
                  ) : (
                    filteredSystemLogs.map((log) => {
                      const getLevelBadge = () => {
                        switch (log.level) {
                          case "CRITICAL":
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800/80">
                                CRITICAL
                              </span>
                            );
                          case "ERROR":
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800/80">
                                ERROR
                              </span>
                            );
                          case "WARN":
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800/80">
                                WARN
                              </span>
                            );
                          case "INFO":
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-800/80">
                                INFO
                              </span>
                            );
                          case "DEBUG":
                          default:
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                                DEBUG
                              </span>
                            );
                        }
                      };

                      return (
                        <div
                          key={log.id}
                          className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2.5 py-1 px-2 rounded hover:bg-slate-900/50 transition-colors border border-transparent hover:border-slate-800/50 text-[11px]"
                        >
                          {/* Timestamp */}
                          <span className="text-slate-500 shrink-0 select-none">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>

                          {/* Level */}
                          <div className="shrink-0">{getLevelBadge()}</div>

                          {/* Server ID */}
                          <span className="text-amber-400/90 shrink-0 font-bold">
                            [{log.serverName}]
                          </span>

                          {/* Component */}
                          <span className="text-indigo-400 shrink-0">
                            [{log.component}]
                          </span>

                          {/* Message */}
                          <span className="text-slate-200 flex-1 break-words">
                            {log.message}
                          </span>

                          {/* Metadata */}
                          {log.metadata && (
                            <span className="text-slate-500 text-[10px] shrink-0 font-mono bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-800">
                              {log.metadata}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- TAB 6: INTERACTIVE SQL TERMINAL --- */}
      {activeTab === "sql" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">{t.sqlTerminalTitle}</h2>
            <p className="text-xs text-slate-400">{isAr ? "تنفيذ استعلامات SQL حية مباشرة (SELECT, INSERT, UPDATE, DELETE) على قاعدة البيانات العلاقية" : "Execute raw SQL statements against relational state with execution profiling"}</p>
          </div>

          {/* Quick Query Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">{t.recentQueriesPreset}</span>
            {[
              "SELECT * FROM users ORDER BY balance DESC;",
              "SELECT * FROM trades WHERE status = 'OPEN';",
              "SELECT * FROM fund_requests WHERE status = 'PENDING';",
              "SELECT * FROM market_instruments WHERE trading_enabled = true;",
              "SELECT * FROM audit_logs LIMIT 10;"
            ].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  setSqlQuery(preset);
                  handleRunSql(preset);
                }}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-sky-400 transition-colors cursor-pointer text-[11px]"
              >
                {preset.split("WHERE")[0].split("ORDER")[0]}...
              </button>
            ))}
          </div>

          {/* SQL Input Area */}
          <div className="space-y-2">
            <div className="relative">
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={4}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl p-3 text-xs sm:text-sm font-mono text-emerald-300 focus:outline-none focus:border-sky-400"
                placeholder={t.sqlQueryPlaceholder}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => handleRunSql()}
                disabled={isExecutingSql}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white transition-all cursor-pointer shadow-md"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isExecutingSql ? "Executing SQL..." : t.runSqlBtn}</span>
              </button>

              {sqlResult && (
                <div className="text-xs font-mono text-slate-400">
                  Executed in <span className="text-sky-400 font-bold tabular-nums">{sqlResult.executionTimeMs}ms</span> ·{" "}
                  <span className="text-emerald-400 font-bold tabular-nums">{sqlResult.rowCount} rows</span>
                </div>
              )}
            </div>
          </div>

          {/* SQL Output Results Table */}
          {sqlResult && (
            <div className="border border-slate-800 rounded-xl overflow-hidden bg-[#070b14]">
              {sqlResult.error ? (
                <div className="p-4 text-xs font-mono text-rose-400 bg-rose-500/10 border-b border-rose-500/30">
                  Error: {sqlResult.error}
                </div>
              ) : (
                <div className="overflow-x-auto max-h-96 no-scrollbar">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-900 sticky top-0 border-b border-slate-800">
                      <tr>
                        {sqlResult.columns.map((col, idx) => (
                          <th key={idx} className="p-3 text-slate-300 font-bold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {sqlResult.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-800/40">
                          {row.map((val, cIdx) => (
                            <td key={cIdx} className="p-3 text-slate-200">
                              {val === null ? <span className="text-slate-600">NULL</span> : String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- TAB 7: SECURITY AUDIT & BROADCASTS --- */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          {/* Platform Broadcasts Manager */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">{isAr ? "مركز الإشعارات والبث المالي العام" : "Platform Broadcasts & Announcements"}</h2>
                <p className="text-xs text-slate-400">{isAr ? "بث تنبيهات الصيانة أو سرعة الاستجابة أو تحديثات السيولة لجميع المتداولين" : "Publish real-time system alerts and maintenance announcements"}</p>
              </div>

              <button
                onClick={() => setShowBroadcastModal(true)}
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:opacity-95 shadow-md cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isAr ? "إنشاء إشعار جديد" : "Create Broadcast"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {broadcasts.map((b) => (
                <div key={b.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white font-sans text-sm">{b.title}</span>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                        b.severity === "urgent"
                          ? "bg-rose-500/15 text-rose-400"
                          : b.severity === "warning"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-sky-500/15 text-sky-400"
                      }`}
                    >
                      {b.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">{b.message}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-500">
                    <span>{new Date(b.createdAt).toLocaleString()}</span>
                    <button
                      onClick={() => {
                        sqlDb.deleteBroadcast(b.id);
                        refreshAll();
                      }}
                      className="text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      {isAr ? "حذف" : "Remove"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immutable Audit Logs Table */}
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">{isAr ? "سجل التدقيق الأمني المحمي (Relational Audit Trail)" : "Audited SQL Security Trail"}</h2>
                <p className="text-xs text-slate-400">{isAr ? "سجل غير قابل للتعديل يوثق جميع العمليات الإدارية، حركات الأموال، والتحوط" : "Immutable ledger recording all administrative, financial, and compliance events"}</p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-white rounded-lg px-3 py-1.5 focus:outline-none font-mono"
                >
                  <option value="ALL">{isAr ? "جميع الأحداث" : "All Events"}</option>
                  <option value="BALANCE_ADJUST">BALANCE_ADJUST</option>
                  <option value="KYC_UPDATE">KYC_UPDATE</option>
                  <option value="FUND_REQUEST">FUND_REQUEST</option>
                  <option value="ORDER_">ORDERS</option>
                  <option value="MARKET_">MARKETS</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto max-h-96 no-scrollbar">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 sticky top-0 border-b border-slate-800">
                  <tr className="text-slate-400 text-[11px]">
                    <th className="p-3">Log ID</th>
                    <th className="p-3">{isAr ? "المسؤول / الحساب" : "Actor"}</th>
                    <th className="p-3">{isAr ? "الحدث" : "Action"}</th>
                    <th className="p-3">{isAr ? "التفاصيل" : "Details"}</th>
                    <th className="p-3 text-right">{isAr ? "التوقيت" : "Timestamp"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40">
                      <td className="p-3 text-slate-400">{log.id}</td>
                      <td className="p-3 text-sky-400 font-semibold">{log.actorEmail}</td>
                      <td className="p-3 font-bold text-white">{log.action}</td>
                      <td className="p-3 text-slate-300 font-sans max-w-md truncate">{log.details}</td>
                      <td className="p-3 text-right text-slate-400 text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 8: SUBSCRIBERS (GRAND PRIX LEADS) --- */}
      {activeTab === "subscribers" && (
        <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">{t.tabSubscribers}</h2>
              <p className="text-xs text-slate-400">{isAr ? "قائمة المستثمرين المسجلين في العد التنازلي لإطلاق سباق التداول" : "Waitlist leads and VIP accounts registered from the 15-day countdown"}</p>
            </div>

            <div className="relative max-w-xs w-full">
              <input
                type="text"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder={isAr ? "ابحث بالبريد الإلكتروني..." : "Search email..."}
                className="w-full bg-slate-900 border border-slate-700 text-xs text-white rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-sky-400 font-mono"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="pb-3">ID</th>
                  <th className="pb-3">{isAr ? "البريد الإلكتروني" : "Email Address"}</th>
                  <th className="pb-3">{isAr ? "المصدر" : "Source"}</th>
                  <th className="pb-3">{isAr ? "الحالة" : "Status"}</th>
                  <th className="pb-3 text-right">{isAr ? "تاريخ التسجيل" : "Registered At"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSubscribers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="py-3 text-slate-400">{s.id}</td>
                    <td className="py-3 font-bold text-white">{s.email}</td>
                    <td className="py-3 text-slate-300 font-sans">{s.source}</td>
                    <td className="py-3 text-emerald-400 font-semibold">{s.status.toUpperCase()}</td>
                    <td className="py-3 text-right text-slate-400 text-[11px]">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- MODAL 1: BALANCE ADJUSTMENT MODAL --- */}
      {selectedUserForBalance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">
              {isAr ? "تعديل رصيد المتداول" : "Adjust Trader Balance"}
            </h3>
            <p className="text-xs text-slate-400">
              {selectedUserForBalance.name} ({selectedUserForBalance.email})
            </p>

            <form onSubmit={handleUpdateBalance} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الرصيد الجديد ($)" : "New Balance ($)"}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:border-sky-400 tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-sans">{isAr ? "بيان سبب التعديل (قيد محاسبي)" : "Accounting Audit Note"}</label>
                <input
                  type="text"
                  value={balanceNote}
                  onChange={(e) => setBalanceNote(e.target.value)}
                  placeholder={isAr ? "مثال: تسوية تحويل بنكي / منحة سيولة" : "e.g. Bank wire settlement"}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 font-sans focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForBalance(null)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold transition-all cursor-pointer shadow-md"
                >
                  {isAr ? "حفظ وتحديث الرصيد" : "Save Balance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: KYC REVIEW MODAL --- */}
      {selectedUserForKyc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">
              {isAr ? "مراجعة وتعديل توثيق KYC" : "Review Trader KYC Compliance"}
            </h3>
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono pb-2 border-b border-slate-800">
              <span>{selectedUserForKyc.name}</span>
              <span className="text-amber-400">{selectedUserForKyc.email}</span>
            </div>

            {selectedUserForKyc.kycDocumentType && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 text-xs space-y-2">
                <div className="flex items-center justify-between text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                  <span>{isAr ? "وثائق الهوية المرفوعة" : "Submitted Credentials"}</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {selectedUserForKyc.kycSubmittedAt ? new Date(selectedUserForKyc.kycSubmittedAt).toLocaleString() : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[10px]">{isAr ? "نوع الوثيقة:" : "Doc Type:"}</span>
                    <span className="text-white font-medium capitalize">{selectedUserForKyc.kycDocumentType.replace("_", " ")}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{isAr ? "رقم الوثيقة:" : "Doc Number:"}</span>
                    <span className="text-amber-300 font-mono font-bold">{selectedUserForKyc.kycDocumentNumber || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{isAr ? "بلد الإصدار:" : "Country:"}</span>
                    <span className="text-slate-200">{selectedUserForKyc.kycIssuingCountry || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{isAr ? "إثبات العنوان:" : "Proof of Address:"}</span>
                    <span className="text-slate-200 capitalize">{(selectedUserForKyc.kycProofOfAddressType || "N/A").replace("_", " ")}</span>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveKyc} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "حالة التحقق" : "Verification Status"}</label>
                <select
                  value={kycStatusInput}
                  onChange={(e) => setKycStatusInput(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none font-mono"
                >
                  <option value="verified">VERIFIED (موثق)</option>
                  <option value="pending">PENDING (قيد المراجعة)</option>
                  <option value="unverified">UNVERIFIED (غير موثق)</option>
                  <option value="rejected">REJECTED (مرفوض)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "مستوى وسقف الحساب (Tier)" : "Account Clearance Tier"}</label>
                <select
                  value={kycTierInput}
                  onChange={(e) => setKycTierInput(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none font-mono"
                >
                  <option value="TIER_1_STANDARD">TIER 1 (Standard: $50,000 limit)</option>
                  <option value="TIER_2_INSTITUTIONAL">TIER 2 (Institutional: $500,000 limit)</option>
                  <option value="TIER_3_UNLIMITED">TIER 3 (Unlimited VIP Custody)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "ملاحظات الامتثال (Compliance Notes)" : "Compliance Review Notes"}</label>
                <textarea
                  value={kycNotesInput}
                  onChange={(e) => setKycNotesInput(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
                  placeholder={isAr ? "سجل تفاصيل الهوية وفحص السجلات..." : "Record passport/national ID validation notes..."}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForKyc(null)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold transition-all cursor-pointer shadow-md"
                >
                  {isAr ? "حفظ التوثيق" : "Confirm Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 3: ADD MARKET INSTRUMENT MODAL --- */}
      {showAddPairModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">
              {isAr ? "إدراج زوج تداول جديد" : "Add New Market Instrument"}
            </h3>

            <form onSubmit={handleAddMarketPair} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الرمز (Symbol)" : "Symbol"}</label>
                  <input
                    type="text"
                    value={newPairSymbol}
                    onChange={(e) => setNewPairSymbol(e.target.value)}
                    placeholder="e.g. AUD/USD"
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 uppercase focus:outline-none focus:border-sky-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الفئة" : "Type"}</label>
                  <select
                    value={newPairType}
                    onChange={(e) => setNewPairType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none uppercase"
                  >
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                    <option value="commodities">Commodities</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الاسم الكامل" : "Instrument Full Name"}</label>
                <input
                  type="text"
                  value={newPairName}
                  onChange={(e) => setNewPairName(e.target.value)}
                  placeholder="e.g. Australian Dollar / US Dollar"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 font-sans focus:outline-none focus:border-sky-400"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-sans">{isAr ? "السعر" : "Base Price"}</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newPairPrice}
                    onChange={(e) => setNewPairPrice(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الفارق (Pips)" : "Spread"}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newPairSpread}
                    onChange={(e) => setNewPairSpread(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-sans">{isAr ? "الرافعة" : "Leverage"}</label>
                  <input
                    type="number"
                    value={newPairLeverage}
                    onChange={(e) => setNewPairLeverage(parseInt(e.target.value, 10) || 100)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 font-sans">
                <button
                  type="button"
                  onClick={() => setShowAddPairModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold transition-all cursor-pointer shadow-md"
                >
                  {isAr ? "إدراج الأداة" : "Deploy Instrument"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 4: ADD BROADCAST MODAL --- */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">
              {isAr ? "نشر إشعار إداري عام" : "Publish Global Platform Broadcast"}
            </h3>

            <form onSubmit={handleAddBroadcast} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "عنوان الإشعار" : "Announcement Title"}</label>
                <input
                  type="text"
                  value={bcTitle}
                  onChange={(e) => setBcTitle(e.target.value)}
                  placeholder="e.g. Scheduled Network Upgrade"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-sky-400"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "مستوى الأهمية" : "Severity"}</label>
                <select
                  value={bcSeverity}
                  onChange={(e) => setBcSeverity(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none font-mono"
                >
                  <option value="info">INFO (معلومات عامة)</option>
                  <option value="warning">WARNING (تنبيه مهم)</option>
                  <option value="urgent">URGENT (عاجل / طوارئ)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{isAr ? "نص الإشعار" : "Message Body"}</label>
                <textarea
                  value={bcMessage}
                  onChange={(e) => setBcMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-sky-400"
                  placeholder="e.g. All trading systems operating normally on Equinix LD4 cross-connect..."
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold transition-all cursor-pointer shadow-md"
                >
                  {isAr ? "نشر الإشعار" : "Publish Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 5: ADD BALANCE TO CLIENT (إضافة رصيد للعميل) --- */}
      {selectedUserForAddBalance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "إضافة رصيد إلى حساب العميل" : "Add Balance to Client"}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedUserForAddBalance.name} · {selectedUserForAddBalance.email}
                </p>
              </div>
            </div>

            {/* Current Balance & Live Preview */}
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-400">
                <span>{isAr ? "الرصيد الحالي:" : "Current Balance:"}</span>
                <span className="text-white font-bold tabular-nums">
                  ${selectedUserForAddBalance.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-amber-400 font-bold border-t border-slate-800 pt-2">
                <span>{isAr ? "الرصيد بعد الإضافة:" : "New Balance Preview:"}</span>
                <span className="tabular-nums">
                  ${(
                    selectedUserForAddBalance.balance + (parseFloat(addBalanceAmount) || 0)
                  ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <form onSubmit={handleAddBalanceSubmit} className="space-y-4 text-xs font-sans">
              {/* Quick Amount Presets */}
              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">
                  {isAr ? "مبالغ إيداع سريعة:" : "Quick Preset Amounts:"}
                </label>
                <div className="grid grid-cols-3 gap-2 font-mono">
                  {[500, 1000, 2500, 5000, 10000, 25000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAddBalanceAmount(preset.toString())}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        addBalanceAmount === preset.toString()
                          ? "bg-amber-500 text-slate-950 border-amber-400 shadow-md"
                          : "bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-500/50"
                      }`}
                    >
                      +${preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium font-sans">
                  {isAr ? "المبلغ المضاف ($)" : "Amount to Credit ($)"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={addBalanceAmount}
                  onChange={(e) => setAddBalanceAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 font-mono tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium font-sans">
                  {isAr ? "بيان القيد المحاسبي / ملاحظة" : "Accounting Note / Reference"}
                </label>
                <input
                  type="text"
                  value={addBalanceNote}
                  onChange={(e) => setAddBalanceNote(e.target.value)}
                  placeholder={isAr ? "مثال: تسوية حوالة بنكية / بونص ترحيبي" : "e.g. Direct wire settlement / welcome incentive"}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForAddBalance(null)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-bold transition-all cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  {isAr ? "إضافة الرصيد الآن" : "Credit Balance Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 6: FREEZE CLIENT ACCOUNT (تجميد حساب العميل) --- */}
      {selectedUserForFreeze && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "تجميد حساب العميل" : "Freeze Client Account"}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedUserForFreeze.name} ({selectedUserForFreeze.email})
                </p>
              </div>
            </div>

            <div className="p-3 bg-cyan-950/20 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>{isAr ? "إجراءات التجميد الأمنية:" : "Freezing Security Effects:"}</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-cyan-200/80">
                <li>{isAr ? "منع العميل من فتح أي صفقات جديدة على منصة التداول" : "Blocks opening new trades in terminal"}</li>
                <li>{isAr ? "إيقاف وحظر إمكانية طلب سحب أو تحويل الأموال" : "Freezes fund withdrawals and transfers"}</li>
                <li>{isAr ? "يمكنك إلغاء التجميد وإعادة التفعيل في أي وقت" : "You can unfreeze and restore at any time"}</li>
              </ul>
            </div>

            <form onSubmit={handleFreezeUserSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "سبب التجميد المعتمد:" : "Freeze Reason:"}
                </label>
                <div className="space-y-1.5 mb-2">
                  {[
                    "فحص أمني وتدقيق الامتثال المالي",
                    "اشتباه في نشاط غير مصرح به",
                    "عدم اكتمال بيانات توثيق الهوية KYC",
                    "بناءً على طلب العميل المباشر"
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setFreezeReasonInput(preset)}
                      className={`block w-full text-right px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        freezeReasonInput === preset
                          ? "bg-cyan-500/20 border-cyan-500 text-cyan-200 font-semibold"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={freezeReasonInput}
                  onChange={(e) => setFreezeReasonInput(e.target.value)}
                  placeholder={isAr ? "أو اكتب سبباً مخصصاً..." : "Or type custom reason..."}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForFreeze(null)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold transition-all cursor-pointer shadow-lg shadow-cyan-500/20 flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isAr ? "تأكيد تجميد الحساب" : "Confirm Freeze"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 7: TRANSFER BALANCE BETWEEN CLIENTS (تحويل رصيد بين العملاء) --- */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-[#0c1322] border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "تحويل رصيد بين حسابات العملاء" : "Transfer Balance Between Clients"}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? "نقل مباشر وفوري للأرصدة مع تقييد الحركات في سجل الحسابات المالي" : "Instant direct ledger transfer between two customer accounts"}
                </p>
              </div>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Source Client */}
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">
                    {isAr ? "العميل المحوّل منه (المرسل):" : "Source Client (From):"}
                  </label>
                  <select
                    value={transferSourceUserId}
                    onChange={(e) => setTransferSourceUserId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                    required
                  >
                    <option value="" disabled>{isAr ? "اختر العميل المرسل..." : "Select source client..."}</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} disabled={u.status === "frozen"}>
                        {u.name} (${u.balance.toLocaleString()}) {u.status === "frozen" ? (isAr ? "[مجمد]" : "[FROZEN]") : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Target Client */}
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">
                    {isAr ? "العميل المحوّل إليه (المستلم):" : "Target Client (To):"}
                  </label>
                  <select
                    value={transferTargetUserId}
                    onChange={(e) => setTransferTargetUserId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                    required
                  >
                    <option value="" disabled>{isAr ? "اختر العميل المستلم..." : "Select target client..."}</option>
                    {users
                      .filter((u) => u.id !== transferSourceUserId)
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} (${u.balance.toLocaleString()})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Transfer Amount */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-medium font-sans">
                    {isAr ? "مبلغ التحويل ($):" : "Transfer Amount ($):"}
                  </label>
                  {transferSourceUserId && (
                    <span className="text-slate-400 font-mono text-[11px]">
                      {isAr ? "الرصيد المتاح: " : "Available: "}
                      <span className="text-amber-400 font-bold">
                        ${(users.find((u) => u.id === transferSourceUserId)?.balance || 0).toLocaleString()}
                      </span>
                    </span>
                  )}
                </div>

                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={transferAmountInput}
                  onChange={(e) => setTransferAmountInput(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 font-mono tabular-nums"
                  required
                />

                {/* Percentage Shortcuts */}
                {transferSourceUserId && (
                  <div className="flex items-center gap-2 mt-2 font-mono">
                    {[0.25, 0.5, 0.75, 1.0].map((pct) => {
                      const srcBal = users.find((u) => u.id === transferSourceUserId)?.balance || 0;
                      const val = (srcBal * pct).toFixed(2);
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setTransferAmountInput(val)}
                          className="flex-1 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300 hover:text-amber-400 hover:border-amber-400/50 transition-colors cursor-pointer"
                        >
                          {pct * 100}% (${Number(val).toLocaleString()})
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Admin Note */}
              <div>
                <label className="block text-slate-300 mb-1 font-medium font-sans">
                  {isAr ? "سبب التحويل / الملاحظة الإدارية:" : "Transfer Reason / Admin Note:"}
                </label>
                <input
                  type="text"
                  value={transferNoteInput}
                  onChange={(e) => setTransferNoteInput(e.target.value)}
                  placeholder={isAr ? "مثال: تسوية داخلية معتمدة / تحويل حساب فرعي" : "e.g. Authorized internal settlement / linked account"}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-sans"
                />
              </div>

              {/* Visual Balance Preview Card */}
              {transferSourceUserId && transferTargetUserId && parseFloat(transferAmountInput) > 0 && (
                <div className="p-3 bg-slate-950/60 border border-amber-500/20 rounded-xl space-y-2 text-xs font-mono">
                  <div className="text-slate-400 text-[11px] font-sans font-semibold">
                    {isAr ? "معاينة الأرصدة بعد تنفيذ التحويل:" : "Balances After Transfer:"}
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-800">
                    <div>
                      <div className="text-slate-400 text-[10px] truncate">
                        {users.find((u) => u.id === transferSourceUserId)?.name} (المرسل)
                      </div>
                      <div className="text-rose-400 font-bold tabular-nums">
                        ${(
                          (users.find((u) => u.id === transferSourceUserId)?.balance || 0) -
                          (parseFloat(transferAmountInput) || 0)
                        ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px] truncate">
                        {users.find((u) => u.id === transferTargetUserId)?.name} (المستلم)
                      </div>
                      <div className="text-emerald-400 font-bold tabular-nums">
                        ${(
                          (users.find((u) => u.id === transferTargetUserId)?.balance || 0) +
                          (parseFloat(transferAmountInput) || 0)
                        ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-bold transition-all cursor-pointer shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>{isAr ? "تنفيذ تحويل الرصيد" : "Execute Transfer"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 8: REJECT WITHDRAWAL MODAL (رفض سحب مع استرجاع الرصيد) --- */}
      {selectedRequestForReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-rose-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "رفض طلب سحب الأموال" : "Reject Withdrawal Request"}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedRequestForReject.id} · {selectedRequestForReject.userName}
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-950/20 border border-rose-500/30 rounded-xl text-xs text-rose-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{isAr ? "إعادة الرصيد التلقائية للمتداول:" : "Automatic Balance Refund:"}</span>
              </div>
              <p className="text-[11px] text-rose-200/90 leading-relaxed">
                {isAr
                  ? `عند تأكيد الرفض، سيتم استرجاع مبلغ $${selectedRequestForReject.amount.toLocaleString()} تلقائياً وفورياً إلى رصيد حساب العميل المتاح.`
                  : `Upon rejection, $${selectedRequestForReject.amount.toLocaleString()} will be automatically refunded back to the client's available balance.`}
              </p>
            </div>

            <form onSubmit={handleRejectFundRequestSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "سبب الرفض المعتمد (يظهر للعميل في كشف الحساب):" : "Official Rejection Reason:"}
                </label>
                <div className="space-y-1.5 mb-2">
                  {[
                    "عدم تطابق اسم الحساب البنكي / المحفظة مع الهوية",
                    "عدم استيفاء شروط التحقق والامتثال المالي KYC",
                    "تجاوز الحد الأقصى المسموح للسحب اليومي",
                    "تدقيق أمني ومراجعة مع قسم مكافحة الاحتيال"
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRejectReasonInput(preset)}
                      className={`block w-full text-right px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        rejectReasonInput === preset
                          ? "bg-rose-500/20 border-rose-500 text-rose-200 font-semibold"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={rejectReasonInput}
                  onChange={(e) => setRejectReasonInput(e.target.value)}
                  placeholder={isAr ? "أو أدخل سبباً مخصصاً..." : "Or enter custom reason..."}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-rose-400"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRequestForReject(null)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold transition-all cursor-pointer shadow-lg shadow-rose-500/20 flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? "تأكيد الرفض واسترجاع الرصيد" : "Confirm Rejection & Refund"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 9: CREATE WITHDRAWAL FOR CLIENT (إنشاء طلب سحب لعميل) --- */}
      {showCreateWithdrawalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "إنشاء طلب سحب لعميل" : "Create Withdrawal for Client"}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? "حجز المبلغ من رصيد العميل وإضافته لقائمة السحوبات المعلقة للمراجعة" : "Deducts funds and queues withdrawal for compliance audit"}
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateWithdrawalSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-300 mb-1 font-medium font-sans">
                  {isAr ? "اختيار العميل:" : "Target Client:"}
                </label>
                <select
                  value={newWithdrawalUserId}
                  onChange={(e) => setNewWithdrawalUserId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                  required
                >
                  <option value="" disabled>{isAr ? "اختر العميل..." : "Select client..."}</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id} disabled={u.status === "frozen" || u.balance <= 0}>
                      {u.name} (الرصيد: ${u.balance.toLocaleString()}) {u.status === "frozen" ? "[مُجمّد]" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-medium">
                    {isAr ? "مبلغ السحب ($):" : "Withdrawal Amount ($):"}
                  </label>
                  {newWithdrawalUserId && (
                    <span className="text-slate-400 font-mono text-[11px]">
                      {isAr ? "المتاح: " : "Available: "}
                      <span className="text-amber-400 font-bold">
                        ${(users.find((u) => u.id === newWithdrawalUserId)?.balance || 0).toLocaleString()}
                      </span>
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={users.find((u) => u.id === newWithdrawalUserId)?.balance || 99999999}
                  value={newWithdrawalAmount}
                  onChange={(e) => setNewWithdrawalAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 font-mono tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "طريقة التحويل:" : "Payment Channel:"}
                </label>
                <select
                  value={newWithdrawalMethod}
                  onChange={(e) => setNewWithdrawalMethod(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none font-mono text-xs"
                >
                  <option value="CRYPTO_USDT">USDT (Tether TRC-20 / ERC-20)</option>
                  <option value="BANK_WIRE">International Bank Wire (SWIFT)</option>
                  <option value="SEPA">SEPA European Clearing</option>
                  <option value="INSTITUTIONAL_LEDGER">Institutional Custody Ledger</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "عنوان المحفظة أو الآيبان (IBAN/Wallet):" : "Destination IBAN or Wallet Address:"}
                </label>
                <input
                  type="text"
                  value={newWithdrawalDestination}
                  onChange={(e) => setNewWithdrawalDestination(e.target.value)}
                  placeholder="e.g. TRC20: TLp7d... or IBAN: GB29..."
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "ملاحظة تدقيق إدارية:" : "Admin Audit Note:"}
                </label>
                <input
                  type="text"
                  value={newWithdrawalNote}
                  onChange={(e) => setNewWithdrawalNote(e.target.value)}
                  placeholder={isAr ? "مثال: بطلب عبر الدعم الفني المباشر" : "e.g. Requested via priority VIP desk"}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateWithdrawalModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-bold transition-all cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  {isAr ? "إنشاء طلب السحب" : "Create Withdrawal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 10: SERVER REBOOT & DRAIN SEQUENCE (إعادة تشغيل الخادم) --- */}
      {selectedServerForReboot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-[#0c1322] border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Power className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "تأكيد إعادة تشغيل الخادم" : "Confirm Server Reboot"}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedServerForReboot.name} · {selectedServerForReboot.ipAddress}
                </p>
              </div>
            </div>

            {/* Target Node Overview Box */}
            <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{isAr ? "الدور الوظيفي:" : "Node Role:"}</span>
                <span className="text-white font-medium">{selectedServerForReboot.role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{isAr ? "مركز البيانات والمنطقة:" : "Datacenter:"}</span>
                <span className="text-slate-300 font-mono text-[11px]">{selectedServerForReboot.datacenter}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{isAr ? "الجلسات النشطة المتأثرة:" : "Active Sessions:"}</span>
                <span className="text-amber-400 font-bold font-mono">
                  {selectedServerForReboot.activeConnections} FIX/WS Channels
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{isAr ? "وقت التشغيل المتواصل:" : "Current Uptime:"}</span>
                <span className="text-slate-300 font-mono">{selectedServerForReboot.uptimeHours} Hours</span>
              </div>
            </div>

            {/* Execution / In-Progress State */}
            {isRebooting ? (
              <div className="p-4 bg-slate-900 border border-amber-500/40 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-400 font-bold flex items-center gap-2">
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>{isAr ? "جارٍ تنفيذ دورة إعادة التشغيل..." : "Reboot sequence executing..."}</span>
                  </span>
                  <span className="font-mono text-white font-bold">{rebootProgress}%</span>
                </div>

                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-300"
                    style={{ width: `${rebootProgress}%` }}
                  />
                </div>

                <p className="text-[11px] text-slate-300 font-mono bg-black/40 p-2.5 rounded border border-slate-800 animate-pulse">
                  &gt; {rebootStageText}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Mode Selector */}
                <div>
                  <label className="block text-slate-300 mb-2 font-medium text-xs">
                    {isAr ? "اختر نمط إعادة التشغيل:" : "Select Reboot Mode:"}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setRebootMode("graceful")}
                      className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                        rebootMode === "graceful"
                          ? "bg-amber-500/15 border-amber-500/50 text-white"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      <div className="font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? "إعادة تشغيل متزنة" : "Graceful Drain"}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        {isAr
                          ? "إفراغ مخازن المقابس وإعادة توجيه الصفقات لقنوات الاحتياط (موصى بها)"
                          : "Drain active buffers and failover trades cleanly"}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRebootMode("force")}
                      className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                        rebootMode === "force"
                          ? "bg-rose-500/15 border-rose-500/50 text-white"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      <div className="font-bold text-rose-300 flex items-center gap-1.5 mb-1">
                        <Power className="w-3.5 h-3.5" />
                        <span>{isAr ? "إعادة تشغيل قسرية" : "Hard Force"}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        {isAr
                          ? "إعادة ضبط فورية لمتحكمات الأجهزة والذاكرة (حالات الطوارئ)"
                          : "Immediate hardware reset and kernel flush"}
                      </p>
                    </button>
                  </div>
                </div>

                {/* Audit Warning */}
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300/90 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    {isAr
                      ? "تنبيه أمني: سيتم تسجيل هذا الإجراء تلقائياً في سجل تدقيق العمليات وسجلات النظام الحية مع ختم وقت دقيق وحساب المسؤول."
                      : "Security notice: This operation will be logged to system syslog and administrative audit trail with timestamp."}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedServerForReboot(null)}
                    className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer text-xs"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReboot}
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{isAr ? "بدء إعادة التشغيل الآمنة" : "Execute Safe Reboot"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MODAL 11: INJECT CUSTOM SYSTEM LOG (تسجيل حدث يدوي) --- */}
      {showInjectLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1322] border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "تسجيل حدث تشغيلي في سجلات النظام" : "Inject System Log Event"}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? "تسجيل حدث في الطرفية الحية لغايات التشخيص أو التوثيق" : "Emit a structured syslog entry for diagnostics"}
                </p>
              </div>
            </div>

            <form onSubmit={handleInjectCustomLog} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "الخادم المستهدف:" : "Target Node:"}
                </label>
                <select
                  value={testLogServerId}
                  onChange={(e) => setTestLogServerId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                >
                  {serverNodes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">
                    {isAr ? "مستوى الخطورة:" : "Severity Level:"}
                  </label>
                  <select
                    value={testLogLevel}
                    onChange={(e) => setTestLogLevel(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                  >
                    <option value="INFO">INFO (معلومات)</option>
                    <option value="WARN">WARN (تحذير)</option>
                    <option value="ERROR">ERROR (خطأ)</option>
                    <option value="CRITICAL">CRITICAL (حرج)</option>
                    <option value="DEBUG">DEBUG (تشخيص)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">
                    {isAr ? "المكون البرمجي:" : "Component:"}
                  </label>
                  <input
                    type="text"
                    value={testLogComponent}
                    onChange={(e) => setTestLogComponent(e.target.value)}
                    placeholder="e.g. FIX-GATE, DB-SYNC"
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs uppercase"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">
                  {isAr ? "نص الرسالة والحدث:" : "Log Message:"}
                </label>
                <textarea
                  rows={3}
                  value={testLogMessage}
                  onChange={(e) => setTestLogMessage(e.target.value)}
                  placeholder={isAr ? "اكتب تفاصيل الحدث..." : "Describe the event details..."}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-amber-400 font-mono text-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInjectLogModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-sky-600 text-white font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                >
                  {isAr ? "تسجيل الحدث" : "Emit Log Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MT5 SSL Server Security Alert Modal ("Upgrade SSL Server Level To A+ First.") */}
      {showSslAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-md bg-[#090e1a] border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-950/60 overflow-hidden text-center"
            dir={isAr ? "rtl" : "ltr"}
          >
            {/* Top ambient glowing bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500" />
            <div className="absolute top-0 right-1/4 w-48 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Close 'X' Button */}
            <button
              type="button"
              onClick={handleCloseSslAlert}
              className="absolute top-4 left-4 sm:top-5 sm:left-5 w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-slate-700"
              title={isAr ? "إغلاق التنبيه" : "Close"}
            >
              <XCircle className="w-5 h-5" />
            </button>

            {/* Glowing Shield Icon */}
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto mb-4 shadow-xl shadow-amber-500/20">
              <ShieldAlert className="w-9 h-9 animate-pulse" />
            </div>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold mb-3">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>SSL SECURITY ALERT</span>
            </div>

            {/* Alert Title */}
            <h3 className="text-base sm:text-lg font-black text-white font-sans mb-3">
              {isAr ? "تنبيه أمني: خوادم MT5" : "MT5 Server Security Alert"}
            </h3>

            {/* Prominent Alert Text Box with exact message requested */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-amber-500/50 shadow-inner my-2">
              <p className="text-base sm:text-lg font-black text-amber-300 font-mono tracking-wide select-all">
                Upgrade SSL Server Level To A+ First.
              </p>
              <p className="text-xs text-slate-400 font-sans mt-2 leading-relaxed">
                {isAr
                  ? "يجب ترقية مستوى خادم SSL إلى تصنيف A+ وتوثيق الاتصال المشفر أولاً قبل السماح بربط خوادم MT5."
                  : "SSL Server upgrade to Level A+ is strictly required before linking with MT5 servers."}
              </p>
            </div>

            {/* Disabled Notice */}
            <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 font-sans flex items-center justify-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{isAr ? "تم تعطيل زر الربط تلقائياً لحين تفعيل خادم SSL" : "Connect button has been disabled"}</span>
            </div>

            {/* Close Button ("واغلق التنبيه") */}
            <div className="mt-5">
              <button
                type="button"
                onClick={handleCloseSslAlert}
                className="w-full py-3 px-5 rounded-xl font-black text-sm bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/25 transition-all cursor-pointer font-sans active:scale-[0.99]"
              >
                {isAr ? "حسناً (إغلاق التنبيه)" : "OK (Close Alert)"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MT5 Institutional Connection Gateway Panel (اللوحة الاحترافية لربط خوادم MT5) */}
      {showMt5Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-[#090e1a] border-2 border-cyan-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-cyan-950/60 overflow-hidden text-right" dir={isAr ? "rtl" : "ltr"}>
            {/* Top ambient glowing bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-500" />
            <div className="absolute top-0 right-1/4 w-72 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  mt5ConnectState === "CONNECTED"
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-lg shadow-emerald-500/20"
                    : "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 shadow-lg shadow-cyan-500/20"
                }`}>
                  {mt5ConnectState === "CONNECTED" ? (
                    <CheckCircle2 className="w-6 h-6 animate-bounce" />
                  ) : (
                    <Server className="w-6 h-6 animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-black text-white font-sans">
                      {isAr ? "بوابة ربط خوادم MetaTrader 5 المؤسسية" : "MT5 Institutional Bridge Terminal"}
                    </h3>
                    <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border flex items-center gap-1.5 shadow-sm ${
                      mt5ConnectState === "CONNECTED"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${mt5ConnectState === "CONNECTED" ? "bg-emerald-400" : "bg-cyan-400 animate-ping"}`} />
                      {mt5ConnectState === "CONNECTED"
                        ? (isAr ? "متصل ومفعل" : "CONNECTED")
                        : (isAr ? `جاري المزامنة (${mt5SecondsLeft}s)` : `SYNCING (${mt5SecondsLeft}s)`)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    {isAr
                      ? "إدارة خط الربط الشبكي المباشر وتمرير السيولة وأوامر السوق عبر MT5 Manager API"
                      : "Direct network socket bridging and real-time execution flow synchronization"}
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowMt5Modal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-slate-700/60 shrink-0"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Server Spec Overview Strip */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">{isAr ? "عنوان الخادم" : "Host"}</span>
                <span className="text-cyan-300 font-bold">mt5.fastfx.com:443</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">{isAr ? "البروتوكول" : "Protocol"}</span>
                <span className="text-slate-200 font-bold">MT5 Gateway v5.0</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/40">
                <span className="text-slate-400 block text-[10px]">SSL/TLS Sever</span>
                <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Active</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">{isAr ? "مسار التوجيه" : "Routing"}</span>
                <span className="text-sky-300 font-bold">A-Book & B-Book</span>
              </div>
            </div>

            {/* The 240-Second Progress Section */}
            <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#0c1322] to-[#070b14] border border-cyan-500/30 shadow-inner">
              <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    mt5ConnectState === "CONNECTED"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-cyan-500/20 text-cyan-400"
                  }`}>
                    {mt5ConnectState === "CONNECTED" ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-white font-sans block">
                      {mt5ConnectState === "CONNECTED"
                        ? (isAr ? "اكتمل ملء مستطيل الربط بنجاح:" : "Connection Process Completed:")
                        : (isAr ? "مستطيل الربط:" : "Connecting Rectangle:")}
                    </span>
                    <span className="text-[10px] text-slate-400 font-sans">
                      {mt5ConnectState === "CONNECTED"
                        ? (isAr ? "تم الاتصال بنجاح بخوادم MetaTrader 5" : "Fully synchronized and live")
                        : (isAr ? "جاري تعبئة خط الربط وتوليد قنوات الاتصال المشفرة" : "Filling connection buffer and initializing secure socket")}
                    </span>
                  </div>
                </div>

                <div className="font-mono text-xs flex items-center gap-2">
                  {mt5ConnectState === "CONNECTING" && (
                    <>
                      <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold text-xs shadow-sm">
                        {mt5Progress.toFixed(1)}%
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-bold text-xs shadow-sm">
                        {Math.floor(mt5SecondsLeft / 60)}:{String(mt5SecondsLeft % 60).padStart(2, "0")} ({mt5SecondsLeft}s)
                      </span>
                    </>
                  )}
                  {mt5ConnectState === "CONNECTED" && (
                    <span className="px-3.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold text-xs flex items-center gap-2 shadow-sm shadow-emerald-500/20">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>100% مكتمل</span>
                    </span>
                  )}
                </div>
              </div>

              {/* The Empty Rectangle That Fills (المستطيل الفارغ الذي يمتلئ) */}
              <div className="relative w-full rounded-2xl bg-[#040711] border-2 border-slate-700/80 p-1.5 shadow-2xl overflow-hidden">
                {/* Visual grid / tick markers in the background representing an empty gauge track */}
                <div className="absolute inset-x-2 inset-y-1.5 flex justify-between pointer-events-none opacity-20">
                  <div className="w-px h-full bg-slate-500" />
                  <div className="w-px h-full bg-slate-500" />
                  <div className="w-px h-full bg-slate-500" />
                  <div className="w-px h-full bg-slate-500" />
                  <div className="w-px h-full bg-slate-500" />
                </div>

                {/* The progressive filling bar inside the rectangle */}
                <div className="w-full h-14 bg-slate-950/90 rounded-xl relative overflow-hidden">
                  <div
                    className={`h-full rounded-xl transition-[width] duration-150 ease-linear relative overflow-hidden ${
                      mt5ConnectState === "CONNECTED"
                        ? "bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 shadow-xl shadow-emerald-500/50"
                        : "bg-gradient-to-r from-cyan-600 via-sky-500 to-emerald-400 shadow-xl shadow-cyan-500/50"
                    }`}
                    style={{ width: `${mt5ConnectState === "IDLE" ? 0 : mt5Progress}%` }}
                  >
                    {mt5ConnectState === "CONNECTING" && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                    )}
                  </div>

                  {/* Centered live label inside the rectangle */}
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs sm:text-sm font-black pointer-events-none drop-shadow-lg px-4 text-center">
                    {mt5ConnectState === "CONNECTING" && (
                      <span className="text-white flex items-center gap-2.5">
                        <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                        <span>{mt5Progress.toFixed(0)}%</span>
                        <span className="opacity-60">|</span>
                        <span>{mt5SecondsLeft} ثانية متبقية</span>
                      </span>
                    )}
                    {mt5ConnectState === "CONNECTED" && (
                      <span className="text-white text-sm sm:text-base tracking-wide flex items-center gap-2.5 font-black">
                        <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                        <span>تم الاتصال بنجاح</span>
                      </span>
                    )}
                    {mt5ConnectState === "IDLE" && (
                      <span className="text-slate-500 text-xs font-sans font-normal">
                        {isAr ? "مستطيل الربط فارغ (0%) - اضغط على زر ربط للبدء" : "Empty Rectangle (0%) - Click Connect to begin"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Milestones Checklist */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-sans">
                <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                  mt5Progress >= 25 ? "bg-emerald-950/25 border-emerald-500/40 text-emerald-300 font-semibold" : "bg-slate-900/40 border-slate-800 text-slate-500"
                }`}>
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${mt5Progress >= 25 ? "text-emerald-400" : "text-slate-600"}`} />
                  <span>{isAr ? "1. تهيئة المقبس الآمن ومصافحة خوادم MT5" : "1. Socket Init & Gateway Handshake"}</span>
                </div>
                <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                  mt5Progress >= 50 ? "bg-emerald-950/25 border-emerald-500/40 text-emerald-300 font-semibold" : "bg-slate-900/40 border-slate-800 text-slate-500"
                }`}>
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${mt5Progress >= 50 ? "text-emerald-400" : "text-slate-600"}`} />
                  <span>{isAr ? "2. فحص وتوثيق تشفير TLS 1.3 وتراخيص الموزع" : "2. TLS 1.3 & License Authorization"}</span>
                </div>
                <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                  mt5Progress >= 75 ? "bg-emerald-950/25 border-emerald-500/40 text-emerald-300 font-semibold" : "bg-slate-900/40 border-slate-800 text-slate-500"
                }`}>
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${mt5Progress >= 75 ? "text-emerald-400" : "text-slate-600"}`} />
                  <span>{isAr ? "3. مزامنة وتثبيت مسارات A-Book و B-Book" : "3. Routing Tables & Book Assignment"}</span>
                </div>
                <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                  mt5Progress >= 100 ? "bg-emerald-950/25 border-emerald-500/40 text-emerald-300 font-semibold" : "bg-slate-900/40 border-slate-800 text-slate-500"
                }`}>
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${mt5Progress >= 100 ? "text-emerald-400" : "text-slate-600"}`} />
                  <span>{isAr ? "4. تفعيل خط التمرير الحي وتغذية أسعار السوق" : "4. Live Order Execution Feeds Active"}</span>
                </div>
              </div>
            </div>

            {/* علامة تم الاتصال بنجاح (Prominent Success Mark when completed) */}
            {mt5ConnectState === "CONNECTED" && (
              <div className="mt-5 p-5 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/50 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right shadow-2xl shadow-emerald-500/20 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/25 border-2 border-emerald-400/60 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/30 shrink-0">
                  <CheckCircle2 className="w-10 h-10 animate-bounce" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                    <h4 className="text-lg font-black text-white font-sans flex items-center gap-2">
                      <span>{isAr ? "علامة: تم الاتصال بنجاح" : "Status: Successfully Connected"}</span>
                    </h4>
                    <span className="text-[11px] font-mono px-3 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400/50 font-bold flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      MT5 ONLINE
                    </span>
                  </div>
                  <p className="text-xs text-emerald-200/95 font-sans mt-1 leading-relaxed">
                    {isAr
                      ? "تم اكتمال تعبئة مستطيل الربط بنجاح، وتم تفعيل الاتصال المباشر بخوادم MT5 وتمرير أوامر التداول."
                      : "MT5 Server Bridge is now fully linked and authorized for live client order flow after the verification process."}
                  </p>
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
              <div className="text-xs text-slate-400 font-sans">
                {mt5ConnectState === "CONNECTING"
                  ? (isAr ? `العملية جارية (${mt5SecondsLeft} ثانية متبقية)` : `In progress (${mt5SecondsLeft}s remaining)`)
                  : (isAr ? "خط الربط جاهز ونشط بنسبة 100%" : "Bridge fully operational")}
              </div>
              <div className="flex items-center gap-2.5">
                {mt5ConnectState === "CONNECTED" ? (
                  <>
                    <button
                      type="button"
                      onClick={handleMt5ConnectClick}
                      className="px-4 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer font-sans flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isAr ? "إعادة الربط" : "Reconnect"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMt5Modal(false)}
                      className="px-6 py-2.5 rounded-xl font-black text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer font-sans"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isAr ? "تم الاتصال بنجاح (إغلاق)" : "Connected (Close)"}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMt5Modal(false)}
                    className="px-5 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-all cursor-pointer font-sans"
                  >
                    {isAr ? "تصغير ومتابعة" : "Minimize"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* B-BOOK (DEALING DESK) MANAGEMENT MODAL: USERS ROUTING & TRADES CONTROL */}
      {/* ========================================================================= */}
      {showBBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[92vh] bg-[#0c1322] border-2 border-amber-500/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Ambient Top Glow */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600" />

            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-white font-sans">
                      {isAr ? "غرفة عمليات B-Book Dealing Desk - التحكم بالمستخدمين والصفقات" : "B-Book Dealing Desk - User Routing & Trades Control"}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans">
                    {isAr
                      ? "التحكم في وضع المستخدمين على نظام B-Book أو تحويلهم إلى A-Book، مع صلاحية تعديل أو إغلاق أو إلغاء صفقاتهم فوراً."
                      : "Manage client book allocation (B-Book vs A-Book STP) and direct trade intervention desk (override, close, cancel)."}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowBBookModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* High-Level Desk Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 bg-[#090e1a] border-b border-slate-800/90 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{isAr ? "عملاء B-Book:" : "B-Book Clients:"}</span>
                <span className="text-base font-bold text-amber-400">
                  {users.filter((u) => (u.bookAssignment || "B_BOOK") === "B_BOOK").length} / {users.length}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{isAr ? "عملاء A-Book (STP):" : "A-Book Clients:"}</span>
                <span className="text-base font-bold text-sky-400">
                  {users.filter((u) => u.bookAssignment === "A_BOOK").length} / {users.length}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{isAr ? "صفقات B-Book المفتوحة:" : "Open Desk Trades:"}</span>
                <span className="text-base font-bold text-emerald-400">
                  {trades.filter((t) => t.status === "OPEN" && (t.book === "B_BOOK" || !t.book)).length}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0f1422] border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{isAr ? "أرباح التغطية (Desk PnL):" : "Desk Net PnL:"}</span>
                <span className="text-base font-bold text-emerald-300">+£18,450.00</span>
              </div>
            </div>

            {/* Sub-Tabs: Users Management vs Trades Control */}
            <div className="px-5 pt-3 border-b border-slate-800 flex items-center gap-2">
              <button
                onClick={() => setBBookActiveTab("users")}
                className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  bBookActiveTab === "users"
                    ? "border-amber-400 text-amber-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{isAr ? "التحكم بالمستخدمين وتوزيعهم (B-Book / A-Book)" : "Manage Users Routing"}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                  {users.length}
                </span>
              </button>

              <button
                onClick={() => setBBookActiveTab("trades")}
                className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  bBookActiveTab === "trades"
                    ? "border-amber-400 text-amber-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>{isAr ? "التحكم بصفقات المتداولين (Dealing Desk Interventions)" : "Control User Trades"}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                  {trades.length}
                </span>
              </button>
            </div>

            {/* Modal Body Scrollable Area */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {/* SUBTAB 1: USERS ON B-BOOK */}
              {bBookActiveTab === "users" && (
                <div className="space-y-4">
                  {/* Filters & Search */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        placeholder={isAr ? "بحث عن مستخدم بالاسم أو الإيميل..." : "Search user by name or email..."}
                        value={bBookUserSearch}
                        onChange={(e) => setBBookUserSearch(e.target.value)}
                        className="w-full bg-[#090e1a] border border-slate-800 rounded-xl pr-9 pl-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono">
                      <button
                        onClick={() => setBBookUserFilter("ALL")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookUserFilter === "ALL" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {isAr ? "الكل" : "All"} ({users.length})
                      </button>
                      <button
                        onClick={() => setBBookUserFilter("B_BOOK")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookUserFilter === "B_BOOK" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        B-Book ({users.filter((u) => (u.bookAssignment || "B_BOOK") === "B_BOOK").length})
                      </button>
                      <button
                        onClick={() => setBBookUserFilter("A_BOOK")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookUserFilter === "A_BOOK" ? "bg-sky-500/20 text-sky-300 border border-sky-500/40" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        A-Book ({users.filter((u) => u.bookAssignment === "A_BOOK").length})
                      </button>
                    </div>
                  </div>

                  {/* Users Table */}
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="bg-[#090e1a] border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                          <th className="p-3 text-right">{isAr ? "المتداول" : "Trader"}</th>
                          <th className="p-3 text-right">{isAr ? "البلد" : "Country"}</th>
                          <th className="p-3 text-right">{isAr ? "الرصيد / السيولة" : "Balance / Equity"}</th>
                          <th className="p-3 text-right">{isAr ? "الصفقات المفتوحة" : "Open Trades"}</th>
                          <th className="p-3 text-right">{isAr ? "نظام التوجيه الحالي" : "Current Book"}</th>
                          <th className="p-3 text-center">{isAr ? "التحكم بالنظام (وضع على B-Book أو لا)" : "Book Routing Toggle"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono bg-[#0c1322]">
                        {users
                          .filter((u) => {
                            const q = bBookUserSearch.toLowerCase();
                            const matchSearch = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
                            const book = u.bookAssignment || "B_BOOK";
                            const matchFilter = bBookUserFilter === "ALL" || book === bBookUserFilter;
                            return matchSearch && matchFilter;
                          })
                          .map((u) => {
                            const currentBook = u.bookAssignment || "B_BOOK";
                            const userOpenTrades = trades.filter((t) => t.userId === u.id && t.status === "OPEN");

                            return (
                              <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="p-3 font-sans">
                                  <div className="font-bold text-white flex items-center gap-1.5">
                                    <span>{u.name}</span>
                                    {u.role === "admin" && (
                                      <span className="text-[9px] px-1 rounded bg-rose-500/20 text-rose-300 font-mono">ADMIN</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono">{u.email}</div>
                                </td>

                                <td className="p-3 font-sans text-slate-300">
                                  {u.country || "غير محدد"}
                                </td>

                                <td className="p-3">
                                  <div className="text-emerald-400 font-bold">${u.balance.toLocaleString()}</div>
                                  <div className="text-[10px] text-slate-400">Eq: ${u.equity.toLocaleString()}</div>
                                </td>

                                <td className="p-3">
                                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                                    {userOpenTrades.length} {isAr ? "صفقة" : "trades"}
                                  </span>
                                </td>

                                <td className="p-3">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                                      currentBook === "B_BOOK"
                                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                                        : "bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm"
                                    }`}
                                  >
                                    {currentBook === "B_BOOK" ? (
                                      <>
                                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                                        <span>B-Book (Dealing Desk)</span>
                                      </>
                                    ) : (
                                      <>
                                        <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
                                        <span>A-Book (STP Direct)</span>
                                      </>
                                    )}
                                  </span>
                                </td>

                                <td className="p-3 text-center">
                                  {currentBook === "B_BOOK" ? (
                                    <button
                                      onClick={() => {
                                        sqlDb.setUserBookAssignment(u.id, "A_BOOK");
                                        setUsers(sqlDb.getUsers());
                                        setTrades(sqlDb.getTrades());
                                        setStatusFeedback({
                                          type: "success",
                                          text: isAr
                                            ? `✅ تم نقل العميل [${u.name}] بنجاح إلى نظام A-Book (تمرير STP مباشر)`
                                            : `Client ${u.name} moved to A-Book STP Direct`
                                        });
                                        setTimeout(() => setStatusFeedback(null), 3500);
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 text-xs font-sans font-bold flex items-center gap-1.5 mx-auto transition-all cursor-pointer shadow-sm"
                                    >
                                      <ArrowRightLeft className="w-3.5 h-3.5" />
                                      <span>{isAr ? "إلغاء وضع B-Book (تحويل لـ A-Book)" : "Shift to A-Book"}</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        sqlDb.setUserBookAssignment(u.id, "B_BOOK");
                                        setUsers(sqlDb.getUsers());
                                        setTrades(sqlDb.getTrades());
                                        setStatusFeedback({
                                          type: "success",
                                          text: isAr
                                            ? `✅ تم وضع العميل [${u.name}] على نظام B-Book (صانع سوق Dealing Desk) بنجاح`
                                            : `Client ${u.name} assigned to B-Book Dealing Desk`
                                        });
                                        setTimeout(() => setStatusFeedback(null), 3500);
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-sans font-bold flex items-center gap-1.5 mx-auto transition-all cursor-pointer shadow-sm"
                                    >
                                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                                      <span>{isAr ? "وضع على B-Book (Dealing Desk)" : "Assign to B-Book"}</span>
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: TRADES INTERVENTION & CONTROL */}
              {bBookActiveTab === "trades" && (
                <div className="space-y-4">
                  {/* Filters & Search */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        placeholder={isAr ? "بحث بالرمز أو إيميل المتداول أو رقم الصفقة..." : "Search trade by symbol, email or ID..."}
                        value={bBookTradeSearch}
                        onChange={(e) => setBBookTradeSearch(e.target.value)}
                        className="w-full bg-[#090e1a] border border-slate-800 rounded-xl pr-9 pl-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono">
                      <button
                        onClick={() => setBBookTradeFilter("ALL")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookTradeFilter === "ALL" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {isAr ? "كل الصفقات" : "All"} ({trades.length})
                      </button>
                      <button
                        onClick={() => setBBookTradeFilter("OPEN")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookTradeFilter === "OPEN" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {isAr ? "المفتوحة فقط" : "Open"} ({trades.filter((t) => t.status === "OPEN").length})
                      </button>
                      <button
                        onClick={() => setBBookTradeFilter("CLOSED")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          bBookTradeFilter === "CLOSED" ? "bg-slate-800 text-slate-300" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {isAr ? "المغلقة" : "Closed"} ({trades.filter((t) => t.status === "CLOSED").length})
                      </button>
                    </div>
                  </div>

                  {/* Trades Control Table */}
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="bg-[#090e1a] border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                          <th className="p-3 text-right">{isAr ? "رقم الصفقة / التوقيت" : "Trade ID / Time"}</th>
                          <th className="p-3 text-right">{isAr ? "المتداول" : "Trader"}</th>
                          <th className="p-3 text-right">{isAr ? "الرمز والنوع" : "Symbol & Type"}</th>
                          <th className="p-3 text-right">{isAr ? "الحجم (Lots)" : "Lots"}</th>
                          <th className="p-3 text-right">{isAr ? "سعر الدخول / الحالي" : "Entry / Current"}</th>
                          <th className="p-3 text-right">{isAr ? "الربح/الخسارة (PnL)" : "PnL"}</th>
                          <th className="p-3 text-right">{isAr ? "النظام" : "Book"}</th>
                          <th className="p-3 text-center">{isAr ? "تحكم الإدارة الفوري (Dealing Desk Actions)" : "Admin Desk Actions"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono bg-[#0c1322]">
                        {trades
                          .filter((t) => {
                            const q = bBookTradeSearch.toLowerCase();
                            const matchSearch = t.symbol.toLowerCase().includes(q) || t.userEmail.toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
                            const matchFilter = bBookTradeFilter === "ALL" || t.status === bBookTradeFilter;
                            return matchSearch && matchFilter;
                          })
                          .map((trade) => {
                            const isOpen = trade.status === "OPEN";
                            const tradeBook = trade.book || "B_BOOK";

                            return (
                              <tr key={trade.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="p-3">
                                  <div className="font-bold text-white">{trade.id}</div>
                                  <div className="text-[10px] text-slate-500">{new Date(trade.openedAt).toLocaleTimeString()}</div>
                                  {trade.adminModified && (
                                    <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                      MODIFIED
                                    </span>
                                  )}
                                </td>

                                <td className="p-3 font-sans">
                                  <div className="text-white text-[11px] font-bold">{trade.userEmail.split("@")[0]}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">{trade.userEmail}</div>
                                </td>

                                <td className="p-3">
                                  <div className="font-bold text-white">{trade.symbol}</div>
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                      trade.type === "BUY" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                                    }`}
                                  >
                                    {trade.type}
                                  </span>
                                </td>

                                <td className="p-3 font-bold text-white">{trade.lots} Lots</td>

                                <td className="p-3">
                                  <div className="text-slate-300">{trade.entryPrice.toFixed(4)}</div>
                                  <div className="text-[10px] text-slate-500">Cur: {trade.currentPrice.toFixed(4)}</div>
                                </td>

                                <td className="p-3 font-bold">
                                  <span className={trade.pnl >= 0 ? "text-emerald-400" : "text-rose-400"}>
                                    {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toFixed(2)}
                                  </span>
                                </td>

                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      tradeBook === "B_BOOK"
                                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                        : "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                                    }`}
                                  >
                                    {tradeBook === "B_BOOK" ? "B-Book" : "A-Book"}
                                  </span>
                                </td>

                                <td className="p-3">
                                  {isOpen ? (
                                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                      {/* 1. Close Trade Button */}
                                      <button
                                        onClick={() => {
                                          sqlDb.closeTradeByAdmin(trade.id, trade.currentPrice, trade.pnl, "إغلاق فوري من مدير غرفة مقاصة B-Book");
                                          setTrades(sqlDb.getTrades());
                                          setUsers(sqlDb.getUsers());
                                          setStatusFeedback({
                                            type: "success",
                                            text: isAr
                                              ? `✅ تم إغلاق الصفقة [${trade.id}] بربح/خسارة $${trade.pnl} بنجاح`
                                              : `Trade ${trade.id} closed successfully`
                                          });
                                          setTimeout(() => setStatusFeedback(null), 3000);
                                        }}
                                        title={isAr ? "إغلاق الصفقة فوراً" : "Close Trade Immediately"}
                                        className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-[10px] font-sans font-bold flex items-center gap-1 cursor-pointer transition-all"
                                      >
                                        <XCircle className="w-3 h-3" />
                                        <span>{isAr ? "إغلاق فوراً" : "Close"}</span>
                                      </button>

                                      {/* 2. Override PnL/Price Button */}
                                      <button
                                        onClick={() => {
                                          setEditingTrade(trade);
                                          setEditTradePnl(trade.pnl.toString());
                                          setEditTradePrice(trade.currentPrice.toString());
                                          setEditTradeNote(trade.adminNote || "تعديل سبريد / تسوية غرفة المقاصة");
                                        }}
                                        title={isAr ? "تعديل الربح والخسارة / المعلمات" : "Override PnL / Parameters"}
                                        className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-sans font-bold flex items-center gap-1 cursor-pointer transition-all"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                        <span>{isAr ? "تعديل PnL" : "Edit PnL"}</span>
                                      </button>

                                      {/* 3. Shift Book Routing */}
                                      <button
                                        onClick={() => {
                                          const nextBook = tradeBook === "B_BOOK" ? "A_BOOK" : "B_BOOK";
                                          sqlDb.updateUserTradeByAdmin(trade.id, { book: nextBook });
                                          setTrades(sqlDb.getTrades());
                                          setStatusFeedback({
                                            type: "success",
                                            text: isAr
                                              ? `✅ تم نقل الصفقة [${trade.id}] إلى ${nextBook === "B_BOOK" ? "B-Book" : "A-Book"}`
                                              : `Trade ${trade.id} shifted to ${nextBook}`
                                          });
                                          setTimeout(() => setStatusFeedback(null), 3000);
                                        }}
                                        title={isAr ? "تحويل الصفقة إلى A-Book أو B-Book" : "Shift Book"}
                                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] font-sans font-bold flex items-center gap-1 cursor-pointer transition-all"
                                      >
                                        <ArrowRightLeft className="w-3 h-3" />
                                        <span>{tradeBook === "B_BOOK" ? "لـ A-Book" : "لـ B-Book"}</span>
                                      </button>

                                      {/* 4. Cancel Trade */}
                                      <button
                                        onClick={() => {
                                          sqlDb.cancelTradeByAdmin(trade.id, "إلغاء الصفقة بأمر الإدارة بدون احتساب أرباح أو خسائر");
                                          setTrades(sqlDb.getTrades());
                                          setStatusFeedback({
                                            type: "success",
                                            text: isAr ? `✅ تم إلغاء الصفقة [${trade.id}] بنجاح` : `Trade ${trade.id} cancelled`
                                          });
                                          setTimeout(() => setStatusFeedback(null), 3000);
                                        }}
                                        title={isAr ? "إلغاء الصفقة كلياً بدون خسارة" : "Cancel Trade"}
                                        className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-sans font-bold cursor-pointer transition-all"
                                      >
                                        {isAr ? "إلغاء" : "Cancel"}
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-slate-500 font-mono">
                                      {trade.status} ({trade.closeReason || "Done"})
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#090e1a] border-t border-slate-800 flex items-center justify-between">
              <div className="text-xs text-slate-400 font-sans flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                <span>{isAr ? "نظام B-Book يعمل بكفاءة كاملة ومتصل بغرفة المقاصة المركزية" : "B-Book Dealing Desk engine active"}</span>
              </div>
              <button
                onClick={() => setShowBBookModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all cursor-pointer"
              >
                {isAr ? "إغلاق النافذة" : "Close Window"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT TRADE OVERRIDE MODAL (B-BOOK DEALING DESK) */}
      {/* ========================================================================= */}
      {editingTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-[#0c1322] border-2 border-amber-500/50 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-white text-sm font-sans">
                  {isAr ? `تعديل صفقة المتداول [${editingTrade.id}]` : `Edit Trade [${editingTrade.id}]`}
                </h3>
              </div>
              <button
                onClick={() => setEditingTrade(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-sans">
              <div className="p-2.5 rounded-lg bg-[#090e1a] border border-slate-800 flex items-center justify-between font-mono">
                <span className="text-slate-400">{editingTrade.symbol} ({editingTrade.type})</span>
                <span className="text-white font-bold">{editingTrade.lots} Lots @ {editingTrade.entryPrice}</span>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  {isAr ? "الربح / الخسارة المعدل ($ PnL):" : "Override PnL ($):"}
                </label>
                <input
                  type="number"
                  step="1"
                  value={editTradePnl}
                  onChange={(e) => setEditTradePnl(e.target.value)}
                  className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  {isAr ? "السعر الحالي المحدث (Price):" : "Current Price Override:"}
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={editTradePrice}
                  onChange={(e) => setEditTradePrice(e.target.value)}
                  className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  {isAr ? "ملاحظة الإدارة للتسوية:" : "Admin Override Note:"}
                </label>
                <input
                  type="text"
                  value={editTradeNote}
                  onChange={(e) => setEditTradeNote(e.target.value)}
                  className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTrade(null)}
                className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer text-xs"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const pnlNum = parseFloat(editTradePnl);
                  const priceNum = parseFloat(editTradePrice);
                  sqlDb.updateUserTradeByAdmin(editingTrade.id, {
                    pnl: isNaN(pnlNum) ? undefined : pnlNum,
                    currentPrice: isNaN(priceNum) ? undefined : priceNum,
                    adminNote: editTradeNote
                  });
                  setTrades(sqlDb.getTrades());
                  setEditingTrade(null);
                  setStatusFeedback({
                    type: "success",
                    text: isAr ? `✅ تم تحديث بيانات الصفقة [${editingTrade.id}] بنجاح` : "Trade updated successfully"
                  });
                  setTimeout(() => setStatusFeedback(null), 3500);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-lg shadow-amber-500/20"
              >
                {isAr ? "تطبيق التعديل الإداري" : "Apply Override"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD NEW AGENT / IB MODAL */}
      {/* ========================================================================= */}
      {showAddAgentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0c1322] border-2 border-purple-500/50 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-white text-base font-sans">
                  {isAr ? "تسجيل وكيل معتمد جديد (New Introducing Broker)" : "Register New Introducing Broker"}
                </h3>
              </div>
              <button
                onClick={() => setShowAddAgentModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAgentName.trim() || !newAgentEmail.trim()) return;

                const code = newAgentCode.trim() || `AG-${Math.floor(1000 + Math.random() * 9000)}`;
                const commRate = parseFloat(newAgentCommissionRate) || 6.0;

                sqlDb.addAgent({
                  name: newAgentName.trim(),
                  email: newAgentEmail.trim(),
                  phone: newAgentPhone.trim(),
                  country: newAgentCountry.trim(),
                  referralCode: code.toUpperCase(),
                  commissionType: newAgentCommissionType,
                  commissionRate: commRate,
                  status: "active"
                });

                setAgents(sqlDb.getAgents());
                setShowAddAgentModal(false);
                setNewAgentName("");
                setNewAgentEmail("");
                setNewAgentPhone("");
                setNewAgentCode("");
                setStatusFeedback({
                  type: "success",
                  text: isAr
                    ? `✅ تم تسجيل الوكيل المعتمد الجديد [${newAgentName}] بكود [${code.toUpperCase()}] بنجاح`
                    : `Agent registered successfully`
                });
                setTimeout(() => setStatusFeedback(null), 4000);
              }}
              className="space-y-3 text-xs font-sans"
            >
              <div>
                <label className="text-slate-300 font-bold block mb-1">{isAr ? "اسم الوكيل / المؤسسة:" : "Agent Name / Entity:"}</label>
                <input
                  type="text"
                  required
                  placeholder={isAr ? "مثال: الخليج للاستثمار المالي" : "e.g. Gulf Capital Investments"}
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">{isAr ? "البريد الإلكتروني:" : "Email:"}</label>
                  <input
                    type="email"
                    required
                    placeholder="agent@brokerage.com"
                    value={newAgentEmail}
                    onChange={(e) => setNewAgentEmail(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">{isAr ? "رقم الهاتف:" : "Phone:"}</label>
                  <input
                    type="text"
                    placeholder="+966 11 000 0000"
                    value={newAgentPhone}
                    onChange={(e) => setNewAgentPhone(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">{isAr ? "الدولة:" : "Country:"}</label>
                  <input
                    type="text"
                    placeholder={isAr ? "المملكة العربية السعودية" : "Saudi Arabia"}
                    value={newAgentCountry}
                    onChange={(e) => setNewAgentCountry(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">{isAr ? "كود الإحالة المخصص:" : "Referral Code:"}</label>
                  <input
                    type="text"
                    placeholder="GULF-VIP"
                    value={newAgentCode}
                    onChange={(e) => setNewAgentCode(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                <label className="text-purple-200 font-bold block">{isAr ? "الكومشن الذي يحدده المدير لهذا الوكيل:" : "Commission Rate Config:"}</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-0.5">{isAr ? "نوع العمولة:" : "Commission Type:"}</label>
                    <select
                      value={newAgentCommissionType}
                      onChange={(e) => setNewAgentCommissionType(e.target.value as any)}
                      className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="per_lot">{isAr ? "دولار لكل لوت ($/Lot)" : "$ per Lot"}</option>
                      <option value="spread_share_pct">{isAr ? "% من السبريد" : "% Spread Share"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-0.5">{isAr ? "قيمة العمولة:" : "Commission Rate:"}</label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={newAgentCommissionRate}
                      onChange={(e) => setNewAgentCommissionRate(e.target.value)}
                      className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAgentModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all cursor-pointer shadow-lg shadow-purple-500/20"
                >
                  {isAr ? "تسجيل واعتماد الوكيل" : "Register Agent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT AGENT DETAILS & STATUS MODAL (لوحة تحكم المدير) */}
      {/* ========================================================================= */}
      {editingAgentDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0c1322] border-2 border-purple-500/50 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-purple-400" />
                <div>
                  <h3 className="font-bold text-white text-base font-sans">
                    {isAr ? "تعديل وتغيير معلومات الوكيل" : "Edit Agent Details & Settings"}
                  </h3>
                  <div className="text-[11px] text-slate-400 font-mono">{editingAgentDetails.id}</div>
                </div>
              </div>
              <button
                onClick={() => setEditingAgentDetails(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editAgentName.trim() || !editAgentEmail.trim()) return;

                const commRate = parseFloat(editAgentRate) || 6.0;

                sqlDb.updateAgent(editingAgentDetails.id, {
                  name: editAgentName.trim(),
                  email: editAgentEmail.trim(),
                  phone: editAgentPhone.trim(),
                  country: editAgentCountry.trim(),
                  referralCode: editAgentCode.trim().toUpperCase(),
                  commissionType: editAgentType,
                  commissionRate: commRate,
                  status: editAgentStatus
                });

                setAgents(sqlDb.getAgents());
                setEditingAgentDetails(null);
                setStatusFeedback({
                  type: "success",
                  text: isAr
                    ? `✅ تم تعديل وتحديث بيانات الوكيل [${editAgentName}] بنجاح`
                    : `Agent details updated successfully`
                });
                setTimeout(() => setStatusFeedback(null), 3500);
              }}
              className="space-y-3 text-xs font-sans"
            >
              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  {isAr ? "اسم الوكيل / المؤسسة:" : "Agent Name / Entity:"}
                </label>
                <input
                  type="text"
                  required
                  value={editAgentName}
                  onChange={(e) => setEditAgentName(e.target.value)}
                  className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">
                    {isAr ? "البريد الإلكتروني:" : "Email:"}
                  </label>
                  <input
                    type="email"
                    required
                    value={editAgentEmail}
                    onChange={(e) => setEditAgentEmail(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">
                    {isAr ? "رقم الهاتف:" : "Phone:"}
                  </label>
                  <input
                    type="text"
                    value={editAgentPhone}
                    onChange={(e) => setEditAgentPhone(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">
                    {isAr ? "الدولة:" : "Country:"}
                  </label>
                  <input
                    type="text"
                    value={editAgentCountry}
                    onChange={(e) => setEditAgentCountry(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">
                    {isAr ? "كود الإحالة:" : "Referral Code:"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editAgentCode}
                    onChange={(e) => setEditAgentCode(e.target.value)}
                    className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Status / Lock Control */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <label className="text-slate-300 font-bold block">
                  {isAr ? "حالة حساب الوكيل (قفل / تنشيط الحساب):" : "Agent Account Status:"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditAgentStatus("active")}
                    className={`py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      editAgentStatus === "active"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-500/10"
                        : "bg-[#090e1a] text-slate-400 border-slate-800 hover:text-white"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>{isAr ? "حساب نشط (Active)" : "Active"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditAgentStatus("suspended")}
                    className={`py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      editAgentStatus === "suspended"
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-md shadow-rose-500/10"
                        : "bg-[#090e1a] text-slate-400 border-slate-800 hover:text-white"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-rose-400" />
                    <span>{isAr ? "مقفل / معلق (Locked)" : "Suspended"}</span>
                  </button>
                </div>
              </div>

              {/* Commission Rate Settings */}
              <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                <label className="text-purple-200 font-bold block">
                  {isAr ? "الكومشن المحدد من قبل المدير لهذا الوكيل:" : "Manager Configured Commission:"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-0.5">
                      {isAr ? "نوع العمولة:" : "Commission Type:"}
                    </label>
                    <select
                      value={editAgentType}
                      onChange={(e) => setEditAgentType(e.target.value as any)}
                      className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="per_lot">{isAr ? "دولار لكل لوت ($/Lot)" : "$ per Lot"}</option>
                      <option value="spread_share_pct">{isAr ? "% من السبريد" : "% Spread Share"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-0.5">
                      {isAr ? "قيمة العمولة:" : "Commission Rate:"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={editAgentRate}
                      onChange={(e) => setEditAgentRate(e.target.value)}
                      className="w-full bg-[#090e1a] border border-slate-800 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAgentDetails(null)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all cursor-pointer shadow-lg shadow-purple-500/20"
                >
                  {isAr ? "حفظ التعديلات" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
