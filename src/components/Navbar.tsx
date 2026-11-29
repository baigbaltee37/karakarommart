import React, { useState } from 'react';
import { ShoppingBag, Search, Menu, X, ShieldCheck, Clock, Phone, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { currentView, setCurrentView, setSelectedCategory, settings, searchQuery, setSearchQuery, isAdminAuthenticated } = useStore();
  const { cartCount, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleNavClick = (view: any, catId: string | null = null) => {
    if (view === 'admin') {
      setCurrentView(isAdminAuthenticated ? 'admin' : 'admin-login');
    } else {
      setCurrentView(view);
    }
    setSelectedCategory(catId);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DEC8]/60 transition-all">
      {/* 1. Announcement Bar */}
      {settings.announcementActive && (
        <div className="bg-[#0D3022] text-[#FAF7F2] text-xs font-medium py-2 px-4 border-b border-[#1A4532]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-2">
              <span className="text-[#C59B27] font-semibold">AUTHENTIC MOUNTAIN HARVEST</span>
              <span className="hidden md:inline text-white/40">·</span>
              <span className="text-white/90">{settings.announcementText}</span>
            </div>
            <div className="hidden lg:flex items-center gap-4 text-white/80 text-[11px]">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#C59B27]" />
                TCS & Leopards Nationwide
              </span>
              <span className="text-white/30">·</span>
              <a
                href={`https://wa.me/${settings.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-[#C59B27] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#C59B27]" />
                WhatsApp: {settings.contact.whatsapp}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo with Mountain & Nut Mark */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#114232] rounded-lg p-1"
          >
            {/* Mountain & Nut Glyph */}
            <div className="w-11 h-11 rounded-xl bg-[#0D3022] flex items-center justify-center text-[#C59B27] shadow-sm border border-[#1A4532] group-hover:bg-[#114232] transition-colors">
              <svg viewBox="0 0 40 40" className="w-7 h-7 fill-none" xmlns="http://www.w3.org/2000/svg">
                {/* Mountain Ridge */}
                <path
                  d="M6 32L17 12L22 21L27 15L34 32H6Z"
                  fill="#C59B27"
                  fillOpacity="0.25"
                  stroke="#C59B27"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                {/* Nut kernel in heart of mountain */}
                <path
                  d="M20 22C18.3 22 17 23.5 17 25.5C17 28 20 30 20 30C20 30 23 28 23 25.5C23 23.5 21.7 22 20 22Z"
                  fill="#FAF7F2"
                />
                <circle cx="20" cy="11" r="1.5" fill="#C59B27" />
              </svg>
            </div>

            <div className="flex flex-col">
              <span className="font-serif tracking-wider text-xl sm:text-2xl font-bold text-[#0D3022] leading-tight">
                KARAKAROM <span className="text-[#C59B27] font-semibold">MART</span>
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-slate-500 font-medium">
                Nature's Finest, Delivered Fresh
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-700">
            <button
              onClick={() => handleNavClick('home')}
              className={`transition-colors py-1 hover:text-[#0D3022] ${
                currentView === 'home' ? 'text-[#0D3022] font-semibold border-b-2 border-[#0D3022]' : 'hover:border-b-2 hover:border-slate-300'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('shop')}
              className={`transition-colors py-1 hover:text-[#0D3022] ${
                currentView === 'shop' ? 'text-[#0D3022] font-semibold border-b-2 border-[#0D3022]' : 'hover:border-b-2 hover:border-slate-300'
              }`}
            >
              Shop All
            </button>
            <button
              onClick={() => handleNavClick('shop', 'mountain-herbs')}
              className="transition-colors py-1 text-amber-900 font-medium hover:text-[#0D3022] flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C59B27]"></span>
              Shilajit &amp; Herbs
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`transition-colors py-1 hover:text-[#0D3022] ${
                currentView === 'about' ? 'text-[#0D3022] font-semibold border-b-2 border-[#0D3022]' : 'hover:border-b-2 hover:border-slate-300'
              }`}
            >
              About Us
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`transition-colors py-1 hover:text-[#0D3022] ${
                currentView === 'contact' ? 'text-[#0D3022] font-semibold border-b-2 border-[#0D3022]' : 'hover:border-b-2 hover:border-slate-300'
              }`}
            >
              Contact
            </button>
            <button
              onClick={() => handleNavClick('track')}
              className={`transition-colors py-1 hover:text-[#0D3022] ${
                currentView === 'track' ? 'text-[#0D3022] font-semibold border-b-2 border-[#0D3022]' : 'hover:border-b-2 hover:border-slate-300'
              }`}
            >
              Track Order
            </button>
          </nav>

          {/* Right Action Controls: Search, Admin, Cart */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Inline search bar (Desktop) */}
            <div className="hidden md:flex relative items-center">
              <input
                type="text"
                placeholder="Search apricots, walnuts, shilajit, oil..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'shop') {
                    setCurrentView('shop');
                  }
                }}
                className="w-56 lg:w-64 pl-9 pr-3 py-1.5 text-xs bg-white/80 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] focus:border-[#0D3022] transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-[#0D3022] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Toggle search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Admin Portal Link */}
            <button
              onClick={() => handleNavClick('admin')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0D3022] border border-[#0D3022]/30 rounded-lg hover:bg-[#0D3022]/5 transition-colors"
              title="Admin & Operations Portal"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>Admin</span>
            </button>

            {/* Cart Trigger Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 sm:px-3.5 sm:py-2 bg-[#0D3022] text-[#FAF7F2] rounded-xl hover:bg-[#114232] transition-colors flex items-center gap-2 shadow-sm"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#C59B27]" />
              <span className="hidden sm:inline text-xs font-semibold">Cart</span>
              {cartCount > 0 && (
                <span className="w-5 h-5 bg-[#C59B27] text-[#0D3022] text-[11px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:text-[#0D3022] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        {searchOpen && (
          <div className="md:hidden py-3 border-t border-slate-200">
            <div className="relative">
              <input
                type="text"
                placeholder="Search apricots, walnuts, shilajit, jams..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'shop') {
                    setCurrentView('shop');
                  }
                }}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                autoFocus
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E6DEC8] px-4 pt-4 pb-6 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-2 text-sm font-medium">
            <button
              onClick={() => handleNavClick('home')}
              className={`text-left px-3 py-2 rounded-lg ${currentView === 'home' ? 'bg-[#0D3022] text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('shop')}
              className={`text-left px-3 py-2 rounded-lg ${currentView === 'shop' ? 'bg-[#0D3022] text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              Shop All Dry Fruits
            </button>
            <button
              onClick={() => handleNavClick('shop', 'mountain-herbs')}
              className="text-left px-3 py-2 rounded-lg text-[#0D3022] font-semibold hover:bg-amber-50 flex items-center justify-between"
            >
              <span>Shilajit &amp; Mountain Herbs</span>
              <span className="text-[11px] text-[#C59B27] font-bold">Featured</span>
            </button>
            <button
              onClick={() => handleNavClick('about')}
              className={`text-left px-3 py-2 rounded-lg ${currentView === 'about' ? 'bg-[#0D3022] text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              About Our Mountain Heritage
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`text-left px-3 py-2 rounded-lg ${currentView === 'contact' ? 'bg-[#0D3022] text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              Contact Us & WhatsApp
            </button>
            <button
              onClick={() => handleNavClick('track')}
              className={`text-left px-3 py-2 rounded-lg ${currentView === 'track' ? 'bg-[#0D3022] text-white' : 'text-slate-800 hover:bg-slate-100'}`}
            >
              Track Your Order
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className="text-left px-3 py-2 rounded-lg text-emerald-900 border border-emerald-900/20 hover:bg-emerald-50 flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
              <span>Admin Management Dashboard</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
            <a
              href={`tel:${settings.contact.phone.replace(/[^+\d]/g, '')}`}
              className="flex items-center gap-1.5 hover:text-[#0D3022]"
            >
              <Phone className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>Support: {settings.contact.phone}</span>
            </a>
            <p className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>
                {settings.contact.workingHours?.toLowerCase().includes('open')
                  ? settings.contact.workingHours
                  : `Open ${settings.contact.workingHours || '24 Hours'}`}
              </span>
            </p>
          </div>
        </div>
      )}
    </header>
  );
};
