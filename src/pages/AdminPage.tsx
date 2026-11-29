import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Package,
  Layers,
  Settings as SettingsIcon,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Plus,
  Edit2,
  Archive,
  Trash2,
  Search,
  Eye,
  Upload,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminRole, Order, OrderStatus, Product, ProductVariant } from '../types';
import { PRODUCT_IMAGE_PRESETS } from '../data/mockData';
import { AdminSecurityPanel } from '../components/AdminSecurityPanel';

const ROLE_DISPLAY: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  product_manager: 'Product Manager',
  order_manager: 'Order Manager',
  viewer: 'Viewer (Read-Only)',
};

export const AdminPage: React.FC = () => {
  const {
    adminEmail,
    adminRole,
    adminTwoFactorEnabled,
    mustConfigure2FA,
    isAdminAuthenticated,
    adminAuthLoading,
    logoutAdmin,
    adminFetch,
    settings,
    updateSettingsLocal,
    products,
    refreshProducts,
    categories,
    setCurrentView
  } = useStore();

  const canManageOrders = adminRole === 'super_admin' || adminRole === 'order_manager';
  const canViewOrders = canManageOrders || adminRole === 'viewer';
  const canManageProducts = adminRole === 'super_admin' || adminRole === 'product_manager';
  const canViewCatalog = canManageProducts || adminRole === 'viewer';
  const canManageSettings = adminRole === 'super_admin';

  // Admin tabs
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'categories' | 'settings' | 'security'>('orders');

  // Ensure initial active tab matches role permissions
  useEffect(() => {
    if (mustConfigure2FA) {
      setActiveTab('security');
      return;
    }
    if (adminRole === 'product_manager' && activeTab === 'orders') {
      setActiveTab('products');
    } else if (adminRole === 'order_manager' && (activeTab === 'products' || activeTab === 'categories' || activeTab === 'settings')) {
      setActiveTab('orders');
    } else if (!canManageSettings && activeTab === 'settings') {
      setActiveTab(canViewOrders ? 'orders' : 'security');
    }
  }, [adminRole, mustConfigure2FA, activeTab, canManageSettings, canViewOrders]);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [isFetchingOrders, setIsFetchingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Product editing / creation state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productSaveError, setProductSaveError] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadMessage, setImageUploadMessage] = useState('');
  const [productForm, setProductForm] = useState<{
    name: string;
    urduName: string;
    origin: string;
    categories: string[];
    description: string;
    imageUrl: string;
    variants: ProductVariant[];
    tasteProfile: string;
    shelfLife: string;
    storageInfo: string;
    adminNote: string;
    isBestSeller: boolean;
    isFeatured: boolean;
    isOrganic: boolean;
  }>({
    name: '',
    urduName: '',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    categories: ['dried-apricots'],
    description: '',
    imageUrl: '/images/products/apricot_double.jpg',
    variants: [
      { weight: 'Half kg', label: 'Half kg (500 g)', price: 800, stock: 30, inStock: true },
      { weight: '1 kg', label: '1 kg Pack', price: 1500, stock: 20, inStock: true },
    ],
    tasteProfile: 'Pure Mountain Harvest',
    shelfLife: '12 Months',
    storageInfo: 'Store in an airtight container away from moisture and direct sunlight.',
    adminNote: '',
    isBestSeller: false,
    isFeatured: false,
    isOrganic: false,
  });

  // Category management state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    urduName: '',
    image: '/images/products/apricot_double.jpg',
    description: '',
  });
  const [categoryMessage, setCategoryMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sync settingsForm if settings changes
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Fetch orders when authenticated and permitted
  const fetchAdminOrders = async () => {
    if (!canViewOrders) return;
    setIsFetchingOrders(true);
    try {
      const res = await adminFetch('/api/admin/orders');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsFetchingOrders(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated && canViewOrders) {
      fetchAdminOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminAuthenticated, canViewOrders]);

  // Route Protection Check
  if (adminAuthLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-3 border-[#0D3022] border-t-[#C59B27] rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-slate-600">Verifying Admin Session Security...</p>
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-sm space-y-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-bold text-slate-900">
              Admin Access Restricted
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              This dashboard is strictly protected. You must authenticate with the verified store administrator account to view customer orders, modify products, or change prices.
            </p>
          </div>
          <button
            onClick={() => setCurrentView('admin-login')}
            className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
            <span>Go to Admin Login (/admin/login)</span>
          </button>
        </div>
      </div>
    );
  }

  // Handle order status update
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    if (!canManageOrders) return;
    setStatusUpdating(orderId);
    try {
      const res = await adminFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.order) {
          setOrders(prev => prev.map(o => (o.id === orderId ? data.order : o)));
          if (selectedOrder && selectedOrder.id === orderId) {
            setSelectedOrder(data.order);
          }
        }
      }
    } catch {
      // ignore
    } finally {
      setStatusUpdating(null);
    }
  };

  // Handle delete order
  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (!canManageOrders) return;
    if (!confirm(`Are you sure you want to remove order ${orderNumber} from the system?`)) return;

    try {
      const res = await adminFetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(null);
        }
      }
    } catch {
      // ignore
    }
  };

  // Handle save settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageSettings) return;

    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.settings) {
          updateSettingsLocal(data.settings);
          setSettingsSaved(true);
          setTimeout(() => setSettingsSaved(false), 2500);
        }
      }
    } catch {
      // ignore
    }
  };

  // Handle verified local image upload
  const handleProductPhotoUpload = async (file: File) => {
    setProductSaveError('');
    setImageUploadMessage('');
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setProductSaveError('Only JPEG, PNG, and WebP photographs are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProductSaveError('Photo must be 5 MB or smaller.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const res = await adminFetch('/api/admin/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData: dataUrl, mimeType: file.type }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setProductForm((prev) => ({ ...prev, imageUrl: data.url }));
        setImageUploadMessage('Authentic photo uploaded and verified!');
      } else {
        setProductSaveError(data.message || 'Image upload failed security verification.');
      }
    } catch {
      setProductSaveError('Error uploading product photo.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Handle save product (create or edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageProducts) return;
    setProductSaveError('');

    const sanitizedVariants: ProductVariant[] = productForm.variants
      .filter((v) => v.weight.trim() !== '')
      .map((v) => {
        const stockNum = Math.max(0, Number(v.stock) || 0);
        const priceNum = Math.max(0, Number(v.price) || 0);
        return {
          weight: v.weight.trim(),
          label: v.label.trim() || v.weight.trim(),
          price: priceNum,
          stock: stockNum,
          inStock: stockNum > 0,
        };
      });

    if (sanitizedVariants.length === 0) {
      setProductSaveError('Please add at least one package weight/price variant.');
      return;
    }

    if (productForm.categories.length === 0) {
      setProductSaveError('Please select at least one category.');
      return;
    }

    const existingImages = editingProduct?.images?.slice(1) || [];
    const primaryImage = productForm.imageUrl.trim() || '/images/products/photo_pending.svg';

    const payload = {
      name: productForm.name.trim(),
      urduName: productForm.urduName.trim() || undefined,
      origin: productForm.origin.trim(),
      categories: productForm.categories,
      description: productForm.description.trim(),
      tasteProfile: productForm.tasteProfile.trim() || 'Natural Mountain Harvest',
      shelfLife: productForm.shelfLife.trim() || '12 Months',
      storageInfo: productForm.storageInfo.trim() || 'Store in an airtight container away from moisture.',
      adminNote: productForm.adminNote.trim() || undefined,
      images: [primaryImage, ...existingImages.filter((img) => img !== primaryImage)],
      variants: sanitizedVariants,
      isBestSeller: productForm.isBestSeller,
      isFeatured: productForm.isFeatured,
      isOrganic: productForm.isOrganic,
      rating: editingProduct?.rating || 5.0,
      reviewCount: editingProduct?.reviewCount || 1,
    };

    setIsSavingProduct(true);
    try {
      if (editingProduct) {
        const res = await adminFetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          await refreshProducts();
          setEditingProduct(null);
          setIsCreatingProduct(false);
        } else {
          setProductSaveError(data.message || 'Failed to update product.');
        }
      } else {
        const res = await adminFetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          await refreshProducts();
          setIsCreatingProduct(false);
        } else {
          setProductSaveError(data.message || 'Failed to create product.');
        }
      }
    } catch {
      setProductSaveError('Network error saving product.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Handle archive/unarchive product
  const handleArchiveProduct = async (productId: string) => {
    if (!canManageProducts) return;
    try {
      const res = await adminFetch(`/api/admin/products/${productId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshProducts();
      }
    } catch {
      // ignore
    }
  };

  // Handle permanent delete product
  const handleDeleteProductPermanent = async (productId: string, productName: string) => {
    if (!canManageProducts) return;
    if (!confirm(`Are you sure you want to permanently delete "${productName}" from the store catalog? This cannot be undone.`)) return;

    try {
      const res = await adminFetch(`/api/admin/products/${productId}?permanent=true`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshProducts();
      }
    } catch {
      // ignore
    }
  };

  // Handle create category
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageProducts || !categoryForm.name.trim()) return;

    try {
      const res = await adminFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCategoryMessage({ type: 'success', text: `Category "${categoryForm.name}" created successfully!` });
        setCategoryForm({
          name: '',
          urduName: '',
          image: '/images/products/apricot_double.jpg',
          description: '',
        });
        setIsCreatingCategory(false);
        await refreshProducts();
        setTimeout(() => setCategoryMessage(null), 3000);
      } else {
        setCategoryMessage({ type: 'error', text: data.message || 'Failed to create category' });
      }
    } catch {
      setCategoryMessage({ type: 'error', text: 'Server error creating category' });
    }
  };

  // Handle delete category
  const handleDeleteCategory = async (catId: string, catName: string) => {
    if (!canManageProducts) return;
    if (!confirm(`Are you sure you want to delete category "${catName}"?`)) return;

    try {
      const res = await adminFetch(`/api/admin/categories/${catId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCategoryMessage({ type: 'success', text: `Category "${catName}" deleted.` });
        await refreshProducts();
        setTimeout(() => setCategoryMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'all' && o.status !== orderFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      const matchNum = o.orderNumber.toLowerCase().includes(q);
      const matchName = o.customer.fullName.toLowerCase().includes(q);
      const matchPhone = o.customer.phone.toLowerCase().includes(q);
      const matchCity = o.customer.city.toLowerCase().includes(q);
      return matchNum || matchName || matchPhone || matchCity;
    }
    return true;
  });

  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0);
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const processingCount = orders.filter((o) => o.status === 'Processing').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#E6DEC8] gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Live Operations Control
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-600 font-mono bg-slate-100 px-2 py-0.5 rounded-md">
              {adminEmail}
            </span>
            {adminRole && (
              <span className="text-[11px] font-bold bg-[#0D3022] text-[#C59B27] px-2 py-0.5 rounded-md">
                {ROLE_DISPLAY[adminRole]}
              </span>
            )}
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${adminTwoFactorEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {adminTwoFactorEnabled ? '2FA Verified' : '2FA Off'}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            KARAKAROM MART Management
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {canViewOrders && (
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeTab === 'orders' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
                }`}
              >
                Orders ({orders.length})
              </button>
            )}
            {canViewCatalog && (
              <button
                onClick={() => setActiveTab('products')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeTab === 'products' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
                }`}
              >
                Products ({products.length})
              </button>
            )}
            {canViewCatalog && (
              <button
                onClick={() => setActiveTab('categories')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeTab === 'categories' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
                }`}
              >
                Categories ({categories.length})
              </button>
            )}
            {canManageSettings && (
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeTab === 'settings' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
                }`}
              >
                Store Settings
              </button>
            )}
            <button
              onClick={() => setActiveTab('security')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'security' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
              }`}
            >
              Security
            </button>
          </div>

          <button
            onClick={() => logoutAdmin()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
            title="Log Out of Admin Panel"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>

      {/* Global Category Alert Message */}
      {categoryMessage && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
            categoryMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{categoryMessage.text}</span>
          <button onClick={() => setCategoryMessage(null)} className="text-slate-400 hover:text-black">✕</button>
        </div>
      )}

      {/* TAB 1: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Metrics summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#E6DEC8] shadow-xs">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Revenue (COD & WA)</span>
              <p className="font-serif text-xl font-bold text-[#0D3022] mt-0.5">
                Rs. {totalRevenue.toLocaleString('en-PK')}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E6DEC8] shadow-xs">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Pending Orders</span>
              <p className="font-serif text-xl font-bold text-amber-600 mt-0.5">{pendingCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E6DEC8] shadow-xs">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Processing / Packing</span>
              <p className="font-serif text-xl font-bold text-blue-600 mt-0.5">{processingCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E6DEC8] shadow-xs">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Delivered</span>
              <p className="font-serif text-xl font-bold text-emerald-700 mt-0.5">{deliveredCount}</p>
            </div>
          </div>

          {/* Controls: Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder="Search by order #, customer, phone, city..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {['all', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap capitalize transition-colors ${
                    orderFilter === st
                      ? 'bg-[#0D3022] text-white font-semibold'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-slate-500 border-b border-[#E6DEC8]">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Total (PKR)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        {isFetchingOrders ? 'Loading orders...' : 'No orders found matching your search.'}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#0D3022]">
                          {ord.orderNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(ord.createdAt).toLocaleDateString('en-PK', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{ord.customer.fullName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{ord.customer.phone}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{ord.customer.city}</td>
                        <td className="py-3 px-4 font-medium">
                          {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          Rs. {ord.total.toLocaleString('en-PK')}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.status}
                            disabled={statusUpdating === ord.id || !canManageOrders}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-60 ${
                              ord.status === 'Pending'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : ord.status === 'Confirmed'
                                ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                : ord.status === 'Processing'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : ord.status === 'Shipped'
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : ord.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="p-1.5 text-slate-500 hover:text-[#0D3022] hover:bg-slate-100 rounded-lg transition-colors"
                            title="View order details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canManageOrders && (
                            <button
                              onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete order"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900">Karakoram Mart Catalog Management</h2>
              <p className="text-xs text-slate-500">
                Edit product names, PKR prices, package weights, images, and stock quantities anytime.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <input
                  type="text"
                  placeholder="Search catalog products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              </div>
              {canManageProducts && (
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProductSaveError('');
                    setImageUploadMessage('');
                    setProductForm({
                      name: '',
                      urduName: '',
                      origin: 'Hunza Valley, Gilgit-Baltistan',
                      categories: [categories[0]?.id || 'dried-apricots'],
                      description: '',
                      imageUrl: '/images/products/apricot_double.jpg',
                      variants: [
                        { weight: 'Half kg', label: 'Half kg (500 g)', price: 800, stock: 30, inStock: true },
                        { weight: '1 kg', label: '1 kg Pack', price: 1500, stock: 20, inStock: true },
                      ],
                      tasteProfile: 'Pure Mountain Harvest',
                      shelfLife: '12 Months',
                      storageInfo: 'Store in an airtight container away from moisture and direct sunlight.',
                      adminNote: '',
                      isBestSeller: false,
                      isFeatured: false,
                      isOrganic: false,
                    });
                    setIsCreatingProduct(true);
                  }}
                  className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-[#C59B27]" />
                  <span>Add New Product</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products
              .filter((p) => {
                if (!productSearch.trim()) return true;
                const q = productSearch.toLowerCase();
                return (
                  p.name.toLowerCase().includes(q) ||
                  p.origin.toLowerCase().includes(q) ||
                  p.categories.some((c) => c.toLowerCase().includes(q))
                );
              })
              .map((p) => (
              <div
                key={p.id}
                className={`bg-white p-4 rounded-xl border ${p.archived ? 'opacity-60 border-dashed border-slate-300' : 'border-[#E6DEC8]'} flex flex-col justify-between shadow-xs`}
              >
                <div>
                  <div className="flex gap-3.5 mb-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-16 h-16 rounded-lg object-cover bg-slate-100 flex-shrink-0 border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-semibold text-xs text-slate-900 truncate">{p.name}</h3>
                        <div className="flex items-center gap-1">
                          {p.images[0]?.includes('photo_pending') && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">Photo Pending</span>
                          )}
                          {p.archived && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Archived</span>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{p.origin}</p>
                      <div className="text-[11px] font-bold text-[#0D3022] mt-1 line-clamp-2">
                        {p.variants.map((v) => `${v.weight}: Rs. ${v.price.toLocaleString('en-PK')}`).join(' · ')}
                      </div>
                    </div>
                  </div>

                  {p.adminNote && (
                    <div className="mb-2.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>{p.adminNote}</span>
                    </div>
                  )}

                  {/* Stock Breakdown */}
                  <div className="bg-[#FAF7F2] p-2 rounded-lg border border-[#E6DEC8]/60 text-[11px] flex flex-wrap justify-around gap-2 text-center mb-3">
                    {p.variants.map((v) => (
                      <div key={v.weight} className="min-w-[64px]">
                        <span className="text-slate-400 block truncate">{v.weight}</span>
                        <span className={`font-bold ${v.stock < 10 ? 'text-rose-600' : 'text-slate-700'}`}>
                          {v.stock} pcs
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {canManageProducts && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setProductSaveError('');
                        setImageUploadMessage('');
                        setProductForm({
                          name: p.name,
                          urduName: p.urduName || '',
                          origin: p.origin,
                          categories: p.categories.length > 0 ? p.categories : [categories[0]?.id || 'dried-apricots'],
                          description: p.description,
                          imageUrl: p.images[0] || '/images/products/photo_pending.svg',
                          variants: p.variants.map((v) => ({ ...v })),
                          tasteProfile: p.tasteProfile || '',
                          shelfLife: p.shelfLife || '12 Months',
                          storageInfo: p.storageInfo || '',
                          adminNote: p.adminNote || '',
                          isBestSeller: !!p.isBestSeller,
                          isFeatured: !!p.isFeatured,
                          isOrganic: !!p.isOrganic,
                        });
                        setIsCreatingProduct(true);
                      }}
                      className="text-[#0D3022] font-semibold hover:underline flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>

                    <button
                      onClick={() => handleArchiveProduct(p.id)}
                      className="text-slate-600 hover:text-slate-900 font-semibold text-xs ml-auto flex items-center gap-1"
                      title={p.archived ? 'Restore to storefront' : 'Hide from storefront'}
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>{p.archived ? 'Restore' : 'Archive'}</span>
                    </button>

                    <button
                      onClick={() => handleDeleteProductPermanent(p.id, p.name)}
                      className="text-rose-600 hover:text-rose-800 font-semibold text-xs flex items-center gap-1"
                      title="Permanently delete from database"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900">Karakoram Mart Categories</h2>
              <p className="text-xs text-slate-500">
                Organize products into Dried Apricots, Walnuts & Kilow, Berries & Figs, Shilajit & Herbs, and Oils & Jams.
              </p>
            </div>
            {canManageProducts && (
              <button
                onClick={() => setIsCreatingCategory(true)}
                className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-4 h-4 text-[#C59B27]" />
                <span>Add New Category</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const productCount = products.filter(p => p.categories.includes(cat.id)).length;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-xl border border-[#E6DEC8] overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="relative h-28 bg-slate-100">
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-3 right-3 text-white">
                      <div className="text-xs font-bold leading-tight">{cat.name}</div>
                      {cat.urduName && (
                        <div className="text-[11px] text-[#FAF7F2]/80 font-serif">{cat.urduName}</div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 text-xs space-y-2">
                    <p className="text-slate-500 text-[11px] line-clamp-2">{cat.description || 'Premium harvest selection.'}</p>
                    <div className="flex items-center justify-between text-slate-400 text-[11px] pt-2 border-t border-slate-100">
                      <span>{productCount} {productCount === 1 ? 'Product' : 'Products'}</span>
                      {canManageProducts && (
                        <button
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="text-rose-600 hover:text-rose-800 flex items-center gap-1 font-semibold"
                          title="Delete category"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS (SUPER ADMIN) */}
      {activeTab === 'settings' && canManageSettings && (
        <div className="max-w-3xl">
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Storefront &amp; Delivery Configuration
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates take effect immediately on the live storefront.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              {/* Announcement Bar */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Announcement Bar Text
                </label>
                <input
                  type="text"
                  value={settingsForm.announcementText}
                  onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
              </div>

              {/* Delivery Fees */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Standard Courier Fee (PKR)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.standardDeliveryFee}
                    onChange={(e) => setSettingsForm({ ...settingsForm, standardDeliveryFee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Free Delivery Threshold (PKR)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.freeDeliveryThreshold}
                    onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryThreshold: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  />
                </div>
              </div>

              {/* Special Harvest Offer */}
              <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-3">
                <h3 className="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                  Homepage Special Promotion
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Promotion Title</label>
                  <input
                    type="text"
                    value={settingsForm.specialOffer.bannerTitle}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      specialOffer: { ...settingsForm.specialOffer, bannerTitle: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Code</label>
                    <input
                      type="text"
                      value={settingsForm.specialOffer.couponCode}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        specialOffer: { ...settingsForm.specialOffer, couponCode: e.target.value.toUpperCase() }
                      })}
                      className="w-full px-3 py-2 text-xs uppercase bg-white border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Discount %</label>
                    <input
                      type="number"
                      value={settingsForm.specialOffer.discountPercent}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        specialOffer: { ...settingsForm.specialOffer, discountPercent: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Contact & WhatsApp Ordering */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Support</label>
                  <input
                    type="text"
                    placeholder="e.g. +92 315 5449778"
                    value={settingsForm.contact.phone}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, phone: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 923155449778"
                    value={settingsForm.contact.whatsapp}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, whatsapp: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Inquiries</label>
                  <input
                    type="email"
                    placeholder="e.g. skardubhai1@gmail.com"
                    value={settingsForm.contact.email}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, email: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Operating Hours</label>
                  <input
                    type="text"
                    placeholder="e.g. Open 24 Hours"
                    value={settingsForm.contact.workingHours}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, workingHours: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              {settingsSaved && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Store configuration saved successfully!</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-colors shadow-sm"
              >
                Save Store Settings
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: SECURITY & ACCESS CONTROL */}
      {activeTab === 'security' && <AdminSecurityPanel />}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {isCreatingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-[#E6DEC8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsCreatingProduct(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              {productSaveError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{productSaveError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Product Name</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Apricot Double"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Urdu Name (Optional)</label>
                  <input
                    type="text"
                    value={productForm.urduName}
                    onChange={(e) => setProductForm({ ...productForm, urduName: e.target.value })}
                    placeholder="e.g. ڈبل خوبانی"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Mountain Origin</label>
                  <input
                    type="text"
                    value={productForm.origin}
                    onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })}
                    placeholder="e.g. Hunza Valley, Gilgit-Baltistan"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Shelf Life</label>
                  <input
                    type="text"
                    value={productForm.shelfLife}
                    onChange={(e) => setProductForm({ ...productForm, shelfLife: e.target.value })}
                    placeholder="e.g. 12 Months"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1.5">Categories (Select one or more)</label>
                <div className="flex flex-wrap gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  {categories.map((c) => {
                    const checked = productForm.categories.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border cursor-pointer text-[11px] font-medium transition-colors ${
                          checked
                            ? 'bg-[#0D3022] text-white border-[#0D3022]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? productForm.categories.filter((id) => id !== c.id)
                              : [...productForm.categories, c.id];
                            setProductForm({ ...productForm, categories: next });
                          }}
                        />
                        <span>{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Taste / Quality Profile</label>
                  <input
                    type="text"
                    value={productForm.tasteProfile}
                    onChange={(e) => setProductForm({ ...productForm, tasteProfile: e.target.value })}
                    placeholder="e.g. Rich Honeyed Sweetness"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Admin Verification Note (Optional)</label>
                  <input
                    type="text"
                    value={productForm.adminNote}
                    onChange={(e) => setProductForm({ ...productForm, adminNote: e.target.value })}
                    placeholder="Internal reminder (e.g. Verify price before publishing)"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              {/* Image URL + Verified Upload + Preset Selector + Thumbnail Preview */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block font-semibold">Product Photograph (Real Camera Photo)</label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0D3022] hover:bg-[#114232] text-white rounded-lg cursor-pointer text-[11px] font-semibold">
                    <Upload className="w-3.5 h-3.5 text-[#C59B27]" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload Photo (JPG/PNG/WebP)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={isUploadingImage}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleProductPhotoUpload(file);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
                {imageUploadMessage && (
                  <p className="text-[11px] text-emerald-700 font-medium">{imageUploadMessage}</p>
                )}
                <div className="flex gap-3 items-center">
                  <img
                    src={productForm.imageUrl || '/images/products/photo_pending.svg'}
                    alt="Preview"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white flex-shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                      placeholder="/images/products/apricot_double.jpg or upload above"
                      className="w-full px-3 py-1.5 border rounded-lg bg-white font-mono text-[11px]"
                      required
                    />
                    <select
                      value={PRODUCT_IMAGE_PRESETS.some((p) => p.url === productForm.imageUrl) ? productForm.imageUrl : ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          setProductForm({ ...productForm, imageUrl: e.target.value });
                        }
                      }}
                      className="w-full px-2.5 py-1 border rounded-lg bg-white text-[11px] text-slate-700"
                    >
                      <option value="">Choose from verified product photographs...</option>
                      {PRODUCT_IMAGE_PRESETS.map((preset) => (
                        <option key={preset.url} value={preset.url}>
                          {preset.label} ({preset.url})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dynamic Variants and Prices in PKR */}
              <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    Package Weights, PKR Prices & Stock Quantities
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm({
                        ...productForm,
                        variants: [
                          ...productForm.variants,
                          { weight: '500g', label: '500 g Pack', price: 1000, stock: 25, inStock: true }
                        ]
                      })
                    }
                    className="px-2.5 py-1 bg-[#0D3022] text-white text-[11px] font-semibold rounded-lg hover:bg-[#114232] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-[#C59B27]" />
                    <span>Add Weight Option</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {productForm.variants.map((variant, idx) => (
                    <div
                      key={idx}
                      className="bg-white p-2.5 rounded-lg border border-slate-200 grid grid-cols-2 sm:grid-cols-12 gap-2 items-end"
                    >
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] text-slate-500 mb-0.5">Weight / Unit</label>
                        <input
                          type="text"
                          value={variant.weight}
                          onChange={(e) => {
                            const updated = [...productForm.variants];
                            updated[idx] = { ...updated[idx], weight: e.target.value };
                            setProductForm({ ...productForm, variants: updated });
                          }}
                          placeholder="e.g. Half kg, 10g"
                          className="w-full px-2 py-1 border rounded text-xs"
                          required
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] text-slate-500 mb-0.5">Display Label</label>
                        <input
                          type="text"
                          value={variant.label}
                          onChange={(e) => {
                            const updated = [...productForm.variants];
                            updated[idx] = { ...updated[idx], label: e.target.value };
                            setProductForm({ ...productForm, variants: updated });
                          }}
                          placeholder="e.g. Half kg (500 g)"
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-0.5">Price (Rs.)</label>
                        <input
                          type="number"
                          min="0"
                          value={variant.price}
                          onChange={(e) => {
                            const updated = [...productForm.variants];
                            updated[idx] = { ...updated[idx], price: Number(e.target.value) };
                            setProductForm({ ...productForm, variants: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-xs"
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-0.5">Stock</label>
                        <input
                          type="number"
                          min="0"
                          value={variant.stock}
                          onChange={(e) => {
                            const stockVal = Number(e.target.value);
                            const updated = [...productForm.variants];
                            updated[idx] = { ...updated[idx], stock: stockVal, inStock: stockVal > 0 };
                            setProductForm({ ...productForm, variants: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-xs"
                          required
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={productForm.variants.length <= 1}
                          onClick={() => {
                            const updated = productForm.variants.filter((_, i) => i !== idx);
                            setProductForm({ ...productForm, variants: updated });
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded disabled:opacity-30"
                          title="Remove weight option"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                    className="rounded text-[#0D3022]"
                  />
                  <span>Best Seller</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                    className="rounded text-[#0D3022]"
                  />
                  <span>Featured Specialty</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                  <input
                    type="checkbox"
                    checked={productForm.isOrganic}
                    onChange={(e) => setProductForm({ ...productForm, isOrganic: e.target.checked })}
                    className="rounded text-[#0D3022]"
                  />
                  <span>Organic Mountain Grade</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingProduct(false)}
                  className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="px-5 py-2 bg-[#0D3022] text-[#FAF7F2] font-semibold rounded-lg hover:bg-[#114232] disabled:opacity-50"
                >
                  {isSavingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY CREATE MODAL */}
      {isCreatingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E6DEC8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Add New Category
              </h3>
              <button
                onClick={() => setIsCreatingCategory(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Category Name</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="e.g. Mountain Botanicals"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Urdu Name (Optional)</label>
                <input
                  type="text"
                  value={categoryForm.urduName}
                  onChange={(e) => setCategoryForm({ ...categoryForm, urduName: e.target.value })}
                  placeholder="e.g. پہاڑی جڑی بوٹیاں"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="e.g. High-altitude organic harvest from Gilgit-Baltistan"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Image Path or URL</label>
                <input
                  type="text"
                  value={categoryForm.image}
                  onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                  placeholder="/images/products/apricot_double.jpg"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono text-[11px]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingCategory(false)}
                  className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0D3022] text-[#FAF7F2] font-semibold rounded-lg hover:bg-[#114232]"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E6DEC8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] text-slate-400 font-mono">Order Reference</span>
                <h3 className="font-mono text-lg font-bold text-[#0D3022]">{selectedOrder.orderNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-black font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-2 text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p><strong>Customer Name:</strong> {selectedOrder.customer.fullName}</p>
              <p><strong>Phone Number:</strong> {selectedOrder.customer.phone}</p>
              {selectedOrder.customer.email && <p><strong>Email:</strong> {selectedOrder.customer.email}</p>}
              <p><strong>Delivery Address:</strong> {selectedOrder.customer.address}, {selectedOrder.customer.city}</p>
              {selectedOrder.customer.notes && <p><strong>Order Notes:</strong> {selectedOrder.customer.notes}</p>}
              <p><strong>Payment Method:</strong> {selectedOrder.customer.paymentMethod || 'Cash on Delivery'}</p>
              <p><strong>Current Status:</strong> <span className="font-bold text-[#0D3022]">{selectedOrder.status}</span></p>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-xs font-bold text-slate-900 block mb-2">Ordered Items:</span>
              <div className="divide-y divide-slate-100 text-xs max-h-48 overflow-y-auto">
                {selectedOrder.items.map((i) => (
                  <div key={i.id} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-medium text-slate-800">{i.name}</span>
                      <span className="text-slate-400 block text-[11px]">
                        Weight: {i.weightLabel || i.weight} · Qty: {i.quantity}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      Rs. {(i.unitPrice * i.quantity).toLocaleString('en-PK')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span>Rs. {selectedOrder.subtotal?.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Delivery Charges:</span>
                <span>{selectedOrder.deliveryFee ? `Rs. ${selectedOrder.deliveryFee}` : 'Free'}</span>
              </div>
              {selectedOrder.discount ? (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount:</span>
                  <span>- Rs. {selectedOrder.discount.toLocaleString('en-PK')}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-bold text-slate-900 text-sm pt-1 border-t border-slate-100">
                <span>Final Total:</span>
                <span className="text-[#0D3022]">Rs. {selectedOrder.total?.toLocaleString('en-PK')}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full py-2.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
