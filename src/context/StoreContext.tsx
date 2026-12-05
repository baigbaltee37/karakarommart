import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AdminRole, Category, Product, StoreSettings } from '../types';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_SETTINGS } from '../data/mockData';

export type CurrentView =
  | 'home'
  | 'shop'
  | 'category'
  | 'about'
  | 'contact'
  | 'faq'
  | 'checkout'
  | 'order-confirmation'
  | 'track'
  | 'admin'
  | 'admin-login'
  | 'policy-shipping'
  | 'policy-refund'
  | 'policy-privacy'
  | 'policy-terms';

export interface AdminLoginPayload {
  token: string;
  csrfToken: string;
  email: string;
  role: AdminRole;
  twoFactorEnabled?: boolean;
  mustConfigure2FA?: boolean;
}

interface StoreContextType {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  currentView: CurrentView;
  setCurrentView: (view: CurrentView, updateHistory?: boolean) => void;
  selectedCategory: string | null;
  setSelectedCategory: (catId: string | null) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  lastPlacedOrderNumber: string | null;
  setLastPlacedOrderNumber: (num: string | null) => void;
  lastPlacedOrderPhone: string | null;
  setLastPlacedOrderPhone: (phone: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  refreshProducts: () => Promise<void>;
  updateProductLocal: (updated: Product) => void;
  addProductLocal: (product: Product) => void;
  updateSettingsLocal: (settings: StoreSettings) => void;
  adminToken: string | null;
  csrfToken: string | null;
  adminEmail: string | null;
  adminRole: AdminRole | null;
  adminTwoFactorEnabled: boolean;
  setAdminTwoFactorEnabled: (val: boolean) => void;
  mustConfigure2FA: boolean;
  setMustConfigure2FA: (val: boolean) => void;
  isAdminAuthenticated: boolean;
  adminAuthLoading: boolean;
  verifyAdminSession: () => Promise<boolean>;
  loginAdmin: (payload: AdminLoginPayload) => void;
  logoutAdmin: () => Promise<void>;
  adminFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

function getInitialViewFromPath(): CurrentView {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase();
  if (path === '/admin/login') return 'admin-login';
  if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
  if (path === '/shop') return 'shop';
  if (path === '/about') return 'about';
  if (path === '/contact') return 'contact';
  if (path === '/faq') return 'faq';
  if (path === '/track') return 'track';
  if (path === '/checkout') return 'checkout';
  return 'home';
}

function getViewPath(view: CurrentView): string {
  switch (view) {
    case 'admin-login':
      return '/admin/login';
    case 'admin':
      return '/admin';
    case 'shop':
      return '/shop';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'faq':
      return '/faq';
    case 'track':
      return '/track';
    case 'checkout':
      return '/checkout';
    case 'home':
    default:
      return '/';
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [currentView, setCurrentViewState] = useState<CurrentView>(getInitialViewFromPath);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lastPlacedOrderNumber, setLastPlacedOrderNumber] = useState<string | null>(null);
  const [lastPlacedOrderPhone, setLastPlacedOrderPhone] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Admin session stored strictly in React memory + server HttpOnly cookie (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [adminTwoFactorEnabled, setAdminTwoFactorEnabled] = useState<boolean>(false);
  const [mustConfigure2FA, setMustConfigure2FA] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminAuthLoading, setAdminAuthLoading] = useState<boolean>(true);

  // Clear any legacy localStorage admin keys cleanly
  useEffect(() => {
    try {
      localStorage.removeItem('km_admin_token');
      localStorage.removeItem('km_admin_email');
    } catch {
      // ignore storage errors
    }
  }, []);

  const setCurrentView = useCallback((view: CurrentView, updateHistory = true) => {
    setCurrentViewState(view);
    if (updateHistory && typeof window !== 'undefined') {
      const targetPath = getViewPath(view);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ view }, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const view = getInitialViewFromPath();
      setCurrentViewState(view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const clearAdminState = useCallback(() => {
    setAdminToken(null);
    setCsrfToken(null);
    setAdminEmail(null);
    setAdminRole(null);
    setAdminTwoFactorEnabled(false);
    setMustConfigure2FA(false);
    setIsAdminAuthenticated(false);
  }, []);

  // Verify active Admin Session (HttpOnly cookie or memory Bearer token)
  const verifyAdminSession = useCallback(async (): Promise<boolean> => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }

      const res = await fetch('/api/admin/verify', {
        credentials: 'include',
        headers,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.authenticated) {
          setIsAdminAuthenticated(true);
          if (data.email) setAdminEmail(data.email);
          if (data.role) setAdminRole(data.role);
          if (data.csrfToken) setCsrfToken(data.csrfToken);
          setAdminTwoFactorEnabled(Boolean(data.twoFactorEnabled));
          setMustConfigure2FA(Boolean(data.mustConfigure2FA));
          setAdminAuthLoading(false);
          return true;
        }
      }

      clearAdminState();
      setAdminAuthLoading(false);
      return false;
    } catch {
      setAdminAuthLoading(false);
      return false;
    }
  }, [adminToken, clearAdminState]);

  useEffect(() => {
    verifyAdminSession();
    // Only probe existing cookie session once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginAdmin = useCallback(
    (payload: AdminLoginPayload) => {
      setAdminToken(payload.token);
      setCsrfToken(payload.csrfToken);
      setAdminEmail(payload.email);
      setAdminRole(payload.role);
      setAdminTwoFactorEnabled(Boolean(payload.twoFactorEnabled));
      setMustConfigure2FA(Boolean(payload.mustConfigure2FA));
      setIsAdminAuthenticated(true);
      setCurrentView('admin');
    },
    [setCurrentView]
  );

  const logoutAdmin = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch {
      // ignore network error on logout
    }
    clearAdminState();
    setCurrentView('admin-login');
  }, [adminToken, csrfToken, clearAdminState, setCurrentView]);

  const adminFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
      const headers = new Headers(init.headers || {});
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      if (csrfToken) {
        headers.set('X-CSRF-Token', csrfToken);
      }

      const res = await fetch(input, {
        ...init,
        credentials: 'include',
        headers,
      });

      if (res.status === 401) {
        clearAdminState();
        setCurrentView('admin-login');
      }

      return res;
    },
    [adminToken, csrfToken, clearAdminState, setCurrentView]
  );

  // Route protection: redirect unauthenticated visitors on /admin to /admin/login
  useEffect(() => {
    if (!adminAuthLoading && currentView === 'admin' && !isAdminAuthenticated) {
      setCurrentView('admin-login');
    }
  }, [currentView, isAdminAuthenticated, adminAuthLoading, setCurrentView]);

  const refreshProducts = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.products) {
          setProducts(data.products);
        }
      }

      const catRes = await fetch('/api/categories');
      if (catRes.ok) {
        const data = await res.json();
        if (data.success && data.categories) {
          setCategories(data.categories);
        }
      }

      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      }
    } catch {
      // Offline fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, selectedCategory]);

  const updateProductLocal = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const addProductLocal = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
  };

  const updateSettingsLocal = (newSettings: StoreSettings) => {
    setSettings(newSettings);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        settings,
        currentView,
        setCurrentView,
        selectedCategory,
        setSelectedCategory,
        selectedProduct,
        setSelectedProduct,
        lastPlacedOrderNumber,
        setLastPlacedOrderNumber,
        lastPlacedOrderPhone,
        setLastPlacedOrderPhone,
        searchQuery,
        setSearchQuery,
        isLoading,
        refreshProducts,
        updateProductLocal,
        addProductLocal,
        updateSettingsLocal,
        adminToken,
        csrfToken,
        adminEmail,
        adminRole,
        adminTwoFactorEnabled,
        setAdminTwoFactorEnabled,
        mustConfigure2FA,
        setMustConfigure2FA,
        isAdminAuthenticated,
        adminAuthLoading,
        verifyAdminSession,
        loginAdmin,
        logoutAdmin,
        adminFetch,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
