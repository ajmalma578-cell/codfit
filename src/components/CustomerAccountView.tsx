import React, { useState } from 'react';
import {
  User,
  MapPin,
  Package,
  Heart,
  RefreshCcw,
  KeyRound,
  Plus,
  Trash2,
  Check,
  ShoppingBag,
} from 'lucide-react';
import { CustomerProfile, Order, Product } from '../types.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

interface CustomerAccountViewProps {
  customer: CustomerProfile;
  onUpdateCustomer: (updated: CustomerProfile) => void;
  orders: Order[];
  onRequestOrderAction: (
    orderId: string,
    status: 'Return Requested' | 'Exchange Requested',
    reason: string
  ) => Promise<void>;
  wishlistIds: string[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onRemoveWishlist: (productId: string) => void;
  onAddToCart: (productId: string, size: string, color: string, quantity: number) => void;
}

export const CustomerAccountView: React.FC<CustomerAccountViewProps> = ({
  customer,
  onUpdateCustomer,
  orders,
  onRequestOrderAction,
  wishlistIds,
  products,
  onSelectProduct,
  onRemoveWishlist,
  onAddToCart,
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'orders' | 'addresses' | 'wishlist' | 'security'
  >('overview');
  const [authMode, setAuthMode] = useState<'authenticated' | 'login' | 'register' | 'otp'>('authenticated');
  const [otpCode, setOtpCode] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  // Address form
  const [addrLabel, setAddrLabel] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  // Return/Exchange modal state
  const [selectedOrderForAction, setSelectedOrderForAction] = useState<{
    orderId: string;
    type: 'Return Requested' | 'Exchange Requested';
  } | null>(null);
  const [actionReason, setActionReason] = useState('');

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrLine1.trim() || !addrPin.trim()) return;
    const newAddr = {
      id: `addr-${Date.now()}`,
      label: addrLabel,
      line1: addrLine1,
      city: addrCity || 'Mumbai',
      state: addrState || 'Maharashtra',
      pinCode: addrPin,
      isDefault: customer.savedAddresses.length === 0,
    };
    onUpdateCustomer({
      ...customer,
      savedAddresses: [...customer.savedAddresses, newAddr],
    });
    setAddrLabel('');
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
  };

  const handleDeleteAddress = (id: string) => {
    onUpdateCustomer({
      ...customer,
      savedAddresses: customer.savedAddresses.filter((a) => a.id !== id),
    });
  };

