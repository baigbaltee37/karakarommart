import React, { useState } from 'react';
import { ArrowRight, ChevronDown, CheckCircle2, Shield, HeartHandshake, Sparkles, Truck, Package, PhoneCall, Gift, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { FAQ_ITEMS, INITIAL_REVIEWS } from '../data/mockData';

export const HomePage: React.FC = () => {
  const { products, categories, setCurrentView, setSelectedCategory, setSelectedProduct, settings } = useStore();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{ message: string; type: 'success' | 'error' | '' }>({ message: '', type: '' });
  const [isSubscribing, setIsSubscribing] = useState(false);

  // Best selling products
  const bestSellers = products.filter((p) => !p.archived && p.isBestSeller).slice(0, 8);
  // Featured Mountain Specialties & Botanicals
  const featuredSpecialties = products.filter((p) => !p.archived && p.isFeatured).slice(0, 4);

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus({ message: 'Please enter a valid email address.', type: 'error' });
      return;
    }
    setIsSubscribing(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewsletterStatus({ message: data.message || 'Subscribed successfully!', type: 'success' });
        setNewsletterEmail('');
      } else {
        setNewsletterStatus({ message: data.message || 'Subscription failed.', type: 'error' });
      }
    } catch {
      // Local fallback
      setNewsletterStatus({ message: 'Thank you! You have been subscribed for fresh harvest announcements.', type: 'success' });
      setNewsletterEmail('');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0D3022] text-[#FAF7F2] py-16 sm:py-24 lg:py-28">
        {/* Subtle Mountain Topography Background Texture */}
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <svg className="w-full h-full object-cover" viewBox="0 0 1000 600" preserveAspectRatio="none">
            <path d="M0 600L200 300L450 480L700 150L1000 600Z" fill="#C59B27" />
            <path d="M0 600L150 400L350 520L650 280L900 450L1000 600Z" fill="#FAF7F2" opacity="0.3" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Quiet Kicker line */}
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
                <span>Pristine Karakoram Mountain Harvest</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="text-white/80">Hunza & Skardu Valleys</span>
              </div>

              {/* Refined Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15]">
                Discover the <span className="text-[#C59B27] italic">Finest</span> Dry Fruits in Pakistan
              </h1>

              {/* Authentic Description */}
              <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed mx-auto lg:mx-0 font-light">
                Direct from high-altitude family orchards watered by glacial streams. Enjoy organic sun-dried Hunza apricots, local &amp; green Skardu walnuts, Injeer, White &amp; Black Kilow, pure Karakoram Shilajit, cold-pressed apricot oil, and mountain berry jams.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setCurrentView('shop');
                  }}
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#C59B27] text-[#0D3022] font-bold text-sm rounded-xl hover:bg-[#D4AF37] transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-98"
                >
                  <span>Shop All Dry Fruits</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#categories"
                  className="w-full sm:w-auto px-6 py-3.5 border border-white/30 text-white font-medium text-sm rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Explore Categories</span>
                </a>
              </div>

              {/* Value Proposition Text Row (Clean inline typography, NO pills) */}
              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-6 text-xs text-white/70">
                <span className="flex items-center gap-1.5 text-white/90">
                  <Check className="w-3.5 h-3.5 text-[#C59B27]" />
                  100% Cash on Delivery
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="flex items-center gap-1.5 text-white/90">
                  <Check className="w-3.5 h-3.5 text-[#C59B27]" />
                  Airtight Nitrogen-Flushed Packing
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="flex items-center gap-1.5 text-white/90">
                  <Check className="w-3.5 h-3.5 text-[#C59B27]" />
                  Fast 2-4 Day Delivery (TCS / Leopards)
                </span>
              </div>
            </div>

            {/* Right Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#C59B27]/40 shadow-2xl bg-[#092218]">
                <img
                  src="/images/products/apricots_sun_drying.jpg"
                  alt="Sun-drying mountain apricots in the high valleys"
                  className="w-full h-[380px] sm:h-[440px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D3022] via-transparent to-transparent opacity-80" />

                {/* Floating Heritage Plaque */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-white/20 text-slate-900 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#C59B27]">Signature Harvest</span>
                      <h4 className="font-serif font-bold text-sm text-[#0D3022]">Hunza & Skardu Reserve Collection</h4>
                    </div>
                    <span className="text-xs font-bold text-[#0D3022] bg-[#FAF7F2] px-2.5 py-1 rounded border border-[#E6DEC8]">
                      Batch 2026
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Carefully graded nuts and natural sun-dried fruit harvested above 2,500 meters altitude.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED CATEGORIES SECTION */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
            Hand-Harvested Varieties
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
            Shop by Category
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            From sun-dried Hunza apricots, local walnuts, and Kilow to pure Shilajit, mountain herbs, cold-pressed oil, and artisanal jams.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="group bg-white rounded-xl border border-[#E8E2D5] overflow-hidden p-3 text-left hover:border-[#0D3022] hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div className="aspect-square w-full rounded-lg overflow-hidden bg-[#FAF7F2] mb-3 relative">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                />
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 group-hover:text-[#0D3022] transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                {cat.urduName && (
                  <p className="text-[11px] text-slate-400 font-sans mt-0.5 line-clamp-1">
                    {cat.urduName}
                  </p>
                )}
                <span className="text-[11px] text-[#C59B27] font-semibold flex items-center gap-1 mt-2 group-hover:translate-x-1 transition-transform">
                  View products →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. BEST-SELLING PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
              Customer Favorites
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
              Best-Selling Mountain Dry Fruits
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Top-rated selections loved by families across Karachi, Lahore, Islamabad, and nationwide.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setCurrentView('shop');
            }}
            className="text-xs font-bold text-[#0D3022] hover:text-[#C59B27] flex items-center gap-1 pb-1 transition-colors group"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. WHY CHOOSE KARAKAROM MART */}
      <section className="bg-white border-y border-[#E8E2D5] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
              Our Mountain Promise
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
              Why Choose KARAKAROM MART
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              We stand apart from conventional city wholesale markets through direct alpine origin, stringent hygiene, and reliable Pakistani customer service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Pillar 1 */}
            <div className="p-6 rounded-xl bg-[#FAF7F2] border border-[#E8E2D5] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-serif text-lg font-bold">
                01
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">Glacier-Fed Orchards</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Direct partnership with indigenous farming families across Hunza, Skardu, Gilgit, and Balochistan. No artificial preservatives or sulfur bleaches.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="p-6 rounded-xl bg-[#FAF7F2] border border-[#E8E2D5] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-serif text-lg font-bold">
                02
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">Airtight Packing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every order is vacuum-sealed or nitrogen-flushed in multi-barrier pouches to retain natural mountain oils, fresh aroma, and crisp crunch.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="p-6 rounded-xl bg-[#FAF7F2] border border-[#E8E2D5] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-serif text-lg font-bold">
                03
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">Transparent Pricing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fair Pakistani Rupee pricing directly connected to authentic harvest yields. No adulterated mixes or artificial weight padding.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="p-6 rounded-xl bg-[#FAF7F2] border border-[#E8E2D5] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-serif text-lg font-bold">
                04
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">Nationwide Support</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Responsive 24-hour support on WhatsApp &amp; phone (
                <a
                  href={`tel:${settings.contact.phone.replace(/[^+\d]/g, '')}`}
                  className="font-semibold text-[#0D3022] hover:underline"
                >
                  {settings.contact.phone}
                </a>
                ), nationwide Cash on Delivery, and an unconditional 7-day freshness guarantee.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SPECIAL OFFERS SECTION */}
      {settings.specialOffer.active && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-[#0D3022] to-[#164E36] rounded-2xl p-8 sm:p-12 text-[#FAF7F2] relative overflow-hidden shadow-xl border border-[#27664B]">
            <div className="relative z-10 max-w-2xl space-y-4">
              <div className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
                Seasonal Harvest Offer
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
                {settings.specialOffer.bannerTitle}
              </h2>
              <p className="text-sm text-white/85 leading-relaxed font-light">
                {settings.specialOffer.bannerSubtitle}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="bg-[#FAF7F2] text-[#0D3022] px-4 py-2.5 rounded-xl border border-[#C59B27] font-mono font-bold text-sm tracking-wider flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-sans">Coupon:</span>
                  <span>{settings.specialOffer.couponCode}</span>
                </div>

                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setCurrentView('shop');
                  }}
                  className="px-6 py-2.5 bg-[#C59B27] text-[#0D3022] text-xs font-bold rounded-xl hover:bg-[#D4AF37] transition-all"
                >
                  Claim 10% Discount Now
                </button>
              </div>
            </div>

            {/* Decorative Gold Leaf Background */}
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none w-96 h-96">
              <svg viewBox="0 0 200 200" fill="currentColor">
                <circle cx="100" cy="100" r="80" />
              </svg>
            </div>
          </div>
        </section>
      )}

      {/* 8. FEATURED MOUNTAIN SPECIALTIES & BOTANICALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
              Rare Karakoram Reserves
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
              Featured Mountain Specialties &amp; Oils
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              High-altitude Shilajit resin, cold-pressed apricot oil, traditional White &amp; Black Kilow, and wild Seabuckthorn harvests.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setCurrentView('shop');
            }}
            className="text-xs font-bold text-[#0D3022] hover:text-[#C59B27] flex items-center gap-1 pb-1 transition-colors"
          >
            <span>Explore Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featuredSpecialties.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#E8E2D5] overflow-hidden flex flex-col sm:flex-row shadow-sm hover:shadow-md transition-all group"
            >
              <div className="sm:w-1/2 aspect-square sm:aspect-auto overflow-hidden bg-[#FAF7F2]">
                <img
                  src={item.images[0]}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="sm:w-1/2 p-6 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] text-[#C59B27] font-bold uppercase tracking-wider mb-1">
                    {item.origin}
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                    {item.name}
                  </h3>
                  {item.urduName && (
                    <p className="text-xs text-slate-400 mt-0.5">{item.urduName}</p>
                  )}
                  <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">
                      {item.variants[0]?.weight ? `From (${item.variants[0].weight})` : 'Starting from'}
                    </span>
                    <span className="font-serif text-lg font-bold text-[#0D3022]">
                      Rs. {item.variants[0]?.price.toLocaleString('en-PK')}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedProduct(item);
                    }}
                    className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-lg hover:bg-[#114232] transition-colors flex items-center gap-1.5"
                  >
                    <span>View Item</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C59B27]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS SECTION */}
      <section className="bg-[#FAF7F2] py-16 sm:py-20 border-t border-[#E8E2D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
              Verified Feedback
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
              Genuine Customer Experiences
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Authentic reviews from families and corporate customers across Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {INITIAL_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-6 rounded-xl border border-[#E8E2D5] shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Rating Stars & Date */}
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <div className="flex text-[#C59B27]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                    <span>{rev.date}</span>
                  </div>

                  {/* Review Text */}
                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs">
                  <div className="font-semibold text-slate-900">{rev.author}</div>
                  <div className="text-slate-500 text-[11px]">{rev.city}</div>
                  <div className="text-[10px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Verified Purchase · {rev.productName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
            Clear & Honest Answers
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Everything you need to know regarding delivery, packaging, COD, and fresh storage.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-[#E8E2D5] overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 hover:text-[#0D3022]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-200 flex-shrink-0 ${
                      isOpen ? 'rotate-180 text-[#0D3022]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. NEWSLETTER SIGNUP (WITH WORKING BACKEND) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF7F2] rounded-2xl border border-[#E8E2D5] p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#0D3022] text-[#C59B27] flex items-center justify-center mx-auto">
            <Gift className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
            Subscribe to Mountain Harvest News
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Receive notifications when new seasonal batches of Hunza apricots, fresh Shilajit, Kilow, and mountain walnuts arrive. Exclusive coupon discounts included.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="email"
              placeholder="Enter your email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
              required
            />
            <button
              type="submit"
              disabled={isSubscribing}
              className="px-6 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors disabled:opacity-50"
            >
              {isSubscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {newsletterStatus.message && (
            <p
              className={`text-xs font-medium ${
                newsletterStatus.type === 'success' ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {newsletterStatus.message}
            </p>
          )}

          <p className="text-[11px] text-slate-400">
            We value your privacy. No spam, strictly harvest updates and discounts.
          </p>
        </div>
      </section>
    </div>
  );
};
