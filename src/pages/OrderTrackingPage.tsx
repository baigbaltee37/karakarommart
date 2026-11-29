import React, { useState } from 'react';
import { Search, Truck, AlertCircle, Lock, Phone } from 'lucide-react';
import { Order } from '../types';

export const OrderTrackingPage: React.FC = () => {
  const [orderQuery, setOrderQuery] = useState('');
  const [verifyPhone, setVerifyPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    const query = orderQuery.trim().toUpperCase();
    if (!query) {
      setError('Please enter your Order Number (e.g. KM-2026-10492).');
      return;
    }

    setLoading(true);
    try {
      const phoneParam = verifyPhone.trim()
        ? `?phone=${encodeURIComponent(verifyPhone.trim())}`
        : '';
      const res = await fetch(`/api/orders/${encodeURIComponent(query)}${phoneParam}`);
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setOrder(data.order);
      } else {
        setError(data.message || 'No order found with this reference number. Please check the number sent on your receipt.');
      }
    } catch {
      setError('Unable to connect to tracking server. Please check your internet connection or contact WhatsApp support.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Title Header */}
      <div className="text-center max-w-xl mx-auto">
        <div className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
          Nationwide Courier Tracking
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
          Track Your Mountain Harvest Order
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2">
          Enter your unique order number provided upon checkout to see live packing and dispatch status.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs max-w-2xl mx-auto">
        <form onSubmit={handleTrack} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Order Number (e.g. KM-2026-10492)"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm uppercase bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>

            <div className="relative flex-1">
              <input
                type="tel"
                placeholder="Optional: mobile # to view recipient & address"
                value={verifyPhone}
                onChange={(e) => setVerifyPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 placeholder:text-xs focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
              />
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-[#0D3022] text-[#FAF7F2] text-xs font-bold rounded-xl hover:bg-[#114232] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {loading ? <span>Searching...</span> : <span>Track Order</span>}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 text-[11px] text-slate-400 text-center">
          Sample order for testing: <button type="button" onClick={() => setOrderQuery('KM-2026-10492')} className="text-[#0D3022] font-semibold underline">KM-2026-10492</button>
        </div>
      </div>

      {/* Track Result Card */}
      {order && (
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Order Reference</span>
              <h2 className="font-mono text-xl font-bold text-[#0D3022]">{order.orderNumber}</h2>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Current Status</span>
              <div className="text-sm font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                {order.status}
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="py-2">
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className={`p-2.5 rounded-xl border ${['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'].includes(order.status) ? 'border-[#0D3022] bg-emerald-50 text-emerald-900 font-semibold' : 'border-slate-200 text-slate-400'}`}>
                1. Order Placed
              </div>
              <div className={`p-2.5 rounded-xl border ${['Confirmed', 'Processing', 'Shipped', 'Delivered'].includes(order.status) ? 'border-[#0D3022] bg-emerald-50 text-emerald-900 font-semibold' : 'border-slate-200 text-slate-400'}`}>
                2. Processing
              </div>
              <div className={`p-2.5 rounded-xl border ${['Shipped', 'Delivered'].includes(order.status) ? 'border-[#0D3022] bg-emerald-50 text-emerald-900 font-semibold' : 'border-slate-200 text-slate-400'}`}>
                3. Shipped
              </div>
              <div className={`p-2.5 rounded-xl border ${order.status === 'Delivered' ? 'border-[#0D3022] bg-emerald-50 text-emerald-900 font-semibold' : 'border-slate-200 text-slate-400'}`}>
                4. Delivered
              </div>
            </div>
          </div>

          {/* Courier Details */}
          <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Truck className="w-4 h-4 text-[#C59B27]" />
              <span>Courier: {order.courier || 'TCS Express Pakistan'}</span>
            </div>
            {order.trackingNumber && (
              <p className="text-slate-600 font-mono">
                Tracking Airway Bill: <strong>{order.trackingNumber}</strong>
              </p>
            )}
            {order.piiRedacted ? (
              <div className="space-y-1">
                <p className="text-slate-600">
                  Destination: <strong>{order.customer.city}</strong>
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
                  <Lock className="w-3.5 h-3.5 text-[#C59B27] flex-shrink-0" />
                  <span>Recipient name, phone number, and street address are hidden for privacy. Enter the order&apos;s mobile number above to view full delivery details.</span>
                </p>
              </div>
            ) : (
              <div className="text-slate-600 space-y-0.5">
                <p>
                  Destination: <strong>{order.customer.city}</strong> · Recipient: <strong>{order.customer.fullName}</strong>
                </p>
                {order.customer.address && (
                  <p>Delivery Address: {order.customer.address}</p>
                )}
              </div>
            )}
          </div>

          {/* Products Summary */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-2">Package Contents:</h4>
            <div className="divide-y divide-slate-100 text-xs">
              {order.items.map((i) => (
                <div key={i.id} className="py-2 flex justify-between">
                  <span>{i.name} ({i.weightLabel || i.weight}) × {i.quantity}</span>
                  <span className="font-semibold text-slate-900">Rs. {(i.unitPrice * i.quantity).toLocaleString('en-PK')}</span>
                </div>
              ))}
              <div className="py-2 flex justify-between font-bold text-sm text-[#0D3022]">
                <span>Total Payable (COD):</span>
                <span>Rs. {order.total.toLocaleString('en-PK')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
