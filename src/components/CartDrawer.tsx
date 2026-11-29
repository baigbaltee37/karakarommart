import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, ShoppingBag, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { WhatsAppCheckoutModal } from './WhatsAppCheckoutModal';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    couponCode,
    discountAmount,
    applyCoupon,
    removeCoupon
  } = useCart();

  const { settings, setCurrentView } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(couponCode ? 'KARAKORAM10 applied' : '');
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  if (!isCartOpen) return null;

  const freeDeliveryThreshold = settings.freeDeliveryThreshold || 3500;
  const standardDeliveryFee = settings.standardDeliveryFee || 250;
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const deliveryFee = cart.length === 0 ? 0 : (isFreeDelivery ? 0 : standardDeliveryFee);
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    const applied = applyCoupon(couponInput.trim(), settings.specialOffer.discountPercent || 10);
    if (applied) {
      setCouponSuccess(`Code ${couponInput.toUpperCase()} applied successfully!`);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon. Try KARAKORAM10 or WELCOME10.');
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF7F2] border-l border-[#E6DEC8] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E6DEC8] bg-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#0D3022]" />
              <h2 className="font-serif text-lg font-bold text-[#0D3022]">Your Fresh Cart</h2>
              <span className="text-xs text-slate-500 font-medium">({cart.length} {cart.length === 1 ? 'item' : 'items'})</span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          {cart.length > 0 && (
            <div className="bg-[#F4EFE6] px-5 py-2.5 border-b border-[#E6DEC8] text-xs">
              {isFreeDelivery ? (
                <div className="text-emerald-800 font-semibold flex items-center gap-1.5">
                  <span>✓</span>
                  <span>You've unlocked <strong>FREE Nationwide Delivery</strong>!</span>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between font-medium text-slate-700 mb-1">
                    <span>Add <strong>Rs. {remainingForFreeDelivery.toLocaleString('en-PK')}</strong> for FREE delivery</span>
                    <span>Rs. {subtotal} / {freeDeliveryThreshold}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#E2D9C8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D3022] rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (subtotal / freeDeliveryThreshold) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#F2ECE1] flex items-center justify-center text-slate-400">
                  <ShoppingBag className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-semibold text-slate-800">Your cart is empty</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Explore our sun-dried apricots, mountain walnuts, Shilajit, cold-pressed apricot oil, and berries.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCurrentView('shop');
                  }}
                  className="px-5 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-lg hover:bg-[#114232] transition-colors"
                >
                  Explore Dry Fruits
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-3.5 rounded-xl border border-[#E8E2D5] flex gap-3.5 items-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg bg-slate-50 border border-slate-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{item.name}</h4>
                    <p className="text-xs text-slate-500">
                      Pack: <span className="font-medium text-slate-700">{item.weightLabel || item.weight}</span>
                    </p>
                    <p className="text-xs font-bold text-[#0D3022] mt-0.5">
                      Rs. {item.unitPrice.toLocaleString('en-PK')}
                    </p>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-slate-600 hover:text-black transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-semibold tabular-nums text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-slate-600 hover:text-black transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors ml-auto"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Summary */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 bg-white border-t border-[#E6DEC8] space-y-3.5">
              {/* Coupon Form */}
              <div>
                {couponCode ? (
                  <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-200">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      Coupon: <strong>{couponCode}</strong> (10% Off)
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon code (e.g. KARAKORAM10)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 text-xs px-3 py-1.5 bg-[#FAF7F2] border border-slate-300 rounded-lg uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-medium rounded-lg hover:bg-[#114232] transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-[11px] text-rose-600 mt-1">{couponError}</p>}
                {couponSuccess && !couponCode && <p className="text-[11px] text-emerald-700 mt-1">{couponSuccess}</p>}
              </div>

              {/* Price Calculations */}
              <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">Rs. {subtotal.toLocaleString('en-PK')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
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
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-sm">
                  <span className="font-serif font-bold text-slate-900">Total Payable</span>
                  <span className="font-serif text-lg font-bold text-[#0D3022]">
                    Rs. {finalTotal.toLocaleString('en-PK')}
                  </span>
                </div>
              </div>

              {/* Cash on Delivery Notice */}
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
                <span>Cash on Delivery (COD) available across Pakistan</span>
              </div>

              {/* Action Buttons: WhatsApp Checkout (Prominent) & Standard Checkout */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsWhatsAppModalOpen(true)}
                  className="w-full py-3.5 bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 text-sm font-bold rounded-xl flex items-center justify-center gap-2.5 shadow-md transition-all active:scale-[0.99]"
                >
                  <MessageCircle className="w-5 h-5 fill-current text-slate-950 flex-shrink-0" />
                  <span>Checkout via WhatsApp • Rs. {finalTotal.toLocaleString('en-PK')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] flex items-center justify-center gap-2 shadow-xs transition-transform active:scale-[0.99]"
                >
                  <span>Standard Checkout (COD Web Form)</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C59B27]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Checkout Modal for Cart */}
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
        orderSourceTitle={`Cart Checkout (${cart.length} ${cart.length === 1 ? 'item' : 'items'})`}
      />
    </div>
  );
};
