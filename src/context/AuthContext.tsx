import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, SubscriptionTierId } from "../types";
import { sqlDb, SUPER_ADMIN_EMAIL } from "../db/sqlEngine";

export interface LoginResult {
  success: boolean;
  isAdmin: boolean;
  user?: User;
  error?: string;
}

interface AuthContextType {
  currentUser: User | null;
  isAdmin: boolean;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  activeAuthTab: "login" | "register";
  openAuthModal: (tab?: "login" | "register") => void;
  closeAuthModal: () => void;
  login: (identifier: string, password?: string, name?: string, subscriptionTier?: SubscriptionTierId) => LoginResult;
  loginAsAdmin: (password?: string) => LoginResult;
  loginAsTrader: () => LoginResult;
  logout: () => void;
  refreshUser: () => void;
}

const SESSION_KEY = "fast_fx_active_user_session_v3";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const savedEmail = localStorage.getItem(SESSION_KEY);
      if (savedEmail) {
        if (savedEmail.toLowerCase() === "admin@fast-fx.uk") {
          localStorage.removeItem(SESSION_KEY);
          return null;
        }
        const user = sqlDb.getUserByEmail(savedEmail);
        if (user && (user.status === "suspended" || user.email.toLowerCase() === "admin@fast-fx.uk")) {
          localStorage.removeItem(SESSION_KEY);
          return null;
        }
        return user || null;
      }
    } catch (e) {
      console.error("Failed to load user session", e);
    }
    // Default to null (guest). Admin must authenticate with username "admin" and password "201594"
    return null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeAuthTab, setActiveAuthTab] = useState<"login" | "register">("login");

  const refreshUser = useCallback(() => {
    if (currentUser) {
      const refreshed = sqlDb.getUserByEmail(currentUser.email);
      if (refreshed) {
        setCurrentUser({ ...refreshed });
      }
    }
  }, [currentUser]);

  // Subscribe to DB changes
  useEffect(() => {
    const unsubscribe = sqlDb.subscribe(() => {
      refreshUser();
    });
    return unsubscribe;
  }, [refreshUser]);

  const login = (identifier: string, password?: string, name?: string, subscriptionTier?: SubscriptionTierId): LoginResult => {
    const cleanId = (identifier || "").trim();
    const cleanPass = (password || "").trim();

    if (!cleanId) {
      return {
        success: false,
        isAdmin: false,
        error: "يرجى إدخال اسم المستخدم أو البريد الإلكتروني"
      };
    }

    // Explicitly block and reject disabled admin account (admin@fast-fx.uk)
    if (cleanId.toLowerCase() === "admin@fast-fx.uk") {
      return {
        success: false,
        isAdmin: false,
        error: "حساب (admin@fast-fx.uk) معطل ومحظور تماماً من تسجيل الدخول إلى لوحة تحكم المدير"
      };
    }

    // Check for Admin Credentials: username "admin", "superadmin", or SUPER_ADMIN_EMAIL
    const isAdminIdentifier =
      cleanId.toLowerCase() === "admin" ||
      cleanId.toLowerCase() === "superadmin" ||
      cleanId.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

    if (isAdminIdentifier) {
      // Strictly require password "201594"
      if (cleanPass !== "201594") {
        return {
          success: false,
          isAdmin: false,
          error: "كلمة المرور غير صحيحة لحساب المدير"
        };
      }

      let adminUser = sqlDb.getUserByEmail(SUPER_ADMIN_EMAIL);
      if (!adminUser) {
        adminUser = sqlDb.registerUser(SUPER_ADMIN_EMAIL, "مدير المنصة الرئيسي (Super Admin)");
      }
      adminUser = {
        ...adminUser,
        role: "admin",
        status: "active"
      };

      setCurrentUser(adminUser);
      try {
        localStorage.setItem(SESSION_KEY, adminUser.email);
      } catch {}
      setIsAuthModalOpen(false);

      return {
        success: true,
        isAdmin: true,
        user: adminUser
      };
    }

    // Regular Trader Account
    if (cleanPass.length < 3) {
      return {
        success: false,
        isAdmin: false,
        error: "يرجى إدخال كلمة مرور صالحة (3 خانات على الأقل)"
      };
    }

    const email = cleanId.includes("@") ? cleanId : `${cleanId.toLowerCase()}@trader.fastfx.com`;
    const user = sqlDb.registerUser(email, name || cleanId, subscriptionTier);
    setCurrentUser(user);
    try {
      localStorage.setItem(SESSION_KEY, user.email);
    } catch {}
    setIsAuthModalOpen(false);

    return {
      success: true,
      isAdmin: false,
      user
    };
  };

  const loginAsAdmin = (password?: string): LoginResult => {
    return login("admin", password || "201594");
  };

  const loginAsTrader = (): LoginResult => {
    return login("trader@fastfx.com", "12345678", "Trader");
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
  };

  const openAuthModal = (tab: "login" | "register" = "login") => {
    setActiveAuthTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Strictly check if account is active, email is not admin@fast-fx.uk, and has admin role
  const isAdmin = Boolean(
    currentUser &&
      currentUser.status !== "suspended" &&
      currentUser.email.toLowerCase() !== "admin@fast-fx.uk" &&
      (currentUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
        currentUser.role === "admin")
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAdmin,
        isLoggedIn: Boolean(currentUser),
        isAuthModalOpen,
        activeAuthTab,
        openAuthModal,
        closeAuthModal,
        login,
        loginAsAdmin,
        loginAsTrader,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
