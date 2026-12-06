import React, { useState } from 'react';
import {
  X,
  Heart,
  ShoppingBag,
  ZoomIn,
  Box,
  Check,
  Truck,
  ShieldCheck,
  RefreshCw,
  Ruler,
  Star,
} from 'lucide-react';
import { Product } from '../types.ts';
import { LuxuryImage } from './LuxuryImage.tsx';
import { ThreeLuxuryStudio, StudioModelMode } from './ThreeLuxuryStudio.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts: Product[];
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string, size: string, color: string, quantity: number, openCheckout?: boolean) => void;
  onSelectProduct: (product: Product) => void;
  onAddReview: (
    productId: string,
    review: { author: string; roleOrCity: string; rating: number; title: string; comment: string }
  ) => Promise<void>;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onAddReview,
}) => {
  if (!product) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [show3DMode, setShow3DMode] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Pure Obsidian');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const isSunglasses = product.department === 'Sunglasses';
  const isTrueColorProduct =
    isSunglasses ||
    product.category === 'Shirts' ||
    product.category === 'T-Shirts' ||
    product.primaryImage.includes('/assets/aistudio/');

  // PIN code serviceability state
  const [pinCode, setPinCode] = useState('');
  const [pinStatus, setPinStatus] = useState<{
    checked: boolean;
    serviceable: boolean;
    deliveryTier?: string;
    estimatedDate?: string;
    message?: string;
  } | null>(null);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewCity, setReviewCity] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const effectivePrice = product.discountPriceINR ?? product.priceINR;
  const images = product.gallery?.length ? product.gallery : [product.primaryImage, product.secondaryImage];

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.department === product.department || p.isFeatured))
    .slice(0, 3);

  const handleCheckPinCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinCode.trim()) return;
    try {
      const res = await fetch(`/api/pincode/${encodeURIComponent(pinCode.trim())}`);
      const data = await res.json();
      if (res.ok && data.serviceable) {
        setPinStatus({
          checked: true,
          serviceable: true,
          deliveryTier: data.deliveryTier,
          estimatedDate: data.estimatedDate,
        });
      } else {
        setPinStatus({
          checked: true,
          serviceable: false,
          message: data.message || 'Enter a valid 6-digit Indian PIN code.',
        });
      }
    } catch {
      setPinStatus({
        checked: true,
        serviceable: true,
        deliveryTier: 'White-Glove Air Courier',
        estimatedDate: 'Within 3-4 Business Days',
      });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await onAddReview(product.id, {
        author: reviewAuthor,
        roleOrCity: reviewCity || 'Mumbai · Private Client',
        rating: reviewRating,
        title: reviewTitle || 'Uncompromising Luxury',
        comment: reviewComment,
      });
      setReviewAuthor('');
      setReviewCity('');
      setReviewTitle('');
      setReviewComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  const studioMode: StudioModelMode =
    product.threeDModelType === 'watch'
      ? 'watch'
      : product.department === 'Sunglasses' || product.threeDModelType === 'sunglasses'
      ? 'sunglasses'
      : 'sculpture';

  return (
    <div className="fixed inset-0 z-50 bg-black/90 overflow-y-auto">
      <div className="min-h-screen max-w-[1440px] mx-auto bg-[#050505] border-x border-white/10">
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-4 sm:px-6 lg:px-12 py-3.5 sm:py-4 bg-[#050505]/95 backdrop-blur-md border-b border-white/15">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#BDBDBD] min-w-0 truncate">
            <span className="truncate">{product.department}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.category}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono-tabular text-[#E8E8E8]">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-white/25 text-[10px] sm:text-xs tracking-[0.18em] uppercase text-white hover:border-white transition-colors shrink-0 cursor-pointer"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Main 2-Column Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 px-4 sm:px-6 lg:px-12 py-6 sm:py-10 items-start">
          {/* Left Column: Multi-Angle Gallery + Interactive Zoom + 3D Toggle */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setShow3DMode(false)}
                  className={`px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs tracking-[0.15em] sm:tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                    !show3DMode
                      ? 'bg-white text-[#050505] font-medium'
                      : 'bg-[#181818] text-[#BDBDBD] hover:text-white'
                  }`}
                >
                  Gallery
                </button>
                <button
                  type="button"
                  onClick={() => setShow3DMode(true)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs tracking-[0.15em] sm:tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                    show3DMode
                      ? 'bg-white text-[#050505] font-medium'
                      : 'bg-[#181818] text-[#BDBDBD] hover:text-white'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 shrink-0" />
                  <span>360° 3D View</span>
                </button>
              </div>

              {!show3DMode && (
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  className="flex items-center gap-1.5 text-[10px] sm:text-xs tracking-[0.15em] uppercase text-[#BDBDBD] hover:text-white transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{isZoomed ? 'Reset Zoom' : 'Macro Zoom'}</span>
                </button>
              )}
            </div>

            {show3DMode ? (
              <ThreeLuxuryStudio initialModel={studioMode} compact />
            ) : (
              <div
                onClick={() => setIsZoomed((prev) => !prev)}
                className="relative aspect-[4/4.2] sm:aspect-[4/3] w-full bg-[#181818] border border-white/10 overflow-hidden cursor-zoom-in"
              >
                <LuxuryImage
                  src={images[activeImageIndex] || product.primaryImage}
                  alt={product.name}
                  className={`w-full h-full object-cover ${
                    product.department === 'Clothing' ? 'object-top' : 'object-center'
                  } transition-transform duration-500 ${
                    isTrueColorProduct ? '' : 'grayscale contrast-125'
                  } ${isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'}`}
                />
              </div>
            )}

            {/* Angle Thumbnails */}
            {!show3DMode && (
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIndex(idx);
                      setIsZoomed(false);
                    }}
                    className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                      activeImageIndex === idx
                        ? 'border-white opacity-100'
                        : 'border-white/15 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <LuxuryImage
                      src={imgUrl}
                      alt={`${product.name} angle ${idx + 1}`}
                      className={`w-full h-full object-cover ${
                        product.department === 'Clothing' ? 'object-top' : 'object-center'
                      } ${
                        isTrueColorProduct || imgUrl.includes('/assets/aistudio/') ? '' : 'grayscale'
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-[#0B0B0B] border border-white/15 p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
            <div>
              <div className="text-[11px] sm:text-xs tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#BDBDBD]">
                {product.collection} · {product.stock > 0 ? `${product.stock} Pieces in Atelier` : 'Out of Stock'}
              </div>
              <h1 className="font-serif-luxury text-2xl sm:text-3xl lg:text-4xl text-white mt-2 leading-tight">
                {product.name}
              </h1>
              <p className="text-xs text-[#BDBDBD] mt-2 leading-relaxed">{product.subtitle}</p>
            </div>

            {/* Pricing in INR */}
            <div className="flex flex-wrap items-baseline gap-3 sm:gap-4 pt-3 border-t border-white/10">
              <span className="font-mono-tabular text-2xl text-white font-semibold">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </span>
              {product.discountPriceINR && (
                <>
                  <span className="font-mono-tabular text-sm text-[#BDBDBD] line-through">
                    ₹{product.priceINR.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] sm:text-xs tracking-[0.16em] uppercase text-[#E8E8E8]">
                    Private Client Privilege
                  </span>
                </>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#E8E8E8] leading-relaxed">{product.description}</p>

            {/* Colour Selection */}
            <div className="space-y-2.5">
              <div className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#BDBDBD]">
                Colour / Finish: <span className="text-white">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-2 border text-xs tracking-wider transition-colors cursor-pointer ${
                      selectedColor === c.name
                        ? 'border-white bg-[#181818] text-white'
                        : 'border-white/15 text-[#BDBDBD] hover:text-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-white/40 inline-block shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-left">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection + Size Guide */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#BDBDBD]">
                  Select Size / Dimension
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#E8E8E8] underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 sm:px-3.5 py-2 border text-xs font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-white text-[#050505] border-white font-semibold'
                        : 'border-white/20 text-[#E8E8E8] hover:border-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {showSizeGuide && (
                <div className="p-3.5 sm:p-4 bg-[#181818] border border-white/15 text-xs text-[#E8E8E8] space-y-2 mt-2">
                  <div className="font-semibold uppercase tracking-[0.16em] text-white">
                    {isSunglasses ? 'CODFIT Eyewear Frame Dimensions' : 'CODFIT Fit Architecture'}
                  </div>
                  <p className="text-[#BDBDBD] leading-relaxed">
                    {isSunglasses
                      ? 'RB0502S Standard (48□23-142 mm): Lens Width 48mm · Nose Bridge 23mm · Temple Length 142mm. Velocity Sport Shield: 144mm ergonomic wraparound fit.'
                      : 'S / 38: Chest 96cm · Shoulder 44cm | M / 40: Chest 102cm · Shoulder 46cm | L / 42: Chest 108cm · Shoulder 48cm | XL / 44: Chest 114cm · Shoulder 50cm.'}
                  </p>
                </div>
              )}
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-stretch gap-2 sm:gap-3">
                <div className="flex items-center border border-white/20 bg-[#181818] shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 sm:px-3.5 py-2.5 text-sm text-white hover:bg-white/10 cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-2.5 sm:px-3.5 py-2.5 text-xs font-mono-tabular text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    className="px-3 sm:px-3.5 py-2.5 text-sm text-white hover:bg-white/10 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product.id, selectedSize, selectedColor, quantity, false)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white text-[#050505] text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle Wishlist"
                  className={`px-3.5 border transition-colors shrink-0 flex items-center justify-center cursor-pointer ${
                    isWishlisted
                      ? 'border-white bg-white text-[#050505]'
                      : 'border-white/20 text-white hover:border-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product.id, selectedSize, selectedColor, quantity, true)}
                className="w-full py-3 px-4 border border-white text-white text-[11px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase hover:bg-white hover:text-[#050505] transition-colors cursor-pointer"
              >
                Acquire Immediately (Express Checkout)
              </button>
            </div>

            {/* Delivery PIN Code Serviceability Checker */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <label className="block text-[10px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#BDBDBD]">
                White-Glove Courier Serviceability (Indian PIN Code)
              </label>
              <form onSubmit={handleCheckPinCode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Enter 6-digit PIN (e.g. 400026)"
                  className="flex-1 min-w-0 bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60 focus:outline-none focus:border-white font-mono-tabular"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#181818] border border-white/30 text-[11px] tracking-[0.16em] uppercase text-white hover:bg-white hover:text-[#050505] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Verify PIN
                </button>
              </form>
              {pinStatus && (
                <div className="text-xs text-[#E8E8E8] flex items-start gap-2 pt-1">
                  {pinStatus.serviceable ? (
                    <>
                      <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span>
                        {pinStatus.deliveryTier} · Est. Arrival: <strong>{pinStatus.estimatedDate}</strong> (COD &amp; Insured Delivery Available)
                      </span>
                    </>
                  ) : (
                    <span className="text-[#BDBDBD]">{pinStatus.message}</span>
                  )}
                </div>
              )}
            </div>

            {/* Technical & Sartorial Specifications */}
            <div className="pt-4 border-t border-white/10 space-y-3 text-xs">
              <div className="tracking-[0.18em] uppercase text-white font-semibold">
                Atelier Specifications &amp; Provenance
              </div>
              <div className="grid grid-cols-1 gap-2 text-[#BDBDBD] leading-relaxed">
                <div>
                  <span className="text-white">Material:</span> {product.specs.fabricOrMaterial}
                </div>
                <div>
                  <span className="text-white">Provenance:</span> {product.specs.origin}
                </div>
                <div>
                  <span className="text-white">Proportions:</span> {product.specs.fitOrDimensions}
                </div>
                {product.specs.frameColour && (
                  <div>
                    <span className="text-white">Frame &amp; Lens:</span> {product.specs.frameColour} · {product.specs.lensColour}
                  </div>
                )}
                {product.specs.uvProtection && (
                  <div>
                    <span className="text-white">Optical Protection:</span> {product.specs.uvProtection} · {product.specs.polarization}
                  </div>
                )}
                {product.specs.movementOrHardware && (
                  <div>
                    <span className="text-white">Calibre / Hardware:</span> {product.specs.movementOrHardware}
                  </div>
                )}
                <div>
                  <span className="text-white">Garment Care:</span> {product.specs.careInstructions}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-white/10 text-[11px] text-[#BDBDBD]">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>Complimentary Insured Air Transit</span>
                </div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>14-Day Concierge Exchange</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>Certificate of Authenticity</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Client Reviews & Related Curations */}
        <div className="px-6 lg:px-12 py-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Verified Private Client Reviews */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs tracking-[0.22em] uppercase text-[#BDBDBD]">
                ATELIER CLIENTELE TESTIMONIALS
              </div>
              <h2 className="font-serif-luxury text-2xl text-white mt-1">
                Verified Client Impressions ({product.reviews.length})
              </h2>
            </div>

            {product.reviews.length === 0 ? (
              <p className="text-xs text-[#BDBDBD]">
                Be the first Private Client to record an impression for this piece.
              </p>
            ) : (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <div key={rev.id} className="p-5 bg-[#0B0B0B] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#BDBDBD]">
                      <span className="text-white font-medium">{rev.author}</span>
                      <span>{rev.roleOrCity} · {rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-white">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-white" />
                      ))}
                    </div>
                    <div className="text-sm font-medium text-white">{rev.title}</div>
                    <p className="text-xs text-[#BDBDBD] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Review Form */}
            <form onSubmit={handleReviewSubmit} className="p-5 bg-[#0B0B0B] border border-white/10 space-y-3">
              <div className="text-xs tracking-[0.18em] uppercase text-white">
                Record Your Client Impression
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your Full Name"
                  className="bg-[#181818] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60"
                />
                <input
                  type="text"
                  value={reviewCity}
                  onChange={(e) => setReviewCity(e.target.value)}
                  placeholder="City & Title (e.g. Mumbai · Private Client)"
                  className="bg-[#181818] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline Summary"
                  className="sm:col-span-2 bg-[#181818] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="bg-[#181818] border border-white/15 px-3 py-2 text-xs text-white"
                >
                  <option value={5}>5 Stars — Extraordinary</option>
                  <option value={4}>4 Stars — Distinguished</option>
                  <option value={3}>3 Stars — Satisfactory</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Describe fit, silhouette, and finish quality..."
                className="w-full bg-[#181818] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 bg-white text-[#050505] text-xs font-medium tracking-[0.2em] uppercase hover:bg-[#E8E8E8] transition-colors"
              >
                {submittingReview ? 'Recording...' : 'Publish Impression'}
              </button>
            </form>
          </div>

          {/* Complementary Pieces */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs tracking-[0.22em] uppercase text-[#BDBDBD]">
                COMPLETE THE SILHOUETTE
              </div>
              <h2 className="font-serif-luxury text-2xl text-white mt-1">
                Complementary Atelier Pieces
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => {
                    onSelectProduct(rel);
                    setActiveImageIndex(0);
                    setShow3DMode(false);
                    setSelectedSize(rel.sizes[0] || 'Standard');
                    setSelectedColor(rel.colors[0]?.name || 'Pure Obsidian');
                  }}
                  className="group cursor-pointer bg-[#0B0B0B] border border-white/10 hover:border-white/40 transition-all"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#181818]">
                    <LuxuryImage
                      src={rel.primaryImage}
                      alt={rel.name}
                      className={`w-full h-full object-cover ${
                        rel.department === 'Clothing' ? 'object-top' : 'object-center'
                      } group-hover:scale-105 transition-transform duration-500 ${
                        rel.department === 'Sunglasses' || rel.primaryImage.includes('/assets/aistudio/')
                          ? ''
                          : 'grayscale'
                      }`}
                    />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-[#BDBDBD]">
                      {rel.category}
                    </div>
                    <div className="text-xs font-medium text-white line-clamp-1">{rel.name}</div>
                    <div className="text-xs font-mono-tabular text-[#E8E8E8]">
                      ₹{(rel.discountPriceINR ?? rel.priceINR).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
