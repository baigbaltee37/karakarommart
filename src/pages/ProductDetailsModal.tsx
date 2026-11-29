import React, { useState } from 'react';
import { X, Star, ShoppingBag, ShieldCheck, Truck, RotateCcw, Check, MessageCircle } from 'lucide-react';
import { Product, WeightOption } from '../types';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { WhatsAppCheckoutModal } from '../components/WhatsAppCheckoutModal';

interface ProductDetailsContentProps {
  selectedProduct: Product;
  onClose: () => void;
  onSelectRelated: (product: Product) => void;
}

const ProductDetailsContent: React.FC<ProductDetailsContentProps> = ({
  selectedProduct,
  onClose,
  onSelectRelated,
}) => {
  const { products, settings } = useStore();
  const { addToCart } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState<WeightOption>(
    selectedProduct.variants[0]?.weight || 'Half kg'
  );
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const currentVariant =
    selectedProduct.variants.find((v) => v.weight === selectedWeight) ||
    selectedProduct.variants[0];

  const handleAddToCart = () => {
    if (!currentVariant) return;
    addToCart(selectedProduct, currentVariant.weight, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const lineSubtotal = (currentVariant?.price || 0) * quantity;
  const isFreeDelivery = lineSubtotal >= (settings.freeDeliveryThreshold || 3500);
  const lineDeliveryFee = isFreeDelivery ? 0 : (settings.standardDeliveryFee || 250);
  const lineTotal = lineSubtotal + lineDeliveryFee;

  // Find related products in the same category (exclude archived)
  const relatedProducts = products
    .filter(
      (p) =>
        !p.archived &&
        p.id !== selectedProduct.id &&
        p.categories.some((cat) => selectedProduct.categories.includes(cat))
    )
    .slice(0, 3);

  const variantCount = selectedProduct.variants.length;
  const variantGridClass =
    variantCount === 1
      ? 'grid-cols-1'
      : variantCount === 2 || variantCount === 4
      ? 'grid-cols-2'
      : 'grid-cols-2 sm:grid-cols-3';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#E6DEC8] z-10 my-8">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 bg-white/90 backdrop-blur-xs text-slate-500 hover:text-slate-900 rounded-full shadow-sm hover:bg-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Image Gallery */}
            <div className="p-6 bg-[#FAF7F2] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E6DEC8]">
              {/* Main Image */}
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white shadow-xs">
                <img
                  src={selectedProduct.images[activeImageIndex] || selectedProduct.images[0]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                {selectedProduct.specialOfferDiscount && (
                  <div className="absolute top-3 left-3 bg-[#0D3022] text-[#C59B27] text-xs font-bold px-2.5 py-1 rounded shadow-xs">
                    {selectedProduct.specialOfferDiscount}% SPECIAL DISCOUNT
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {selectedProduct.images.length > 1 && (
                <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1">
                  {selectedProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                        activeImageIndex === idx
                          ? 'border-[#0D3022] scale-102'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Quality Guarantee Note */}
              <div className="mt-6 pt-4 border-t border-[#E6DEC8] grid grid-cols-3 gap-2 text-center text-[11px] text-slate-600">
                <div className="flex flex-col items-center">
                  <ShieldCheck className="w-4 h-4 text-[#C59B27] mb-1" />
                  <span className="font-semibold text-slate-800">100% Pure</span>
                  <span>No additives</span>
                </div>
                <div className="flex flex-col items-center">
                  <Truck className="w-4 h-4 text-[#C59B27] mb-1" />
                  <span className="font-semibold text-slate-800">Fast Delivery</span>
                  <span>TCS / Leopards</span>
                </div>
                <div className="flex flex-col items-center">
                  <RotateCcw className="w-4 h-4 text-[#C59B27] mb-1" />
                  <span className="font-semibold text-slate-800">7-Day Guarantee</span>
                  <span>Freshness insured</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details & Purchase Form */}
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {/* Quiet Metadata Header */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-medium text-[#0D3022]">{selectedProduct.origin}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProduct.harvestSeason || 'Fresh Harvest'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">Karakoram Direct</span>
                </div>

                {/* Product Title & Urdu */}
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                  {selectedProduct.name}
                </h1>
                {selectedProduct.urduName && (
                  <p className="text-sm text-slate-500 mt-1 font-sans">{selectedProduct.urduName}</p>
                )}

                {/* Rating & Stock */}
                <div className="flex flex-wrap items-center gap-3 my-3 text-xs">
                  <div className="flex items-center text-[#C59B27]">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="ml-1 font-bold text-slate-800 text-sm">
                      {selectedProduct.rating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-slate-500">
                    ({selectedProduct.reviewCount} customer reviews)
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {currentVariant?.inStock ? 'In Stock in Pakistan' : 'Currently Out of Stock'}
                  </span>
                </div>

                {/* Price Display */}
                <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] my-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-slate-500 block">Price (PKR)</span>
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-[#0D3022]">
                      Rs. {currentVariant ? currentVariant.price.toLocaleString('en-PK') : '0'}
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Selected pack:</span>
                    <p className="font-semibold text-[#0D3022]">{currentVariant?.label}</p>
                  </div>
                </div>

                {/* Package / Weight Variant Selector */}
                <div className="space-y-2 mb-5">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Select Package Weight:
                  </label>
                  <div className={`grid ${variantGridClass} gap-2`}>
                    {selectedProduct.variants.map((v) => (
                      <button
                        key={v.weight}
                        type="button"
                        onClick={() => setSelectedWeight(v.weight)}
                        className={`p-2.5 text-xs rounded-xl border text-left transition-all ${
                          currentVariant?.weight === v.weight
                            ? 'border-[#0D3022] bg-[#0D3022] text-white font-medium shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="font-bold">{v.weight}</div>
                        <div className="text-[11px] opacity-80 mt-0.5">
                          Rs. {v.price.toLocaleString('en-PK')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  <p>{selectedProduct.description}</p>
                  {selectedProduct.tasteProfile && (
                    <div className="p-2.5 bg-[#F4EFE6]/60 rounded-lg text-xs text-slate-700">
                      <strong>Taste & Texture:</strong> {selectedProduct.tasteProfile}
                    </div>
                  )}
                </div>

                {/* Storage Instructions & Specifications */}
                <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 space-y-1 mb-6">
                  <p><strong>Storage:</strong> {selectedProduct.storageInfo}</p>
                  <p><strong>Shelf Life:</strong> {selectedProduct.shelfLife}</p>
                </div>
              </div>

              {/* Purchase Actions Row */}
              <div className="pt-4 border-t border-[#E6DEC8] space-y-2.5">
                <div className="flex items-center gap-3">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-slate-300 rounded-xl bg-slate-50 p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-black font-bold text-sm"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-black font-bold text-sm"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!currentVariant?.inStock}
                    className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50 ${
                      addedToast
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#0D3022] text-[#FAF7F2] hover:bg-[#114232] active:scale-[0.99]'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C59B27]" />
                    <span>
                      {addedToast ? 'Added to Cart!' : `Add to Cart • Rs. ${lineSubtotal.toLocaleString('en-PK')}`}
                    </span>
                  </button>
                </div>

                {/* Visible Green Order on WhatsApp Button */}
                <button
                  type="button"
                  onClick={() => setIsWhatsAppModalOpen(true)}
                  disabled={!currentVariant?.inStock}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.99] disabled:opacity-50"
                >
                  <MessageCircle className="w-4 h-4 fill-current text-slate-950 flex-shrink-0" />
                  <span>Order on WhatsApp • Rs. {lineSubtotal.toLocaleString('en-PK')}</span>
                </button>
              </div>

              {/* Related Products Bar */}
              {relatedProducts.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Often Paired With:
                  </h4>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {relatedProducts.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectRelated(rel)}
                        className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 hover:border-[#0D3022] text-left transition-colors flex-shrink-0"
                      >
                        <img
                          src={rel.images[0]}
                          alt={rel.name}
                          className="w-8 h-8 rounded object-cover"
                        />
                        <div className="text-[11px] max-w-[120px] truncate">
                          <span className="font-medium text-slate-800 block truncate">{rel.name}</span>
                          <span className="text-[#0D3022] font-semibold">
                            Rs. {rel.variants[0]?.price.toLocaleString('en-PK')}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Checkout Modal */}
      {currentVariant && (
        <WhatsAppCheckoutModal
          isOpen={isWhatsAppModalOpen}
          onClose={() => setIsWhatsAppModalOpen(false)}
          items={[
            {
              name: selectedProduct.name,
              weight: currentVariant.weight,
              weightLabel: currentVariant.label,
              quantity: quantity,
              unitPrice: currentVariant.price
            }
          ]}
          subtotal={lineSubtotal}
          deliveryFee={lineDeliveryFee}
          total={lineTotal}
          orderSourceTitle={`Order: ${selectedProduct.name} (${quantity} × ${currentVariant.weight})`}
        />
      )}
    </div>
  );
};

export const ProductDetailsModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct } = useStore();

  if (!selectedProduct) return null;

  return (
    <ProductDetailsContent
      key={selectedProduct.id}
      selectedProduct={selectedProduct}
      onClose={() => setSelectedProduct(null)}
      onSelectRelated={(rel) => setSelectedProduct(rel)}
    />
  );
};
