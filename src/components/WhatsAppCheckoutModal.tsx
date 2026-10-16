import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, MessageCircle, Copy, ExternalLink, ArrowRight, Truck } from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/mockData';
import {
  STORE_WHATSAPP_NUMBER,
  WhatsAppOrderItem,
  WhatsAppOrderDetails,
  buildWhatsAppLink,
  isStoreWhatsAppConfigured
} from '../config/whatsapp';
import { useStore } from '../context/StoreContext';

interface WhatsAppCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: WhatsAppOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  couponCode?: string;
  total: number;
  orderSourceTitle?: string; // e.g. "Cart Checkout" or "Direct Product Order"
}

export const WhatsAppCheckoutModal: React.FC<WhatsAppCheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  subtotal,
  deliveryFee,
  discount = 0,
  couponCode,
  total,
  orderSourceTitle = 'WhatsApp Order'
}) => {
  const { settings } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(PAKISTAN_CITIES[0]);
  const [customCity, setCustomCity] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'form' | 'dispatched'>('form');
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Check store number configured
  const effectiveStoreNumber = settings?.contact?.whatsapp
    ? settings.contact.whatsapp.replace(/[^0-9]/g, '')
    : STORE_WHATSAPP_NUMBER;
  const configured = isStoreWhatsAppConfigured(effectiveStoreNumber);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!customerName.trim() || customerName.trim().length < 2) {
      errs.customerName = 'Please enter your full name.';
    }

    const cleanedPhone = phone.replace(/[\s-]/g, '');
    const phoneRegex = /^(03\d{9}|\+923\d{9}|923\d{9}|\d{10,13})$/;
    if (!phone.trim()) {
      errs.phone = 'Please enter your mobile number.';
    } else if (!phoneRegex.test(cleanedPhone)) {
      errs.phone = 'Please enter a valid Pakistani number (e.g. 0300 1234567).';
    }

    if (city === 'Other City' && !customCity.trim()) {
      errs.city = 'Please specify your city or tehsil name.';
    }

    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 6) {
      errs.deliveryAddress = 'Please provide your full delivery address with house/street details.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProceedToWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const finalCity = city === 'Other City' ? customCity.trim() : city;
    const orderDetails: WhatsAppOrderDetails = {
      customerName,
      phone,
      city: finalCity,
      deliveryAddress,
      orderNotes: orderNotes.trim() || undefined,
      items,
      subtotal,
      deliveryFee,
      discount,
      couponCode,
      total
    };

    const result = buildWhatsAppLink(orderDetails, effectiveStoreNumber);
    setGeneratedMessage(result.message);
    setGeneratedUrl(result.url);

    if (result.url) {
      // Open in a new tab
      window.open(result.url, '_blank', 'noopener,noreferrer');
      setStep('dispatched');
    }
  };

  const handleCopyMessage = () => {
    if (generatedMessage) {
      navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleResetAndClose = () => {
    setStep('form');
    setCopied(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={handleResetAndClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="relative min-h-screen flex items-center justify-center p-3 sm:p-4 lg:p-6">
        <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#E6DEC8] z-10 my-6">
          {/* Header */}
          <div className="bg-[#0D3022] text-[#FAF7F2] p-4 sm:p-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-xs">
                <MessageCircle className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-white leading-tight">
                  Order via WhatsApp
                </h2>
                <p className="text-[11px] text-white/80">
                  {orderSourceTitle} · Direct to KARAKAROM MART
                </p>
              </div>
            </div>

            <button
              onClick={handleResetAndClose}
              className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Configuration Missing Banner */}
          {!configured && (
            <div className="bg-amber-50 border-b border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">WhatsApp Number Not Yet Configured</p>
                <p className="mt-0.5 text-amber-800 text-[11px] leading-relaxed">
                  Please configure your store WhatsApp number in <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-semibold">src/config/whatsapp.ts</code> (set <code>STORE_WHATSAPP_NUMBER</code>).
                </p>
              </div>
            </div>
          )}

          {step === 'form' ? (
            <form onSubmit={handleProceedToWhatsApp} className="p-4 sm:p-6 space-y-4">
              {/* Order Items Preview (Quiet unboxed summary) */}
              <div className="bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pb-1.5 border-b border-[#E6DEC8]">
                  <span>Items to be Ordered ({items.length})</span>
                  <span className="text-[#0D3022]">Total: Rs. {total.toLocaleString('en-PK')}</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <div key={idx} className="pt-1.5 first:pt-0 flex items-center justify-between text-xs text-slate-700">
                      <div className="truncate max-w-[260px]">
                        <span className="font-medium text-slate-900">{item.name}</span>
                        <span className="text-slate-500 text-[11px] ml-1.5">
                          ({item.weightLabel || item.weight} × {item.quantity})
                        </span>
                      </div>
                      <span className="font-semibold tabular-nums text-[#0D3022]">
                        Rs. {(item.unitPrice * item.quantity).toLocaleString('en-PK')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E6DEC8] flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Delivery: {deliveryFee === 0 ? <strong className="text-emerald-700">FREE</strong> : `Rs. ${deliveryFee}`}
                  </span>
                  <span>Payment: <strong>Cash on Delivery (COD)</strong></span>
                </div>
              </div>

              {/* Customer Form Fields */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tariq Mahmood"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={`w-full px-3 py-2 text-xs bg-[#FAF7F2] border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                      errors.customerName ? 'border-rose-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-[11px] text-rose-500 mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      WhatsApp Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="0300 1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full px-3 py-2 text-xs bg-[#FAF7F2] border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                        errors.phone ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      City <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022] cursor-pointer"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {city === 'Other City' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Specify City / Tehsil Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Swabi, Chakwal, Hub, Gilgit"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    />
                    {errors.city && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.city}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Full Delivery Address <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="House / Flat No., Street, Sector / Area name"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className={`w-full px-3 py-2 text-xs bg-[#FAF7F2] border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022] ${
                      errors.deliveryAddress ? 'border-rose-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.deliveryAddress && (
                    <p className="text-[11px] text-rose-500 mt-1">{errors.deliveryAddress}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Order Notes <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Gift packing requested, afternoon delivery"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  />
                </div>
              </div>

              {/* Clear notice before dispatch */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-[11px] text-emerald-900 leading-relaxed space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span>How WhatsApp Ordering Works:</span>
                </p>
                <p className="text-emerald-800">
                  Clicking below will format your complete order and open WhatsApp with the message ready.
                  <strong> Please review the message and press Send in WhatsApp</strong> to submit your order to our team.
                </p>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!configured}
                  className="w-full py-3.5 bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2.5 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="w-5 h-5 fill-current text-slate-950" />
                  <span>Open WhatsApp with Order (Rs. {total.toLocaleString('en-PK')})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            /* STEP 2: DISPATCHED / CONFIRMATION STEP */
            <div className="p-6 space-y-5 text-center">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <MessageCircle className="w-7 h-7 fill-current text-[#25D366]" />
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  WhatsApp Opened!
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your order details have been prepared.
                  <strong className="block text-emerald-900 mt-1">
                    ⚠️ Important: Please press the "Send" button in WhatsApp to submit your order to our staff.
                  </strong>
                </p>
                <p className="text-[11px] text-slate-500">
                  (Your order is only received by KARAKAROM MART after you send the WhatsApp message).
                </p>
              </div>

              {/* Action row to re-open or copy */}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
                {generatedUrl && (
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open WhatsApp Again</span>
                  </a>
                )}

                <button
                  onClick={handleCopyMessage}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 border border-slate-200"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Order Text'}</span>
                </button>
              </div>

              {/* Message text preview */}
              <div className="text-left bg-[#FAF7F2] border border-[#E6DEC8] rounded-xl p-3.5 text-[11px] font-mono text-slate-700 max-h-48 overflow-y-auto whitespace-pre-wrap">
                {generatedMessage}
              </div>

              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={handleResetAndClose}
                  className="px-6 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors"
                >
                  Done / Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
