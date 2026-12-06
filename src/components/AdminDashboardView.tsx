import React, { useState } from 'react';
import {
  BarChart3,
  Package,
  ShoppingBag,
  Users,
  TicketPercent,
  Megaphone,
  Plus,
  Trash2,
  AlertTriangle,
  Printer,
  Camera,
} from 'lucide-react';
import {
  Coupon,
  CustomerProfile,
  MainDepartment,
  Order,
  Product,
  PromotionalBanner,
} from '../types.ts';
import { CODFIT_BRAND, GENERATED_IMAGES, InstagramLookbookPost } from '../data/catalog.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

interface AdminDashboardViewProps {
  products: Product[];
  orders: Order[];
  customers: CustomerProfile[];
  coupons: Coupon[];
  banners: PromotionalBanner[];
  instagramPosts: InstagramLookbookPost[];
  newsletterSubscribers: { email: string; subscribedAt: string }[];
  onExtractInstagramPost: (payload: {
    postUrl: string;
    caption: string;
    productName: string;
    department: MainDepartment;
    category: string;
    priceINR: number;
    imageUrl: string;
  }) => Promise<void>;
  onAddProduct: (newProd: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: Order['status'], trackingNumber?: string) => Promise<void>;
  onAddCoupon: (coupon: Omit<Coupon, 'active'>) => Promise<void>;
  onDeleteCoupon: (code: string) => Promise<void>;
  onUpdateBanner: (id: string, updates: Partial<PromotionalBanner>) => Promise<void>;
}

