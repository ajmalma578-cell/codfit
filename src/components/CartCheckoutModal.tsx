import React, { useState } from 'react';
import { X, Trash2, ArrowRight, CheckCircle2, Printer, Bookmark } from 'lucide-react';
import { CartItem, Coupon, Order, Product } from '../types.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  coupons: Coupon[];
  onUpdateCartItem: (index: number, updates: Partial<CartItem>) => void;
  onRemoveCartItem: (index: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (orderPayload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: { line1: string; city: string; state: string; pinCode: string };
    items: Order['items'];
    subtotalINR: number;
    discountINR: number;
    shippingINR: number;
    totalINR: number;
    couponCode?: string;
    paymentMethod: Order['paymentMethod'];
  }) => Promise<Order>;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  coupons,
  onUpdateCartItem,
  onRemoveCartItem,
  onClearCart,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmation'>('bag');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState('');

  // Checkout customer fields
  const [customerName, setCustomerName] = useState('Vikramaditya Singhania');
  const [customerEmail, setCustomerEmail] = useState('v.singhania@privateclient.in');
  const [customerPhone, setCustomerPhone] = useState('+91 98201 44910');
  const [addressLine1, setAddressLine1] = useState('Penthouse 14B, Altamount Road, Cumballa Hill');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('400026');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const activeItems = cart
    .map((item, index) => {
      const product = products.find((p) => p.id === item.productId);
      return { item, index, product };
    })
    .filter((entry) => entry.product && !entry.item.savedForLater);

  const savedForLaterItems = cart
    .map((item, index) => {
      const product = products.find((p) => p.id === item.productId);
      return { item, index, product };
    })
    .filter((entry) => entry.product && entry.item.savedForLater);

  const subtotalINR = activeItems.reduce((sum, { item, product }) => {
    const unitPrice = product!.discountPriceINR ?? product!.priceINR;
    return sum + unitPrice * item.quantity;
  }, 0);

  const discountINR = appliedCoupon
    ? Math.round((subtotalINR * appliedCoupon.discountPercent) / 100)
    : 0;

  const shippingINR = subtotalINR > 5000 || subtotalINR === 0 ? 0 : 199;
  const totalINR = Math.max(0, subtotalINR - discountINR + shippingINR);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    const found = coupons.find((c) => c.code === code && c.active);
    if (!found) {
      setCouponMessage('Invalid privilege code. Try CODFIT10 or CODFIT15.');
      return;
    }
    if (subtotalINR < found.minOrderINR) {
      setCouponMessage(
        `Code ${found.code} requires a minimum order of ₹${found.minOrderINR.toLocaleString('en-IN')}.`
      );
      return;
    }
    setAppliedCoupon(found);
    setCouponMessage(`Applied ${found.code} (${found.discountPercent}% Privilege).`);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeItems.length === 0) return;
    setSubmitting(true);
    try {
      const orderItems: Order['items'] = activeItems.map(({ item, product }) => ({
        productId: product!.id,
        name: product!.name,
        priceINR: product!.discountPriceINR ?? product!.priceINR,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        image: product!.primaryImage,
      }));

      const order = await onPlaceOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: {
          line1: addressLine1,
          city,
          state: stateName,
          pinCode,
        },
        items: orderItems,
        subtotalINR,
        discountINR,
        shippingINR,
        totalINR,
        couponCode: appliedCoupon?.code,
        paymentMethod,
      });

      setConfirmedOrder(order);
      onClearCart();
      setStep('confirmation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex justify-end">
      <div className="w-full max-w-2xl bg-[#050505] border-l border-white/15 h-full flex flex-col justify-between overflow-y-auto">
        {/* Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-5 bg-[#050505] border-b border-white/15">
          <div>
            <div className="text-[11px] tracking-[0.25em] uppercase text-[#BDBDBD]">
              CODFIT (@CODFIT._) BAG
            </div>
            <h2 className="font-display-cutline text-xl sm:text-2xl text-white uppercase tracking-[-0.02em] mt-0.5">
              {step === 'bag' && `Shopping Bag (${activeItems.length})`}
              {step === 'checkout' && 'Checkout & Delivery'}
              {step === 'confirmation' && 'Order Confirmation & Invoice'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setStep('bag');
              onClose();
            }}
            className="p-2 border border-white/20 text-white hover:border-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 flex-1 space-y-6">
          {step === 'bag' && (
            <>
              {activeItems.length === 0 ? (
                <div className="py-16 text-center space-y-3 border border-white/10 bg-[#0B0B0B] p-8">
                  <p className="font-display-cutline text-2xl text-white uppercase tracking-[-0.02em]">Your Shopping Bag is Empty</p>
                  <p className="text-xs text-[#BDBDBD]">
                    Explore our woven shirts, graphic tees, polarized sunglasses, and 316L steel pendant chains.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeItems.map(({ item, index, product }) => {
                    const price = product!.discountPriceINR ?? product!.priceINR;
                    return (
                      <div
                        key={`${item.productId}-${index}`}
                        className="flex gap-4 p-4 bg-[#0B0B0B] border border-white/10"
                      >
                        <div className="w-20 h-24 bg-[#181818] shrink-0 overflow-hidden">
                          <LuxuryImage
                            src={product!.primaryImage}
                            alt={product!.name}
                            className={`w-full h-full object-cover object-top ${
                              product!.department === 'Sunglasses' ||
                              product!.primaryImage.includes('/assets/aistudio/')
                                ? ''
                                : 'grayscale'
                            }`}
                          />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-medium text-white">{product!.name}</h3>
                              <div className="text-[11px] text-[#BDBDBD] mt-0.5">
                                {product!.department} · {product!.category}
                              </div>
                            </div>
                            <span className="font-mono-tabular text-sm text-white font-semibold">
                              ₹{(price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>

                          {/* Variant Switchers inside Cart */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <select
                              value={item.size}
                              onChange={(e) => onUpdateCartItem(index, { size: e.target.value })}
                              className="bg-[#181818] border border-white/15 px-2 py-1 text-[11px] text-white"
                            >
                              {product!.sizes.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>

                            <select
                              value={item.color}
                              onChange={(e) => onUpdateCartItem(index, { color: e.target.value })}
                              className="bg-[#181818] border border-white/15 px-2 py-1 text-[11px] text-white"
                            >
                              {product!.colors.map((c) => (
                                <option key={c.name} value={c.name}>
                                  {c.name}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center border border-white/20 bg-[#181818] ml-auto">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCartItem(index, { quantity: Math.max(1, item.quantity - 1) })
                                }
                                className="px-2 py-0.5 text-xs text-white"
                              >
                                −
                              </button>
                              <span className="px-2.5 text-xs font-mono-tabular text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCartItem(index, { quantity: item.quantity + 1 })
                                }
                                className="px-2 py-0.5 text-xs text-white"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 text-[11px] text-[#BDBDBD]">
                            <button
                              type="button"
                              onClick={() => onUpdateCartItem(index, { savedForLater: true })}
                              className="inline-flex items-center gap-1 hover:text-white transition-colors"
                            >
                              <Bookmark className="w-3 h-3" />
                              <span>Save for Later</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCartItem(index)}
                              className="inline-flex items-center gap-1 hover:text-white transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Saved For Later Section */}
              {savedForLaterItems.length > 0 && (
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                    Saved For Later ({savedForLaterItems.length})
                  </div>
                  {savedForLaterItems.map(({ item, index, product }) => (
                    <div
                      key={`saved-${index}`}
                      className="flex items-center justify-between p-3 bg-[#0B0B0B] border border-white/10 text-xs"
                    >
                      <div>
                        <div className="text-white font-medium">{product!.name}</div>
                        <div className="text-[#BDBDBD]">
                          {item.size} · ₹
                          {(product!.discountPriceINR ?? product!.priceINR).toLocaleString('en-IN')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdateCartItem(index, { savedForLater: false })}
                        className="px-3 py-1.5 bg-white text-[#050505] text-[11px] uppercase tracking-wider font-medium"
                      >
                        Move to Bag
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Coupon Application */}
              {activeItems.length > 0 && (
                <div className="p-4 bg-[#0B0B0B] border border-white/10 space-y-2.5">
                  <div className="text-xs tracking-[0.18em] uppercase text-[#BDBDBD]">
                    Private Client Privilege Code
                  </div>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter CODFIT10 or CODFIT15"
                      className="flex-1 bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white placeholder-[#BDBDBD]/60 font-mono-tabular uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-white text-[#050505] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#E8E8E8] transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                  {couponMessage && <p className="text-xs text-[#E8E8E8]">{couponMessage}</p>}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="luxury-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              <div className="space-y-3">
                <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                  01. Client Details
                </div>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (+91)"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                  02. White-Glove Shipping & Billing Destination
                </div>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Street Address, Residence / Penthouse"
                  className="w-full bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="PIN Code"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2.5 text-xs text-white font-mono-tabular"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                  03. Payment Settlement Method
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'Razorpay', label: 'Razorpay Luxury Gateway' },
                      { id: 'UPI', label: 'Instant UPI / Private Banking' },
                      { id: 'Card', label: 'Amex / Visa Infinite / Mastercard' },
                      { id: 'NetBanking', label: 'RTGS / NEFT Net Banking' },
                      { id: 'COD', label: 'White-Glove Cash on Delivery' },
                    ] as { id: Order['paymentMethod']; label: string }[]
                  ).map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-3 border text-left text-xs transition-colors ${
                        paymentMethod === pm.id
                          ? 'border-white bg-[#181818] text-white font-medium'
                          : 'border-white/15 text-[#BDBDBD] hover:text-white'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {step === 'confirmation' && confirmedOrder && (
            <div className="p-6 bg-[#0B0B0B] border border-white/20 space-y-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-white shrink-0" />
                <div>
                  <div className="text-xs tracking-[0.22em] uppercase text-[#BDBDBD]">
                    ACQUISITION CONFIRMED
                  </div>
                  <h3 className="font-serif-luxury text-2xl text-white">
                    Order #{confirmedOrder.orderNumber}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-[#181818] border border-white/10 text-xs">
                <div>
                  <div className="text-[#BDBDBD]">Tracking Consignment</div>
                  <div className="font-mono-tabular text-white mt-0.5">
                    {confirmedOrder.trackingNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Estimated White-Glove Arrival</div>
                  <div className="font-mono-tabular text-white mt-0.5">
                    {confirmedOrder.estimatedDelivery}
                  </div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Settlement Method</div>
                  <div className="text-white mt-0.5">{confirmedOrder.paymentMethod}</div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Total Settled (Incl. GST)</div>
                  <div className="font-mono-tabular text-white font-semibold mt-0.5">
                    ₹{confirmedOrder.totalINR.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs tracking-[0.18em] uppercase text-[#BDBDBD]">
                  Itemized Tax Invoice Summary
                </div>
                {confirmedOrder.items.map((it, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-white/10 text-xs"
                  >
                    <div>
                      <div className="text-white">{it.name}</div>
                      <div className="text-[#BDBDBD]">
                        {it.size} · {it.color} × {it.quantity}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-white">
                      ₹{(it.priceINR * it.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2.5 border border-white/30 text-xs tracking-[0.2em] uppercase text-white hover:border-white"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Official GST Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    onClose();
                  }}
                  className="px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold tracking-[0.2em] uppercase"
                >
                  Continue Exploring
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Summary */}
        {step !== 'confirmation' && activeItems.length > 0 && (
          <div className="p-6 bg-[#0B0B0B] border-t border-white/15 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#BDBDBD]">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-white">
                  ₹{subtotalINR.toLocaleString('en-IN')}
                </span>
              </div>
              {discountINR > 0 && (
                <div className="flex justify-between text-[#E8E8E8]">
                  <span>Private Client Privilege ({appliedCoupon?.code})</span>
                  <span className="font-mono-tabular">−₹{discountINR.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#BDBDBD]">
                <span>Insured White-Glove Transit</span>
                <span className="font-mono-tabular text-white">
                  {shippingINR === 0 ? 'COMPLIMENTARY' : `₹${shippingINR.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-white pt-2 border-t border-white/10">
                <span>Total Amount (Incl. All Taxes)</span>
                <span className="font-mono-tabular text-base">
                  ₹{totalINR.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-white text-[#050505] text-xs font-semibold tracking-[0.24em] uppercase hover:bg-[#E8E8E8] transition-colors"
              >
                <span>Proceed to Private Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3.5 border border-white/25 text-xs tracking-[0.2em] uppercase text-white"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="luxury-checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-6 bg-white text-[#050505] text-xs font-semibold tracking-[0.24em] uppercase hover:bg-[#E8E8E8] transition-colors"
                >
                  {submitting
                    ? 'Authorizing Acquisition...'
                    : `Authorize ₹${totalINR.toLocaleString('en-IN')}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
