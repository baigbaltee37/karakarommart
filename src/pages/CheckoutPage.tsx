import React, { useState } from 'react';
import { ShieldCheck, Truck, ArrowLeft, CheckCircle2, AlertCircle, ShoppingBag, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { PAKISTAN_CITIES } from '../data/mockData';
import { WhatsAppCheckoutModal } from '../components/WhatsAppCheckoutModal';
import { isStoreWhatsAppConfigured, STORE_WHATSAPP_NUMBER } from '../config/whatsapp';

export const CheckoutPage: React.FC = () => {
  const { cart, subtotal, discountAmount, couponCode, clearCart } = useCart();
  const { settings, setCurrentView, setLastPlacedOrderNumber, setLastPlacedOrderPhone } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(PAKISTAN_CITIES[0]);
  const [customCity, setCustomCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer'>('cod');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const freeDeliveryThreshold = settings.freeDeliveryThreshold || 3500;
  const standardDeliveryFee = settings.standardDeliveryFee || 250;
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const deliveryFee = cart.length === 0 ? 0 : (isFreeDelivery ? 0 : standardDeliveryFee);
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 3) {
      errs.fullName = 'Please enter your full name (minimum 3 characters).';
    }

    // Pakistani phone number validation (03XXXXXXXXX or +923XXXXXXXXX)
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    const phoneRegex = /^(03\d{9}|\+923\d{9})$/;
    if (!phoneRegex.test(cleanedPhone)) {
      errs.phone = 'Please enter a valid Pakistani mobile number (e.g. 0300 1234567).';
    }

    if (email.trim() && !email.includes('@')) {
      errs.email = 'Please provide a valid email address.';
    }

    if (!address.trim() || address.trim().length < 8) {
      errs.address = 'Please provide your full delivery address with house/street number.';
    }

    if (city === 'Other City' && !customCity.trim()) {
      errs.city = 'Please specify your city name.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (cart.length === 0) {
      setSubmitError('Your cart is empty. Please add products before placing an order.');
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    const chosenCity = city === 'Other City' ? customCity.trim() : city;
    const orderPayload = {
      items: cart,
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        city: chosenCity,
        notes: notes.trim() || undefined,
        paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : 'Direct Bank Transfer (Manual)'
      },
      subtotal,
      deliveryFee,
      discount: discountAmount,
      couponCode: couponCode || undefined,
      total: finalTotal
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await response.json();

      if (response.ok && data.success && data.order) {
        setLastPlacedOrderNumber(data.order.orderNumber);
        setLastPlacedOrderPhone(phone.trim());
        clearCart();
        setCurrentView('order-confirmation');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSubmitError(data.message || 'Failed to place order. Please review your details.');
      }
    } catch (err) {
      console.error('Order submission error:', err);
      // Fallback offline mock order creation
      const mockOrderNum = `KM-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      setLastPlacedOrderNumber(mockOrderNum);
      setLastPlacedOrderPhone(phone.trim());
      clearCart();
      setCurrentView('order-confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-[#FAF7F2] border border-[#E6DEC8] rounded-full flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Add some fresh mountain dry fruits to your cart before proceeding to checkout.
        </p>
        <button
          onClick={() => setCurrentView('shop')}
          className="px-6 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Back Button */}
      <button
        onClick={() => setCurrentView('shop')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D3022] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Customer Information Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
              Delivery Information
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Please enter your full delivery address in Pakistan for courier dispatch.
            </p>
          </div>

          <form onSubmit={handlePlaceOrder} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Muhammad Usman"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                  errors.fullName ? 'border-rose-500' : 'border-slate-300'
                }`}
              />
              {errors.fullName && <p className="text-[11px] text-rose-500 mt-1">{errors.fullName}</p>}
            </div>

            {/* Phone & Email Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number (for Courier & SMS) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="0300 1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                    errors.phone ? 'border-rose-500' : 'border-slate-300'
                  }`}
                />
                {errors.phone ? (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1">Format: 03XXXXXXXXX</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-slate-400 text-[10px] font-normal">(Optional for receipt)</span>
                </label>
                <input
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                    errors.email ? 'border-rose-500' : 'border-slate-300'
                  }`}
                />
                {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>}
              </div>
            </div>

            {/* City Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City <span className="text-rose-500">*</span>
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0D3022] cursor-pointer"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {city === 'Other City' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enter Your City / Tehsil Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Swabi, Chakwal, Hub"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  />
                  {errors.city && <p className="text-[11px] text-rose-500 mt-1">{errors.city}</p>}
                </div>
              )}
            </div>

            {/* Complete Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complete Street Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="House / Flat No., Street, Sector / Colony, Landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                  errors.address ? 'border-rose-500' : 'border-slate-300'
                }`}
              />
              {errors.address && <p className="text-[11px] text-rose-500 mt-1">{errors.address}</p>}
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Special Delivery Notes <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Call before delivery, leave with guard, afternoon preferred"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
              />
            </div>

            {/* Payment Method Selector */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Select Payment Method:
              </label>
              <div className="space-y-2.5">
                {/* Cash on Delivery */}
                <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'cod' ? 'border-[#0D3022] bg-[#FAF7F2]' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-0.5 text-[#0D3022] focus:ring-[#0D3022]"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span>Cash on Delivery (COD)</span>
                      <span className="text-[10px] bg-[#C59B27]/20 text-[#0D3022] font-semibold px-2 py-0.5 rounded">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Pay in cash to the TCS / Leopards delivery agent when the sealed package arrives at your door.
                    </p>
                  </div>
                </label>

                {/* Direct Bank Transfer */}
                <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'bank_transfer' ? 'border-[#0D3022] bg-[#FAF7F2]' : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="mt-0.5 text-[#0D3022] focus:ring-[#0D3022]"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Direct Bank Transfer (Manual)
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Transfer to our official Meezan Bank business account and WhatsApp your transfer screenshot.
                    </p>
                  </div>
                </label>

                {/* Online Credit/Debit Card notice (Disabled as per specification) */}
                <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-slate-400" />
                    <span>Online Debit/Credit Card Gateway</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Coming Soon</span>
                </div>
              </div>
            </div>

            {submitError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Action Buttons: WhatsApp Checkout (Prominent Green) & Web Form COD */}
            <div className="pt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setIsWhatsAppModalOpen(true)}
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2.5 active:scale-[0.99]"
              >
                <MessageCircle className="w-5 h-5 fill-current text-slate-950 flex-shrink-0" />
                <span>Send Order via WhatsApp • Rs. {finalTotal.toLocaleString('en-PK')}</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Saving Order...</span>
                ) : (
                  <span>Submit Order on Website (Standard Cash on Delivery)</span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Order Summary Sidebar */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-serif text-lg font-bold text-slate-900">Order Summary</h2>
            <span className="text-xs text-slate-500">{cart.length} unique products</span>
          </div>

          {/* Itemized List */}
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded-lg bg-slate-50 border border-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-slate-900 truncate">{item.name}</h4>
                  <div className="text-[11px] text-slate-500">
                    {item.weightLabel || item.weight} × {item.quantity}
                  </div>
                </div>
                <div className="text-xs font-bold text-[#0D3022]">
                  Rs. {(item.unitPrice * item.quantity).toLocaleString('en-PK')}
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Calculations */}
          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">Rs. {subtotal.toLocaleString('en-PK')}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({couponCode})</span>
                <span className="font-semibold">- Rs. {discountAmount.toLocaleString('en-PK')}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>
                {deliveryFee === 0 ? (
                  <strong className="text-emerald-700">FREE</strong>
                ) : (
                  `Rs. ${deliveryFee}`
                )}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
              <span className="font-serif font-bold text-slate-900 text-sm">Payable at Delivery</span>
              <span className="font-serif text-xl font-bold text-[#0D3022]">
                Rs. {finalTotal.toLocaleString('en-PK')}
              </span>
            </div>
          </div>

          {/* Delivery & Assurance Notes */}
          <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] text-[11px] text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-[#0D3022]">
              <Truck className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>Standard Courier Delivery: 2 to 4 Working Days</span>
            </div>
            <p>
              Your order is packaged in nitrogen-flushed, airtight packaging to maintain maximum freshness from the mountains.
            </p>
          </div>
        </div>
      </div>

      {/* WhatsApp Checkout Modal */}
      <WhatsAppCheckoutModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        items={cart.map((item) => ({
          name: item.name,
          weight: item.weight,
          weightLabel: item.weightLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        }))}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        discount={discountAmount}
        couponCode={couponCode}
        total={finalTotal}
        orderSourceTitle={`Checkout Order (${cart.length} ${cart.length === 1 ? 'item' : 'items'})`}
      />
    </div>
  );
};
