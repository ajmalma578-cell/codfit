/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Heart,
  SlidersHorizontal,
  Check,
  X,
} from 'lucide-react';
import {
  Product,
  CartItem,
  Coupon,
  Order,
  CustomerProfile,
  MainDepartment,
  CmsBrandInfo,
  CmsCampaign,
  CmsLookbookEntry,
  CmsAbout,
  CmsCollection,
  PublicContentPayload,
} from './types.ts';
import { CinematicIntro, hasPlayedCinematicIntro } from './components/CinematicIntro.tsx';
import { CustomCursor } from './components/CustomCursor.tsx';
import { LuxuryImage } from './components/LuxuryImage.tsx';
import { NavbarMegaMenu, ActiveView } from './components/NavbarMegaMenu.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { CartCheckoutModal } from './components/CartCheckoutModal.tsx';
import { CustomerAccountView } from './components/CustomerAccountView.tsx';
import { AdminAuthGate } from './components/AdminAuthGate.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import {
  ScrollProgressBar,
  PageTransitionOverlay,
  SplitWords,
  MagneticButton,
} from './components/MotionPrimitives.tsx';
import { CrewTestimonialsSection } from './components/CrewTestimonialsSection.tsx';
import { useCodfitAnimations } from './hooks/useCodfitAnimations.ts';
import {
  CODFIT_BRAND,
  INITIAL_ABOUT,
  INITIAL_CAMPAIGNS,
  INITIAL_COLLECTIONS,
  INITIAL_COUPONS,
  INITIAL_LOOKBOOK,
  INITIAL_PRODUCTS,
} from './db/seedData.ts';

const DEFAULT_CLIENT_PROFILE: CustomerProfile = {
  id: 'cust-01',
  name: 'CODFIT Client',
  email: 'client@codfit.in',
  phone: '+91 98470 00000',
  tier: 'Private Client',
  savedAddresses: [],
};

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/admin' ||
    path === '/admin/' ||
    path.endsWith('/admin') ||
    path.endsWith('/admin/') ||
    hash === '#admin' ||
    hash === '#/admin' ||
    search.includes('admin=1') ||
    search.includes('admin=true')
  );
}

function isTrueColorAsset(url: string | undefined): boolean {
  if (!url) return true;
  return (
    url.startsWith('/uploads/') ||
    url.startsWith('/assets/aistudio/') ||
    url.startsWith('http://') ||
    url.startsWith('https://')
  );
}

function formatProductCardTitle(name: string): string {
  const clean = name.replace(/^CODFIT\s+/i, '').trim();
  if (/olive-charcoal heritage check shirt/i.test(clean)) return 'Check Shirt';
  if (/star-dust navy plaid.*shirt/i.test(clean)) return 'Star Plaid Shirt';
  if (/velocity y2k iridescent speed shield/i.test(clean)) return 'Speed Shield Sunglasses';
  if (/rb0502s jet black polarized/i.test(clean)) return 'Polarized Sunglasses';
  if (/316l pav[eé] gothic cross pendant/i.test(clean)) return 'Gothic Cross Pendant';
  if (/emerald.*4-point star.*(pendant|chain)/i.test(clean)) return 'Emerald Star Pendant';
  return clean;
}

