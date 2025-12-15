import { create } from "zustand";
import type { User } from "../types";
import Cookies from "js-cookie";

interface AuthState {
  user: User | null;
  token: string | null;
  tokenExpiry: number | null;
  isAuthenticated: boolean;
  login: (token: string, user: User, expiresIn?: number) => void;
  logout: () => void;
  setUser: (user: User) => void;
  initializeAuth: () => void;
  checkTokenExpiry: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  tokenExpiry: null,
  isAuthenticated: false,

  login: (token: string, user: User, expiresIn?: number) => {
    console.log("💾 Storing token in cookie:", token ? `${token.substring(0, 20)}...` : "NO TOKEN");
    console.log("💾 Storing user:", user);
    console.log("⏰ Token expires in:", expiresIn, "seconds");
    
    // Calculate expiry time (default 7 days if not provided)
    const expiryDays = expiresIn ? expiresIn / (24 * 60 * 60) : 7;
    const expiryTime = expiresIn ? Date.now() + expiresIn * 1000 : Date.now() + 7 * 24 * 60 * 60 * 1000;
    
    Cookies.set("admin_token", token, { expires: expiryDays });
    Cookies.set("admin_token_expiry", expiryTime.toString(), { expires: expiryDays });
    
    // IMPORTANT: Save user to localStorage for permission checks
    localStorage.setItem("user", JSON.stringify(user));
    console.log("💾 User saved to localStorage:", user);
    
    console.log("✅ Token saved to cookie, verifying...");
    const savedToken = Cookies.get("admin_token");
    console.log("🔍 Retrieved token:", savedToken ? `${savedToken.substring(0, 20)}...` : "NOT FOUND");
    
    set({
      token,
      user,
      tokenExpiry: expiryTime,
      isAuthenticated: true,
    });
  },

  logout: () => {
    Cookies.remove("admin_token");
    Cookies.remove("admin_token_expiry");
    localStorage.removeItem("user");
    set({
      user: null,
      token: null,
      tokenExpiry: null,
      isAuthenticated: false,
    });
  },

  setUser: (user: User) => {
    // Also save to localStorage for permission checks
    localStorage.setItem("user", JSON.stringify(user));
    set({ user });
  },

  initializeAuth: () => {
    const token = Cookies.get("admin_token");
    const expiryStr = Cookies.get("admin_token_expiry");
    const tokenExpiry = expiryStr ? parseInt(expiryStr) : null;
    const userStr = localStorage.getItem("user");
    
    console.log("🔄 Initializing auth, token from cookie:", token ? `${token.substring(0, 20)}...` : "NO TOKEN");
    console.log("⏰ Token expiry:", tokenExpiry ? new Date(tokenExpiry).toLocaleString() : "NO EXPIRY");
    console.log("👤 User from localStorage:", userStr ? "FOUND" : "NOT FOUND");
    
    // Check if token exists and not expired
    if (token && tokenExpiry && Date.now() < tokenExpiry) {
      const user = userStr ? JSON.parse(userStr) : null;
      console.log("👤 Parsed user:", user);
      
      set({
        token,
        user,
        tokenExpiry,
        isAuthenticated: true,
      });
      console.log("✅ Auth initialized with valid token and user");
    } else {
      if (token && tokenExpiry && Date.now() >= tokenExpiry) {
        console.warn("⚠️ Token expired, clearing...");
        Cookies.remove("admin_token");
        Cookies.remove("admin_token_expiry");
        localStorage.removeItem("user");
      }
      set({
        token: null,
        user: null,
        tokenExpiry: null,
        isAuthenticated: false,
      });
      console.log("❌ No valid token found, auth not initialized");
    }
  },

  checkTokenExpiry: () => {
    const { tokenExpiry } = get();
    if (!tokenExpiry) return false;
    
    const isExpired = Date.now() >= tokenExpiry;
    if (isExpired) {
      console.warn("⚠️ Token has expired");
      get().logout();
    }
    return !isExpired;
  },
}));
