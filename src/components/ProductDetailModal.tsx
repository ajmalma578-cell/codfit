import React, { useState, useEffect } from 'react';
import { X, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts?: Product[];
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (
    productId: string,
    size: string,
    color: string,
    quantity: number,
    openCheckout?: boolean
  ) => void;
  onSelectProduct?: (product: Product) => void;
  onAddReview?: (
    productId: string,
    review: { author: string; roleOrCity: string; rating: number; title: string; comment: string }
  ) => Promise<void>;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [selectedColor, setSelectedColor] = useState('Standard');
  const overlayRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setActiveImageIndex(0);
      setSelectedSize(product.sizes[0] || 'Standard');
      setSelectedColor(product.colors[0]?.name || 'Standard');
      if (overlayRef.current) {
        overlayRef.current.scrollTop = 0;
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [product]);

  if (!product) return null;

  const effectivePrice = product.discountPriceINR ?? product.priceINR;
  const images = product.gallery?.length
    ? product.gallery
    : [product.primaryImage, product.secondaryImage].filter(Boolean);

  return (
    <div
      ref={overlayRef}
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-sm overflow-y-auto overscroll-contain flex items-start justify-center p-0 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1020px] min-h-[100dvh] sm:min-h-0 sm:my-auto bg-[#0B0B0B] text-white border-0 sm:border sm:border-white/15 shadow-2xl flex flex-col"
      >
        {/* Top Minimalist Header Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/10">
          <div className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD] truncate">
            {product.category} · {product.sku}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/20 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-white hover:bg-white hover:text-[#0B0B0B] transition-colors cursor-pointer shrink-0"
          >
            <span>CLOSE</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clean 2-Column Editorial Product Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Product Visual & Angle Switcher */}
          <div className="lg:col-span-6 bg-[#121212] border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-6 flex flex-col justify-between gap-3">
            <div className="relative aspect-[3/3.6] sm:aspect-[4/4.6] w-full bg-[#181818] overflow-hidden">
              <LuxuryImage
                src={images[activeImageIndex] || product.primaryImage}
                alt={product.name}
                className={`absolute inset-0 w-full h-full object-cover ${
                  product.department === 'Clothing' ? 'object-top' : 'object-center'
                }`}
              />
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.slice(0, 4).map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                      activeImageIndex === idx
                        ? 'border-white opacity-100'
                        : 'border-white/15 opacity-55 hover:opacity-100'
                    }`}
                  >
                    <LuxuryImage
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className={`absolute inset-0 w-full h-full object-cover ${
                        product.department === 'Clothing' ? 'object-top' : 'object-center'
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Focused Essentials Only */}
          <div className="lg:col-span-6 p-4 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              {/* Eyebrow & Title */}
              <div className="space-y-2">
                <div className="font-mono-tabular text-[10px] tracking-[0.22em] uppercase text-[#BDBDBD]">
                  {product.collection} · {product.stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                </div>
                <h1 className="font-display-cutline text-xl sm:text-3xl text-white uppercase tracking-[-0.025em] leading-[1.08] break-words">
                  {product.name}
                </h1>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 pb-4 border-b border-white/10">
                <span className="font-mono-tabular text-2xl sm:text-[26px] font-bold text-white">
                  ₹{effectivePrice.toLocaleString('en-IN')}
                </span>
                {product.discountPriceINR && (
                  <span className="font-mono-tabular text-xs sm:text-sm text-[#BDBDBD]/70 line-through">
                    ₹{product.priceINR.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              {/* Single Clean Description */}
              <p className="text-xs sm:text-[13px] text-[#E8E8E8]/90 leading-relaxed">
                {product.description}
              </p>

              {/* Colour Indicator (Buttons only when multiple colours exist) */}
              {product.colors.length > 1 ? (
                <div className="space-y-2">
                  <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                    COLOUR: <span className="text-white">{selectedColor}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-2 px-3 py-2 border text-xs transition-colors cursor-pointer ${
                          selectedColor === c.name
                            ? 'border-white bg-white/10 text-white'
                            : 'border-white/20 text-[#BDBDBD] hover:border-white/60 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                  <span>FINISH:</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/40 inline-block"
                    style={{ backgroundColor: product.colors[0]?.hex || '#ffffff' }}
                  />
                  <span className="text-white">{selectedColor}</span>
                </div>
              )}

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                  SELECT SIZE
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3.5 py-2.5 border font-mono-tabular text-xs transition-colors text-center cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-white text-[#0B0B0B] border-white font-semibold'
                          : 'border-white/20 text-[#E8E8E8] hover:border-white'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions & Concise 2-Line Spec Footer */}
            <div className="space-y-4 pt-2">
              <div className="space-y-2.5">
                <div className="flex items-stretch gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product.id, selectedSize, selectedColor, 1, false)}
                    className="flex-1 flex items-center justify-center gap-2.5 py-3.5 px-5 bg-white text-[#0B0B0B] font-mono-tabular text-xs font-bold tracking-[0.18em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>ADD TO BAG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product.id)}
                    aria-label="Save to Wishlist"
                    className={`px-4 border transition-colors flex items-center justify-center cursor-pointer shrink-0 ${
                      isWishlisted
                        ? 'border-white bg-white text-[#0B0B0B]'
                        : 'border-white/25 text-white hover:border-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product.id, selectedSize, selectedColor, 1, true)}
                  className="w-full py-3.5 px-5 border border-white/40 text-white font-mono-tabular text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-white hover:text-[#0B0B0B] transition-colors cursor-pointer"
                >
                  BUY NOW
                </button>
              </div>

              {/* Essential Key Spec Strip */}
              <div className="pt-3.5 border-t border-white/10 grid grid-cols-2 gap-3 font-mono-tabular text-[10px] uppercase">
                <div>
                  <div className="text-[#BDBDBD]/65">MATERIAL</div>
                  <div className="text-white mt-0.5 truncate">
                    {product.specs.fabricOrMaterial.split('·')[0].trim()}
                  </div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]/65">FIT / SPEC</div>
                  <div className="text-white mt-0.5 truncate">
                    {product.specs.fitOrDimensions.split('·')[0].trim()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
