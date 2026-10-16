import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Category, Product, StoreSettings } from '../types';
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
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  refreshProducts: () => Promise<void>;
  updateProductLocal: (updated: Product) => void;
  addProductLocal: (product: Product) => void;
  updateSettingsLocal: (settings: StoreSettings) => void;
  adminToken: string | null;
  adminEmail: string | null;
  isAdminAuthenticated: boolean;
  adminAuthLoading: boolean;
  verifyAdminSession: () => Promise<boolean>;
  loginAdmin: (token: string, email: string) => void;
  logoutAdmin: () => Promise<void>;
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
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Admin Authentication State
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('km_admin_token') || null;
    } catch {
      return null;
    }
  });
  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem('km_admin_email') || 'baigbaltee37@gmail.com';
    } catch {
      return 'baigbaltee37@gmail.com';
    }
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminAuthLoading, setAdminAuthLoading] = useState<boolean>(true);

  // Set current view with URL synchronization
  const setCurrentView = useCallback((view: CurrentView, updateHistory = true) => {
    setCurrentViewState(view);
    if (updateHistory && typeof window !== 'undefined') {
      const targetPath = getViewPath(view);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ view }, '', targetPath);
      }
    }
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const view = getInitialViewFromPath();
      setCurrentViewState(view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Verify Admin Session on mount and token changes
  const verifyAdminSession = useCallback(async (): Promise<boolean> => {
    const token = adminToken || localStorage.getItem('km_admin_token');
    if (!token) {
      setIsAdminAuthenticated(false);
      setAdminAuthLoading(false);
      return false;
    }

    try {
      const res = await fetch('/api/admin/verify', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.authenticated) {
          setIsAdminAuthenticated(true);
          if (data.email) {
            setAdminEmail(data.email);
            localStorage.setItem('km_admin_email', data.email);
          }
          setAdminAuthLoading(false);
          return true;
        }
      }

      // If invalid/expired
      localStorage.removeItem('km_admin_token');
      setAdminToken(null);
      setIsAdminAuthenticated(false);
      setAdminAuthLoading(false);
      return false;
    } catch (err) {
      console.error('Error verifying admin session:', err);
      setAdminAuthLoading(false);
      return false;
    }
  }, [adminToken]);

  useEffect(() => {
    verifyAdminSession();
  }, [verifyAdminSession]);

  const loginAdmin = useCallback((token: string, email: string) => {
    localStorage.setItem('km_admin_token', token);
    localStorage.setItem('km_admin_email', email);
    setAdminToken(token);
    setAdminEmail(email);
    setIsAdminAuthenticated(true);
    setCurrentView('admin');
  }, [setCurrentView]);

  const logoutAdmin = useCallback(async () => {
    const token = adminToken || localStorage.getItem('km_admin_token');
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {
        // ignore network error on logout
      }
    }
    localStorage.removeItem('km_admin_token');
    setAdminToken(null);
    setIsAdminAuthenticated(false);
    setCurrentView('admin-login');
  }, [adminToken, setCurrentView]);

  // Route protection: If unauthenticated user navigates to '/admin', redirect to '/admin/login'
  useEffect(() => {
    if (!adminAuthLoading && currentView === 'admin' && !isAdminAuthenticated) {
      setCurrentView('admin-login');
    }
  }, [currentView, isAdminAuthenticated, adminAuthLoading, setCurrentView]);

  // Fetch initial store data from server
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
        const data = await catRes.json();
        if (data.success && data.categories) {
          setCategories(data.categories);
        }
      }

      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      }
    } catch {
      // Offline fallback: keep initial data
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  // Sync scroll to top on view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, selectedCategory]);

  const updateProductLocal = (updated: Product) => {
    setProducts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
  };

  const addProductLocal = (newProd: Product) => {
    setProducts(prev => [newProd, ...prev]);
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
        searchQuery,
        setSearchQuery,
        isLoading,
        refreshProducts,
        updateProductLocal,
        addProductLocal,
        updateSettingsLocal,
        adminToken,
        adminEmail,
        isAdminAuthenticated,
        adminAuthLoading,
        verifyAdminSession,
        loginAdmin,
        logoutAdmin,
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