export default function App() {
  const appRootRef = useRef<HTMLDivElement>(null);
  const [introFinished, setIntroFinished] = useState<boolean>(() =>
    isAdminLocation() ? true : hasPlayedCinematicIntro()
  );
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    isAdminLocation() ? 'admin' : 'home'
  );
  const [routeTransitioning, setRouteTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState('CODFIT');

  // Admin session stored strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Dynamic Storefront CMS Content with bundled fallback seed so all 3 drop sections,
  // lookbook, and 31 products render immediately on static GitHub deployments and before API returns
  const [brand, setBrand] = useState<CmsBrandInfo>(CODFIT_BRAND);
  const [campaigns, setCampaigns] = useState<CmsCampaign[]>(INITIAL_CAMPAIGNS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [lookbookEntries, setLookbookEntries] = useState<CmsLookbookEntry[]>(INITIAL_LOOKBOOK);
  const [aboutContent, setAboutContent] = useState<CmsAbout>(INITIAL_ABOUT);
  const [collections, setCollections] = useState<CmsCollection[]>(INITIAL_COLLECTIONS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [contentLoaded, setContentLoaded] = useState(true);

  // Client interactive state
  const [orders, setOrders] = useState<Order[]>([]);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(DEFAULT_CLIENT_PROFILE);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartModalOpen, setCartModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);
  const [conciergeNote, setConciergeNote] = useState('');

  // Catalog Filters
  const [filterDepartment, setFilterDepartment] = useState<MainDepartment | 'All'>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterCollection, setFilterCollection] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(25000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>(
    'featured'
  );
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);

  // Newsletter footer state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  // Fetch published & visible CMS content from backend database
  const applyPayloadToStorefront = useCallback((data: PublicContentPayload) => {
    if (data.brand && data.brand.name) setBrand(data.brand);
    if (Array.isArray(data.campaigns) && data.campaigns.length > 0) {
      setCampaigns(data.campaigns);
    }
    if (Array.isArray(data.products) && data.products.length > 0) {
      setProducts(data.products);
    }
    if (Array.isArray(data.lookbook) && data.lookbook.length > 0) {
      setLookbookEntries(data.lookbook);
    }
    if (data.about && data.about.heading) {
      setAboutContent(data.about);
    }
    if (Array.isArray(data.collections) && data.collections.length > 0) {
      const mergedCollections = [...data.collections];
      for (const fallbackCol of INITIAL_COLLECTIONS) {
        const exists = mergedCollections.some(
          (c) => c.id === fallbackCol.id || c.departmentLink === fallbackCol.departmentLink
        );
        if (!exists) {
          mergedCollections.push(fallbackCol);
        }
      }
      mergedCollections.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      setCollections(mergedCollections);
    }
    if (Array.isArray(data.coupons) && data.coupons.length > 0) {
      setCoupons(data.coupons);
    }
  }, []);

  const fetchPublicContent = useCallback(async () => {
    try {
      const res = await fetch('/api/public/content');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setContentLoaded(true);
        return;
      }
      const data = (await res.json()) as PublicContentPayload;
      applyPayloadToStorefront(data);
      setContentLoaded(true);
    } catch {
      setContentLoaded(true);
    }
  }, [applyPayloadToStorefront]);

  useEffect(() => {
    void fetchPublicContent();
  }, [fetchPublicContent]);

  // Sync URL (/admin or #admin) with SPA routing
  useEffect(() => {
    const syncFromUrl = () => {
      if (isAdminLocation()) {
        setIntroFinished(true);
        setActiveView('admin');
      } else {
        setActiveView((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleToggleWishlist = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(`Removed ${prod?.name || 'Piece'} from Private Wishlist`);
        return prev.filter((id) => id !== productId);
      }
      showToast(`Saved ${prod?.name || 'Piece'} to Private Wishlist`);
      return [...prev, productId];
    });
  };

  const handleAddToCart = (
    productId: string,
    size: string,
    color: string,
    quantity: number,
    openCheckout = false
  ) => {
    const prod = products.find((p) => p.id === productId);
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === productId &&
          item.size === size &&
          item.color === color &&
          !item.savedForLater
      );
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { productId, size, color, quantity, savedForLater: false }];
    });

    if (openCheckout) {
      setSelectedProduct(null);
      setCartModalOpen(true);
    } else {
      showToast(`Added ${prod?.name || 'Piece'} (${size}) to Shopping Bag`);
    }
  };

  const handleUpdateCartItem = (index: number, updates: Partial<CartItem>) => {
    setCart((prev) => prev.map((it, idx) => (idx === index ? { ...it, ...updates } : it)));
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const navigateToView = (view: ActiveView, label?: string, beforeSwitch?: () => void) => {
    if (view !== 'admin' && isAdminLocation()) {
      window.history.pushState(null, '', '/');
    }
    if (view === activeView && !beforeSwitch) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const viewLabels: Record<ActiveView, string> = {
      home: 'HOME · DROP 01',
      catalog: 'CATALOGUE ARCHIVE',
      story: 'FIELD NOTES',
      account: 'CLIENT ACCOUNT',
      admin: 'CONTENT STUDIO',
    };
    setTransitionLabel(label || viewLabels[view] || 'CODFIT');
    setRouteTransitioning(true);
    setTimeout(() => {
      beforeSwitch?.();
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setTimeout(() => setRouteTransitioning(false), 260);
    }, 200);
  };

  const exitAdminToStorefront = () => {
    window.history.pushState(null, '', '/');
    setActiveView('home');
    void fetchPublicContent();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // ignore network errors during logout
      }
    }
    setAdminToken(null);
    setAdminEmail(null);
  };

  const handleSelectCategoryFromNav = (
    department: MainDepartment | 'All',
    category?: string,
    collection?: string
  ) => {
    const label = category
      ? category.toUpperCase()
      : collection
      ? collection.toUpperCase()
      : department === 'All'
      ? 'FULL ARCHIVE'
      : department.toUpperCase();

    navigateToView('catalog', label, () => {
      setFilterDepartment(department);
      setFilterCategory(category || 'All');
      setFilterCollection(collection || 'All');
    });
  };

  const getProductCategoryRank = useCallback((p: Product): number => {
    if (p.category === 'Shirts') return 1;
    if (p.category === 'T-Shirts') return 2;
    if (p.department === 'Clothing') return 3;
    if (p.department === 'Accessories') return 4;
    if (p.department === 'Sunglasses') return 5;
    return 6;
  }, []);

  const getCategoryTabRank = useCallback((cat: string): number => {
    if (cat === 'All') return 0;
    if (cat === 'Shirts') return 1;
    if (cat === 'T-Shirts') return 2;
    if (cat === 'Jackets' || cat === 'Trousers' || cat === 'Knitwear' || cat === 'Suits') return 3;
    if (cat === 'Jewellery' || cat === 'Watches' || cat === 'Bags' || cat === 'Wallets & Belts') return 4;
    if (cat === 'Polarized Sunglasses') return 5;
    if (cat === 'Crystal Optical') return 6;
    if (cat === 'Sport & Shield') return 7;
    return 8;
  }, []);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (filterDepartment !== 'All' && p.department !== filterDepartment) return false;
        if (filterCategory !== 'All' && p.category !== filterCategory) return false;
        if (filterCollection !== 'All' && p.collection !== filterCollection) return false;
        const effectivePrice = p.discountPriceINR ?? p.priceINR;
        if (effectivePrice > maxPriceFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          const matchDept = p.department.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          if (!matchName && !matchCat && !matchDept && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA = a.discountPriceINR ?? a.priceINR;
        const priceB = b.discountPriceINR ?? b.priceINR;
        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        if (sortBy === 'newest') {
          const newDiff = (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
          if (newDiff !== 0) return newDiff;
        }
        const rankDiff = getProductCategoryRank(a) - getProductCategoryRank(b);
        if (rankDiff !== 0) return rankDiff;
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      });
  }, [
    products,
    filterDepartment,
    filterCategory,
    filterCollection,
    maxPriceFilter,
    searchQuery,
    sortBy,
    getProductCategoryRank,
  ]);

  const availableCategories = useMemo(() => {
    const relevant =
      filterDepartment === 'All'
        ? products
        : products.filter((p) => p.department === filterDepartment);
    const uniqueCats = Array.from(new Set(relevant.map((p) => p.category))).sort(
      (a, b) => getCategoryTabRank(a) - getCategoryTabRank(b)
    );
    return ['All', ...uniqueCats];
  }, [products, filterDepartment, getCategoryTabRank]);

  const activeCartCount = cart
    .filter((i) => !i.savedForLater)
    .reduce((sum, i) => sum + i.quantity, 0);

  const handlePlaceOrder = async (
    payload: Parameters<typeof CartCheckoutModal>[0]['onPlaceOrder'] extends (p: infer P) => any
      ? P
      : never
  ): Promise<Order> => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created: Order = await res.json();
        setOrders((prev) => [created, ...prev]);
        return created;
      }
    } catch {
      // Fallback local order creation
    }
    const fallbackOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
      status: 'Confirmed',
      trackingNumber: `BLUEDART-CF-${Math.floor(1000000 + Math.random() * 8999999)}`,
      createdAt: new Date().toISOString().split('T')[0],
      estimatedDelivery: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    };
    setOrders((prev) => [fallbackOrder, ...prev]);
    return fallbackOrder;
  };

  const handleAddReview = async (
    productId: string,
    reviewData: { author: string; roleOrCity: string; rating: number; title: string; comment: string }
  ) => {
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
      });
      if (res.ok) {
        const createdRev = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, reviews: [createdRev, ...p.reviews] } : p))
        );
        setSelectedProduct((prev) =>
          prev && prev.id === productId ? { ...prev, reviews: [createdRev, ...prev.reviews] } : prev
        );
        showToast('Review Published');
      }
    } catch {
      // ignore
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
    } catch {
      // ignore
    }
    setNewsletterEmail('');
    setNewsletterStatus('Welcome to CODFIT Early Access.');
  };

  useCodfitAnimations({
    rootRef: appRootRef,
    activeView,
    introFinished,
    layoutKey: `${contentLoaded}-${campaigns.length}-${collections.length}-${products.length}-${lookbookEntries.length}-${filterDepartment}-${filterCategory}`,
  });

  // Split About heading lines for SplitWords animation
  const aboutHeadingLines = useMemo(() => {
    const text = (aboutContent.heading || '').trim();
    if (!text) return ['STYLE IS MORE', 'THAN WHAT', 'YOU WEAR.'];
    if (text === 'STYLE IS MORE THAN WHAT YOU WEAR.') {
      return ['STYLE IS MORE', 'THAN WHAT', 'YOU WEAR.'];
    }
    const words = text.split(/\s+/);
    if (words.length <= 3) return [text];
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }, [aboutContent.heading]);

  // =========================================================================
  // HIDDEN ADMIN ROUTE (/admin or #admin) — AUTHENTICATED CMS ONLY
  // =========================================================================
  if (activeView === 'admin') {
    if (!adminToken) {
      return (
        <AdminAuthGate
          brandLogo={brand.logoPath}
          onAuthenticated={(token, email) => {
            setAdminToken(token);
            setAdminEmail(email);
          }}
          onExitToStorefront={exitAdminToStorefront}
        />
      );
    }

    return (
      <AdminDashboardView
        token={adminToken}
        adminEmail={adminEmail || 'admin@codfit.in'}
        brandLogo={brand.logoPath}
        onLogout={handleAdminLogout}
        onPreviewStorefront={exitAdminToStorefront}
        onPublicContentUpdated={fetchPublicContent}
      />
    );
  }

  // Primary & Secondary Visible Published Campaigns
  const primaryCampaign = campaigns[0] || null;
  const secondaryCampaigns = campaigns.slice(1);
  const isDefaultStudioHero = primaryCampaign?.bannerImage?.includes('image_d4d493e7.png');

  return (
    <div
      ref={appRootRef}
      id="top"
      className="min-h-screen bg-[#050505] text-[#F5F5F3] flex flex-col overflow-x-hidden"
    >
      {/* 1. Cinematic Entrance Animation */}
      {!introFinished && <CinematicIntro onComplete={() => setIntroFinished(true)} />}

      {/* 2. Desktop Custom Cursor + Scroll Progress Hairline + Global Page Curtain */}
      <CustomCursor />
      <ScrollProgressBar />
      <PageTransitionOverlay isTransitioning={routeTransitioning} viewLabel={transitionLabel} />

      {/* 3. Scroll-Triggered Floating Glassmorphism Navbar */}
      <NavbarMegaMenu
        activeView={activeView}
        brand={brand}
        collections={collections}
        products={products}
        onNavigateView={(view) => navigateToView(view)}
        onSelectCategory={handleSelectCategoryFromNav}
        cartCount={activeCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartModalOpen(true)}
        onToggleSearch={() => setSearchDrawerOpen((prev) => !prev)}
      />

      {/* Floating Search & Quick Utility Bar */}
      <AnimatePresence>
        {searchDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 left-4 right-4 sm:left-6 sm:right-6 lg:left-10 lg:right-10 z-50"
          >
            <div className="max-w-[1360px] mx-auto bg-white/95 backdrop-blur-xl text-[#0B0B0B] border border-black/10 shadow-[0_16px_40px_rgba(0,0,0,0.1)] rounded-2xl px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 flex-1 max-w-xl">
                <Search className="w-4 h-4 text-[#0B0B0B]/70 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeView !== 'catalog') setActiveView('catalog');
                  }}
                  placeholder={`Search ${brand.handle} shirts, graphic tees, eyewear, 316L chains...`}
                  className="w-full bg-transparent font-mono-tabular text-xs text-[#0B0B0B] placeholder-[#0B0B0B]/50 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="font-mono-tabular text-[11px] uppercase text-[#0B0B0B]/70 hover:text-[#0B0B0B] cursor-pointer"
                  >
                    CLEAR
                  </button>
                )}
              </div>

              <div className="flex items-center gap-5 font-mono-tabular text-[11px] tracking-[0.14em] uppercase text-[#0B0B0B]">
                <button
                  type="button"
                  onClick={() => {
                    setSearchDrawerOpen(false);
                    navigateToView('catalog', 'FULL ARCHIVE');
                  }}
                  className="hover-underline-anim cursor-pointer"
                >
                  ALL DROPS ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchDrawerOpen(false);
                    navigateToView('account', 'CLIENT ACCOUNT');
                  }}
                  className="inline-flex items-center gap-1.5 hover-underline-anim cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>WISHLIST ({wishlistIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchDrawerOpen(false)}
                  className="text-[#0B0B0B]/60 hover:text-[#0B0B0B] cursor-pointer"
                >
                  CLOSE ✕
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MAIN VIEW ROUTER                                                      */}
      {/* ===================================================================== */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeView === 'home' && (
              <div>
                {/* =========================================================== */}
                {/* 1. DYNAMIC CAMPAIGNS HERO SECTION                           */}
                {/* =========================================================== */}
                {primaryCampaign && (
                  <section
                    id="hero-section"
                    className="relative w-full min-h-0 md:min-h-[100dvh] bg-[#F4F4F4] text-[#0B0B0B] overflow-hidden flex flex-col justify-start md:justify-end items-center select-none"
                  >
                    {/* Mobile & Tablet Top Editorial Masthead */}
                    <div className="w-full md:hidden px-6 pt-6 pb-2 flex flex-col gap-4 z-10">
                      <div
                        data-hero-masthead
                        className="flex items-start justify-between border-b border-[#0B0B0B]/15 pb-3.5 will-change-transform"
                      >
                        <div className="space-y-0.5">
                          <div className="font-mono-tabular text-[11px] font-bold tracking-[0.26em] uppercase text-[#0B0B0B]">
                            {brand.name}® ATELIER
                          </div>
                          <div className="font-mono-tabular text-[9px] tracking-[0.2em] uppercase text-[#0B0B0B]/60">
                            {primaryCampaign.eyebrow || 'TRANSIT SERIES · DROP 01'}
                          </div>
                        </div>
                        <div className="text-right space-y-0.5">
                          <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.22em] uppercase text-[#0B0B0B]">
                            FW / 2026
                          </div>
                          <div className="font-mono-tabular text-[9px] tracking-[0.18em] uppercase text-[#0B0B0B]/60">
                            {brand.handle}
                          </div>
                        </div>
                      </div>

                      <div
                        data-hero-subindex
                        className="flex items-center justify-between font-mono-tabular text-[9px] tracking-[0.2em] uppercase text-[#0B0B0B]/70 will-change-transform"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Clothing')}
                          className="hover:text-[#0B0B0B] cursor-pointer"
                        >
                          01 / SHIRTS &amp; TEES
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                          className="hover:text-[#0B0B0B] cursor-pointer"
                        >
                          02 / EYEWEAR
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Accessories')}
                          className="hover:text-[#0B0B0B] cursor-pointer"
                        >
                          03 / 316L STEEL
                        </button>
                      </div>
                    </div>

                    {isDefaultStudioHero ? (
                      <div
                        data-hero-depth="1"
                        className="relative mx-auto will-change-transform flex items-end w-full md:w-[min(100%,calc(100dvh*1.5),1536px)] aspect-[3/2]"
                      >
                        <div
                          data-hero-visual
                          className="relative w-full h-full will-change-transform"
                        >
                          <img
                            src={primaryCampaign.bannerImage}
                            alt={primaryCampaign.title}
                            className="w-full h-full object-contain object-bottom block"
                            style={{
                              WebkitMaskImage:
                                'linear-gradient(to right, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
                              maskImage:
                                'linear-gradient(to right, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
                            }}
                          />

                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[4.5%] top-[2.5%] w-[15%] h-[6.8%] bg-[#F5F5F5]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[68.8%] top-[2.5%] w-[28%] h-[6.8%] bg-[#F4F4F4]"
                          />

                          <button
                            type="button"
                            data-hero-hotspot
                            data-cursor="product"
                            aria-label={primaryCampaign.title}
                            onClick={() => {
                              if (primaryCampaign.targetSection === 'catalog') {
                                handleSelectCategoryFromNav('All');
                              } else {
                                document
                                  .getElementById(primaryCampaign.targetSection)
                                  ?.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                            className="absolute inset-x-[26%] top-[10%] bottom-[12%] cursor-pointer bg-transparent focus:outline-none"
                          />

                          <button
                            type="button"
                            data-hero-hotspot
                            aria-label="Shop Contemporary Menswear Drop 01"
                            onClick={() => {
                              const el = document.getElementById('shirts-tees-drop-section');
                              if (el) el.scrollIntoView({ behavior: 'smooth' });
                              else handleSelectCategoryFromNav('Clothing');
                            }}
                            className="absolute left-[4.5%] bottom-[6%] w-[22%] h-[18%] cursor-pointer bg-transparent focus:outline-none"
                          />

                          <button
                            type="button"
                            data-hero-hotspot
                            aria-label="View FW/2026 New Collection"
                            onClick={() =>
                              handleSelectCategoryFromNav('All', undefined, 'New Arrivals')
                            }
                            className="absolute right-[4.5%] bottom-[6%] w-[24%] h-[18%] cursor-pointer bg-transparent focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      /* Custom Uploaded Primary Campaign Banner */
                      <div
                        data-hero-depth="1"
                        className="relative w-full flex-1 md:h-[100dvh] overflow-hidden"
                      >
                        <div data-hero-visual className="relative w-full h-full will-change-transform">
                          <img
                            src={primaryCampaign.bannerImage}
                            alt={primaryCampaign.title}
                            className="w-full h-full object-cover object-center min-h-[54dvh] md:min-h-[100dvh] block"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6 sm:p-12 lg:p-16 text-white">
                            <div className="max-w-[1380px] w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
                              <div className="space-y-2 max-w-2xl">
                                <div className="font-mono-tabular text-[10px] sm:text-xs tracking-[0.22em] uppercase text-[#E8E8E8]">
                                  {primaryCampaign.eyebrow}
                                </div>
                                <h1
                                  className="font-display-cutline uppercase tracking-[-0.03em] leading-[0.94] text-white"
                                  style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.75rem)' }}
                                >
                                  {primaryCampaign.title}
                                </h1>
                                {primaryCampaign.description && (
                                  <p className="text-xs sm:text-sm text-[#E8E8E8]/90 max-w-xl leading-relaxed">
                                    {primaryCampaign.description}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (primaryCampaign.targetSection === 'catalog') {
                                    handleSelectCategoryFromNav('All');
                                  } else {
                                    document
                                      .getElementById(primaryCampaign.targetSection)
                                      ?.scrollIntoView({ behavior: 'smooth' });
                                  }
                                }}
                                className="px-6 py-3.5 bg-white text-[#0B0B0B] font-mono-tabular text-xs font-bold tracking-[0.18em] uppercase hover:bg-[#E8E8E8] transition-colors shrink-0 cursor-pointer"
                              >
                                {primaryCampaign.ctaText || 'EXPLORE DROP'} ↗
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-transparent to-[#0B0B0B] z-10"
                    />

                    <div
                      data-hero-scroll
                      data-hero-depth="2"
                      className="hidden sm:flex flex-col items-center gap-1 text-white/75 pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 will-change-transform"
                    >
                      <span className="font-mono-tabular text-[9px] tracking-[0.26em] uppercase">
                        SCROLL
                      </span>
                      <div className="w-[1px] h-4 bg-white/30 relative overflow-hidden">
                        <div data-hero-scroll-bar className="w-full h-2 bg-white" />
                      </div>
                    </div>
                  </section>
                )}

                {/* Secondary Campaigns Showcase Strip (only renders when admin adds >1 visible published campaign) */}
                {secondaryCampaigns.length > 0 && (
                  <section className="bg-[#0B0B0B] text-white border-b border-white/15 py-10 sm:py-14 px-5 sm:px-6 lg:px-12">
                    <div className="max-w-[1380px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                      {secondaryCampaigns.map((camp) => (
                        <div
                          key={camp.id}
                          onClick={() => {
                            if (camp.targetSection === 'catalog') {
                              handleSelectCategoryFromNav('All');
                            } else {
                              document
                                .getElementById(camp.targetSection)
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          className="relative aspect-[16/9] bg-[#141414] border border-white/15 overflow-hidden group cursor-pointer"
                        >
                          <LuxuryImage
                            src={camp.bannerImage}
                            alt={camp.title}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex flex-col justify-end p-6 sm:p-8">
                            <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]">
                              {camp.eyebrow}
                            </div>
                            <h3 className="font-display-cutline text-2xl sm:text-3xl text-white uppercase tracking-[-0.02em] mt-1">
                              {camp.title}
                            </h3>
                            {camp.description && (
                              <p className="text-xs sm:text-sm text-[#E8E8E8]/85 mt-1.5 line-clamp-2 max-w-lg">
                                {camp.description}
                              </p>
                            )}
                            <div className="mt-4 inline-flex items-center gap-2 font-mono-tabular text-[11px] font-bold tracking-[0.18em] uppercase text-white">
                              <span>{camp.ctaText || 'EXPLORE'}</span>
                              <span>↗</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* =========================================================== */}
                {/* 2. DYNAMIC ABOUT SECTION ("STYLE IS MORE THAN WHAT YOU WEAR.") */}
                {/* =========================================================== */}
                <section
                  id="brand-story-section"
                  className="relative -mt-px bg-[#0B0B0B] text-white border-b border-white/15 pt-14 pb-16 sm:pt-20 sm:pb-24 px-5 sm:px-6 lg:px-14 overflow-hidden"
                >
                  <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
                    <div data-gsap-fade-left className="lg:col-span-5 space-y-5 sm:space-y-6">
                      <div
                        data-gsap-subtitle
                        className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]"
                      >
                        {aboutContent.eyebrow}
                      </div>
                      <h2
                        className="font-display-cutline text-white uppercase leading-[0.94] tracking-[-0.035em]"
                        style={{ fontSize: 'clamp(2.25rem, 4.9vw, 4.35rem)' }}
                      >
                        {aboutHeadingLines.map((line, i) => (
                          <React.Fragment key={`${line}-${i}`}>
                            <SplitWords text={line} mode="scroll" />
                            {i < aboutHeadingLines.length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </h2>
                      <div
                        data-gsap-paragraph
                        className="text-sm sm:text-[15px] text-[#E8E8E8] leading-relaxed max-w-lg space-y-3"
                      >
                        {aboutContent.paragraphs.map((para, pIdx) => (
                          <span key={pIdx} data-gsap-line className="block">
                            {para}
                          </span>
                        ))}
                      </div>

                      {aboutContent.metaItems.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 sm:gap-5 py-4 border-y border-white/10 max-w-lg">
                          {aboutContent.metaItems.map((meta, idx) => (
                            <div key={idx}>
                              <div className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#BDBDBD]/70">
                                {meta.label}
                              </div>
                              <div className="text-xs sm:text-sm text-white font-medium mt-1 leading-snug">
                                {meta.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-1 sm:pt-2">
                        <MagneticButton
                          type="button"
                          onClick={() => {
                            const target =
                              products.find((p) => p.id === 'cf-cl-008') ||
                              products.find((p) => p.category === 'Shirts') ||
                              products[0];
                            if (target) handleOpenProduct(target);
                            else handleSelectCategoryFromNav('All');
                          }}
                          className="w-full sm:w-auto px-6 py-4 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase flex sm:inline-flex items-center justify-between gap-8 hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                        >
                          <span className="group-hover/mag:translate-x-0.5 transition-transform">
                            {aboutContent.ctaText || 'INSPECT LOOK'}
                          </span>
                          <span className="group-hover/mag:translate-x-0.5 group-hover/mag:-translate-y-0.5 transition-transform">
                            ↗
                          </span>
                        </MagneticButton>
                      </div>
                    </div>

                    {/* Right Column: Dynamic Ordered About Images */}
                    <div className="lg:col-span-7 relative pb-8 lg:pb-6">
                      {aboutContent.images[0] && (
                        <div
                          data-gsap-mask
                          data-cursor="product"
                          onClick={() => {
                            const target =
                              products.find((p) => p.id === 'cf-cl-009') ||
                              products.find((p) => p.category === 'T-Shirts') ||
                              products[0];
                            if (target) handleOpenProduct(target);
                          }}
                          className="w-full lg:w-[82%] ml-auto aspect-[4/4.2] bg-[#181818] overflow-hidden cursor-pointer group"
                        >
                          <div
                            data-gsap-mask-img
                            data-gsap-parallax
                            className="w-full h-full will-change-transform"
                          >
                            <LuxuryImage
                              src={aboutContent.images[0].url}
                              alt={aboutContent.images[0].caption || aboutContent.heading}
                              className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-700 will-change-transform"
                            />
                          </div>
                        </div>
                      )}

                      {aboutContent.images[1] && (
                        <div
                          data-gsap-scale
                          data-cursor="product"
                          onClick={() => {
                            const target =
                              products.find((p) => p.id === 'cf-sg-001') || products[0];
                            if (target) handleOpenProduct(target);
                          }}
                          className="w-[44%] sm:w-[36%] aspect-[4/3.6] bg-[#141414] border-4 border-[#0B0B0B] shadow-2xl absolute bottom-2 left-0 lg:left-6 overflow-hidden cursor-pointer group"
                        >
                          <LuxuryImage
                            src={aboutContent.images[1].url}
                            alt={aboutContent.images[1].caption || 'CODFIT Feature'}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                      )}

                      {aboutContent.caption && (
                        <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]/80 text-right mt-4">
                          {aboutContent.caption}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* =========================================================== */}
                {/* 3. DYNAMIC COLLECTIONS & DEPARTMENT DROP SHOWCASES          */}
                {/* =========================================================== */}
                {collections.map((col, colIndex) => {
                  // Clothing Collection ("SHIRTS & TEES DROP.")
                  if (col.id === 'col-shirts-tees' || col.departmentLink === 'Clothing') {
                    const allShirtsTees = products.filter(
                      (p) => p.department === 'Clothing'
                    );
                    const shirtsList = allShirtsTees.filter((p) => p.category === 'Shirts');
                    const teesList = allShirtsTees.filter((p) => p.category === 'T-Shirts');
                    const heroLookbookShirt =
                      allShirtsTees.find((p) => p.id === 'cf-cl-008') ||
                      shirtsList[0] ||
                      allShirtsTees[0];
                    const featuredStarPlaid =
                      allShirtsTees.find((p) => p.id === 'cf-cl-004') ||
                      allShirtsTees[1] ||
                      allShirtsTees[0];

                    const leftImage = col.coverImage || heroLookbookShirt?.primaryImage || '';
                    const rightImage =
                      col.images?.[1] || featuredStarPlaid?.primaryImage || leftImage;

                    return (
                      <section
                        key={col.id}
                        id="shirts-tees-drop-section"
                        className="bg-[#ECECE9] text-[#0B0B0B] border-b border-black/15 py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12"
                      >
                        <div className="max-w-[1380px] mx-auto space-y-8 sm:space-y-12">
                          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-black/15 pb-6 sm:pb-8">
                            <div className="space-y-2.5 sm:space-y-3">
                              <div
                                data-gsap-subtitle
                                className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                              >
                                {col.eyebrow}
                              </div>
                              <h2
                                className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-[0.94]"
                                style={{ fontSize: 'clamp(2.25rem, 6vw, 5rem)' }}
                              >
                                <SplitWords text={col.name} mode="scroll" />
                              </h2>
                              <p
                                data-gsap-paragraph
                                className="text-[13px] sm:text-[15px] text-[#0B0B0B]/80 max-w-xl leading-relaxed"
                              >
                                {col.description}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.15em] uppercase pt-1 lg:pt-0">
                              <button
                                type="button"
                                onClick={() => handleSelectCategoryFromNav('Clothing')}
                                className="col-span-2 sm:w-auto w-full px-4 py-3 sm:py-2.5 border bg-[#0B0B0B] text-white border-[#0B0B0B] font-semibold transition-colors flex sm:inline-flex items-center justify-between gap-3 whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/85"
                              >
                                <span>All Shirts &amp; Tees ({allShirtsTees.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectCategoryFromNav('Clothing', 'Shirts')}
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#0B0B0B]/85 border-black/25 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Plaid Shirts ({shirtsList.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectCategoryFromNav('Clothing', 'T-Shirts')}
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#0B0B0B]/85 border-black/25 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Graphic Tees ({teesList.length})</span>
                                <span>↗</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                            {heroLookbookShirt && leftImage && (
                              <div
                                data-gsap-mask
                                data-cursor="product"
                                onClick={() => handleOpenProduct(heroLookbookShirt)}
                                className="lg:col-span-7 relative min-h-[420px] sm:min-h-[440px] lg:min-h-[480px] bg-[#DCDCD9] border border-black/15 overflow-hidden group cursor-pointer"
                              >
                                <div
                                  data-gsap-mask-img
                                  data-gsap-parallax
                                  className="w-full h-full will-change-transform"
                                >
                                  <LuxuryImage
                                    src={leftImage}
                                    alt={heroLookbookShirt.name}
                                    className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-700 will-change-transform"
                                  />
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5 sm:p-9 text-white">
                                  <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]/85">
                                    {heroLookbookShirt.category}
                                  </div>
                                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1.5">
                                    <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                      {formatProductCardTitle(heroLookbookShirt.name)}
                                    </h3>
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t border-white/15 sm:border-0 shrink-0">
                                      <span className="font-mono-tabular text-lg font-bold text-white">
                                        ₹
                                        {(
                                          heroLookbookShirt.discountPriceINR ??
                                          heroLookbookShirt.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleAddToCart(
                                            heroLookbookShirt.id,
                                            heroLookbookShirt.sizes[1] ||
                                              heroLookbookShirt.sizes[0] ||
                                              'M',
                                            heroLookbookShirt.colors[0]?.name || 'Standard',
                                            1
                                          );
                                        }}
                                        className="px-4 py-2.5 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap"
                                      >
                                        Add to Bag +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {featuredStarPlaid && rightImage && (
                              <div className="lg:col-span-5 bg-[#F5F5F3] border border-black/15 flex flex-col overflow-hidden">
                                <div
                                  onClick={() => handleOpenProduct(featuredStarPlaid)}
                                  className="relative w-full aspect-[4/4.6] sm:aspect-[4/4.4] lg:aspect-auto lg:h-[73%] bg-[#DCDCD9] overflow-hidden cursor-pointer group"
                                >
                                  <LuxuryImage
                                    src={rightImage}
                                    alt={featuredStarPlaid.name}
                                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                                  />
                                </div>

                                <div className="lg:h-[27%] p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3">
                                  <div className="space-y-1">
                                    <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#0B0B0B]/60">
                                      {featuredStarPlaid.category}
                                    </div>
                                    <h3
                                      onClick={() => handleOpenProduct(featuredStarPlaid)}
                                      className="font-display-cutline text-xl sm:text-2xl text-[#0B0B0B] uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                                    >
                                      {formatProductCardTitle(featuredStarPlaid.name)}
                                    </h3>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/10">
                                    <div className="flex items-baseline gap-2">
                                      <span className="font-mono-tabular text-lg sm:text-xl font-bold text-[#0B0B0B]">
                                        ₹
                                        {(
                                          featuredStarPlaid.discountPriceINR ??
                                          featuredStarPlaid.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      {featuredStarPlaid.discountPriceINR && (
                                        <span className="font-mono-tabular text-xs text-[#0B0B0B]/50 line-through">
                                          ₹{featuredStarPlaid.priceINR.toLocaleString('en-IN')}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenProduct(featuredStarPlaid)}
                                        className="px-3.5 py-2.5 border border-black/25 text-[#0B0B0B] font-mono-tabular text-[10px] tracking-[0.16em] uppercase hover:border-[#0B0B0B] transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Inspect ↗
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAddToCart(
                                            featuredStarPlaid.id,
                                            featuredStarPlaid.sizes[1] ||
                                              featuredStarPlaid.sizes[0] ||
                                              'M',
                                            featuredStarPlaid.colors[0]?.name || 'Standard',
                                            1
                                          )
                                        }
                                        className="px-4 py-2.5 bg-[#0B0B0B] text-white font-mono-tabular text-[10px] font-bold tracking-[0.16em] uppercase hover:bg-black/85 transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Add +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4">
                            <button
                              type="button"
                              onClick={() => handleSelectCategoryFromNav('Clothing', 'Shirts')}
                              className="w-full sm:w-auto flex sm:inline-flex items-center justify-between gap-6 px-5 sm:px-7 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                            >
                              <span>VIEW ALL SHIRTS IN CATALOGUE</span>
                              <span>↗</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectCategoryFromNav('Clothing', 'T-Shirts')}
                              className="w-full sm:w-auto flex sm:inline-flex items-center justify-between gap-6 px-5 sm:px-7 py-4 bg-[#0B0B0B] text-white font-mono-tabular text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase hover:bg-black/85 transition-colors cursor-pointer"
                            >
                              <span>VIEW ALL T-SHIRTS IN CATALOGUE</span>
                              <span>↗</span>
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  }

                  // Sunglasses Collection ("SUNGLASSES DROP.")
                  if (col.id === 'col-sunglasses' || col.departmentLink === 'Sunglasses') {
                    const allSunglasses = products.filter((p) => p.department === 'Sunglasses');
                    const polarizedList = allSunglasses.filter(
                      (p) => p.category === 'Polarized Sunglasses'
                    );
                    const crystalList = allSunglasses.filter(
                      (p) => p.category === 'Crystal Optical'
                    );
                    const sportList = allSunglasses.filter((p) => p.category === 'Sport & Shield');

                    const heroShieldProduct =
                      allSunglasses.find((p) => p.id === 'cf-sg-005') || allSunglasses[0];
                    const heroClassicProduct =
                      allSunglasses.find((p) => p.id === 'cf-sg-001') ||
                      allSunglasses[1] ||
                      allSunglasses[0];

                    const leftImage = col.coverImage || heroShieldProduct?.primaryImage || '';
                    const rightImage =
                      col.images?.[1] || heroClassicProduct?.primaryImage || leftImage;

                    return (
                      <section
                        key={col.id}
                        id="sunglasses-drop-section"
                        className="bg-[#0B0B0B] text-white border-b border-white/15 py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12"
                      >
                        <div className="max-w-[1380px] mx-auto space-y-8 sm:space-y-12">
                          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-white/15 pb-6 sm:pb-8">
                            <div className="space-y-2.5 sm:space-y-3">
                              <div
                                data-gsap-subtitle
                                className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#BDBDBD]"
                              >
                                {col.eyebrow}
                              </div>
                              <h2
                                className="font-display-cutline text-white uppercase tracking-[-0.035em] leading-[0.94]"
                                style={{ fontSize: 'clamp(2.25rem, 6vw, 5rem)' }}
                              >
                                <SplitWords text={col.name} mode="scroll" />
                              </h2>
                              <p
                                data-gsap-paragraph
                                className="text-[13px] sm:text-[15px] text-[#E8E8E8]/80 max-w-xl leading-relaxed"
                              >
                                {col.description}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.15em] uppercase pt-1 lg:pt-0">
                              <button
                                type="button"
                                onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-white text-[#0B0B0B] border-white font-semibold transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#E8E8E8]"
                              >
                                <span>All Eyewear ({allSunglasses.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav('Sunglasses', 'Polarized Sunglasses')
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#BDBDBD] border-white/25 hover:border-white hover:text-white transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Polarized ({polarizedList.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav('Sunglasses', 'Crystal Optical')
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#BDBDBD] border-white/25 hover:border-white hover:text-white transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Crystal ({crystalList.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav('Sunglasses', 'Sport & Shield')
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#BDBDBD] border-white/25 hover:border-white hover:text-white transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Sport Shields ({sportList.length})</span>
                                <span>↗</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                            {heroShieldProduct && leftImage && (
                              <div
                                data-gsap-mask
                                data-cursor="product"
                                onClick={() => handleOpenProduct(heroShieldProduct)}
                                className="lg:col-span-7 relative min-h-[400px] sm:min-h-[420px] lg:min-h-[460px] bg-[#141414] border border-white/15 overflow-hidden group cursor-pointer"
                              >
                                <div
                                  data-gsap-mask-img
                                  data-gsap-parallax
                                  className="w-full h-full will-change-transform"
                                >
                                  <LuxuryImage
                                    src={leftImage}
                                    alt={heroShieldProduct.name}
                                    className="w-full h-full lg:h-full object-cover group-hover:scale-103 transition-transform duration-700 will-change-transform"
                                  />
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5 sm:p-9">
                                  <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]/85">
                                    {heroShieldProduct.category}
                                  </div>
                                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1.5">
                                    <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                      {formatProductCardTitle(heroShieldProduct.name)}
                                    </h3>
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t border-white/15 sm:border-0 shrink-0">
                                      <span className="font-mono-tabular text-lg font-bold text-white">
                                        ₹
                                        {(
                                          heroShieldProduct.discountPriceINR ??
                                          heroShieldProduct.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleAddToCart(
                                            heroShieldProduct.id,
                                            heroShieldProduct.sizes[0] || 'One Size',
                                            heroShieldProduct.colors[0]?.name || 'Standard',
                                            1
                                          );
                                        }}
                                        className="px-4 py-2.5 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap"
                                      >
                                        Add to Bag +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {heroClassicProduct && rightImage && (
                              <div className="lg:col-span-5 bg-[#121212] border border-white/15 flex flex-col overflow-hidden">
                                <div
                                  onClick={() => handleOpenProduct(heroClassicProduct)}
                                  className="relative w-full aspect-[4/4.6] sm:aspect-[4/4.4] lg:aspect-auto lg:h-[73%] bg-[#181818] overflow-hidden cursor-pointer group"
                                >
                                  <LuxuryImage
                                    src={rightImage}
                                    alt={heroClassicProduct.name}
                                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                                  />
                                </div>

                                <div className="lg:h-[27%] p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3">
                                  <div className="space-y-1">
                                    <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                                      {heroClassicProduct.category}
                                    </div>
                                    <h3
                                      onClick={() => handleOpenProduct(heroClassicProduct)}
                                      className="font-display-cutline text-xl sm:text-2xl text-white uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                                    >
                                      {formatProductCardTitle(heroClassicProduct.name)}
                                    </h3>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                                    <div className="flex items-baseline gap-2">
                                      <span className="font-mono-tabular text-lg sm:text-xl font-bold text-white">
                                        ₹
                                        {(
                                          heroClassicProduct.discountPriceINR ??
                                          heroClassicProduct.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      {heroClassicProduct.discountPriceINR && (
                                        <span className="font-mono-tabular text-xs text-[#BDBDBD] line-through">
                                          ₹{heroClassicProduct.priceINR.toLocaleString('en-IN')}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenProduct(heroClassicProduct)}
                                        className="px-3.5 py-2.5 border border-white/25 text-white font-mono-tabular text-[10px] tracking-[0.16em] uppercase hover:border-white transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Inspect ↗
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAddToCart(
                                            heroClassicProduct.id,
                                            heroClassicProduct.sizes[0] || 'Standard',
                                            heroClassicProduct.colors[0]?.name || 'Standard',
                                            1
                                          )
                                        }
                                        className="px-4 py-2.5 bg-white text-[#0B0B0B] font-mono-tabular text-[10px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Add +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-1 sm:pt-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                              className="w-full sm:w-auto flex sm:inline-flex items-center justify-between gap-8 px-6 sm:px-8 py-4 border border-white/40 text-white font-mono-tabular text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase hover:bg-white hover:text-[#0B0B0B] transition-colors cursor-pointer"
                            >
                              <span>VIEW ALL SUNGLASSES IN CATALOGUE</span>
                              <span>↗</span>
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  }

                  // Accessories Collection ("ACCESSORIES DROP.")
                  if (col.id === 'col-accessories' || col.departmentLink === 'Accessories') {
                    const allAccessories = products.filter(
                      (p) => p.department === 'Accessories'
                    );
                    const atelierChainsList = allAccessories.filter(
                      (p) => p.collection === 'Atelier Limited'
                    );
                    const signatureChainsList = allAccessories.filter(
                      (p) => p.collection === 'Signature' || p.collection === 'Best Sellers'
                    );
                    const newChainsList = allAccessories.filter(
                      (p) => p.collection === 'New Arrivals'
                    );

                    const heroPendantProduct =
                      allAccessories.find((p) => p.id === 'cf-ac-006') || allAccessories[0];
                    const featureStarProduct =
                      allAccessories.find((p) => p.id === 'cf-ac-010') ||
                      allAccessories[1] ||
                      allAccessories[0];

                    const leftImage = col.coverImage || heroPendantProduct?.primaryImage || '';
                    const rightImage =
                      col.images?.[1] || featureStarProduct?.primaryImage || leftImage;

                    return (
                      <section
                        key={col.id}
                        id="accessories-drop-section"
                        className="bg-[#F5F5F3] text-[#0B0B0B] border-b border-black/15 py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12"
                      >
                        <div className="max-w-[1380px] mx-auto space-y-8 sm:space-y-12">
                          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-black/15 pb-6 sm:pb-8">
                            <div className="space-y-2.5 sm:space-y-3">
                              <div
                                data-gsap-subtitle
                                className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                              >
                                {col.eyebrow}
                              </div>
                              <h2
                                className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-[0.94]"
                                style={{ fontSize: 'clamp(2.25rem, 6vw, 5rem)' }}
                              >
                                <SplitWords text={col.name} mode="scroll" />
                              </h2>
                              <p
                                data-gsap-paragraph
                                className="text-[13px] sm:text-[15px] text-[#0B0B0B]/80 max-w-xl leading-relaxed"
                              >
                                {col.description}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] uppercase pt-1 lg:pt-0">
                              <button
                                type="button"
                                onClick={() => handleSelectCategoryFromNav('Accessories')}
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-[#0B0B0B] text-white border-[#0B0B0B] font-semibold transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/85"
                              >
                                <span>All Chains ({allAccessories.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav(
                                    'Accessories',
                                    'Jewellery',
                                    'Atelier Limited'
                                  )
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#0B0B0B]/85 border-black/25 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Atelier Cross ({atelierChainsList.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav(
                                    'Accessories',
                                    'Jewellery',
                                    'Signature'
                                  )
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#0B0B0B]/85 border-black/25 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>Signature ({signatureChainsList.length})</span>
                                <span>↗</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectCategoryFromNav(
                                    'Accessories',
                                    'Jewellery',
                                    'New Arrivals'
                                  )
                                }
                                className="w-full sm:w-auto px-3.5 sm:px-4 py-3 sm:py-2.5 border bg-transparent text-[#0B0B0B]/85 border-black/25 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>New Drops ({newChainsList.length})</span>
                                <span>↗</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                            {heroPendantProduct && leftImage && (
                              <div
                                data-gsap-mask
                                data-cursor="product"
                                onClick={() => handleOpenProduct(heroPendantProduct)}
                                className="lg:col-span-7 relative min-h-[400px] sm:min-h-[420px] lg:min-h-[460px] bg-[#141414] overflow-hidden group cursor-pointer"
                              >
                                <div
                                  data-gsap-mask-img
                                  data-gsap-parallax
                                  className="w-full h-full will-change-transform"
                                >
                                  <LuxuryImage
                                    src={leftImage}
                                    alt={heroPendantProduct.name}
                                    className={`w-full h-full lg:h-full object-cover object-center ${
                                      isTrueColorAsset(leftImage) ? '' : 'grayscale contrast-125'
                                    } group-hover:scale-103 transition-transform duration-700 will-change-transform`}
                                  />
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5 sm:p-9 text-white">
                                  <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]/85">
                                    {heroPendantProduct.category}
                                  </div>
                                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1.5">
                                    <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                      {formatProductCardTitle(heroPendantProduct.name)}
                                    </h3>
                                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t border-white/15 sm:border-0 shrink-0">
                                      <span className="font-mono-tabular text-lg font-bold text-white">
                                        ₹
                                        {(
                                          heroPendantProduct.discountPriceINR ??
                                          heroPendantProduct.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleAddToCart(
                                            heroPendantProduct.id,
                                            heroPendantProduct.sizes[0] || '50 cm',
                                            heroPendantProduct.colors[0]?.name || 'Standard',
                                            1
                                          );
                                        }}
                                        className="px-4 py-2.5 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap"
                                      >
                                        Add to Bag +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {featureStarProduct && rightImage && (
                              <div className="lg:col-span-5 bg-white border border-black/15 flex flex-col overflow-hidden">
                                <div
                                  onClick={() => handleOpenProduct(featureStarProduct)}
                                  className="relative w-full aspect-[4/4.6] sm:aspect-[4/4.4] lg:aspect-auto lg:h-[73%] bg-[#E8E8E5] overflow-hidden cursor-pointer group"
                                >
                                  <LuxuryImage
                                    src={rightImage}
                                    alt={featureStarProduct.name}
                                    className={`absolute inset-0 w-full h-full object-cover object-center ${
                                      isTrueColorAsset(rightImage) ? '' : 'grayscale contrast-125'
                                    } group-hover:scale-105 transition-transform duration-700`}
                                  />
                                </div>

                                <div className="lg:h-[27%] p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3">
                                  <div className="space-y-1">
                                    <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#0B0B0B]/65">
                                      {featureStarProduct.category}
                                    </div>
                                    <h3
                                      onClick={() => handleOpenProduct(featureStarProduct)}
                                      className="font-display-cutline text-xl sm:text-2xl text-[#0B0B0B] uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                                    >
                                      {formatProductCardTitle(featureStarProduct.name)}
                                    </h3>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/10">
                                    <div className="flex items-baseline gap-2">
                                      <span className="font-mono-tabular text-lg sm:text-xl font-bold text-[#0B0B0B]">
                                        ₹
                                        {(
                                          featureStarProduct.discountPriceINR ??
                                          featureStarProduct.priceINR
                                        ).toLocaleString('en-IN')}
                                      </span>
                                      {featureStarProduct.discountPriceINR && (
                                        <span className="font-mono-tabular text-xs text-[#0B0B0B]/50 line-through">
                                          ₹{featureStarProduct.priceINR.toLocaleString('en-IN')}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenProduct(featureStarProduct)}
                                        className="px-3.5 py-2.5 border border-black/25 text-[#0B0B0B] font-mono-tabular text-[10px] tracking-[0.16em] uppercase hover:border-[#0B0B0B] transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Inspect ↗
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAddToCart(
                                            featureStarProduct.id,
                                            featureStarProduct.sizes[0] || '50 cm',
                                            featureStarProduct.colors[0]?.name || 'Standard',
                                            1
                                          )
                                        }
                                        className="px-4 py-2.5 bg-[#0B0B0B] text-white font-mono-tabular text-[10px] font-bold tracking-[0.16em] uppercase hover:bg-[#222222] transition-colors whitespace-nowrap text-center cursor-pointer"
                                      >
                                        Add +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-1 sm:pt-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleSelectCategoryFromNav('Accessories')}
                              className="w-full sm:w-auto flex sm:inline-flex items-center justify-between gap-8 px-6 sm:px-8 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                            >
                              <span>VIEW ALL ACCESSORIES IN CATALOGUE</span>
                              <span>↗</span>
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  }

                  // Custom Admin-Created Collection Showcase
                  const isDarkTheme = colIndex % 2 === 1;
                  return (
                    <section
                      key={col.id}
                      className={`${
                        isDarkTheme
                          ? 'bg-[#0B0B0B] text-white border-b border-white/15'
                          : 'bg-[#ECECE9] text-[#0B0B0B] border-b border-black/15'
                      } py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12`}
                    >
                      <div className="max-w-[1380px] mx-auto space-y-8 sm:space-y-12">
                        <div
                          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b ${
                            isDarkTheme ? 'border-white/15' : 'border-black/15'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div
                              className={`font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] uppercase ${
                                isDarkTheme ? 'text-[#BDBDBD]' : 'text-[#0B0B0B]/70'
                              }`}
                            >
                              {col.eyebrow}
                            </div>
                            <h2
                              className="font-display-cutline uppercase tracking-[-0.035em] leading-[0.94]"
                              style={{ fontSize: 'clamp(2.25rem, 6vw, 5rem)' }}
                            >
                              {col.name}
                            </h2>
                            <p
                              className={`text-[13px] sm:text-[15px] max-w-xl leading-relaxed ${
                                isDarkTheme ? 'text-[#E8E8E8]/80' : 'text-[#0B0B0B]/80'
                              }`}
                            >
                              {col.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectCategoryFromNav(col.departmentLink)}
                            className={`px-6 py-3.5 border font-mono-tabular text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                              isDarkTheme
                                ? 'bg-white text-[#0B0B0B] border-white hover:bg-[#E8E8E8]'
                                : 'bg-[#0B0B0B] text-white border-[#0B0B0B] hover:bg-black/85'
                            }`}
                          >
                            EXPLORE COLLECTION ↗
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {[col.coverImage, ...(col.images || [])]
                            .filter((img, idx, arr) => Boolean(img) && arr.indexOf(img) === idx)
                            .slice(0, 3)
                            .map((imgUrl, idx) => (
                              <div
                                key={`${col.id}-img-${idx}`}
                                onClick={() => handleSelectCategoryFromNav(col.departmentLink)}
                                className={`aspect-[4/5] overflow-hidden cursor-pointer border ${
                                  isDarkTheme ? 'border-white/15 bg-[#141414]' : 'border-black/15 bg-[#DCDCD9]'
                                } group`}
                              >
                                <LuxuryImage
                                  src={imgUrl}
                                  alt={`${col.name} ${idx + 1}`}
                                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                />
                              </div>
                            ))}
                        </div>
                      </div>
                    </section>
                  );
                })}

                {/* =========================================================== */}
                {/* 4. CREW TESTIMONIALS                                        */}
                {/* =========================================================== */}
                <CrewTestimonialsSection
                  brand={brand}
                  products={products}
                  onOpenProduct={handleOpenProduct}
                />

                {/* =========================================================== */}
                {/* 5. DYNAMIC LOOKBOOK ("IN THE WILD.")                        */}
                {/* =========================================================== */}
                <section
                  id="codfit-lookbook-section"
                  className="bg-[#F5F5F3] text-[#0B0B0B] border-b border-black/15 py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12 overflow-hidden"
                >
                  <div className="max-w-[1380px] mx-auto space-y-8 sm:space-y-12">
                    <div className="text-center space-y-2.5 sm:space-y-3">
                      <div
                        data-gsap-subtitle
                        className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                      >
                        AS WORN BY THE CREW
                      </div>
                      <h2
                        className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-[0.94]"
                        style={{ fontSize: 'clamp(2.25rem, 6.2vw, 5.25rem)' }}
                      >
                        <SplitWords text="IN THE WILD." mode="scroll" />
                      </h2>
                      <p
                        data-gsap-paragraph
                        className="text-[13px] sm:text-[15px] text-[#0B0B0B]/80 pt-1"
                      >
                        Tag <strong className="font-semibold">#CODFITINMOTION</strong> or{' '}
                        <strong className="font-semibold">{brand.handle}</strong> to be featured.
                      </p>
                    </div>

                    {lookbookEntries.length > 0 && (
                      <div className="relative">
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-16 sm:h-20 bg-gradient-to-b from-[#F5F5F3] via-[#F5F5F3]/60 to-transparent z-20" />

                        <div
                          data-gsap-grid
                          className={`grid gap-3 sm:gap-4 ${
                            lookbookEntries.length <= 2
                              ? 'grid-cols-1 sm:grid-cols-2'
                              : lookbookEntries.length === 3
                              ? 'grid-cols-2 sm:grid-cols-3'
                              : lookbookEntries.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                          }`}
                        >
                          {lookbookEntries.map((entry, colIdx) => {
                            const mainImg = entry.images[0] || '';
                            const topImg = entry.images[1];
                            const bottomImg = entry.images[2];
                            const linkedProduct = entry.linkedProductId
                              ? products.find((p) => p.id === entry.linkedProductId)
                              : undefined;
                            const topHeights = [
                              'h-24 sm:h-28',
                              'h-16 sm:h-20',
                              'h-24',
                              'h-20',
                              'h-24',
                            ];

                            return (
                              <div
                                key={entry.id}
                                data-gsap-card
                                className={`flex flex-col gap-3 sm:gap-3.5 ${
                                  lookbookEntries.length >= 5 && colIdx >= 3
                                    ? 'hidden lg:flex'
                                    : lookbookEntries.length >= 5 && colIdx === 2
                                    ? 'hidden sm:flex'
                                    : ''
                                }`}
                              >
                                {topImg && (
                                  <div
                                    className={`${
                                      topHeights[colIdx % topHeights.length]
                                    } w-full bg-[#DCDCD9] overflow-hidden opacity-85`}
                                  >
                                    <LuxuryImage
                                      src={topImg}
                                      alt={`${entry.title} Preview`}
                                      className={`w-full h-full object-cover object-top ${
                                        isTrueColorAsset(topImg) ? '' : 'grayscale contrast-100'
                                      }`}
                                    />
                                  </div>
                                )}

                                {mainImg && (
                                  <div
                                    data-cursor="product"
                                    onClick={() => {
                                      if (linkedProduct) handleOpenProduct(linkedProduct);
                                      else handleSelectCategoryFromNav('All');
                                    }}
                                    className="relative aspect-[3/3.9] w-full bg-[#181818] overflow-hidden cursor-pointer group"
                                  >
                                    <LuxuryImage
                                      src={mainImg}
                                      alt={entry.title}
                                      className={`w-full h-full object-cover object-top ${
                                        isTrueColorAsset(mainImg) ? '' : 'grayscale contrast-125'
                                      } group-hover:scale-105 transition-transform duration-700`}
                                    />
                                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between text-white">
                                      <span className="font-mono-tabular text-[9px] sm:text-[10px] tracking-[0.14em] uppercase truncate pr-2">
                                        {linkedProduct ? linkedProduct.name : entry.title}
                                      </span>
                                      {linkedProduct && (
                                        <span className="font-mono-tabular text-[9px] sm:text-[10px] font-bold shrink-0">
                                          ₹
                                          {(
                                            linkedProduct.discountPriceINR ??
                                            linkedProduct.priceINR
                                          ).toLocaleString('en-IN')}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {bottomImg && (
                                  <div className="h-24 sm:h-28 w-full bg-[#DCDCD9] overflow-hidden opacity-85">
                                    <LuxuryImage
                                      src={bottomImg}
                                      alt={`${entry.title} Archive`}
                                      className={`w-full h-full object-cover object-top ${
                                        isTrueColorAsset(bottomImg) ? '' : 'grayscale contrast-100'
                                      }`}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-16 sm:h-20 bg-gradient-to-t from-[#F5F5F3] via-[#F5F5F3]/70 to-transparent z-20" />
                      </div>
                    )}

                    <div className="pt-2 sm:pt-4 flex flex-wrap items-center justify-center gap-4">
                      <a
                        href={brand.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto flex sm:inline-flex items-center justify-between gap-8 px-6 sm:px-7 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors"
                      >
                        <span>FOLLOW {brand.handle}</span>
                        <span>↗</span>
                      </a>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* =============================================================== */}
            {/* SUBPAGE: FULL CATALOGUE & CATEGORY ARCHIVE VIEW                 */}
            {/* =============================================================== */}
            {activeView === 'catalog' && (
              <div className="bg-[#ECECE9] text-[#0B0B0B] min-h-screen pt-20 sm:pt-24 pb-16 sm:pb-20 px-5 sm:px-6 lg:px-12">
                <div className="max-w-[1440px] mx-auto space-y-8 sm:space-y-10">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-black/15 pb-6 sm:pb-8">
                    <div className="space-y-2">
                      <div className="font-mono-tabular text-[10px] sm:text-xs tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                        THE TRANSIT SERIES · {brand.name} ({brand.handle}) ARCHIVE &amp; CATALOGUE
                      </div>
                      <h1
                        className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.03em] leading-[0.94]"
                        style={{ fontSize: 'clamp(2.1rem, 5.5vw, 3.75rem)' }}
                      >
                        {filterDepartment === 'All' ? 'COMPLETE COLLECTION' : filterDepartment}
                        {filterCategory !== 'All' ? ` — ${filterCategory}` : ''}
                      </h1>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 sm:gap-4 w-full lg:w-auto">
                      <button
                        type="button"
                        onClick={() => navigateToView('home', 'HOME · DROP 01')}
                        className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-black/25 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#0B0B0B] hover:border-[#0B0B0B] transition-colors flex sm:inline-flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <span>← Back to Editorial Home</span>
                      </button>
                      <div className="text-[11px] sm:text-xs font-mono-tabular text-[#0B0B0B]/70">
                        Showing {filteredProducts.length} of {products.length} {brand.name} Drops
                      </div>
                    </div>
                  </div>

                  {/* Filter & Sorting Control Bar */}
                  <div className="p-4 sm:p-5 bg-[#F5F5F3] border border-black/15 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center gap-2">
                        <span className="block sm:inline text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#0B0B0B]/65 mr-1">
                          Division:
                        </span>
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                          {(['All', 'Clothing', 'Sunglasses', 'Accessories'] as const).map(
                            (dept) => (
                              <button
                                key={dept}
                                type="button"
                                onClick={() => {
                                  setFilterDepartment(dept);
                                  setFilterCategory('All');
                                }}
                                className={`px-3.5 py-2 sm:py-1.5 font-mono-tabular text-[11px] sm:text-xs tracking-[0.15em] uppercase transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer ${
                                  filterDepartment === dept
                                    ? 'bg-[#0B0B0B] text-white font-semibold'
                                    : 'bg-white border border-black/15 text-[#0B0B0B]/75 hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                                }`}
                              >
                                {dept}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 lg:pt-0 border-t border-black/10 lg:border-0">
                        <div className="flex items-center justify-between sm:justify-start gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0B0B0B]/65" />
                            <span className="text-[#0B0B0B]/75 whitespace-nowrap">
                              Max Price:{' '}
                              <strong className="font-mono-tabular text-[#0B0B0B]">
                                ₹{maxPriceFilter.toLocaleString('en-IN')}
                              </strong>
                            </span>
                          </div>
                          <input
                            type="range"
                            min={2000}
                            max={25000}
                            step={500}
                            value={maxPriceFilter}
                            onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                            className="w-32 sm:w-28 accent-[#0B0B0B] cursor-pointer"
                          />
                        </div>

                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                          className="w-full sm:w-auto bg-white border border-black/20 px-3 py-2 sm:py-1.5 font-mono-tabular text-[11px] sm:text-xs text-[#0B0B0B] uppercase tracking-wider cursor-pointer"
                        >
                          <option value="featured">Sort: Featured Curations</option>
                          <option value="newest">Sort: New Arrivals First</option>
                          <option value="price-asc">Sort: Price (Low to High)</option>
                          <option value="price-desc">Sort: Price (High to Low)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center gap-2 pt-3 border-t border-black/10">
                      <span className="block sm:inline text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#0B0B0B]/65 mr-1">
                        Category:
                      </span>
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                        {availableCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setFilterCategory(cat)}
                            className={`px-3 py-2 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.14em] uppercase border transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer ${
                              filterCategory === cat
                                ? 'border-[#0B0B0B] text-white bg-[#0B0B0B] font-semibold'
                                : 'border-black/15 bg-white text-[#0B0B0B]/75 hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="p-16 bg-[#F5F5F3] border border-black/15 text-center space-y-4">
                      <p className="font-serif-luxury text-3xl text-[#0B0B0B]">
                        No Creations Match Your Current Filter Criteria
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilterDepartment('All');
                          setFilterCategory('All');
                          setFilterCollection('All');
                          setSearchQuery('');
                          setMaxPriceFilter(25000);
                        }}
                        className="px-6 py-2.5 bg-[#0B0B0B] text-white font-mono-tabular text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div
                      data-gsap-grid
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                      {filteredProducts.map((item) => {
                        const isWishlisted = wishlistIds.includes(item.id);
                        const effectivePrice = item.discountPriceINR ?? item.priceINR;

                        return (
                          <div
                            key={item.id}
                            data-gsap-card
                            className="group bg-[#F5F5F3] border border-black/15 hover:border-[#0B0B0B] transition-colors flex flex-col justify-between"
                          >
                            <div>
                              <div
                                data-cursor="product"
                                className="relative aspect-[4/5] bg-[#DCDCD9] overflow-hidden"
                              >
                                <div
                                  onClick={() => handleOpenProduct(item)}
                                  className="w-full h-full cursor-pointer"
                                >
                                  <LuxuryImage
                                    src={item.primaryImage}
                                    alt={item.name}
                                    className={`w-full h-full object-cover ${
                                      item.department === 'Clothing'
                                        ? 'object-top'
                                        : 'object-center'
                                    } ${
                                      isTrueColorAsset(item.primaryImage)
                                        ? ''
                                        : 'grayscale contrast-125'
                                    } group-hover:scale-105 transition-transform duration-500`}
                                  />
                                </div>

                                <motion.button
                                  type="button"
                                  whileHover={{ scale: 1.12 }}
                                  whileTap={{ scale: 0.9 }}
                                  aria-label={`Save ${item.name} to wishlist`}
                                  onClick={() => handleToggleWishlist(item.id)}
                                  className={`absolute top-3 right-3 p-2 border transition-colors cursor-pointer ${
                                    isWishlisted
                                      ? 'bg-[#0B0B0B] text-white border-[#0B0B0B]'
                                      : 'bg-white/90 text-[#0B0B0B] border-black/20 hover:bg-[#0B0B0B] hover:text-white'
                                  }`}
                                >
                                  <Heart
                                    className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`}
                                  />
                                </motion.button>
                              </div>

                              <div className="p-4 space-y-2">
                                <div className="font-mono-tabular text-[10px] tracking-[0.14em] uppercase text-[#0B0B0B]/60">
                                  {item.category}
                                </div>

                                <h3
                                  onClick={() => handleOpenProduct(item)}
                                  className="text-sm font-semibold text-[#0B0B0B] hover-underline-anim cursor-pointer line-clamp-1"
                                >
                                  {formatProductCardTitle(item.name)}
                                </h3>

                                {item.colors.length > 0 && (
                                  <div className="flex items-center gap-1.5 pt-0.5">
                                    {item.colors.slice(0, 3).map((c) => (
                                      <span
                                        key={c.name}
                                        title={c.name}
                                        className="w-3 h-3 rounded-full border border-black/30 inline-block shrink-0"
                                        style={{ backgroundColor: c.hex }}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="px-4 pb-4 pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono-tabular text-sm font-semibold text-[#0B0B0B]">
                                  ₹{effectivePrice.toLocaleString('en-IN')}
                                </span>
                                {item.discountPriceINR && (
                                  <span className="font-mono-tabular text-[11px] text-[#0B0B0B]/50 line-through">
                                    ₹{item.priceINR.toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAddToCart(
                                    item.id,
                                    item.sizes[1] || item.sizes[0] || 'Standard',
                                    item.colors[0]?.name || 'Standard',
                                    1
                                  )
                                }
                                className="px-3 py-1.5 bg-[#0B0B0B] text-white font-mono-tabular text-[10px] font-bold tracking-[0.14em] uppercase hover:bg-black/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Add +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* CLIENT ACCOUNT VIEW                                             */}
            {/* =============================================================== */}
            {activeView === 'account' && (
              <CustomerAccountView
                customer={customerProfile}
                onUpdateCustomer={(updated) => {
                  setCustomerProfile(updated);
                  showToast('Client Dossier Updated');
                }}
                orders={orders}
                onRequestOrderAction={async (orderId, status, reason) => {
                  setOrders((prev) =>
                    prev.map((o) => (o.id === orderId ? { ...o, status, returnReason: reason } : o))
                  );
                  showToast(`${status} registered with Concierge`);
                }}
                wishlistIds={wishlistIds}
                products={products}
                onSelectProduct={handleOpenProduct}
                onRemoveWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ===================================================================== */}
      {/* FOOTER (Admin Login Hidden from Public Navigation)                    */}
      {/* ===================================================================== */}
      <footer className="bg-[#0B0B0B] text-white border-t border-white/15 pt-14 pb-8 sm:pt-20 sm:pb-10 px-5 sm:px-6 lg:px-14">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-end pb-12 sm:pb-16 border-b border-white/10">
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <div
                data-gsap-subtitle
                className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]"
              >
                JOIN THE CREW · {brand.handle}
              </div>
              <h3
                className="font-display-cutline text-white uppercase leading-[0.94] tracking-[-0.035em]"
                style={{ fontSize: 'clamp(2.15rem, 5.5vw, 4.75rem)' }}
              >
                <SplitWords text="EARLY ACCESS" mode="scroll" />
                <br />
                <SplitWords text="TO EVERY DROP." mode="scroll" />
              </h3>
            </div>

            <div data-gsap-fade-up className="lg:col-span-5 space-y-3.5 sm:space-y-4">
              <p className="text-[13px] sm:text-sm text-[#E8E8E8] leading-relaxed max-w-md">
                New drops, restocks and field notes from {brand.handle}. Members get first access, 24 hours before everyone else.
              </p>

              <form
                onSubmit={handleNewsletterSubmit}
                className="flex w-full max-w-md border border-white/25 bg-[#121212]"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  className="flex-1 min-w-0 bg-transparent px-3.5 sm:px-4 py-3.5 font-mono-tabular text-[11px] tracking-[0.14em] text-white placeholder-[#BDBDBD]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 sm:px-6 py-3.5 bg-white text-[#0B0B0B] font-mono-tabular text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  SUBSCRIBE
                </button>
              </form>

              <div className="text-[11px] text-[#BDBDBD]/70">
                {newsletterStatus || 'No spam. Unsubscribe anytime.'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-10 sm:py-14">
            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                SHOP
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('Clothing', 'Shirts')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Shirts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('Clothing', 'T-Shirts')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    T-Shirts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Sunglasses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('Accessories')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Chains &amp; Pendants
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('All')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    All products
                  </button>
                </li>
              </ul>
            </div>

            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                HELP
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToView('account', 'CLIENT ACCOUNT')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Shipping
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToView('account', 'CLIENT ACCOUNT')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => products[0] && handleOpenProduct(products[0])}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Size guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setConciergeModalOpen(true)}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                ABOUT
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <a
                    href="#brand-story-section"
                    onClick={(e) => {
                      if (activeView !== 'home') {
                        e.preventDefault();
                        navigateToView('home', 'BRAND STORY');
                        setTimeout(() => {
                          document
                            .getElementById('brand-story-section')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }, 360);
                      }
                    }}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Our story
                  </a>
                </li>
                <li>
                  <a
                    href="#codfit-lookbook-section"
                    onClick={(e) => {
                      if (activeView !== 'home') {
                        e.preventDefault();
                        navigateToView('home', 'FIELD NOTES');
                        setTimeout(() => {
                          document
                            .getElementById('codfit-lookbook-section')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }, 360);
                      }
                    }}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Field notes
                  </a>
                </li>
              </ul>
            </div>

            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                FOLLOW
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <a
                    href={brand.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Instagram ({brand.handle})
                  </a>
                </li>
                <li>
                  <a
                    href="#codfit-lookbook-section"
                    onClick={(e) => {
                      if (activeView !== 'home') {
                        e.preventDefault();
                        navigateToView('home', 'LOOKBOOK');
                        setTimeout(() => {
                          document
                            .getElementById('codfit-lookbook-section')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }, 360);
                      }
                    }}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Lookbook
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setConciergeModalOpen(true)}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    WhatsApp
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Newsletter
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 pb-8 overflow-hidden select-none">
            <div
              data-footer-wordmark
              className="font-display-cutline text-white uppercase leading-[0.82] tracking-[-0.045em] text-center w-full will-change-transform"
              style={{ fontSize: 'clamp(4.2rem, 19.5vw, 19.5rem)' }}
            >
              {brand.name}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#BDBDBD]/80">
            <div className="flex items-center gap-2.5">
              {brand.logoPath && (
                <img
                  src={brand.logoPath}
                  alt={brand.name}
                  className="w-5 h-5 rounded-full object-cover border border-white/25"
                />
              )}
              <span>
                © 2026 {brand.name} ({brand.handle})
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setConciergeModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                PRIVACY
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setConciergeModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                TERMS
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setConciergeModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                COOKIES
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group/top inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <span>BACK TO TOP</span>
              <span className="inline-block group-hover/top:-translate-y-1 transition-transform duration-300">
                ↑
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        allProducts={products}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onSelectProduct={handleOpenProduct}
        onAddReview={handleAddReview}
      />

      {/* Shopping Bag & Checkout Drawer */}
      <CartCheckoutModal
        isOpen={cartModalOpen}
        onClose={() => setCartModalOpen(false)}
        cart={cart}
        products={products}
        coupons={coupons}
        onUpdateCartItem={handleUpdateCartItem}
        onRemoveCartItem={handleRemoveCartItem}
        onClearCart={() => setCart((prev) => prev.filter((item) => item.savedForLater))}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* WhatsApp & CODFIT Support Modal */}
      {conciergeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0B0B0B] border border-white/25 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[11px] tracking-[0.22em] uppercase text-[#BDBDBD]">
                  {brand.name} ({brand.handle}) SUPPORT
                </div>
                <h3 className="font-display-cutline text-xl text-white uppercase tracking-[-0.02em] mt-1">
                  Direct WhatsApp Support
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConciergeModalOpen(false)}
                className="p-1.5 text-[#BDBDBD] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#E8E8E8] leading-relaxed">
              Message the {brand.name} team directly for sizing questions, order assistance, or restock updates on shirts, graphic tees, eyewear, and 316L steel chains.
            </p>
            <textarea
              rows={3}
              value={conciergeNote}
              onChange={(e) => setConciergeNote(e.target.value)}
              placeholder="Enter your sizing question or order inquiry..."
              className="w-full bg-[#181818] border border-white/20 p-3 text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConciergeModalOpen(false);
                  setConciergeNote('');
                  showToast('Message Sent to CODFIT Support');
                }}
                className="px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-5 py-3 bg-white text-[#050505] text-xs font-semibold tracking-[0.16em] uppercase shadow-2xl"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