  const handleSubmitReturnExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForAction) return;
    await onRequestOrderAction(
      selectedOrderForAction.orderId,
      selectedOrderForAction.type,
      actionReason || 'Size adjustment requested via Private Client Concierge'
    );
    setSelectedOrderForAction(null);
    setActionReason('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/15 pb-8">
        <div>
          <div className="text-xs tracking-[0.26em] uppercase text-[#BDBDBD]">
            MAISON VANCE PRIVATE CLIENTELE
          </div>
          <h1 className="font-serif-luxury text-4xl lg:text-5xl text-white mt-2">
            {customer.name}
          </h1>
          <p className="text-xs text-[#E8E8E8] mt-1">
            {customer.tier} · {customer.email} · {customer.phone}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {authMode === 'authenticated' ? (
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="px-4 py-2 border border-white/25 text-xs tracking-[0.2em] uppercase text-[#E8E8E8] hover:border-white hover:text-white transition-colors"
            >
              Switch Client / OTP Verification Demo
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthMode('authenticated')}
              className="px-4 py-2 bg-white text-[#050505] text-xs font-medium tracking-[0.2em] uppercase"
            >
              Return to Active Dossier
            </button>
          )}
        </div>
      </div>

      {/* Optional Login / Register / OTP Verification Experience */}
      {authMode !== 'authenticated' && (
        <div className="max-w-lg mx-auto p-8 bg-[#0B0B0B] border border-white/20 space-y-6">
          <div className="flex items-center gap-4 border-b border-white/10 pb-4">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`text-xs tracking-[0.2em] uppercase pb-1 border-b ${
                authMode === 'login' ? 'border-white text-white' : 'border-transparent text-[#BDBDBD]'
              }`}
            >
              Client Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`text-xs tracking-[0.2em] uppercase pb-1 border-b ${
                authMode === 'register' ? 'border-white text-white' : 'border-transparent text-[#BDBDBD]'
              }`}
            >
              Register Dossier
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('otp')}
              className={`text-xs tracking-[0.2em] uppercase pb-1 border-b ${
                authMode === 'otp' ? 'border-white text-white' : 'border-transparent text-[#BDBDBD]'
              }`}
            >
              OTP Verification
            </button>
          </div>

          {authMode === 'otp' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAuthMessage('OTP verified. Private Client session authenticated.');
                setTimeout(() => {
                  setAuthMessage('');
                  setAuthMode('authenticated');
                }, 900);
              }}
              className="space-y-4"
            >
              <p className="text-xs text-[#BDBDBD]">
                Enter the 6-digit security dispatch sent to {customer.phone} or {customer.email}.
              </p>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-Digit OTP (e.g. 884920)"
                className="w-full bg-[#181818] border border-white/20 px-4 py-3 text-sm text-white font-mono-tabular tracking-[0.3em]"
              />
              <button
                type="submit"
                className="w-full py-3 bg-white text-[#050505] text-xs font-semibold tracking-[0.22em] uppercase"
              >
                Verify & Enter Atelier
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAuthMode('otp');
              }}
              className="space-y-4"
            >
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  defaultValue={customer.name}
                  placeholder="Full Legal Name"
                  className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
                />
              )}
              <input
                type="email"
                required
                defaultValue={customer.email}
                placeholder="Private Client Email"
                className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
              />
              <input
                type="password"
                required
                defaultValue="••••••••••••"
                placeholder="Passkey"
                className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-3 bg-white text-[#050505] text-xs font-semibold tracking-[0.22em] uppercase"
              >
                Proceed to OTP Verification
              </button>
            </form>
          )}
          {authMessage && <p className="text-xs text-white">{authMessage}</p>}
        </div>
      )}

      {/* Main Portal Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Navigation Column */}
        <div className="lg:col-span-3 space-y-1.5">
          {(
            [
              { id: 'overview', label: 'Client Profile & Dossier', icon: User },
              { id: 'orders', label: `Order History & Tracking (${orders.length})`, icon: Package },
              { id: 'wishlist', label: `Curated Wishlist (${wishlistedProducts.length})`, icon: Heart },
              { id: 'addresses', label: `Saved Residences (${customer.savedAddresses.length})`, icon: MapPin },
              { id: 'security', label: 'Security & Preferences', icon: KeyRound },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left text-xs tracking-[0.16em] uppercase transition-colors border ${
                  activeTab === tab.id
                    ? 'bg-white text-[#050505] border-white font-semibold'
                    : 'bg-[#0B0B0B] text-[#E8E8E8] border-white/10 hover:border-white/30'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Column */}
        <div className="lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="p-8 bg-[#0B0B0B] border border-white/15 space-y-6">
              <div className="text-xs tracking-[0.22em] uppercase text-[#BDBDBD]">
                PERSONAL DOSSIER & MEASUREMENTS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mb-1.5">
                    Client Full Name
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => onUpdateCustomer({ ...customer, name: e.target.value })}
                    className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mb-1.5">
                    Electronic Mail
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => onUpdateCustomer({ ...customer, email: e.target.value })}
                    className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mb-1.5">
                    Direct Telephone
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => onUpdateCustomer({ ...customer, phone: e.target.value })}
                    className="w-full bg-[#181818] border border-white/20 px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mb-1.5">
                    Membership Standing
                  </label>
                  <div className="bg-[#181818] border border-white/15 px-4 py-2.5 text-xs text-white">
                    {customer.tier} — Complimentary White-Glove Alterations & Priority Access
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              {orders.map((ord) => (
                <div key={ord.id} className="p-6 bg-[#0B0B0B] border border-white/15 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                        ORDER #{ord.orderNumber} · PLACED {ord.createdAt}
                      </div>
                      <div className="text-sm text-white font-medium mt-1">
                        Status: <span className="underline underline-offset-4">{ord.status}</span> · Consignment: <span className="font-mono-tabular">{ord.trackingNumber}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-tabular text-lg text-white font-semibold">
                        ₹{ord.totalINR.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-[#BDBDBD]">
                        {ord.paymentMethod} · Est. Delivery {ord.estimatedDelivery}
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-3">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 bg-[#181818] overflow-hidden shrink-0">
                            <LuxuryImage
                              src={item.image}
                              alt={item.name}
                              className={`w-full h-full object-cover ${
                                item.image.includes('/assets/aistudio/') ? '' : 'grayscale'
                              }`}
                            />
                          </div>
                          <div>
                            <div className="text-white font-medium">{item.name}</div>
                            <div className="text-[#BDBDBD]">
                              {item.size} · {item.color} · Qty {item.quantity}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-white">
                          ₹{(item.priceINR * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Return / Exchange Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="text-xs text-[#BDBDBD]">
                      Destination: {ord.shippingAddress.line1}, {ord.shippingAddress.city} — {ord.shippingAddress.pinCode}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrderForAction({ orderId: ord.id, type: 'Exchange Requested' })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 text-[11px] tracking-[0.16em] uppercase text-white hover:border-white"
                      >
                        <RefreshCcw className="w-3 h-3" />
                        <span>Request Size Exchange</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrderForAction({ orderId: ord.id, type: 'Return Requested' })
                        }
                        className="px-3 py-1.5 border border-white/25 text-[11px] tracking-[0.16em] uppercase text-[#BDBDBD] hover:text-white"
                      >
                        Initiate Concierge Return
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {selectedOrderForAction && (
                <form
                  onSubmit={handleSubmitReturnExchange}
                  className="p-6 bg-[#181818] border border-white space-y-4"
                >
                  <div className="text-xs tracking-[0.2em] uppercase text-white font-semibold">
                    {selectedOrderForAction.type} — White-Glove Courier Pickup
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    placeholder="Specify preferred replacement size or return notes for our Milanese concierge..."
                    className="w-full bg-[#0B0B0B] border border-white/20 px-3.5 py-2.5 text-xs text-white"
                  />
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-white text-[#050505] text-xs font-semibold tracking-[0.18em] uppercase"
                    >
                      Confirm Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderForAction(null)}
                      className="px-4 py-2 border border-white/25 text-xs tracking-[0.18em] uppercase text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              {wishlistedProducts.length === 0 ? (
                <div className="p-12 bg-[#0B0B0B] border border-white/15 text-center space-y-2">
                  <p className="font-serif-luxury text-2xl text-white">Your Private Wishlist is Empty</p>
                  <p className="text-xs text-[#BDBDBD]">
                    Save tailored coats, Sabae sunglasses, and timepieces for future acquisition.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="bg-[#0B0B0B] border border-white/15 flex flex-col justify-between"
                    >
                      <div
                        onClick={() => onSelectProduct(product)}
                        className="aspect-[3/4] bg-[#181818] overflow-hidden cursor-pointer"
                      >
                        <LuxuryImage
                          src={product.primaryImage}
                          alt={product.name}
                          className={`w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500 ${
                            product.department === 'Sunglasses' ||
                            product.primaryImage.includes('/assets/aistudio/')
                              ? ''
                              : 'grayscale'
                          }`}
                        />
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.16em] text-[#BDBDBD]">
                            {product.department} · {product.category}
                          </div>
                          <h3 className="text-sm font-medium text-white mt-0.5">{product.name}</h3>
                          <div className="font-mono-tabular text-sm text-white mt-1">
                            ₹{(product.discountPriceINR ?? product.priceINR).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onAddToCart(
                                product.id,
                                product.sizes[0] || 'Standard',
                                product.colors[0]?.name || 'Pure Obsidian',
                                1
                              )
                            }
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white text-[#050505] text-xs font-medium tracking-[0.16em] uppercase"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Move to Bag</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveWishlist(product.id)}
                            className="p-2 border border-white/20 text-[#BDBDBD] hover:text-white"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customer.savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-5 bg-[#0B0B0B] border border-white/15 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs tracking-[0.2em] uppercase text-white font-semibold">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[11px] tracking-[0.15em] uppercase text-[#BDBDBD]">
                            Primary Residence
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#E8E8E8] mt-2 leading-relaxed">{addr.line1}</p>
                      <p className="text-xs text-[#BDBDBD] mt-1 font-mono-tabular">
                        {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#BDBDBD] hover:text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="p-6 bg-[#0B0B0B] border border-white/15 space-y-4"
              >
                <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-white">
                  <Plus className="w-4 h-4" />
                  <span>Register New Delivery Residence</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Residence Title (e.g. Delhi Estate)"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    placeholder="6-Digit PIN Code"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white font-mono-tabular"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="Street Address, Penthouse / Suite"
                  className="w-full bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold tracking-[0.2em] uppercase"
                >
                  Save Residence
                </button>
              </form>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="p-8 bg-[#0B0B0B] border border-white/15 space-y-6">
              <div className="text-xs tracking-[0.22em] uppercase text-[#BDBDBD]">
                SECURITY, PASSKEY & ATELIER COMMUNICATIONS
              </div>
              <div className="space-y-4 text-xs text-[#E8E8E8]">
                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div>
                    <div className="text-white font-medium">Two-Factor OTP Verification</div>
                    <div className="text-[#BDBDBD]">Mandatory for high-value horology & bespoke acquisitions</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-white">
                    <Check className="w-4 h-4" /> Enabled
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div>
                    <div className="text-white font-medium">Private Trunk Show Invitations</div>
                    <div className="text-[#BDBDBD]">Receive previews for Milan, Paris, and Mumbai salon appointments</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-white">
                    <Check className="w-4 h-4" /> Subscribed
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
