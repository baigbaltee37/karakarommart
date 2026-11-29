import React, { useState, useEffect } from 'react';
import { ShoppingBag, Star, Eye, MessageCircle } from 'lucide-react';
import { Product, WeightOption } from '../types';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { WhatsAppCheckoutModal } from './WhatsAppCheckoutModal';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { setSelectedProduct, settings } = useStore();
  const [selectedWeight, setSelectedWeight] = useState<WeightOption>(
    product.variants[0]?.weight || 'Half kg'
  );
  const [addedNotice, setAddedNotice] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  // Sync selected weight if product variants change (e.g. edited in admin)
  useEffect(() => {
    if (!product.variants.some((v) => v.weight === selectedWeight)) {
      setSelectedWeight(product.variants[0]?.weight || '');
    }
  }, [product.variants, selectedWeight]);

  const currentVariant =
    product.variants.find((v) => v.weight === selectedWeight) || product.variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentVariant) return;
    addToCart(product, currentVariant.weight, 1);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 1800);
  };

  const handleCardClick = () => {
    setSelectedProduct(product);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group bg-white rounded-xl border border-[#E8E2D5] overflow-hidden hover:border-[#0D3022]/40 hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Product Image Area */}
      <div className="relative aspect-square overflow-hidden bg-[#F6F2EB]">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Quick View Overlay Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedProduct(product);
          }}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm text-slate-700 hover:text-[#0D3022] hover:bg-white rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
          title="Quick preview"
          aria-label={`Preview ${product.name}`}
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Discount / Bestseller Ribbon */}
        {product.specialOfferDiscount ? (
          <div className="absolute top-3 left-3 bg-[#0D3022] text-[#C59B27] text-[11px] font-bold px-2 py-0.5 rounded tracking-wide shadow-sm">
            {product.specialOfferDiscount}% OFF
          </div>
        ) : product.isBestSeller ? (
          <div className="absolute top-3 left-3 bg-[#C59B27] text-[#0D3022] text-[11px] font-bold px-2 py-0.5 rounded tracking-wide shadow-sm">
            BESTSELLER
          </div>
        ) : null}
      </div>

      {/* Product Content */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Unboxed Metadata Line (Origin · Shelf Life) */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
          <span className="truncate">{product.origin}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="whitespace-nowrap">{product.shelfLife}</span>
        </div>

        {/* Product Title */}
        <h3 className="font-serif text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#0D3022] transition-colors line-clamp-1 mb-1">
          {product.name}
        </h3>

        {/* Urdu subtitle if available */}
        {product.urduName && (
          <p className="text-xs text-slate-400 font-medium mb-2 font-sans tracking-wide line-clamp-1">
            {product.urduName}
          </p>
        )}

        {/* Rating and stock */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
          <div className="flex items-center text-[#C59B27]">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="ml-1 font-semibold text-slate-800">{product.rating.toFixed(1)}</span>
          </div>
          <span className="text-slate-400">({product.reviewCount})</span>
          {currentVariant?.inStock ? (
            <span className="ml-auto text-[11px] text-emerald-700 font-medium">In Stock</span>
          ) : (
            <span className="ml-auto text-[11px] text-amber-700 font-medium">Out of Stock</span>
          )}
        </div>

        {/* Weight Variant Selector */}
        <div className="mt-auto pt-2.5 border-t border-[#F2ECE1]">
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
            <span className="text-[11px] font-medium text-slate-500">
              {product.variants.length > 1 ? 'Weight:' : 'Pack:'}
            </span>
            <div
              className="flex flex-wrap items-center justify-end gap-1 bg-[#F4EFE6] p-0.5 rounded-lg"
              onClick={(e) => e.stopPropagation()}
            >
              {product.variants.map((v) => (
                <button
                  key={v.weight}
                  type="button"
                  onClick={() => setSelectedWeight(v.weight)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                    currentVariant?.weight === v.weight
                      ? 'bg-white text-[#0D3022] shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing & Action Buttons */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] text-slate-500 block leading-tight font-medium">PRICE (PKR)</span>
                <span className="font-serif text-lg font-bold text-[#0D3022] tracking-tight">
                  Rs. {currentVariant ? currentVariant.price.toLocaleString('en-PK') : '0'}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium text-right truncate">
                {currentVariant?.label}
              </span>
            </div>

            {/* Dual Action Buttons: WhatsApp Order & Add to Cart */}
            <div className="grid grid-cols-2 gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsWhatsAppModalOpen(true);
                }}
                disabled={!currentVariant?.inStock}
                className="py-2 px-2 bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95 disabled:opacity-50"
                title="Order directly via WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current text-slate-950 flex-shrink-0" />
                <span className="truncate">Order on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!currentVariant?.inStock}
                className={`py-2 px-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs disabled:opacity-50 ${
                  addedNotice
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#0D3022] text-[#FAF7F2] hover:bg-[#114232] active:scale-95'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#C59B27] flex-shrink-0" />
                <span className="truncate">{addedNotice ? 'Added!' : 'Add to Cart'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Checkout Modal for Direct Product Order */}
      {currentVariant && (
        <WhatsAppCheckoutModal
          isOpen={isWhatsAppModalOpen}
          onClose={() => setIsWhatsAppModalOpen(false)}
          items={[
            {
              name: product.name,
              weight: currentVariant.weight,
              weightLabel: currentVariant.label,
              quantity: 1,
              unitPrice: currentVariant.price
            }
          ]}
          subtotal={currentVariant.price}
          deliveryFee={
            currentVariant.price >= (settings.freeDeliveryThreshold || 3500)
              ? 0
              : (settings.standardDeliveryFee || 250)
          }
          total={
            currentVariant.price +
            (currentVariant.price >= (settings.freeDeliveryThreshold || 3500)
              ? 0
              : (settings.standardDeliveryFee || 250))
          }
          orderSourceTitle={`Order: ${product.name} (${currentVariant.weight})`}
        />
      )}
    </div>
  );
};
