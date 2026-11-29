import React, { useState, useEffect } from 'react';
import { CheckCircle2, Printer, ArrowRight, Package, Clock, Phone, MapPin, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';

export const OrderConfirmationPage: React.FC = () => {
  const { lastPlacedOrderNumber, lastPlacedOrderPhone, setCurrentView, settings } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lastPlacedOrderNumber) {
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const phoneParam = lastPlacedOrderPhone
          ? `?phone=${encodeURIComponent(lastPlacedOrderPhone)}`
          : '';
        const res = await fetch(`/api/orders/${encodeURIComponent(lastPlacedOrderNumber)}${phoneParam}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.order) {
            setOrder(data.order);
          }
        }
      } catch (err) {
        console.error('Failed to load order receipt', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [lastPlacedOrderNumber, lastPlacedOrderPhone]);

  const handlePrint = () => {
    window.print();
  };

  if (!lastPlacedOrderNumber) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-slate-900">No active order found</h2>
        <p className="text-xs text-slate-500">
          You have not placed an order in this active session. Track an existing order using your Order Number.
        </p>
        <button
          onClick={() => setCurrentView('track')}
          className="px-6 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors"
        >
          Go to Order Tracking
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Success Banner */}
      <div className="bg-[#FAF7F2] border border-[#E6DEC8] rounded-2xl p-6 sm:p-10 text-center space-y-3 mb-8">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto mb-2">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
          Order Confirmed & Saved
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900">
          Shukriya! Your Order has been Placed
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          We have received your order. Our team will freshly package your dry fruits and dispatch them via trusted courier.
        </p>

        <div className="inline-block bg-white px-5 py-2.5 rounded-xl border border-slate-300 shadow-2xs font-mono font-bold text-sm text-[#0D3022] tracking-wider mt-2">
          Order Number: {lastPlacedOrderNumber}
        </div>
      </div>

      {/* Order Details Receipt Card */}
      {order ? (
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-xs space-y-6">
          {/* Status Timeline */}
          <div className="border-b border-slate-100 pb-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Current Dispatch Status:
            </h3>
            <div className="flex items-center justify-between max-w-xl text-center text-xs">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-bold">
                  ✓
                </div>
                <span className="font-bold text-slate-900 mt-1">Pending</span>
                <span className="text-[10px] text-slate-400">Received</span>
              </div>
              <div className="flex-1 h-0.5 bg-slate-200 mx-2" />
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  order.status !== 'Pending' ? 'bg-[#0D3022] text-[#C59B27]' : 'bg-slate-100 text-slate-400'
                }`}>
                  2
                </div>
                <span className="font-medium text-slate-700 mt-1">Processing</span>
                <span className="text-[10px] text-slate-400">Fresh pack</span>
              </div>
              <div className="flex-1 h-0.5 bg-slate-200 mx-2" />
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  order.status === 'Shipped' || order.status === 'Delivered' ? 'bg-[#0D3022] text-[#C59B27]' : 'bg-slate-100 text-slate-400'
                }`}>
                  3
                </div>
                <span className="font-medium text-slate-700 mt-1">Shipped</span>
                <span className="text-[10px] text-slate-400">TCS Courier</span>
              </div>
              <div className="flex-1 h-0.5 bg-slate-200 mx-2" />
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  order.status === 'Delivered' ? 'bg-[#0D3022] text-[#C59B27]' : 'bg-slate-100 text-slate-400'
                }`}>
                  4
                </div>
                <span className="font-medium text-slate-700 mt-1">Delivered</span>
                <span className="text-[10px] text-slate-400">Doorstep COD</span>
              </div>
            </div>
          </div>

          {/* Delivery & Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600 border-b border-slate-100 pb-6">
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 mb-2">Delivery Details:</h4>
              {order.piiRedacted ? (
                <p><strong>City:</strong> {order.customer.city} <span className="text-slate-400">(Private details hidden)</span></p>
              ) : (
                <>
                  <p><strong>Recipient:</strong> {order.customer.fullName}</p>
                  <p><strong>Mobile:</strong> {order.customer.phone}</p>
                  <p><strong>Address:</strong> {order.customer.address}, {order.customer.city}</p>
                  {order.customer.notes && <p><strong>Notes:</strong> {order.customer.notes}</p>}
                </>
              )}
            </div>

            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 mb-2">Payment & Courier:</h4>
              <p><strong>Payment Method:</strong> {order.customer.paymentMethod}</p>
              <p><strong>Courier Partner:</strong> {order.courier || 'TCS Pakistan'}</p>
              <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleDateString('en-PK', { dateStyle: 'long' })}</p>
              <p><strong>Current Status:</strong> <span className="font-bold text-[#0D3022]">{order.status}</span></p>
            </div>
          </div>

          {/* Ordered Products Table */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 mb-3 uppercase tracking-wider">
              Ordered Products:
            </h4>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt="" className="w-10 h-10 object-cover rounded-lg border border-slate-100" />
                    <div>
                      <span className="font-semibold text-slate-900 block">{item.name}</span>
                      <span className="text-slate-500 text-[11px]">{item.weightLabel || item.weight} × {item.quantity}</span>
                    </div>
                  </div>
                  <div className="font-bold text-[#0D3022]">
                    Rs. {(item.unitPrice * item.quantity).toLocaleString('en-PK')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="pt-4 border-t border-slate-200 text-xs space-y-1.5 text-slate-600 max-w-xs ml-auto">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-medium text-slate-800">Rs. {order.subtotal.toLocaleString('en-PK')}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.couponCode || 'Promo'}):</span>
                <span>- Rs. {order.discount.toLocaleString('en-PK')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : `Rs. ${order.deliveryFee}`}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-serif text-sm font-bold text-slate-900">
              <span>Payable at Delivery (COD):</span>
              <span className="text-[#0D3022] text-base">Rs. {order.total.toLocaleString('en-PK')}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice / Save PDF</span>
            </button>

            <button
              onClick={() => setCurrentView('shop')}
              className="px-5 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-lg hover:bg-[#114232] transition-colors flex items-center gap-1.5"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-xs text-slate-500">
          Order saved! Reference: {lastPlacedOrderNumber}
        </div>
      )}
    </div>
  );
};