const MONTHLY_REVENUE_SERIES = [
  { month: 'Jul', revenueLakhs: 1.8, orders: 42 },
  { month: 'Aug', revenueLakhs: 2.4, orders: 58 },
  { month: 'Sep', revenueLakhs: 3.1, orders: 74 },
  { month: 'Oct', revenueLakhs: 3.9, orders: 91 },
  { month: 'Nov', revenueLakhs: 4.8, orders: 118 },
  { month: 'Dec', revenueLakhs: 6.2, orders: 149 },
];

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  products,
  orders,
  customers,
  coupons,
  banners,
  instagramPosts,
  newsletterSubscribers,
  onExtractInstagramPost,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onAddCoupon,
  onDeleteCoupon,
  onUpdateBanner,
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'instagram' | 'products' | 'orders' | 'coupons' | 'banners' | 'clients'
  >('instagram');

  // Instagram @codfit._ Extractor Form State
  const [igUrl, setIgUrl] = useState('https://www.instagram.com/codfit._?jplx=dHFmcXduMGtxZ3o1');
  const [igCaption, setIgCaption] = useState(
    'New monochrome drop from @codfit._ — Heavyweight boxy tee & polarized obsidian eyewear. DM or tap link in bio to order. #codfit #mensfashion #monochrome'
  );
  const [igProdName, setIgProdName] = useState('CODFIT Drop 09 Oversized Graphic Tee');
  const [igDept, setIgDept] = useState<MainDepartment>('Clothing');
  const [igCategory, setIgCategory] = useState('T-Shirts');
  const [igPrice, setIgPrice] = useState('2799');
  const [igImage, setIgImage] = useState(GENERATED_IMAGES.heroCampaign);
  const [extractingIg, setExtractingIg] = useState(false);

  // New Product Form State (supports Clothing, Sunglasses, and Accessories specs)
  const [prodName, setProdName] = useState('');
  const [prodSubtitle, setProdSubtitle] = useState('');
  const [prodDept, setProdDept] = useState<MainDepartment>('Sunglasses');
  const [prodCategory, setProdCategory] = useState('Aviator Sunglasses');
  const [prodPrice, setProdPrice] = useState('4499');
  const [prodDiscountPrice, setProdDiscountPrice] = useState('3499');
  const [prodStock, setProdStock] = useState('20');
  const [prodImage, setProdImage] = useState(GENERATED_IMAGES.aviatorSunglasses);
  const [prodMaterial, setProdMaterial] = useState('Japanese Beta-Titanium & 8mm Acetate');
  const [prodFrameColour, setProdFrameColour] = useState('Brushed Silver / Obsidian');
  const [prodLensColour, setProdLensColour] = useState('Charcoal Polarized Category 3');
  const [prodUv, setProdUv] = useState('100% UVA/UVB (UV400) Polarized');

  // Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponPercent, setCouponPercent] = useState('10');
  const [couponMinOrder, setCouponMinOrder] = useState('2500');

  // KPIs
  const totalRevenueINR = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalINR, 0);

  const lowStockProducts = products.filter((p) => p.stock <= 8);

  const accessoryRevenueINR = orders.reduce((sum, ord) => {
    const accSum = ord.items.reduce((itemAcc, it) => {
      const prod = products.find((p) => p.id === it.productId);
      if (prod && (prod.department === 'Sunglasses' || prod.department === 'Accessories')) {
        return itemAcc + it.priceINR * it.quantity;
      }
      return itemAcc;
    }, 0);
    return sum + accSum;
  }, 0);

  const handleExtractIgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!igProdName.trim()) return;
    setExtractingIg(true);
    try {
      await onExtractInstagramPost({
        postUrl: igUrl,
        caption: igCaption,
        productName: igProdName,
        department: igDept,
        category: igCategory,
        priceINR: Number(igPrice) || 2999,
        imageUrl: igImage,
      });
      setIgProdName('');
    } finally {
      setExtractingIg(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    await onAddProduct({
      name: prodName,
      subtitle: prodSubtitle || 'CODFIT (@codfit._) Exclusive Drop',
      department: prodDept,
      category: prodCategory,
      collection: 'New Arrivals',
      priceINR: Number(prodPrice) || 3499,
      discountPriceINR: prodDiscountPrice ? Number(prodDiscountPrice) : undefined,
      stock: Number(prodStock) || 15,
      primaryImage: prodImage,
      secondaryImage: prodImage,
      gallery: [prodImage],
      isNewArrival: true,
      isFeatured: true,
      is3DShowcaseAvailable: true,
      threeDModelType:
        prodDept === 'Sunglasses'
          ? 'sunglasses'
          : prodCategory.toLowerCase().includes('watch')
          ? 'watch'
          : 'sculpture',
      specs: {
        fabricOrMaterial: prodMaterial,
        origin: 'CODFIT Studio, India',
        careInstructions: 'Specialist monochrome garment care.',
        fitOrDimensions: 'CODFIT Boxy / Tailored Fit',
        frameColour: prodDept === 'Sunglasses' ? prodFrameColour : undefined,
        lensColour: prodDept === 'Sunglasses' ? prodLensColour : undefined,
        uvProtection: prodDept === 'Sunglasses' ? prodUv : undefined,
        polarization: prodDept === 'Sunglasses' ? 'Multi-Layer Glare-Eliminating Filter' : undefined,
      },
    });
    setProdName('');
    setProdSubtitle('');
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    await onAddCoupon({
      code: couponCode.toUpperCase().trim(),
      description: couponDesc || 'CODFIT Community Drop Privilege',
      discountPercent: Number(couponPercent) || 10,
      minOrderINR: Number(couponMinOrder) || 0,
    });
    setCouponCode('');
    setCouponDesc('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 space-y-10">
      {/* Top Executive Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/15 pb-8">
        <div className="flex items-center gap-4">
          <img
            src={CODFIT_BRAND.logoPath}
            alt="CODFIT Official Emblem"
            className="w-14 h-14 rounded-full object-cover border border-white/30"
          />
          <div>
            <div className="text-xs tracking-[0.26em] uppercase text-[#BDBDBD]">
              CODFIT ({CODFIT_BRAND.handle}) · EXECUTIVE DIRECTORATE
            </div>
            <h1 className="font-serif-luxury text-4xl lg:text-5xl text-white mt-1">
              Drop Command & Instagram Sync Suite
            </h1>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'instagram', label: `@codfit._ Extractor (${instagramPosts.length})`, icon: Camera },
              { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
              { id: 'products', label: `Catalogue & Eyewear (${products.length})`, icon: ShoppingBag },
              { id: 'orders', label: `Orders & Dispatch (${orders.length})`, icon: Package },
              { id: 'coupons', label: `Privilege Codes (${coupons.length})`, icon: TicketPercent },
              { id: 'banners', label: 'Campaign Banners', icon: Megaphone },
              { id: 'clients', label: `Private Clients (${customers.length})`, icon: Users },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs tracking-[0.16em] uppercase transition-colors border whitespace-nowrap shrink-0 ${
                  activeTab === t.id
                    ? 'bg-white text-[#050505] border-white font-semibold'
                    : 'bg-[#0B0B0B] text-[#E8E8E8] border-white/15 hover:border-white/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 0: INSTAGRAM @CODFIT._ DATA EXTRACTOR & FEED SYNC */}
      {activeTab === 'instagram' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleExtractIgSubmit}
            className="lg:col-span-5 p-6 bg-[#0B0B0B] border border-white/15 space-y-4 h-fit"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <img
                src={CODFIT_BRAND.logoPath}
                alt="CODFIT"
                className="w-8 h-8 rounded-full object-cover border border-white/20"
              />
              <div>
                <div className="text-xs tracking-[0.2em] uppercase text-white font-semibold">
                  Instagram Profile & Post Extractor
                </div>
                <div className="text-[11px] text-[#BDBDBD]">
                  Connected Handle: {CODFIT_BRAND.handle}
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#BDBDBD] mb-1">Instagram Post / Reel URL</label>
                <input
                  type="url"
                  required
                  value={igUrl}
                  onChange={(e) => setIgUrl(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Extracted Post Caption & Hashtags</label>
                <textarea
                  rows={3}
                  required
                  value={igCaption}
                  onChange={(e) => setIgCaption(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Auto-Generated Product Title</label>
                <input
                  type="text"
                  required
                  value={igProdName}
                  onChange={(e) => setIgProdName(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#BDBDBD] mb-1">Division</label>
                  <select
                    value={igDept}
                    onChange={(e) => setIgDept(e.target.value as MainDepartment)}
                    className="w-full bg-[#181818] border border-white/20 px-2 py-2 text-white"
                  >
                    <option value="Clothing">Clothing</option>
                    <option value="Sunglasses">Sunglasses</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#BDBDBD] mb-1">Category</label>
                  <input
                    type="text"
                    value={igCategory}
                    onChange={(e) => setIgCategory(e.target.value)}
                    className="w-full bg-[#181818] border border-white/20 px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#BDBDBD] mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={igPrice}
                    onChange={(e) => setIgPrice(e.target.value)}
                    className="w-full bg-[#181818] border border-white/20 px-2.5 py-2 text-white font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Visual Frame</label>
                <select
                  value={igImage}
                  onChange={(e) => setIgImage(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                >
                  <option value={GENERATED_IMAGES.tailoringCoat}>Look 02 — Monochrome Tailoring</option>
                  <option value={GENERATED_IMAGES.heroCampaign}>Look 01 — Obsidian Overcoat</option>
                  <option value={GENERATED_IMAGES.aviatorSunglasses}>Drop 03 — Aero-I Aviator Eyewear</option>
                  <option value={GENERATED_IMAGES.leatherJacket}>Look 04 — Grained Calfskin Moto</option>
                  <option value={GENERATED_IMAGES.chronographWatch}>Drop 05 — Chronographe Monolithe</option>
                  <option value={GENERATED_IMAGES.accessoriesCraft}>Drop 06 — Attaché & Obsidian EDP</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={extractingIg}
                className="w-full py-3 bg-white text-[#050505] text-xs font-semibold tracking-[0.22em] uppercase hover:bg-[#E8E8E8] transition-colors mt-2"
              >
                {extractingIg ? 'Extracting & Syncing...' : 'Extract to Store & Lookbook'}
              </button>
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                EXTRACTED @CODFIT._ INSTAGRAM LOOKBOOK DROPS ({instagramPosts.length})
              </div>
              <a
                href={CODFIT_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-white underline underline-offset-4"
              >
                Open {CODFIT_BRAND.handle} on Instagram
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {instagramPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-[#0B0B0B] border border-white/15 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] bg-[#181818] overflow-hidden">
                    <LuxuryImage
                      src={post.image}
                      alt={post.caption}
                      className={`w-full h-full object-cover object-top ${
                        post.image.includes('/assets/aistudio/') ? '' : 'grayscale'
                      }`}
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#BDBDBD]">
                      <span className="text-white font-semibold">{post.handle}</span>
                      <span>{post.categoryTag} · {post.date}</span>
                    </div>
                    <p className="text-xs text-[#E8E8E8] line-clamp-2 leading-relaxed">
                      {post.caption}
                    </p>
                    <div className="text-[11px] font-mono-tabular text-[#BDBDBD] pt-1">
                      {post.likesCount.toLocaleString('en-IN')} Likes · Synced to Product ID: {post.linkedProductId}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: ANALYTICS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-10">
          {/* 4-Column Executive KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-[#0B0B0B] border border-white/15 space-y-2">
              <div className="text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                Total Settled Revenue
              </div>
              <div className="font-mono-tabular text-3xl text-white font-semibold">
                ₹{totalRevenueINR.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-[#BDBDBD]">
                +24.8% vs prior seasonal quarter
              </div>
            </div>

            <div className="p-6 bg-[#0B0B0B] border border-white/15 space-y-2">
              <div className="text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                Sunglasses & Accessories Revenue
              </div>
              <div className="font-mono-tabular text-3xl text-white font-semibold">
                ₹{accessoryRevenueINR.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-[#BDBDBD]">
                Sabae Eyewear & Swiss Horology Division
              </div>
            </div>

            <div className="p-6 bg-[#0B0B0B] border border-white/15 space-y-2">
              <div className="text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                Total Atelier Orders
              </div>
              <div className="font-mono-tabular text-3xl text-white font-semibold">
                {orders.length}
              </div>
              <div className="text-xs text-[#BDBDBD]">
                100% White-Glove Insured Dispatch
              </div>
            </div>

            <div className="p-6 bg-[#0B0B0B] border border-white/15 space-y-2">
              <div className="text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                Active Catalogue & Low Stock
              </div>
              <div className="font-mono-tabular text-3xl text-white font-semibold">
                {products.length} SKUs
              </div>
              <div className="text-xs text-[#E8E8E8]">
                {lowStockProducts.length} pieces below 8 units threshold
              </div>
            </div>
          </div>

          {/* Monthly Revenue Bar Chart & Low Stock Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 p-6 bg-[#0B0B0B] border border-white/15 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                    H2 2026 FINANCIAL PERFORMANCE
                  </div>
                  <h2 className="font-serif-luxury text-2xl text-white mt-1">
                    Monthly Flagship Revenue (₹ Lakhs)
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs text-[#E8E8E8]">
                  Peak: ₹54.8L (Dec 2026)
                </span>
              </div>

              <div className="grid grid-cols-6 gap-4 items-end h-52 pt-6 border-b border-white/10 px-2">
                {MONTHLY_REVENUE_SERIES.map((m) => {
                  const heightPercent = Math.round((m.revenueLakhs / 60) * 100);
                  return (
                    <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
                      <span className="font-mono-tabular text-[11px] text-white">
                        ₹{m.revenueLakhs}L
                      </span>
                      <div
                        className="w-full bg-white hover:bg-[#BDBDBD] transition-all"
                        style={{ height: `${heightPercent}%` }}
                      />
                      <span className="text-xs uppercase tracking-wider text-[#BDBDBD] pb-2">
                        {m.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Low-Stock Atelier Alerts */}
            <div className="lg:col-span-5 p-6 bg-[#0B0B0B] border border-white/15 space-y-4">
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-white">
                <AlertTriangle className="w-4 h-4" />
                <span>Low-Stock Atelier Alerts (≤ 8 Units)</span>
              </div>
              <div className="space-y-3">
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 text-xs"
                  >
                    <div>
                      <div className="text-white font-medium">{p.name}</div>
                      <div className="text-[#BDBDBD] font-mono-tabular">
                        {p.sku} · {p.department}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-white font-semibold">
                        {p.stock} left
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateProduct(p.id, { stock: p.stock + 10 })}
                        className="px-2.5 py-1 bg-white text-[#050505] text-[11px] uppercase tracking-wider font-medium"
                      >
                        +10 Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT & EYEWEAR CATALOGUE MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Add New Clothing / Sunglasses / Accessory Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-4 p-6 bg-[#0B0B0B] border border-white/15 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-white font-semibold">
              <Plus className="w-4 h-4" />
              <span>Register New Atelier Piece</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#BDBDBD] mb-1">Department</label>
                <select
                  value={prodDept}
                  onChange={(e) => {
                    const d = e.target.value as MainDepartment;
                    setProdDept(d);
                    if (d === 'Sunglasses') {
                      setProdCategory('Aviator Sunglasses');
                      setProdImage(GENERATED_IMAGES.aviatorSunglasses);
                    } else if (d === 'Accessories') {
                      setProdCategory('Premium Watches');
                      setProdImage(GENERATED_IMAGES.chronographWatch);
                    } else {
                      setProdCategory('Jackets');
                      setProdImage(GENERATED_IMAGES.tailoringCoat);
                    }
                  }}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                >
                  <option value="Clothing">Clothing</option>
                  <option value="Sunglasses">Sunglasses</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Vance Nocturne Polarized Wayfarer"
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Editorial Subtitle</label>
                <input
                  type="text"
                  value={prodSubtitle}
                  onChange={(e) => setProdSubtitle(e.target.value)}
                  placeholder="Sculpted Japanese acetate & titanium"
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#BDBDBD] mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-[#181818] border border-white/20 px-2.5 py-2 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[#BDBDBD] mb-1">Client Price (₹)</label>
                  <input
                    type="number"
                    value={prodDiscountPrice}
                    onChange={(e) => setProdDiscountPrice(e.target.value)}
                    className="w-full bg-[#181818] border border-white/20 px-2.5 py-2 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[#BDBDBD] mb-1">Inventory</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full bg-[#181818] border border-white/20 px-2.5 py-2 text-white font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Campaign Photography Asset</label>
                <select
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                >
                  <option value={GENERATED_IMAGES.aviatorSunglasses}>Sabae Titanium Aviator Study</option>
                  <option value={GENERATED_IMAGES.chronographWatch}>Chronographe Monolithe Macro</option>
                  <option value={GENERATED_IMAGES.tailoringCoat}>Milanese Cashmere Tailoring</option>
                  <option value={GENERATED_IMAGES.leatherJacket}>Florentine Calfskin Moto</option>
                  <option value={GENERATED_IMAGES.accessoriesCraft}>Attaché & Obsidian EDP Still Life</option>
                  <option value={GENERATED_IMAGES.heroCampaign}>Noir Brutalism Campaign Look 01</option>
                </select>
              </div>

              <div>
                <label className="block text-[#BDBDBD] mb-1">Material & Composition</label>
                <input
                  type="text"
                  value={prodMaterial}
                  onChange={(e) => setProdMaterial(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-white"
                />
              </div>

              {prodDept === 'Sunglasses' && (
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="text-[11px] uppercase tracking-wider text-white">
                    Optical & Frame Specifications
                  </div>
                  <input
                    type="text"
                    value={prodFrameColour}
                    onChange={(e) => setProdFrameColour(e.target.value)}
                    placeholder="Frame Colour"
                    className="w-full bg-[#181818] border border-white/20 px-3 py-1.5 text-white"
                  />
                  <input
                    type="text"
                    value={prodLensColour}
                    onChange={(e) => setProdLensColour(e.target.value)}
                    placeholder="Lens Colour"
                    className="w-full bg-[#181818] border border-white/20 px-3 py-1.5 text-white"
                  />
                  <input
                    type="text"
                    value={prodUv}
                    onChange={(e) => setProdUv(e.target.value)}
                    placeholder="UV & Polarization"
                    className="w-full bg-[#181818] border border-white/20 px-3 py-1.5 text-white"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-white text-[#050505] text-xs font-semibold tracking-[0.22em] uppercase hover:bg-[#E8E8E8] transition-colors mt-2"
              >
                Publish to Flagship Catalogue
              </button>
            </div>
          </form>

          {/* Existing Catalogue Table */}
          <div className="lg:col-span-8 space-y-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-4 bg-[#0B0B0B] border border-white/15"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 bg-[#181818] shrink-0 overflow-hidden">
                    <LuxuryImage
                      src={p.primaryImage}
                      alt={p.name}
                      className={`w-full h-full object-cover ${
                        p.department === 'Sunglasses' ||
                        p.category === 'Shirts' ||
                        p.category === 'T-Shirts' ||
                        p.primaryImage.includes('/assets/aistudio/')
                          ? 'object-top'
                          : 'grayscale'
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.16em] text-[#BDBDBD]">
                      {p.department} · {p.category} · <span className="font-mono-tabular">{p.sku}</span>
                    </div>
                    <div className="text-sm font-medium text-white mt-0.5">{p.name}</div>
                    <div className="text-xs font-mono-tabular text-[#E8E8E8] mt-1">
                      MRP: ₹{p.priceINR.toLocaleString('en-IN')}{' '}
                      {p.discountPriceINR && `· Client: ₹${p.discountPriceINR.toLocaleString('en-IN')}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <div className="flex items-center border border-white/20 bg-[#181818] text-xs">
                    <button
                      type="button"
                      onClick={() => onUpdateProduct(p.id, { stock: Math.max(0, p.stock - 1) })}
                      className="px-2.5 py-1 text-white"
                    >
                      −
                    </button>
                    <span className="px-2.5 font-mono-tabular text-white">{p.stock} in stock</span>
                    <button
                      type="button"
                      onClick={() => onUpdateProduct(p.id, { stock: p.stock + 1 })}
                      className="px-2.5 py-1 text-white"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteProduct(p.id)}
                    title="Delete Product"
                    className="p-2 border border-white/20 text-[#BDBDBD] hover:text-white hover:border-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="p-6 bg-[#0B0B0B] border border-white/15 flex flex-wrap items-center justify-between gap-6"
            >
              <div className="space-y-1">
                <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                  #{o.orderNumber} · {o.createdAt} · {o.paymentMethod}
                </div>
                <div className="text-base font-medium text-white">
                  {o.customerName} ({o.customerEmail})
                </div>
                <div className="text-xs text-[#BDBDBD]">
                  {o.shippingAddress.line1}, {o.shippingAddress.city} — {o.shippingAddress.pinCode}
                </div>
                <div className="text-xs text-[#E8E8E8] pt-1">
                  Items: {o.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-right">
                  <div className="font-mono-tabular text-lg text-white font-semibold">
                    ₹{o.totalINR.toLocaleString('en-IN')}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-[#BDBDBD]">
                    {o.trackingNumber}
                  </div>
                </div>

                <select
                  value={o.status}
                  onChange={(e) =>
                    onUpdateOrderStatus(o.id, e.target.value as Order['status'])
                  }
                  className="bg-[#181818] border border-white/25 px-3 py-2 text-xs text-white uppercase tracking-wider"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Atelier">In Atelier</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Return Requested">Return Requested</option>
                  <option value="Exchange Requested">Exchange Requested</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-2 border border-white/25 text-xs tracking-wider uppercase text-white hover:border-white"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PRIVILEGE COUPONS */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 p-6 bg-[#0B0B0B] border border-white/15 space-y-4 h-fit"
          >
            <div className="text-xs tracking-[0.2em] uppercase text-white font-semibold">
              Issue New Privilege Code
            </div>
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Code (e.g. SABAE20)"
              className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white font-mono-tabular uppercase"
            />
            <input
              type="text"
              required
              value={couponDesc}
              onChange={(e) => setCouponDesc(e.target.value)}
              placeholder="Privilege Description"
              className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#BDBDBD] mb-1">Discount (%)</label>
                <input
                  type="number"
                  required
                  value={couponPercent}
                  onChange={(e) => setCouponPercent(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#BDBDBD] mb-1">Min Order (₹)</label>
                <input
                  type="number"
                  required
                  value={couponMinOrder}
                  onChange={(e) => setCouponMinOrder(e.target.value)}
                  className="w-full bg-[#181818] border border-white/20 px-3 py-2 text-xs text-white font-mono-tabular"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-white text-[#050505] text-xs font-semibold tracking-[0.2em] uppercase"
            >
              Activate Privilege Code
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between p-5 bg-[#0B0B0B] border border-white/15"
              >
                <div>
                  <div className="font-mono-tabular text-base text-white font-semibold">
                    {c.code} — {c.discountPercent}% OFF
                  </div>
                  <div className="text-xs text-[#BDBDBD] mt-0.5">
                    {c.description} · Minimum Order ₹{c.minOrderINR.toLocaleString('en-IN')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCoupon(c.code)}
                  className="p-2 border border-white/20 text-[#BDBDBD] hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CAMPAIGN BANNERS */}
      {activeTab === 'banners' && (
        <div className="space-y-6">
          {banners.map((b) => (
            <div key={b.id} className="p-6 bg-[#0B0B0B] border border-white/15 space-y-4">
              <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
                ACTIVE TOP ANNOUNCEMENT BAR
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-[#BDBDBD] mb-1">Primary Headline</label>
                  <input
                    type="text"
                    value={b.headline}
                    onChange={(e) => onUpdateBanner(b.id, { headline: e.target.value })}
                    className="w-full bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#BDBDBD] mb-1">Supporting Text</label>
                  <input
                    type="text"
                    value={b.subheadline}
                    onChange={(e) => onUpdateBanner(b.id, { subheadline: e.target.value })}
                    className="w-full bg-[#181818] border border-white/20 px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 6: PRIVATE CLIENTS & NEWSLETTER REGISTRY */}
      {activeTab === 'clients' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
              REGISTERED PRIVATE CLIENTS ({customers.length})
            </div>
            {customers.map((c) => (
              <div key={c.id} className="p-5 bg-[#0B0B0B] border border-white/15 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white">{c.name}</span>
                  <span className="text-xs tracking-[0.16em] uppercase text-[#E8E8E8]">
                    {c.tier}
                  </span>
                </div>
                <div className="text-xs text-[#BDBDBD]">
                  {c.email} · {c.phone}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs tracking-[0.2em] uppercase text-[#BDBDBD]">
              ATELIER DISPATCH SUBSCRIBERS ({newsletterSubscribers.length})
            </div>
            <div className="p-5 bg-[#0B0B0B] border border-white/15 space-y-2.5">
              {newsletterSubscribers.map((sub, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-1.5 border-b border-white/10 text-xs"
                >
                  <span className="text-white">{sub.email}</span>
                  <span className="font-mono-tabular text-[#BDBDBD]">{sub.subscribedAt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
