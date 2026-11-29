import React from 'react';
import { Phone, Mail, Clock, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setCurrentView, setSelectedCategory, settings, isAdminAuthenticated } = useStore();

  const handleNav = (view: any, catId: string | null = null) => {
    if (view === 'admin') {
      setCurrentView(isAdminAuthenticated ? 'admin' : 'admin-login');
    } else {
      setCurrentView(view);
    }
    setSelectedCategory(catId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#092218] text-[#FAF7F2] border-t border-[#164E36]">
      {/* Upper Footer: Value Highlights */}
      <div className="border-b border-white/10 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-white/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#C59B27]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">Free Delivery Over Rs. 3,500</div>
              <div className="text-white/60">TCS, Leopards & Trax Courier</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#C59B27]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">100% Cash on Delivery</div>
              <div className="text-white/60">Pay at doorstep across Pakistan</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#C59B27]">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white">Direct WhatsApp Support</div>
              <a
                href={`https://wa.me/${settings.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-[#C59B27] transition-colors"
              >
                {settings.contact.whatsapp}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#C59B27]">
              <span className="font-serif font-bold text-base">7d</span>
            </div>
            <div>
              <div className="font-bold text-white">Freshness Guarantee</div>
              <div className="text-white/60">7-Day replacement assurance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#C59B27] border border-white/15">
                <svg viewBox="0 0 40 40" className="w-6 h-6 fill-none">
                  <path d="M6 32L17 12L22 21L27 15L34 32H6Z" stroke="#C59B27" strokeWidth="2" fill="#C59B27" fillOpacity="0.3" />
                  <circle cx="20" cy="11" r="1.5" fill="#C59B27" />
                </svg>
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-wider text-white">
                  KARAKAROM <span className="text-[#C59B27]">MART</span>
                </span>
                <p className="text-[10px] uppercase tracking-widest text-white/60">
                  Nature's Finest, Delivered Fresh
                </p>
              </div>
            </div>

            <p className="text-xs text-white/70 leading-relaxed font-light max-w-sm">
              Pakistan's dedicated online brand for authentic mountain dry fruits, sun-dried Hunza apricots, Skardu walnuts, pure Shilajit, cold-pressed apricot oil, and mountain preserves harvested across the Karakoram range.
            </p>

            <div className="space-y-2.5 text-xs text-white/80 pt-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C59B27] flex-shrink-0" />
                <a
                  href={`tel:${settings.contact.phone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-[#C59B27] transition-colors"
                >
                  Call: {settings.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C59B27] flex-shrink-0" />
                <a
                  href={`mailto:${settings.contact.email}`}
                  className="hover:text-[#C59B27] transition-colors"
                >
                  {settings.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C59B27] flex-shrink-0" />
                <span>
                  {settings.contact.workingHours?.toLowerCase().includes('open')
                    ? settings.contact.workingHours
                    : `Open ${settings.contact.workingHours || '24 Hours'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white mb-4 tracking-wide uppercase">
              Categories
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <button onClick={() => handleNav('shop', 'dried-apricots')} className="hover:text-[#C59B27] transition-colors">
                  Dried Apricots &amp; Kernels
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('shop', 'walnuts-kilow')} className="hover:text-[#C59B27] transition-colors">
                  Walnuts &amp; Kilow
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('shop', 'berries-figs')} className="hover:text-[#C59B27] transition-colors">
                  Figs, Cherries &amp; Berries
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('shop', 'mountain-herbs')} className="hover:text-[#C59B27] transition-colors font-semibold text-[#C59B27]">
                  Shilajit &amp; Mountain Herbs
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('shop', 'oils-jams-sweets')} className="hover:text-[#C59B27] transition-colors">
                  Apricot Oil, Jams &amp; Candy
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white mb-4 tracking-wide uppercase">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <button onClick={() => handleNav('home')} className="hover:text-[#C59B27] transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('shop')} className="hover:text-[#C59B27] transition-colors">
                  Shop All Products
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('about')} className="hover:text-[#C59B27] transition-colors">
                  About Our Valley Heritage
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('contact')} className="hover:text-[#C59B27] transition-colors">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('track')} className="hover:text-[#C59B27] transition-colors">
                  Track Your Order
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('admin')} className="hover:text-[#C59B27] transition-colors text-white/50">
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Policies & Assistance Column */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white mb-4 tracking-wide uppercase">
              Policies & Help
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <button onClick={() => handleNav('policy-shipping')} className="hover:text-[#C59B27] transition-colors">
                  Shipping & Courier Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('policy-refund')} className="hover:text-[#C59B27] transition-colors">
                  7-Day Return & Refunds
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('policy-privacy')} className="hover:text-[#C59B27] transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('policy-terms')} className="hover:text-[#C59B27] transition-colors">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('faq')} className="hover:text-[#C59B27] transition-colors">
                  FAQs & Help Center
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10 py-6 px-4 sm:px-6 lg:px-8 text-xs text-white/50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>© {new Date().getFullYear()} KARAKAROM MART. All rights reserved. Sourced ethically from Pakistan's northern mountain communities.</p>
          <div className="flex items-center gap-4 text-white/60">
            <span>Cash on Delivery</span>
            <span aria-hidden="true">·</span>
            <span>TCS / Leopards Tracking</span>
            <span aria-hidden="true">·</span>
            <span>Pakistani Rupee (PKR)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
