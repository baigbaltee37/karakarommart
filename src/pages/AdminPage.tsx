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
  Truck,
  Eye,
  KeyRound,
  ExternalLink,
  MessageCircle,
  Clock,
  MapPin,
  RefreshCw,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus, Product, ProductVariant, Category } from '../types';

export const AdminPage: React.FC = () => {
  const {
    adminToken,
    adminEmail,
    isAdminAuthenticated,
    adminAuthLoading,
    logoutAdmin,
    settings,
    updateSettingsLocal,
    products,
    refreshProducts,
    categories,
    setCurrentView
  } = useStore();

  // Admin tabs
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'categories' | 'settings'>('orders');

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
  const [productForm, setProductForm] = useState<{
    name: string;
    urduName: string;
    origin: string;
    categories: string[];
    description: string;
    imageUrl: string;
    p250Price: number;
    p250Stock: number;
    p500Price: number;
    p500Stock: number;
    p1kgPrice: number;
    p1kgStock: number;
    tasteProfile: string;
    isBestSeller: boolean;
  }>({
    name: '',
    urduName: '',
    origin: 'Hunza Valley, Gilgit-Baltistan',
    categories: ['almonds'],
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
    p250Price: 700,
    p250Stock: 50,
    p500Price: 1350,
    p500Stock: 40,
    p1kgPrice: 2600,
    p1kgStock: 25,
    tasteProfile: 'Crisp & Natural',
    isBestSeller: false,
  });

  // Category management state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    urduName: '',
    image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
    description: '',
  });
  const [categoryMessage, setCategoryMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Change Password state
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [passwordChangeStatus, setPasswordChangeStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({ type: 'idle', message: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Sync settingsForm if settings changes
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Fetch orders when token is available
  const fetchAdminOrders = async (token: string) => {
    setIsFetchingOrders(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      }
    } catch (err) {
      console.error('Failed to fetch admin orders:', err);
    } finally {
      setIsFetchingOrders(false);
    }
  };

  useEffect(() => {
    if (adminToken && isAdminAuthenticated) {
      fetchAdminOrders(adminToken);
    }
  }, [adminToken, isAdminAuthenticated]);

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
    if (!adminToken) return;
    setStatusUpdating(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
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
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setStatusUpdating(null);
    }
  };

  // Handle delete order
  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (!adminToken) return;
    if (!confirm(`Are you sure you want to remove order ${orderNumber} from the system?`)) return;

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete order', err);
    }
  };

  // Handle save settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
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
    } catch (err) {
      console.error('Failed to save settings', err);
    }
  };

  // Handle save product (create or edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;

    const variants: ProductVariant[] = [
      { weight: '250g', label: '250 g Pouch', price: Number(productForm.p250Price), stock: Number(productForm.p250Stock), inStock: Number(productForm.p250Stock) > 0 },
      { weight: '500g', label: '500 g Box', price: Number(productForm.p500Price), stock: Number(productForm.p500Stock), inStock: Number(productForm.p500Stock) > 0 },
      { weight: '1kg', label: '1 kg Saver', price: Number(productForm.p1kgPrice), stock: Number(productForm.p1kgStock), inStock: Number(productForm.p1kgStock) > 0 },
    ];

    const payload = {
      name: productForm.name,
      urduName: productForm.urduName || undefined,
      origin: productForm.origin,
      categories: productForm.categories,
      description: productForm.description,
      tasteProfile: productForm.tasteProfile,
      shelfLife: '12 Months',
      storageInfo: 'Store in airtight container away from moisture.',
      images: [productForm.imageUrl],
      variants,
      isBestSeller: productForm.isBestSeller,
      rating: 5.0,
      reviewCount: 1,
    };

    try {
      if (editingProduct) {
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          await refreshProducts();
          setEditingProduct(null);
          setIsCreatingProduct(false);
        }
      } else {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          await refreshProducts();
          setIsCreatingProduct(false);
        }
      }
    } catch (err) {
      console.error('Failed to save product', err);
    }
  };

  // Handle archive/unarchive product
  const handleArchiveProduct = async (productId: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        await refreshProducts();
      }
    } catch (err) {
      console.error('Failed to toggle archive status', err);
    }
  };

  // Handle permanent delete product
  const handleDeleteProductPermanent = async (productId: string, productName: string) => {
    if (!adminToken) return;
    if (!confirm(`Are you sure you want to permanently delete "${productName}" from the store catalog? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/products/${productId}?permanent=true`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        await refreshProducts();
      }
    } catch (err) {
      console.error('Failed to permanently delete product', err);
    }
  };

  // Handle create category
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !categoryForm.name.trim()) return;

    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(categoryForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCategoryMessage({ type: 'success', text: `Category "${categoryForm.name}" created successfully!` });
        setCategoryForm({
          name: '',
          urduName: '',
          image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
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
    if (!adminToken) return;
    if (!confirm(`Are you sure you want to delete category "${catName}"?`)) return;

    try {
      const res = await fetch(`/api/admin/categories/${catId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        setCategoryMessage({ type: 'success', text: `Category "${catName}" deleted.` });
        await refreshProducts();
        setTimeout(() => setCategoryMessage(null), 3000);
      }
    } catch (err) {
      console.error('Failed to delete category', err);
    }
  };

  // Handle change admin password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPasswordChangeStatus({ type: 'idle', message: '' });

    if (newPasswordInput.length < 8) {
      setPasswordChangeStatus({ type: 'error', message: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      setPasswordChangeStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordChangeStatus({ type: 'success', message: 'Admin password updated and re-encrypted successfully!' });
        setCurrentPasswordInput('');
        setNewPasswordInput('');
        setConfirmNewPasswordInput('');
      } else {
        setPasswordChangeStatus({ type: 'error', message: data.message || 'Failed to update password.' });
      }
    } catch {
      setPasswordChangeStatus({ type: 'error', message: 'Network error updating password.' });
    } finally {
      setIsChangingPassword(false);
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
            <span className="text-xs text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded-md">
              {adminEmail || 'baigbaltee37@gmail.com'}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            KARAKAROM MART Management
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'orders' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'products' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
              }`}
            >
              Products ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'categories' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
              }`}
            >
              Categories ({categories.length})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'settings' ? 'bg-[#0D3022] text-white shadow-xs' : 'text-slate-700 hover:text-black'
              }`}
            >
              Settings & Security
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
                            disabled={statusUpdating === ord.id}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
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
                          <button
                            onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
              <h2 className="font-serif text-xl font-bold text-slate-900">Dry Fruit Catalog Management</h2>
              <p className="text-xs text-slate-500">
                Update prices in Pakistani Rupees, manage stock levels, or introduce new harvests.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductForm({
                  name: '',
                  urduName: '',
                  origin: 'Hunza Valley, Gilgit-Baltistan',
                  categories: ['almonds'],
                  description: '',
                  imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
                  p250Price: 700,
                  p250Stock: 50,
                  p500Price: 1350,
                  p500Stock: 40,
                  p1kgPrice: 2600,
                  p1kgStock: 25,
                  tasteProfile: 'Crisp & Natural',
                  isBestSeller: false,
                });
                setIsCreatingProduct(true);
              }}
              className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#C59B27]" />
              <span>Add New Product</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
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
                        {p.archived && (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Archived</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">{p.origin}</p>
                      <div className="text-xs font-bold text-[#0D3022] mt-1">
                        Rs. {p.variants[0]?.price} (250g) · {p.variants[1]?.price ? `Rs. ${p.variants[1].price} (500g)` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Stock Breakdown */}
                  <div className="bg-[#FAF7F2] p-2 rounded-lg border border-[#E6DEC8]/60 text-[11px] grid grid-cols-3 gap-1 text-center mb-3">
                    {p.variants.map((v) => (
                      <div key={v.weight}>
                        <span className="text-slate-400 block">{v.weight}</span>
                        <span className={`font-bold ${v.stock < 10 ? 'text-rose-600' : 'text-slate-700'}`}>
                          {v.stock} pcs
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                  <button
                    onClick={() => {
                      setEditingProduct(p);
                      setProductForm({
                        name: p.name,
                        urduName: p.urduName || '',
                        origin: p.origin,
                        categories: p.categories,
                        description: p.description,
                        imageUrl: p.images[0],
                        p250Price: p.variants.find(v => v.weight === '250g')?.price || 700,
                        p250Stock: p.variants.find(v => v.weight === '250g')?.stock || 20,
                        p500Price: p.variants.find(v => v.weight === '500g')?.price || 1350,
                        p500Stock: p.variants.find(v => v.weight === '500g')?.stock || 15,
                        p1kgPrice: p.variants.find(v => v.weight === '1kg')?.price || 2600,
                        p1kgStock: p.variants.find(v => v.weight === '1kg')?.stock || 10,
                        tasteProfile: p.tasteProfile || '',
                        isBestSeller: !!p.isBestSeller,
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
              <h2 className="font-serif text-xl font-bold text-slate-900">Dry Fruit Categories</h2>
              <p className="text-xs text-slate-500">
                Organize products into categories like Almonds, Pistachios, Dates, Gift Boxes, etc.
              </p>
            </div>
            <button
              onClick={() => setIsCreatingCategory(true)}
              className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#C59B27]" />
              <span>Add New Category</span>
            </button>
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
                      <button
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="text-rose-600 hover:text-rose-800 flex items-center gap-1 font-semibold"
                        title="Delete category"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS & SECURITY */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section A: Store Configuration & Delivery Settings */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Storefront & Delivery Configuration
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Store WhatsApp Number (Orders)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 923008594210"
                    value={settingsForm.contact.whatsapp}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, whatsapp: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl font-mono text-slate-800"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    International digits without + (e.g. <code>923008594210</code>)
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={settingsForm.contact.email}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contact: { ...settingsForm.contact, email: e.target.value }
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

          {/* Section B: Security & Password Management */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#C59B27]" />
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  Admin Credentials & Security
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Authorized owner email: <strong className="text-slate-700">{adminEmail || 'baigbaltee37@gmail.com'}</strong>
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <KeyRound className="w-4 h-4 text-[#C59B27]" />
                <span>Cryptographic Protection Standards</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Passwords are never stored in plain text. They are hashed using PBKDF2 with SHA-512 (100,000 iterations) and an individual 16-byte cryptographic salt. Sessions automatically expire after 24 hours.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <h3 className="font-semibold text-xs text-slate-900">Change Admin Password</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPasswordInput}
                  onChange={(e) => setCurrentPasswordInput(e.target.value)}
                  placeholder="Enter current password..."
                  required
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password <span className="text-slate-400 font-normal">(Min 8 characters)</span>
                </label>
                <input
                  type="password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Enter new strong password..."
                  required
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPasswordInput}
                  onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                  placeholder="Confirm new password..."
                  required
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
              </div>

              {passwordChangeStatus.type === 'error' && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{passwordChangeStatus.message}</span>
                </div>
              )}

              {passwordChangeStatus.type === 'success' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{passwordChangeStatus.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isChangingPassword}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-colors shadow-sm disabled:opacity-50"
              >
                {isChangingPassword ? 'Encrypting & Updating...' : 'Update Admin Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {isCreatingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-[#E6DEC8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {editingProduct ? 'Edit Dry Fruit Item' : 'Add New Dry Fruit'}
              </h3>
              <button
                onClick={() => setIsCreatingProduct(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Product Title</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Gilgit Kagzi Soft-Shell Almonds"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Urdu Name</label>
                  <input
                    type="text"
                    value={productForm.urduName}
                    onChange={(e) => setProductForm({ ...productForm, urduName: e.target.value })}
                    placeholder="e.g. بادام کاغذی"
                    className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                  />
                </div>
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
              </div>

              <div>
                <label className="block font-semibold mb-1">Primary Category</label>
                <select
                  value={productForm.categories[0] || 'almonds'}
                  onChange={(e) => setProductForm({ ...productForm, categories: [e.target.value] })}
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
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

              <div>
                <label className="block font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono text-[11px]"
                  required
                />
              </div>

              {/* Variants and Prices in PKR */}
              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-3">
                <span className="font-semibold block text-slate-800">Package Weights, PKR Prices & Stock</span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white p-2 rounded-lg border border-slate-200">
                    <span className="font-bold text-[11px] block mb-1">250g Pouch</span>
                    <label className="block text-[10px] text-slate-400">Price (PKR)</label>
                    <input
                      type="number"
                      value={productForm.p250Price}
                      onChange={(e) => setProductForm({ ...productForm, p250Price: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs mb-1"
                    />
                    <label className="block text-[10px] text-slate-400">Stock (Units)</label>
                    <input
                      type="number"
                      value={productForm.p250Stock}
                      onChange={(e) => setProductForm({ ...productForm, p250Stock: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs"
                    />
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200">
                    <span className="font-bold text-[11px] block mb-1">500g Box</span>
                    <label className="block text-[10px] text-slate-400">Price (PKR)</label>
                    <input
                      type="number"
                      value={productForm.p500Price}
                      onChange={(e) => setProductForm({ ...productForm, p500Price: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs mb-1"
                    />
                    <label className="block text-[10px] text-slate-400">Stock (Units)</label>
                    <input
                      type="number"
                      value={productForm.p500Stock}
                      onChange={(e) => setProductForm({ ...productForm, p500Stock: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs"
                    />
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200">
                    <span className="font-bold text-[11px] block mb-1">1kg Saver</span>
                    <label className="block text-[10px] text-slate-400">Price (PKR)</label>
                    <input
                      type="number"
                      value={productForm.p1kgPrice}
                      onChange={(e) => setProductForm({ ...productForm, p1kgPrice: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs mb-1"
                    />
                    <label className="block text-[10px] text-slate-400">Stock (Units)</label>
                    <input
                      type="number"
                      value={productForm.p1kgStock}
                      onChange={(e) => setProductForm({ ...productForm, p1kgStock: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="bestSellerCheck"
                  checked={productForm.isBestSeller}
                  onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  className="rounded text-[#0D3022]"
                />
                <label htmlFor="bestSellerCheck" className="text-slate-700 font-medium">
                  Feature as Best-Selling Product on Homepage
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
                  className="px-5 py-2 bg-[#0D3022] text-[#FAF7F2] font-semibold rounded-lg hover:bg-[#114232]"
                >
                  Save Product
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
                Add New Dry Fruit Category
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
                  placeholder="e.g. Pine Nuts (Chilgoza)"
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
                  placeholder="e.g. چلغوزہ"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="e.g. High-altitude roasted Chilgoza from North Pakistan"
                  className="w-full px-3 py-2 border rounded-lg bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  value={categoryForm.image}
                  onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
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
