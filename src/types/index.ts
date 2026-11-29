export type WeightOption = string;

export interface ProductVariant {
  weight: WeightOption;
  label: string;
  price: number; // in PKR
  stock: number;
  inStock: boolean;
  sku?: string;
}

export interface NutritionalInfo {
  calories: string;
  protein: string;
  fats: string;
  fiber: string;
}

export interface Product {
  id: string;
  name: string;
  urduName?: string;
  slug: string;
  categories: string[];
  description: string;
  origin: string; // e.g. "Hunza Valley, Gilgit-Baltistan"
  harvestSeason?: string;
  shelfLife: string;
  storageInfo: string;
  images: string[];
  variants: ProductVariant[];
  selectedVariantIndex?: number;
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isOrganic?: boolean;
  specialOfferDiscount?: number; // e.g. 10 for 10%
  tasteProfile?: string;
  adminNote?: string;
  archived?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  urduName?: string;
  slug: string;
  image: string;
  description: string;
  badge?: string;
}

export interface CartItem {
  id: string; // unique item id: productId + variantWeight
  productId: string;
  name: string;
  image: string;
  weight: WeightOption;
  weightLabel: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  notes?: string;
  paymentMethod: 'Cash on Delivery' | 'Direct Bank Transfer (Manual)';
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  customer: CustomerDetails;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  trackingNumber?: string;
  courier?: string; // e.g. "TCS", "Leopards Courier", "Trax"
  piiRedacted?: boolean;
}

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  productName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface StoreSettings {
  announcementText: string;
  announcementActive: boolean;
  standardDeliveryFee: number;
  freeDeliveryThreshold: number;
  specialOffer: {
    active: boolean;
    bannerTitle: string;
    bannerSubtitle: string;
    couponCode: string;
    discountPercent: number;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address?: string;
    workingHours: string;
  };
}

export type AdminRole = 'super_admin' | 'product_manager' | 'order_manager' | 'viewer';

export interface AdminUserSummary {
  id: string;
  email: string;
  name?: string;
  role: AdminRole;
  isActive: boolean;
  isSetupComplete?: boolean;
  twoFactorEnabled: boolean;
  failedLoginCount?: number;
  isLocked?: boolean;
  lockedUntil?: string | null;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt: string;
}

export interface AdminSessionInfo {
  id: string;
  adminId: string;
  email: string;
  role: AdminRole;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isCurrent?: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  category: 'auth' | 'product' | 'order' | 'admin' | 'settings' | 'security';
  target?: string;
  details: string;
  ip: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SecuritySettings {
  idleTimeoutMinutes: number;
  sessionMaxHours: number;
  require2FAForAdmins: boolean;
  maxFailedAttempts: number;
  lockoutMinutes: number;
}

