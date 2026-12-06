/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Heart,
  User,
  SlidersHorizontal,
  ArrowRight,
  ArrowUpRight,
  Box,
  ShoppingBag,
  MessageSquare,
  Check,
  X,
  Shield,
} from 'lucide-react';
import {
  Product,
  CartItem,
  Coupon,
  Order,
  CustomerProfile,
  PromotionalBanner,
  MainDepartment,
} from './types.ts';
import {
  INITIAL_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_BANNERS,
  INITIAL_INSTAGRAM_POSTS,
  InstagramLookbookPost,
  CODFIT_BRAND,
  CODFIT_SUNGLASSES_IMAGES,
  CODFIT_ACCESSORIES_IMAGES,
  CODFIT_SHIRTS_TEES_IMAGES,
} from './data/catalog.ts';
import { CinematicIntro } from './components/CinematicIntro.tsx';
import { CustomCursor } from './components/CustomCursor.tsx';
import { LuxuryImage } from './components/LuxuryImage.tsx';
import { NavbarMegaMenu, ActiveView } from './components/NavbarMegaMenu.tsx';
import { ThreeLuxuryStudio, StudioModelMode } from './components/ThreeLuxuryStudio.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { CartCheckoutModal } from './components/CartCheckoutModal.tsx';
import { CustomerAccountView } from './components/CustomerAccountView.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import {
  ScrollProgressBar,
  PageTransitionOverlay,
  SplitWords,
  MagneticButton,
} from './components/MotionPrimitives.tsx';
import { useCodfitAnimations } from './hooks/useCodfitAnimations.ts';

export default function App() {
  const appRootRef = useRef<HTMLDivElement>(null);
  const [introFinished, setIntroFinished] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [routeTransitioning, setRouteTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState('CODFIT');

  // Store state synchronized with Express API
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [customers, setCustomers] = useState<CustomerProfile[]>(INITIAL_CUSTOMERS);
  const [banners, setBanners] = useState<PromotionalBanner[]>(INITIAL_BANNERS);
  const [instagramPosts, setInstagramPosts] =
    useState<InstagramLookbookPost[]>(INITIAL_INSTAGRAM_POSTS);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<
    { email: string; subscribedAt: string }[]
  >([
    { email: 'ajmalma578@gmail.com', subscribedAt: '2026-10-12' },
    { email: 'aarav.mehta@codfit.in', subscribedAt: '2026-11-04' },
  ]);

  // Client interactive state
  const [cart, setCart] = useState<CartItem[]>([
    {
      productId: 'cf-sg-001',
      size: '48□23-142 mm (Standard)',
      color: 'Jet Black / Polarized Obsidian',
      quantity: 1,
    },
  ]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['cf-cl-001', 'cf-ac-001']);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(['cf-cl-001', 'cf-sg-001']);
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
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);

  // Shop Drop 01 Menswear Ambience filter & focal hover state
  const [shopDropTab, setShopDropTab] = useState<
    'ALL' | 'SHIRTS' | 'GRAPHIC_TEES' | 'SUNGLASSES' | 'ACCESSORIES'
  >('SHIRTS');
  const [hoveredDropIdx, setHoveredDropIdx] = useState<number | null>(1);
  const [shirtsTeesTab, setShirtsTeesTab] = useState<'ALL' | 'SHIRTS' | 'TEES'>('ALL');
  const [eyewearTab, setEyewearTab] = useState<'ALL' | 'POLARIZED' | 'CRYSTAL' | 'SPORT'>('ALL');
  const [accessoryTab, setAccessoryTab] = useState<
    'ALL' | 'WATCHES_JEWELLERY' | 'BAGS_LEATHER' | 'FRAGRANCE_CAPS'
  >('ALL');

  // Piece of the Season ("STAR-DUST PLAID SHIRT") interactive configurator state
  const [pieceColor, setPieceColor] = useState<'NAVY' | 'ESPRESSO' | 'OCHRE'>('NAVY');
  const [pieceSize, setPieceSize] = useState<'XS' | 'S' | 'M' | 'L' | 'XL'>('M');

  // "IN ROTATION." 5-card tiered lookbook active index state
  const [rotationIdx, setRotationIdx] = useState<number>(2);

  // Newsletter footer state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  // Bootstrap from Express API
  useEffect(() => {
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          if (data.products?.length) setProducts(data.products);
          if (data.coupons?.length) setCoupons(data.coupons);
          if (data.orders?.length) setOrders(data.orders);
          if (data.customers?.length) setCustomers(data.customers);
          if (data.banners?.length) setBanners(data.banners);
          if (data.instagramPosts?.length) setInstagramPosts(data.instagramPosts);
          if (data.newsletterSubscribers?.length)
            setNewsletterSubscribers(data.newsletterSubscribers);
        }
      })
      .catch(() => {
        // Fallback to initial catalog already in state
      });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 4));
  };

  const handleToggleWishlist = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(`Removed ${prod?.name || 'Piece'} from Private Wishlist`);
        return prev.filter((id) => id !== productId);
      } else {
        showToast(`Saved ${prod?.name || 'Piece'} to Private Wishlist`);
        return [...prev, productId];
      }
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
    if (view === activeView && !beforeSwitch) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const viewLabels: Record<ActiveView, string> = {
      home: 'HOME · DROP 01',
      catalog: 'CATALOGUE ARCHIVE',
      story: 'FIELD NOTES',
      studio3d: '3D STUDIO',
      account: 'CLIENT ACCOUNT',
      admin: 'ATELIER ADMIN',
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

  // Filtered & sorted catalog products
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
        if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [
    products,
    filterDepartment,
    filterCategory,
    filterCollection,
    maxPriceFilter,
    searchQuery,
    sortBy,
  ]);

  const availableCategories = useMemo(() => {
    const relevant =
      filterDepartment === 'All'
        ? products
        : products.filter((p) => p.department === filterDepartment);
    return ['All', ...Array.from(new Set(relevant.map((p) => p.category)))];
  }, [products, filterDepartment]);

  const activeCartCount = cart
    .filter((i) => !i.savedForLater)
    .reduce((sum, i) => sum + i.quantity, 0);

  // API mutation handlers
  const handlePlaceOrder = async (payload: Parameters<typeof CartCheckoutModal>[0]['onPlaceOrder'] extends (p: infer P) => any ? P : never): Promise<Order> => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created: Order = await res.json();
        setOrders((prev) => [created, ...prev]);
        // Refresh product stock
        const prodRes = await fetch('/api/products');
        if (prodRes.ok) setProducts(await prodRes.json());
        return created;
      }
    } catch {
      // Fallback local order creation
    }
    const fallbackOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `MV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
      status: 'Confirmed',
      trackingNumber: `BLUEDART-LUX-${Math.floor(1000000 + Math.random() * 8999999)}`,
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
        showToast('Client Impression Published');
        return;
      }
    } catch {
      // fallback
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
      // local fallback
    }
    setNewsletterSubscribers((prev) => [
      { email: newsletterEmail, subscribedAt: new Date().toISOString().split('T')[0] },
      ...prev,
    ]);
    setNewsletterEmail('');
    setNewsletterStatus('Welcome to the Maison Vance Private Dispatch.');
  };

  const activeBanner = banners.find((b) => b.active);

  useCodfitAnimations({
    rootRef: appRootRef,
    activeView,
    introFinished,
    layoutKey: `${shopDropTab}-${shirtsTeesTab}-${eyewearTab}-${accessoryTab}-${filterDepartment}-${filterCategory}`,
  });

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

      {/* 3. Scroll-Triggered Floating Glassmorphism Navbar (Hidden at top, reveals past ~100px scroll) */}
      <NavbarMegaMenu
        activeView={activeView}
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
                  placeholder="Search @codfit._ outerwear, midlayers, cargo trousers, polarized eyewear..."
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
      {/* MAIN VIEW ROUTER WITH SMOOTH PAGE TRANSITION                          */}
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
            {/* =============================================================== */}
            {/* 4. CODFIT HERO SECTION — FULL-VIEWPORT EDITORIAL KEY VISUAL     */}
            {/*    Zero navbar space reserved at top; full viewport presence    */}
            {/* =============================================================== */}
            <section
              id="hero-section"
              className="relative w-full min-h-[68dvh] sm:min-h-[78dvh] md:min-h-[100dvh] bg-[#F4F4F4] text-[#0B0B0B] overflow-hidden flex flex-col justify-between md:justify-end items-center select-none"
            >
              {/* Mobile & Tablet Top Editorial Masthead — Fills Upper Studio Space Like a Fashion Lookbook Cover */}
              <div className="w-full md:hidden px-6 pt-8 pb-3 flex flex-col gap-5 z-10">
                <div className="flex items-start justify-between border-b border-[#0B0B0B]/15 pb-3.5">
                  <div className="space-y-0.5">
                    <div className="font-mono-tabular text-[11px] font-bold tracking-[0.26em] uppercase text-[#0B0B0B]">
                      CODFIT® ATELIER
                    </div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.2em] uppercase text-[#0B0B0B]/60">
                      TRANSIT SERIES · DROP 01
                    </div>
                  </div>
                  <div className="text-right space-y-0.5">
                    <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.22em] uppercase text-[#0B0B0B]">
                      FW / 2026
                    </div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.18em] uppercase text-[#0B0B0B]/60">
                      {CODFIT_BRAND.handle}
                    </div>
                  </div>
                </div>

                {/* Editorial Sub-Index Bar */}
                <div className="flex items-center justify-between font-mono-tabular text-[9px] tracking-[0.2em] uppercase text-[#0B0B0B]/70">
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

              <div
                data-hero-depth="1"
                className="relative mx-auto will-change-transform flex items-end w-full md:w-[min(100%,calc(100dvh*1.5),1536px)] aspect-[3/2]"
              >
                <div
                  data-hero-visual
                  className="relative w-full h-full will-change-transform"
                >
                  <img
                    src="/assets/aistudio/image_d4d493e7.png"
                    alt="CODFIT Contemporary Menswear — FW/2026 New Collection"
                    className="w-full h-full object-contain object-bottom block"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
                      maskImage:
                        'linear-gradient(to right, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
                    }}
                  />

                  {/* Studio masks cleanly hiding baked-in duplicate corner nav labels */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[4.5%] top-[2.5%] w-[15%] h-[6.8%] bg-[#F5F5F5]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[68.8%] top-[2.5%] w-[28%] h-[6.8%] bg-[#F4F4F4]"
                  />

                  {/* Interactive Center Model Hotspot -> Drop 01 */}
                  <button
                    type="button"
                    data-cursor="product"
                    aria-label="Explore CODFIT FW/2026 Contemporary Menswear Drop"
                    onClick={() => {
                      const el = document.getElementById('shirts-tees-drop-section');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        handleSelectCategoryFromNav('All');
                      }
                    }}
                    className="absolute inset-x-[26%] top-[10%] bottom-[12%] cursor-pointer bg-transparent focus:outline-none"
                  />

                  {/* Interactive Bottom-Left Hotspot ("CONTEMPORARY MENSWEAR") */}
                  <button
                    type="button"
                    aria-label="Shop Contemporary Menswear Drop 01"
                    onClick={() => {
                      const el = document.getElementById('shirts-tees-drop-section');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        handleSelectCategoryFromNav('Clothing');
                      }
                    }}
                    className="absolute left-[4.5%] bottom-[6%] w-[22%] h-[18%] cursor-pointer bg-transparent focus:outline-none"
                  />

                  {/* Interactive Bottom-Right Hotspot ("FW/2026 NEW COLLECTION") */}
                  <button
                    type="button"
                    aria-label="View FW/2026 New Collection"
                    onClick={() => handleSelectCategoryFromNav('All', undefined, 'New Arrivals')}
                    className="absolute right-[4.5%] bottom-[6%] w-[24%] h-[18%] cursor-pointer bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Seamless Bottom-Edge Merge Into #0B0B0B Brand Story Section */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-transparent to-[#0B0B0B] z-10"
              />

              {/* Subtle Infinite Animated Scroll Indicator */}
              <div
                data-hero-scroll
                data-hero-depth="2"
                className="hidden sm:flex flex-col items-center gap-1 text-white/75 pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 will-change-transform"
              >
                <span className="font-mono-tabular text-[9px] tracking-[0.26em] uppercase">
                  SCROLL
                </span>
                <div className="w-[1px] h-4 bg-white/30 relative overflow-hidden">
                  <div
                    data-hero-scroll-bar
                    className="w-full h-2 bg-white"
                  />
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 2. BRAND STORY SECTION: "STYLE IS MORE THAN WHAT YOU WEAR."     */}
            {/*    Line-by-line text mask reveal + scrubbed image parallax      */}
            {/* =============================================================== */}
            <section
              id="brand-story-section"
              className="relative -mt-px bg-[#0B0B0B] text-white border-b border-white/15 pt-20 pb-24 px-6 lg:px-14 overflow-hidden"
            >
              <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                {/* Left Column: Brand Manifesto Headline, Progressive Story & CTA */}
                <div data-gsap-fade-left className="lg:col-span-5 space-y-6">
                  <div
                    data-gsap-subtitle
                    className="font-mono-tabular text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]"
                  >
                    BRAND STORY · FIELD NOTES · {CODFIT_BRAND.handle}
                  </div>
                  <h2
                    className="font-display-cutline text-white uppercase leading-[0.94] tracking-[-0.035em]"
                    style={{ fontSize: 'clamp(2.4rem, 4.9vw, 4.35rem)' }}
                  >
                    <SplitWords text="STYLE IS MORE" mode="scroll" />
                    <br />
                    <SplitWords text="THAN WHAT" mode="scroll" />
                    <br />
                    <SplitWords text="YOU WEAR." mode="scroll" />
                  </h2>
                  <p
                    data-gsap-paragraph
                    className="text-sm sm:text-[15px] text-[#E8E8E8] leading-relaxed max-w-md space-y-2"
                  >
                    <span data-gsap-line className="block">
                      Cut for long commutes, late nights and the miles in between.
                    </span>
                    <span data-gsap-line className="block">
                      We crafted the Transit Series to move effortlessly between precision tailoring, optical clarity and daily street culture.
                    </span>
                  </p>

                  {/* 3-Column Metadata Row: ROUTE | WEATHER | WORN */}
                  <div className="grid grid-cols-3 gap-4 pt-2 max-w-sm">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#BDBDBD]/70">
                        ROUTE
                      </div>
                      <div className="text-xs sm:text-sm text-white font-medium mt-1">
                        Harbour to hills
                      </div>
                    </div>
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#BDBDBD]/70">
                        WEATHER
                      </div>
                      <div className="text-xs sm:text-sm text-white font-medium mt-1">
                        Rain, then wind
                      </div>
                    </div>
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#BDBDBD]/70">
                        WORN
                      </div>
                      <div className="text-xs sm:text-sm text-white font-medium mt-1">
                        Heritage Check + RB0502S
                      </div>
                    </div>
                  </div>

                  <div className="pt-3">
                    <MagneticButton
                      type="button"
                      onClick={() =>
                        handleOpenProduct(
                          products.find((p) => p.id === 'cf-cl-008') ||
                            products.find((p) => p.category === 'Shirts') ||
                            products[0]
                        )
                      }
                      className="px-6 py-4 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase inline-flex items-center justify-between gap-8 hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                    >
                      <span className="group-hover/mag:translate-x-0.5 transition-transform">INSPECT LOOK</span>
                      <span className="group-hover/mag:translate-x-0.5 group-hover/mag:-translate-y-0.5 transition-transform">↗</span>
                    </MagneticButton>
                  </div>
                </div>

                {/* Right Column: CODFIT Streetwear Lookbook Photo + Overlapping Eyewear Inset */}
                <div className="lg:col-span-7 relative pb-8 lg:pb-6">
                  {/* Main Right Lookbook Photograph (True Color + Scrubbed Parallax) */}
                  <div
                    data-gsap-mask
                    data-cursor="product"
                    onClick={() =>
                      handleOpenProduct(
                        products.find((p) => p.id === 'cf-cl-009') ||
                          products.find((p) => p.category === 'T-Shirts') ||
                          products[0]
                      )
                    }
                    className="w-full lg:w-[82%] ml-auto aspect-[4/4.2] bg-[#181818] overflow-hidden cursor-pointer group"
                  >
                    <div data-gsap-mask-img data-gsap-parallax className="w-full h-full will-change-transform">
                      <LuxuryImage
                        src="/assets/aistudio/image_8c051f5c.png"
                        alt="CODFIT Streetwear Lookbook"
                        className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-700 will-change-transform"
                      />
                    </div>
                  </div>

                  {/* Overlapping Bottom-Left Real Eyewear Inset (True Color + Depth Scale) */}
                  <div
                    data-gsap-scale
                    data-cursor="product"
                    onClick={() =>
                      handleOpenProduct(
                        products.find((p) => p.id === 'cf-sg-001') || products[0]
                      )
                    }
                    className="w-[44%] sm:w-[36%] aspect-[4/3.6] bg-[#141414] border-4 border-[#0B0B0B] shadow-2xl absolute bottom-2 left-0 lg:left-6 overflow-hidden cursor-pointer group"
                  >
                    <LuxuryImage
                      src={CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized}
                      alt="CODFIT RB0502S Jet Black Polarized Sunglasses"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  {/* Location Caption Under Main Image */}
                  <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]/80 text-right mt-4">
                    LOOKBOOK — CODFIT STREET ARCHIVE &amp; RB0502S POLARIZED ({CODFIT_BRAND.handle})
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 5A. CODFIT SHIRTS & T-SHIRTS DROP — ALL 12 TRUE-COLOR APPAREL   */}
            {/* =============================================================== */}
            {(() => {
              const allShirtsTees = products.filter(
                (p) => p.category === 'Shirts' || p.category === 'T-Shirts'
              );
              const shirtsList = allShirtsTees.filter((p) => p.category === 'Shirts');
              const teesList = allShirtsTees.filter((p) => p.category === 'T-Shirts');

              const visibleShirtsTees =
                shirtsTeesTab === 'SHIRTS'
                  ? shirtsList
                  : shirtsTeesTab === 'TEES'
                  ? teesList
                  : allShirtsTees;

              const heroLookbookShirt =
                allShirtsTees.find((p) => p.id === 'cf-cl-008') || shirtsList[0];
              const featuredStarPlaid =
                allShirtsTees.find((p) => p.id === 'cf-cl-004') || allShirtsTees[0];

              if (!allShirtsTees.length) return null;

              return (
                <section
                  id="shirts-tees-drop-section"
                  className="bg-[#ECECE9] text-[#0B0B0B] border-b border-black/15 py-24 px-6 lg:px-12"
                >
                  <div className="max-w-[1380px] mx-auto space-y-12">
                    {/* Section Header */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-black/15 pb-8">
                      <div className="space-y-3">
                        <div
                          data-gsap-subtitle
                          className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                        >
                          CODFIT APPAREL ARCHIVE · {CODFIT_BRAND.handle}
                        </div>
                        <h2
                          className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-none"
                          style={{ fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}
                        >
                          <SplitWords text="SHIRTS & TEES DROP." mode="scroll" />
                        </h2>
                        <p
                          data-gsap-paragraph
                          className="text-sm sm:text-[15px] text-[#0B0B0B]/80 max-w-xl leading-relaxed"
                        >
                          Star-splatter woven button-down shirts and heavyweight boutique graphic long-sleeve tees in true garment color — from boxy washed jerseys to tailored heritage checks.
                        </p>
                      </div>

                      {/* Subpage Category Shortcut Buttons */}
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] tracking-[0.15em] uppercase">
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Clothing')}
                          className="px-4 py-2.5 border bg-[#0B0B0B] text-white border-[#0B0B0B] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/85"
                        >
                          All Shirts &amp; Tees ({allShirtsTees.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Clothing', 'Shirts')}
                          className="px-4 py-2.5 border bg-transparent text-[#0B0B0B]/80 border-black/20 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Plaid Shirts ({shirtsList.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Clothing', 'T-Shirts')}
                          className="px-4 py-2.5 border bg-transparent text-[#0B0B0B]/80 border-black/20 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Graphic Tees ({teesList.length}) ↗
                        </button>
                      </div>
                    </div>

                    {/* 2-Column Editorial Spotlight Split */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* Left 7 Cols: Minimalist Heritage Check Lookbook */}
                      {heroLookbookShirt && (
                        <div
                          data-gsap-mask
                          data-cursor="product"
                          onClick={() => handleOpenProduct(heroLookbookShirt)}
                          className="lg:col-span-7 relative min-h-[400px] lg:min-h-[480px] bg-[#DCDCD9] border border-black/15 overflow-hidden group cursor-pointer"
                        >
                          <div data-gsap-mask-img data-gsap-parallax className="w-full h-full will-change-transform">
                            <LuxuryImage
                              src={CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook}
                              alt={heroLookbookShirt.name}
                              className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-700 will-change-transform"
                            />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-7 sm:p-9 text-white">
                            <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]">
                              LOOKBOOK SPOTLIGHT · 230 GSM YARN-DYED FLANNEL
                            </div>
                            <div className="flex flex-wrap items-end justify-between gap-4 mt-2">
                              <div>
                                <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                  HERITAGE CHECK SHIRT
                                </h3>
                                <p className="text-xs sm:text-sm text-[#E8E8E8]/90 mt-1.5 max-w-md">
                                  Olive-charcoal woven check worn relaxed over wide indigo denim — clean tailored drape without bulk.
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono-tabular text-lg font-bold text-white">
                                  ₹{(heroLookbookShirt.discountPriceINR ?? heroLookbookShirt.priceINR).toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCart(
                                      heroLookbookShirt.id,
                                      heroLookbookShirt.sizes[1] || heroLookbookShirt.sizes[0] || 'M',
                                      heroLookbookShirt.colors[0]?.name || 'Olive / Charcoal Check',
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

                      {/* Right 5 Cols: Featured Star-Dust Navy Plaid Spec Card */}
                      {featuredStarPlaid && (
                        <div className="lg:col-span-5 bg-[#F5F5F3] border border-black/15 flex flex-col justify-between overflow-hidden">
                          <div
                            onClick={() => handleOpenProduct(featuredStarPlaid)}
                            className="relative aspect-[4/3.1] bg-[#DCDCD9] overflow-hidden cursor-pointer group"
                          >
                            <LuxuryImage
                              src={CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid}
                              alt={featuredStarPlaid.name}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute bottom-3 left-3 bg-[#0B0B0B]/85 px-3 py-1 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-white">
                              CF-26-SHR-01 · STAR PLAID
                            </div>
                          </div>

                          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                            <div className="space-y-2">
                              <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#0B0B0B]/60">
                                SIGNATURE WOVEN SHIRT · 220 GSM COTTON
                              </div>
                              <h3
                                onClick={() => handleOpenProduct(featuredStarPlaid)}
                                className="font-display-cutline text-xl sm:text-2xl text-[#0B0B0B] uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                              >
                                {featuredStarPlaid.name}
                              </h3>
                              <p className="text-xs text-[#0B0B0B]/75 leading-relaxed">
                                {featuredStarPlaid.subtitle}
                              </p>
                            </div>

                            <div className="grid grid-cols-3 gap-3 py-3 border-y border-black/10 font-mono-tabular text-[10px] uppercase">
                              <div>
                                <div className="text-[#0B0B0B]/55">FABRIC</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">220 GSM</div>
                              </div>
                              <div>
                                <div className="text-[#0B0B0B]/55">CUT</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">RELAXED</div>
                              </div>
                              <div>
                                <div className="text-[#0B0B0B]/55">SIZES</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">S – XL</div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono-tabular text-xl font-bold text-[#0B0B0B]">
                                  ₹{(featuredStarPlaid.discountPriceINR ?? featuredStarPlaid.priceINR).toLocaleString('en-IN')}
                                </span>
                                {featuredStarPlaid.discountPriceINR && (
                                  <span className="font-mono-tabular text-xs text-[#0B0B0B]/50 line-through">
                                    ₹{featuredStarPlaid.priceINR.toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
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
                                      featuredStarPlaid.sizes[1] || featuredStarPlaid.sizes[0] || 'M',
                                      featuredStarPlaid.colors[0]?.name || 'Midnight Navy / Ivory',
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

                    {/* Bottom Centered Subpage CTA Buttons */}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryFromNav('Clothing', 'Shirts')}
                        className="inline-flex items-center justify-between gap-6 px-7 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                      >
                        <span>VIEW ALL SHIRTS IN CATALOGUE</span>
                        <span>↗</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryFromNav('Clothing', 'T-Shirts')}
                        className="inline-flex items-center justify-between gap-6 px-7 py-4 bg-[#0B0B0B] text-white font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-black/85 transition-colors cursor-pointer"
                      >
                        <span>VIEW ALL T-SHIRTS IN CATALOGUE</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* =============================================================== */}
            {/* 5B. CODFIT SUNGLASSES & EYEWEAR DROP — FULL TRUE-COLOR LINEUP   */}
            {/*     Showcases all 10 authentic uploaded CODFIT eyewear photos   */}
            {/* =============================================================== */}
            {(() => {
              const allSunglasses = products.filter((p) => p.department === 'Sunglasses');
              const polarizedList = allSunglasses.filter(
                (p) => p.category === 'Polarized Sunglasses'
              );
              const crystalList = allSunglasses.filter((p) => p.category === 'Crystal Optical');
              const sportList = allSunglasses.filter((p) => p.category === 'Sport & Shield');

              const visibleEyewear =
                eyewearTab === 'POLARIZED'
                  ? polarizedList
                  : eyewearTab === 'CRYSTAL'
                  ? crystalList
                  : eyewearTab === 'SPORT'
                  ? sportList
                  : allSunglasses;

              const heroShieldProduct =
                allSunglasses.find((p) => p.id === 'cf-sg-005') || allSunglasses[0];
              const heroClassicProduct =
                allSunglasses.find((p) => p.id === 'cf-sg-001') || allSunglasses[0];

              if (!allSunglasses.length) return null;

              return (
                <section
                  id="sunglasses-drop-section"
                  className="bg-[#0B0B0B] text-white border-b border-white/15 py-24 px-6 lg:px-12"
                >
                  <div className="max-w-[1380px] mx-auto space-y-12">
                    {/* Section Header */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/15 pb-8">
                      <div className="space-y-3">
                        <div
                          data-gsap-subtitle
                          className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#BDBDBD]"
                        >
                          CODFIT EYEWEAR ARCHIVE · {CODFIT_BRAND.handle}
                        </div>
                        <h2
                          className="font-display-cutline text-white uppercase tracking-[-0.035em] leading-none"
                          style={{ fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}
                        >
                          <SplitWords text="SUNGLASSES DROP." mode="scroll" />
                        </h2>
                        <p
                          data-gsap-paragraph
                          className="text-sm sm:text-[15px] text-[#E8E8E8]/80 max-w-xl leading-relaxed"
                        >
                          Italian-cut RB0502S 48□23-142 acetate in polarized &amp; translucent crystal colorways alongside our flagship Y2K wraparound speed shields — captured in true finish.
                        </p>
                      </div>

                      {/* Subpage Category Shortcut Buttons */}
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] tracking-[0.15em] uppercase">
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                          className="px-4 py-2.5 border bg-white text-[#0B0B0B] border-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#E8E8E8]"
                        >
                          All Eyewear ({allSunglasses.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Sunglasses', 'Polarized Sunglasses')}
                          className="px-4 py-2.5 border bg-transparent text-[#BDBDBD] border-white/20 hover:border-white hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Polarized ({polarizedList.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Sunglasses', 'Crystal Optical')}
                          className="px-4 py-2.5 border bg-transparent text-[#BDBDBD] border-white/20 hover:border-white hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Crystal Frames ({crystalList.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Sunglasses', 'Sport & Shield')}
                          className="px-4 py-2.5 border bg-transparent text-[#BDBDBD] border-white/20 hover:border-white hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Sport Shields ({sportList.length}) ↗
                        </button>
                      </div>
                    </div>

                    {/* 2-Column Editorial Spotlight Split (Flagship Sport Shield Wall + RB0502S Classic Polarized) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* Left 7 Cols: Sport & Y2K Speed-Shield Wall Display */}
                      {heroShieldProduct && (
                        <div
                          data-gsap-mask
                          data-cursor="product"
                          onClick={() => handleOpenProduct(heroShieldProduct)}
                          className="lg:col-span-7 relative min-h-[380px] lg:min-h-[460px] bg-[#141414] border border-white/15 overflow-hidden group cursor-pointer"
                        >
                          <div data-gsap-mask-img data-gsap-parallax className="w-full h-full will-change-transform">
                            <LuxuryImage
                              src={CODFIT_SUNGLASSES_IMAGES.sportShieldWall}
                              alt={heroShieldProduct.name}
                              className="w-full h-full lg:h-full object-cover group-hover:scale-103 transition-transform duration-700 will-change-transform"
                            />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex flex-col justify-end p-7 sm:p-9">
                            <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]">
                              FLAGSHIP EYEWEAR WALL · 18 SPEED-SHIELD STYLES · UV400
                            </div>
                            <div className="flex flex-wrap items-end justify-between gap-4 mt-2">
                              <div>
                                <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                  VELOCITY Y2K SPORT SHIELDS
                                </h3>
                                <p className="text-xs sm:text-sm text-[#E8E8E8]/85 mt-1.5 max-w-md">
                                  Iridescent fire mirror, chrome arctic blue, volt yellow &amp; stealth black wraparound shields.
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono-tabular text-lg font-bold text-white">
                                  ₹{(heroShieldProduct.discountPriceINR ?? heroShieldProduct.priceINR).toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCart(
                                      heroShieldProduct.id,
                                      heroShieldProduct.sizes[0] || 'One Size',
                                      heroShieldProduct.colors[0]?.name || 'Iridescent Fire Mirror',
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

                      {/* Right 5 Cols: Featured RB0502S Polarized Classic Spec Card */}
                      {heroClassicProduct && (
                        <div className="lg:col-span-5 bg-[#121212] border border-white/15 flex flex-col justify-between overflow-hidden">
                          <div
                            onClick={() => handleOpenProduct(heroClassicProduct)}
                            className="relative aspect-[4/3] bg-[#181818] overflow-hidden cursor-pointer group"
                          >
                            <LuxuryImage
                              src={CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized}
                              alt={heroClassicProduct.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute bottom-3 left-3 bg-black/80 px-3 py-1 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-white">
                              RB0502S · 48□23-142
                            </div>
                          </div>

                          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                            <div className="space-y-2">
                              <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                                SIGNATURE POLARIZED · HAND-POLISHED ACETATE
                              </div>
                              <h3
                                onClick={() => handleOpenProduct(heroClassicProduct)}
                                className="font-display-cutline text-xl sm:text-2xl text-white uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                              >
                                {heroClassicProduct.name}
                              </h3>
                              <p className="text-xs text-[#BDBDBD] leading-relaxed">
                                {heroClassicProduct.subtitle}
                              </p>
                            </div>

                            <div className="grid grid-cols-3 gap-3 py-3 border-y border-white/10 font-mono-tabular text-[10px] uppercase">
                              <div>
                                <div className="text-[#BDBDBD]/70">SPEC</div>
                                <div className="text-white mt-0.5">48□23-142</div>
                              </div>
                              <div>
                                <div className="text-[#BDBDBD]/70">OPTICS</div>
                                <div className="text-white mt-0.5">UV400 POL</div>
                              </div>
                              <div>
                                <div className="text-[#BDBDBD]/70">COLORWAYS</div>
                                <div className="text-white mt-0.5">9 ACETATES</div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono-tabular text-xl font-bold text-white">
                                  ₹{(heroClassicProduct.discountPriceINR ?? heroClassicProduct.priceINR).toLocaleString('en-IN')}
                                </span>
                                {heroClassicProduct.discountPriceINR && (
                                  <span className="font-mono-tabular text-xs text-[#BDBDBD] line-through">
                                    ₹{heroClassicProduct.priceINR.toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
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
                                      heroClassicProduct.sizes[0] || '48□23-142 mm (Standard)',
                                      heroClassicProduct.colors[0]?.name || 'Jet Black / Polarized Obsidian',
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

                    {/* Bottom Centered Subpage CTA */}
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryFromNav('Sunglasses')}
                        className="inline-flex items-center justify-between gap-8 px-8 py-4 border border-white/40 text-white font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-white hover:text-[#0B0B0B] transition-colors cursor-pointer"
                      >
                        <span>VIEW ALL SUNGLASSES IN CATALOGUE</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* =============================================================== */}
            {/* 5C. CODFIT ACCESSORIES & OBJECTS DROP                           */}
            {/*     Horology, Bridle Leather, 925 Silver Hardware, Bags, Caps   */}
            {/* =============================================================== */}
            {(() => {
              const allAccessories = products
                .filter((p) => p.department === 'Accessories')
                .sort((a, b) => {
                  const aReal = a.primaryImage.includes('/assets/aistudio/') ? 0 : 1;
                  const bReal = b.primaryImage.includes('/assets/aistudio/') ? 0 : 1;
                  return aReal - bReal;
                });
              const watchesJewelleryList = allAccessories.filter(
                (p) => p.category === 'Jewellery' || p.category === 'Premium Watches'
              );
              const bagsLeatherList = allAccessories.filter(
                (p) =>
                  p.category === 'Bags' ||
                  p.category === 'Wallets' ||
                  p.category === 'Belts'
              );
              const fragranceCapsList = allAccessories.filter(
                (p) => p.category === 'Perfumes' || p.category === 'Caps'
              );

              const visibleAccessories =
                accessoryTab === 'WATCHES_JEWELLERY'
                  ? watchesJewelleryList
                  : accessoryTab === 'BAGS_LEATHER'
                  ? bagsLeatherList
                  : accessoryTab === 'FRAGRANCE_CAPS'
                  ? fragranceCapsList
                  : allAccessories;

              const heroPendantProduct =
                allAccessories.find((p) => p.id === 'cf-ac-006') || allAccessories[0];
              const featureStarProduct =
                allAccessories.find((p) => p.id === 'cf-ac-010') ||
                allAccessories[1] ||
                allAccessories[0];

              if (!allAccessories.length) return null;

              return (
                <section
                  id="accessories-drop-section"
                  className="bg-[#F5F5F3] text-[#0B0B0B] border-b border-black/15 py-24 px-6 lg:px-12"
                >
                  <div className="max-w-[1380px] mx-auto space-y-12">
                    {/* Header & Category Tabs */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-black/15 pb-8">
                      <div className="space-y-3">
                        <div
                          data-gsap-subtitle
                          className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                        >
                          CODFIT CHAINS, PENDANTS &amp; OBJECTS · {CODFIT_BRAND.handle}
                        </div>
                        <h2
                          className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-none"
                          style={{ fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}
                        >
                          <SplitWords text="ACCESSORIES DROP." mode="scroll" />
                        </h2>
                        <p
                          data-gsap-paragraph
                          className="text-sm sm:text-[15px] text-[#0B0B0B]/80 max-w-xl leading-relaxed"
                        >
                          Anti-tarnish 316L steel snake chains, Pavé &amp; Ruby Gothic Crosses, Emerald 4-Point Stars, Mother-of-Pearl medallions, 41mm horology &amp; daily carry.
                        </p>
                      </div>

                      {/* Subpage Category Shortcut Buttons */}
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] tracking-[0.14em] uppercase">
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Accessories')}
                          className="px-4 py-2.5 border bg-[#0B0B0B] text-white border-[#0B0B0B] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:bg-black/85"
                        >
                          All Accessories ({allAccessories.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Accessories', 'Jewellery')}
                          className="px-4 py-2.5 border bg-transparent text-[#0B0B0B]/75 border-black/20 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Chains &amp; Watches ({watchesJewelleryList.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Accessories', 'Bags')}
                          className="px-4 py-2.5 border bg-transparent text-[#0B0B0B]/75 border-black/20 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Bags &amp; Leather ({bagsLeatherList.length}) ↗
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFromNav('Accessories', 'Perfumes')}
                          className="px-4 py-2.5 border bg-transparent text-[#0B0B0B]/75 border-black/20 hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Scent &amp; Caps ({fragranceCapsList.length}) ↗
                        </button>
                      </div>
                    </div>

                    {/* 2-Column Editorial Spotlight Split (Real Uploaded True-Color Pendant Chains) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* Left 7 Cols: Flagship Pavé Crystal Cross Snake Chain */}
                      {heroPendantProduct && (
                        <div
                          data-gsap-mask
                          data-cursor="product"
                          onClick={() => handleOpenProduct(heroPendantProduct)}
                          className="lg:col-span-7 relative min-h-[380px] lg:min-h-[460px] bg-[#141414] overflow-hidden group cursor-pointer"
                        >
                          <div data-gsap-mask-img data-gsap-parallax className="w-full h-full will-change-transform">
                            <LuxuryImage
                              src={heroPendantProduct.primaryImage}
                              alt={heroPendantProduct.name}
                              className={`w-full h-full lg:h-full object-cover object-center ${
                                heroPendantProduct.primaryImage.includes('/assets/aistudio/')
                                  ? ''
                                  : 'grayscale contrast-125'
                              } group-hover:scale-103 transition-transform duration-700 will-change-transform`}
                            />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-7 sm:p-9 text-white">
                            <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#E8E8E8]">
                              CODFIT JEWELLERY · 316L STEEL · PAVÉ ZIRCONIA
                            </div>
                            <div className="flex flex-wrap items-end justify-between gap-4 mt-2">
                              <div>
                                <h3 className="font-display-cutline text-2xl sm:text-4xl text-white uppercase tracking-[-0.025em]">
                                  PAVÉ CROSS SNAKE CHAIN
                                </h3>
                                <p className="text-xs sm:text-sm text-[#E8E8E8]/85 mt-1.5 max-w-md">
                                  Sculpted dark floral bale &amp; micro-pavé flared gothic cross suspended on waterproof 316L snake chain.
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono-tabular text-lg font-bold text-white">
                                  ₹{(heroPendantProduct.discountPriceINR ?? heroPendantProduct.priceINR).toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCart(
                                      heroPendantProduct.id,
                                      heroPendantProduct.sizes[0] || '50 cm (20") Chain',
                                      heroPendantProduct.colors[0]?.name || 'Silver / Pavé CZ',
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

                      {/* Right 5 Cols: Emerald Enamel 4-Point Star Snake Chain Card */}
                      {featureStarProduct && (
                        <div className="lg:col-span-5 bg-white border border-black/15 flex flex-col justify-between overflow-hidden">
                          <div
                            onClick={() => handleOpenProduct(featureStarProduct)}
                            className="relative aspect-[4/3] bg-[#E8E8E5] overflow-hidden cursor-pointer group"
                          >
                            <LuxuryImage
                              src={featureStarProduct.primaryImage}
                              alt={featureStarProduct.name}
                              className={`w-full h-full object-cover object-center ${
                                featureStarProduct.primaryImage.includes('/assets/aistudio/')
                                  ? ''
                                  : 'grayscale contrast-125'
                              } group-hover:scale-105 transition-transform duration-700`}
                            />
                            <div className="absolute bottom-3 left-3 bg-[#0B0B0B] px-3 py-1 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-white">
                              EMERALD ENAMEL · 316L STEEL
                            </div>
                          </div>

                          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                            <div className="space-y-2">
                              <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#0B0B0B]/65">
                                STUDIO PENDANT · SNAKE CHAIN &amp; CZ
                              </div>
                              <h3
                                onClick={() => handleOpenProduct(featureStarProduct)}
                                className="font-display-cutline text-xl sm:text-2xl text-[#0B0B0B] uppercase tracking-[-0.02em] leading-[1.12] cursor-pointer hover-underline-anim"
                              >
                                {featureStarProduct.name}
                              </h3>
                              <p className="text-xs text-[#0B0B0B]/75 leading-relaxed">
                                {featureStarProduct.subtitle}
                              </p>
                            </div>

                            <div className="grid grid-cols-3 gap-3 py-3 border-y border-black/10 font-mono-tabular text-[10px] uppercase">
                              <div>
                                <div className="text-[#0B0B0B]/55">LENGTH</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">50 / 55 cm</div>
                              </div>
                              <div>
                                <div className="text-[#0B0B0B]/55">ALLOY</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">316L STEEL</div>
                              </div>
                              <div>
                                <div className="text-[#0B0B0B]/55">FINISH</div>
                                <div className="text-[#0B0B0B] font-semibold mt-0.5">ANTI-TARNISH</div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono-tabular text-xl font-bold text-[#0B0B0B]">
                                  ₹{(featureStarProduct.discountPriceINR ?? featureStarProduct.priceINR).toLocaleString('en-IN')}
                                </span>
                                {featureStarProduct.discountPriceINR && (
                                  <span className="font-mono-tabular text-xs text-[#0B0B0B]/50 line-through">
                                    ₹{featureStarProduct.priceINR.toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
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
                                      featureStarProduct.sizes[0] || '50 cm (20") Chain',
                                      featureStarProduct.colors[0]?.name || 'Silver / Emerald Enamel',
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

                    {/* Bottom Centered Subpage CTA */}
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryFromNav('Accessories')}
                        className="inline-flex items-center justify-between gap-8 px-8 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                      >
                        <span>VIEW ALL ACCESSORIES IN CATALOGUE</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* =============================================================== */}
            {/* 10. EXACT REFERENCE SECTION: "WHAT THE CREW SAYS" + TRUST BAR   */}
            {/*     Linked directly to real CODFIT shirts, tees & eyewear       */}
            {/* =============================================================== */}
            <section className="bg-[#ECECE9] text-[#0B0B0B] border-b border-black/15">
              <div className="max-w-[1340px] mx-auto py-24 px-6 lg:px-12 space-y-14">
                {/* Top Centered Editorial Pull-Quote */}
                <div className="text-center space-y-6">
                  <div
                    data-gsap-subtitle
                    className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                  >
                    WHAT THE CREW SAYS
                  </div>

                  <blockquote
                    data-gsap-fade-up
                    className="text-[#0B0B0B] font-normal tracking-[-0.02em] leading-[1.24] max-w-3xl mx-auto"
                    style={{ fontSize: 'clamp(1.6rem, 3.3vw, 2.65rem)' }}
                  >
                    &ldquo;The Star-Dust Navy Plaid drapes effortlessly right out of the box — heavyweight cotton and clean boutique stitching.&rdquo;
                  </blockquote>

                  {/* Centered Reviewer Avatar (True-Color Real Product) + Verified Buyer Meta */}
                  <div
                    data-gsap-scale
                    className="inline-flex items-center gap-3.5 text-left pt-1"
                  >
                    <img
                      src={CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid}
                      alt="Ajmal M. — Kochi"
                      className="w-10 h-10 rounded-full object-cover object-top border border-black/20"
                    />
                    <div className="font-mono-tabular uppercase">
                      <div className="text-[11px] font-semibold tracking-[0.16em] text-[#0B0B0B]">
                        AJMAL M. — KOCHI / DUBAI
                      </div>
                      <div className="text-[10px] tracking-[0.16em] text-[#0B0B0B]/60 mt-0.5">
                        VERIFIED BUYER · STAR-DUST NAVY PLAID ({CODFIT_BRAND.handle})
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3-Column Crew Review Cards (Linked to Real Shirts, Sunglasses, Graphic Tees) */}
                <div data-gsap-grid className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {[
                    {
                      quote: '"RB0502S Jet Black acetate feels solid and the polarized lens cuts harsh midday glare cleanly."',
                      author: 'AARAV M. — MUMBAI',
                      avatar: CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized,
                      product:
                        products.find((p) => p.id === 'cf-sg-001') ||
                        products.find((p) => p.department === 'Sunglasses') ||
                        products[0],
                    },
                    {
                      quote: '"Burgundy Archive Crew Tee has proper 290 GSM weight and zero shrinkage after wash."',
                      author: 'ZAYN K. — BENGALURU',
                      avatar: CODFIT_SHIRTS_TEES_IMAGES.burgundyCultTee,
                      product:
                        products.find((p) => p.id === 'cf-cl-011') ||
                        products.find((p) => p.category === 'T-Shirts') ||
                        products[0],
                    },
                    {
                      quote: '"Wore the Olive-Charcoal Heritage Check Shirt all week — ordered the Ochre Plaid too."',
                      author: 'ROHAN S. — DELHI',
                      avatar: CODFIT_SHIRTS_TEES_IMAGES.ochreBrownPlaid,
                      product:
                        products.find((p) => p.id === 'cf-cl-007') ||
                        products.find((p) => p.category === 'Shirts') ||
                        products[0],
                    },
                  ].map((rev, i) => (
                    <div
                      key={i}
                      data-gsap-card
                      data-cursor="product"
                      onClick={() => handleOpenProduct(rev.product)}
                      className="bg-[#F6F6F4] p-7 sm:p-8 flex flex-col justify-between min-h-[180px] border border-black/5 hover:border-black/30 hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <p className="text-[15px] sm:text-base text-[#0B0B0B] leading-relaxed">
                        {rev.quote}
                      </p>

                      <div className="flex items-center gap-3 pt-6">
                        <img
                          src={rev.avatar}
                          alt={rev.author}
                          className="w-7 h-7 rounded-full object-cover object-top border border-black/15"
                        />
                        <span className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#0B0B0B]/75">
                          {rev.author}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Full-Width White Trust Strip */}
              <div className="bg-[#F7F7F5] border-t border-black/10 py-5 px-6">
                <div className="max-w-[1340px] mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-2 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#0B0B0B]/85">
                  <span>FREE SHIPPING OVER ₹5,000 ($150)</span>
                  <span className="text-[#0B0B0B]">•</span>
                  <span>30-DAY FREE RETURNS</span>
                  <span className="text-[#0B0B0B]">•</span>
                  <span>LIFETIME REPAIRS</span>
                  <span className="text-[#0B0B0B]">•</span>
                  <span>SECURE CHECKOUT</span>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 11. "AS WORN BY THE CREW — IN THE WILD." (100% REAL PRODUCTS)   */}
            {/*     5-Column Staggered Wall with Shirts, Tees, Eyewear & Watch  */}
            {/* =============================================================== */}
            <section
              id="codfit-lookbook-section"
              className="bg-[#F5F5F3] text-[#0B0B0B] border-b border-black/15 py-24 px-6 lg:px-12 overflow-hidden"
            >
              <div className="max-w-[1380px] mx-auto space-y-12">
                {/* Centered Section Header */}
                <div className="text-center space-y-3">
                  <div
                    data-gsap-subtitle
                    className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70"
                  >
                    AS WORN BY THE CREW
                  </div>
                  <h2
                    className="font-display-cutline text-[#0B0B0B] uppercase tracking-[-0.035em] leading-none"
                    style={{ fontSize: 'clamp(2.6rem, 6.2vw, 5.25rem)' }}
                  >
                    <SplitWords text="IN THE WILD." mode="scroll" />
                  </h2>
                  <p
                    data-gsap-paragraph
                    className="text-sm sm:text-[15px] text-[#0B0B0B]/80 pt-1"
                  >
                    Tag <strong className="font-semibold">#CODFITINMOTION</strong> or{' '}
                    <strong className="font-semibold">{CODFIT_BRAND.handle}</strong> to be featured.
                  </p>
                </div>

                {/* 5-Column Staggered Vertical Filmstrip Wall with Real CODFIT Products */}
                {(() => {
                  const findCrewProd = (id: string) =>
                    products.find((p) => p.id === id) || products[0];

                  const crewColumns = [
                    {
                      colIdx: 0,
                      topImg: CODFIT_SHIRTS_TEES_IMAGES.espressoStarPlaid,
                      mainImg: CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
                      bottomImg: CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
                      caption: 'CODFIT Heritage Check & Star Plaid Shirts',
                      product: findCrewProd('cf-cl-008'),
                      topHeight: 'h-28',
                    },
                    {
                      colIdx: 1,
                      topImg: CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
                      mainImg: CODFIT_SHIRTS_TEES_IMAGES.firstTailor888Tee,
                      bottomImg: CODFIT_SHIRTS_TEES_IMAGES.burgundyCultTee,
                      caption: 'CODFIT Graphic Long-Sleeve Streetwear Archive',
                      product: findCrewProd('cf-cl-010'),
                      topHeight: 'h-20',
                    },
                    {
                      colIdx: 2,
                      topImg: CODFIT_SUNGLASSES_IMAGES.yellowNightPolarized,
                      mainImg: CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
                      bottomImg: CODFIT_SUNGLASSES_IMAGES.emeraldCrystal,
                      caption: 'CODFIT RB0502S Polarized & Velocity Y2K Speed Shields',
                      product: findCrewProd('cf-sg-005'),
                      topHeight: 'h-24',
                    },
                    {
                      colIdx: 3,
                      topImg: CODFIT_SHIRTS_TEES_IMAGES.raveLilacTee,
                      mainImg: CODFIT_SHIRTS_TEES_IMAGES.dirtTheoryBlackTee,
                      bottomImg: CODFIT_SHIRTS_TEES_IMAGES.navyLoveRageTee,
                      caption: 'CODFIT Contrast-Stitch & Box Graphic Tees',
                      product: findCrewProd('cf-cl-014'),
                      topHeight: 'h-20',
                    },
                    {
                      colIdx: 4,
                      topImg: CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
                      mainImg: CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
                      bottomImg: CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
                      caption: 'CODFIT 316L Chains & Gothic Pendant Hardware',
                      product: findCrewProd('cf-ac-006'),
                      topHeight: 'h-24',
                    },
                  ];

                  return (
                    <div className="relative">
                      {/* Top Atmospheric Fade-to-Off-White Gradient Mask */}
                      <div className="pointer-events-none absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-[#F5F5F3] via-[#F5F5F3]/60 to-transparent z-20" />

                      <div data-gsap-grid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {crewColumns.map((col) => (
                          <div
                            key={col.colIdx}
                            data-gsap-card
                            className={`flex flex-col gap-3.5 ${
                              col.colIdx >= 3 ? 'hidden lg:flex' : col.colIdx === 2 ? 'hidden sm:flex' : ''
                            }`}
                          >
                            {/* Top Partial Filmstrip Tile */}
                            <div className={`${col.topHeight} w-full bg-[#DCDCD9] overflow-hidden opacity-85`}>
                              <LuxuryImage
                                src={col.topImg}
                                alt="CODFIT Crew Preview"
                                className={`w-full h-full object-cover ${
                                  col.product.department === 'Clothing' ? 'object-top' : 'object-center'
                                } ${
                                  col.topImg.includes('/assets/aistudio/') ? '' : 'grayscale contrast-100'
                                }`}
                              />
                            </div>

                            {/* Center Primary Crew Lookbook Tile (Interactive Shop Drop) */}
                            <div
                              data-cursor="product"
                              onClick={() => handleOpenProduct(col.product)}
                              className="relative aspect-[3/3.9] w-full bg-[#181818] overflow-hidden cursor-pointer group"
                            >
                              <LuxuryImage
                                src={col.mainImg}
                                alt={col.caption}
                                className={`w-full h-full object-cover ${
                                  col.product.department === 'Clothing' ? 'object-top' : 'object-center'
                                } ${
                                  col.product.department === 'Sunglasses' ||
                                  col.mainImg.includes('/assets/aistudio/')
                                    ? ''
                                    : 'grayscale contrast-125'
                                } group-hover:scale-105 transition-transform duration-700`}
                              />
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between text-white">
                                <span className="font-mono-tabular text-[10px] tracking-[0.14em] uppercase truncate pr-2">
                                  {col.product.name}
                                </span>
                                <span className="font-mono-tabular text-[10px] font-bold shrink-0">
                                  ₹{(col.product.discountPriceINR ?? col.product.priceINR).toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Partial Filmstrip Tile */}
                            <div className="h-20 w-full bg-[#DCDCD9] overflow-hidden opacity-85">
                              <LuxuryImage
                                src={col.bottomImg}
                                alt="CODFIT Crew Archive"
                                className={`w-full h-full object-cover ${
                                  col.product.department === 'Clothing' ? 'object-top' : 'object-center'
                                } ${
                                  col.bottomImg.includes('/assets/aistudio/') ? '' : 'grayscale contrast-100'
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Bottom Atmospheric Fade-to-Off-White Gradient Mask */}
                      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-[#F5F5F3] via-[#F5F5F3]/70 to-transparent z-20" />
                    </div>
                  );
                })()}

                {/* Centered Outlined "FOLLOW @CODFIT._ ↗" Button + Admin Instagram Extractor Shortcut */}
                <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                  <a
                    href={CODFIT_BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-8 px-7 py-4 border border-[#0B0B0B] text-[#0B0B0B] font-mono-tabular text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#0B0B0B] hover:text-white transition-colors"
                  >
                    <span>FOLLOW {CODFIT_BRAND.handle}</span>
                    <span>↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => navigateToView('admin', 'ATELIER ADMIN')}
                    className="inline-flex items-center justify-between gap-4 px-6 py-4 border border-[#0B0B0B]/30 text-[#0B0B0B]/80 font-mono-tabular text-[11px] tracking-[0.16em] uppercase hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors cursor-pointer"
                  >
                    <span>EXTRACT NEW INSTAGRAM DROP</span>
                    <span>+</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =================================================================== */}
        {/* SUBPAGE: FULL CATALOGUE & CATEGORY ARCHIVE VIEW                     */}
        {/* Renders the exact 4-column light editorial product card layout      */}
        {/* =================================================================== */}
        {activeView === 'catalog' && (
          <div className="bg-[#ECECE9] text-[#0B0B0B] min-h-screen pt-24 pb-20 px-6 lg:px-12">
            <div className="max-w-[1440px] mx-auto space-y-10">
              {/* Header & Department Breadcrumb */}
              <div className="flex flex-wrap items-end justify-between gap-6 border-b border-black/15 pb-8">
                <div>
                  <div className="font-mono-tabular text-xs tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                    THE TRANSIT SERIES · CODFIT ({CODFIT_BRAND.handle}) ARCHIVE &amp; CATALOGUE
                  </div>
                  <h1 className="font-display-cutline text-4xl lg:text-6xl text-[#0B0B0B] uppercase tracking-[-0.03em] mt-2">
                    {filterDepartment === 'All' ? 'COMPLETE COLLECTION' : filterDepartment}
                    {filterCategory !== 'All' ? ` — ${filterCategory}` : ''}
                  </h1>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigateToView('home', 'HOME · DROP 01')}
                    className="px-4 py-2 border border-black/20 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#0B0B0B] hover:border-[#0B0B0B] transition-colors cursor-pointer"
                  >
                    ← Back to Editorial Home
                  </button>
                  <div className="text-xs font-mono-tabular text-[#0B0B0B]/70">
                    Showing {filteredProducts.length} of {products.length} CODFIT Drops
                  </div>
                </div>
              </div>

              {/* Filter & Sorting Control Bar */}
              <div className="p-5 bg-[#F5F5F3] border border-black/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* Department Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#0B0B0B]/65 mr-1">
                      Division:
                    </span>
                    {(['All', 'Clothing', 'Sunglasses', 'Accessories'] as const).map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setFilterDepartment(dept);
                          setFilterCategory('All');
                        }}
                        className={`px-3.5 py-1.5 font-mono-tabular text-xs tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          filterDepartment === dept
                            ? 'bg-[#0B0B0B] text-white font-semibold'
                            : 'bg-white border border-black/15 text-[#0B0B0B]/75 hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>

                  {/* Price Ceiling & Sort Controls */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 text-xs">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#0B0B0B]/65" />
                      <span className="text-[#0B0B0B]/75 whitespace-nowrap">
                        Max Price:{' '}
                        <strong className="font-mono-tabular text-[#0B0B0B]">
                          ₹{maxPriceFilter.toLocaleString('en-IN')}
                        </strong>
                      </span>
                      <input
                        type="range"
                        min={2000}
                        max={25000}
                        step={500}
                        value={maxPriceFilter}
                        onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                        className="w-28 accent-[#0B0B0B] cursor-pointer"
                      />
                    </div>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      className="bg-white border border-black/20 px-3 py-1.5 font-mono-tabular text-xs text-[#0B0B0B] uppercase tracking-wider cursor-pointer"
                    >
                      <option value="featured">Sort: Featured Curations</option>
                      <option value="newest">Sort: New Arrivals First</option>
                      <option value="price-asc">Sort: Price (Low to High)</option>
                      <option value="price-desc">Sort: Price (High to Low)</option>
                    </select>
                  </div>
                </div>

                {/* Sub-Category Filter Row */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-black/10">
                  <span className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#0B0B0B]/65 mr-1">
                    Category:
                  </span>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCategory(cat)}
                      className={`px-3 py-1 font-mono-tabular text-[11px] tracking-[0.15em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              {/* 4-Column Light Editorial Product Card Grid (Exact Match to Screenshot) */}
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
                    const isTrueColor =
                      item.department === 'Sunglasses' ||
                      item.category === 'Shirts' ||
                      item.category === 'T-Shirts' ||
                      item.primaryImage.includes('/assets/aistudio/');

                    return (
                      <div
                        key={item.id}
                        data-gsap-card
                        className="group bg-[#F5F5F3] border border-black/15 hover:border-[#0B0B0B] transition-colors flex flex-col justify-between"
                      >
                        <div>
                          {/* 4:5 Portrait Product Photo with Top-Right Wishlist Button */}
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
                                  item.department === 'Clothing' ? 'object-top' : 'object-center'
                                } ${
                                  isTrueColor ? '' : 'grayscale contrast-125'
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
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                            </motion.button>
                          </div>

                          {/* Clean Unboxed Metadata */}
                          <div className="p-4 space-y-2">
                            <div className="flex items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.14em] uppercase text-[#0B0B0B]/60">
                              <span>{item.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.collection}</span>
                            </div>

                            <h3
                              onClick={() => handleOpenProduct(item)}
                              className="text-sm font-semibold text-[#0B0B0B] hover-underline-anim cursor-pointer line-clamp-1"
                            >
                              {item.name}
                            </h3>

                            <div className="flex items-center gap-2 pt-0.5">
                              <div className="flex items-center gap-1">
                                {item.colors.slice(0, 3).map((c) => (
                                  <span
                                    key={c.name}
                                    title={c.name}
                                    className="w-3 h-3 rounded-full border border-black/30 inline-block shrink-0"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] text-[#0B0B0B]/70 truncate">
                                {item.specs?.frameColour || item.colors[0]?.name || item.subtitle}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Price & Quick Add Row */}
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

        {/* =================================================================== */}
        {/* STANDALONE 3D ATELIER VIEW                                          */}
        {/* =================================================================== */}
        {activeView === 'studio3d' && (
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 space-y-8">
            <div className="border-b border-white/15 pb-6">
              <div className="font-mono-tabular text-xs tracking-[0.24em] uppercase text-[#BDBDBD]">
                CODFIT ({CODFIT_BRAND.handle}) SPATIAL ENGINEERING
              </div>
              <h1 className="font-display-cutline text-4xl lg:text-5xl text-white uppercase tracking-[-0.03em] mt-2">
                INTERACTIVE 3D OBJECT &amp; EYEWEAR STUDIO
              </h1>
            </div>
            <ThreeLuxuryStudio
              initialModel="sunglasses"
              onSelectProductByModel={(mode: StudioModelMode) => {
                const target =
                  mode === 'sunglasses'
                    ? products.find((p) => p.id === 'cf-sg-001')
                    : mode === 'watch'
                    ? products.find((p) => p.id === 'cf-ac-001')
                    : products.find((p) => p.id === 'cf-cl-001');
                if (target) handleOpenProduct(target);
              }}
            />
          </div>
        )}

        {/* =================================================================== */}
        {/* PRIVATE CLIENT ACCOUNT VIEW                                         */}
        {/* =================================================================== */}
        {activeView === 'account' && (
          <CustomerAccountView
            customer={customers[0]}
            onUpdateCustomer={(updated) => {
              setCustomers((prev) => [updated, ...prev.slice(1)]);
              showToast('Client Dossier Updated');
            }}
            orders={orders}
            onRequestOrderAction={async (orderId, status, reason) => {
              try {
                await fetch(`/api/orders/${orderId}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ status, returnReason: reason }),
                });
              } catch {
                // fallback
              }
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

        {/* =================================================================== */}
        {/* EXECUTIVE ADMIN DASHBOARD VIEW                                      */}
        {/* =================================================================== */}
        {activeView === 'admin' && (
          <AdminDashboardView
            products={products}
            orders={orders}
            customers={customers}
            coupons={coupons}
            banners={banners}
            instagramPosts={instagramPosts}
            newsletterSubscribers={newsletterSubscribers}
            onExtractInstagramPost={async (payload) => {
              try {
                const res = await fetch('/api/instagram-extract', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload),
                });
                if (res.ok) {
                  const { product: newProd, post: newPost } = await res.json();
                  setProducts((prev) => [newProd, ...prev]);
                  setInstagramPosts((prev) => [newPost, ...prev]);
                  showToast(`Extracted ${newProd.name} from @codfit._`);
                  return;
                }
              } catch {
                // fallback
              }
            }}
            onAddProduct={async (newProd) => {
              try {
                const res = await fetch('/api/products', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(newProd),
                });
                if (res.ok) {
                  const created = await res.json();
                  setProducts((prev) => [created, ...prev]);
                  showToast(`Published ${created.name} to Flagship Catalogue`);
                  return;
                }
              } catch {
                // fallback
              }
            }}
            onUpdateProduct={async (id, updates) => {
              try {
                const res = await fetch(`/api/products/${id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(updates),
                });
                if (res.ok) {
                  const updated = await res.json();
                  setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
                  showToast('Inventory Updated');
                  return;
                }
              } catch {
                // fallback
              }
              setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
            }}
            onDeleteProduct={async (id) => {
              try {
                await fetch(`/api/products/${id}`, { method: 'DELETE' });
              } catch {
                // fallback
              }
              setProducts((prev) => prev.filter((p) => p.id !== id));
              showToast('Creation Removed from Flagship');
            }}
            onUpdateOrderStatus={async (orderId, status) => {
              try {
                await fetch(`/api/orders/${orderId}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ status }),
                });
              } catch {
                // fallback
              }
              setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
              showToast(`Order Status Updated to ${status}`);
            }}
            onAddCoupon={async (coupon) => {
              try {
                const res = await fetch('/api/coupons', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(coupon),
                });
                if (res.ok) {
                  const created = await res.json();
                  setCoupons((prev) => [created, ...prev.filter((c) => c.code !== created.code)]);
                  showToast(`Privilege Code ${created.code} Activated`);
                  return;
                }
              } catch {
                // fallback
              }
            }}
            onDeleteCoupon={async (code) => {
              try {
                await fetch(`/api/coupons/${code}`, { method: 'DELETE' });
              } catch {
                // fallback
              }
              setCoupons((prev) => prev.filter((c) => c.code !== code));
              showToast(`Privilege Code ${code} Revoked`);
            }}
            onUpdateBanner={async (id, updates) => {
              try {
                await fetch(`/api/banners/${id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(updates),
                });
              } catch {
                // fallback
              }
              setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
            }}
          />
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ===================================================================== */}
      {/* 17. EXACT REFERENCE FOOTER (Image 3: "EARLY ACCESS TO EVERY DROP."    */}
      {/*     + 4-Column Nav + Massive Full-Width "CODFIT" Wordmark)            */}
      {/* ===================================================================== */}
      <footer className="bg-[#0B0B0B] text-white border-t border-white/15 pt-20 pb-10 px-6 lg:px-14">
        <div className="max-w-[1440px] mx-auto">
          {/* Top Section: 2-Column Split ("EARLY ACCESS TO EVERY DROP." + Email Subscribe) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-16 border-b border-white/10">
            <div className="lg:col-span-7 space-y-4">
              <div
                data-gsap-subtitle
                className="font-mono-tabular text-[11px] tracking-[0.2em] uppercase text-[#BDBDBD]"
              >
                JOIN THE CREW · {CODFIT_BRAND.handle}
              </div>
              <h3
                className="font-display-cutline text-white uppercase leading-[0.94] tracking-[-0.035em]"
                style={{ fontSize: 'clamp(2.5rem, 5.5vw, 4.75rem)' }}
              >
                <SplitWords text="EARLY ACCESS" mode="scroll" />
                <br />
                <SplitWords text="TO EVERY DROP." mode="scroll" />
              </h3>
            </div>

            <div data-gsap-fade-up className="lg:col-span-5 space-y-4">
              <p className="text-sm text-[#E8E8E8] leading-relaxed max-w-md">
                New drops, restocks and field notes from {CODFIT_BRAND.handle}. Members get first access, 24 hours before everyone else.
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
                  className="flex-1 bg-transparent px-4 py-3.5 font-mono-tabular text-[11px] tracking-[0.14em] text-white placeholder-[#BDBDBD]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-white text-[#0B0B0B] font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  SUBSCRIBE
                </button>
              </form>

              <div className="text-[11px] text-[#BDBDBD]/70">
                {newsletterStatus || 'No spam. Unsubscribe anytime.'}
              </div>
            </div>
          </div>

          {/* Middle Section: 4-Column Navigation Links (SHOP, HELP, ABOUT, FOLLOW) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-14">
            {/* Column 1: SHOP */}
            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                SHOP
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryFromNav('Clothing', 'Jackets')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Outerwear
                  </button>
                </li>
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
                    onClick={() => handleSelectCategoryFromNav('Clothing', 'Trousers')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Trousers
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
                    Accessories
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

            {/* Column 2: HELP */}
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
                    onClick={() => handleOpenProduct(products[0])}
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

            {/* Column 3: ABOUT */}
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
                        navigateToView('home', 'BRAND STORY', undefined);
                        setTimeout(() => {
                          document.getElementById('brand-story-section')?.scrollIntoView({ behavior: 'smooth' });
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
                        navigateToView('home', 'FIELD NOTES', undefined);
                        setTimeout(() => {
                          document.getElementById('codfit-lookbook-section')?.scrollIntoView({ behavior: 'smooth' });
                        }, 360);
                      }
                    }}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Field notes
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToView('studio3d', '3D STUDIO')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    3D Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToView('admin', 'ATELIER ADMIN')}
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors cursor-pointer"
                  >
                    Stores &amp; Admin
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: FOLLOW */}
            <div data-footer-col className="space-y-3">
              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#BDBDBD]/70">
                FOLLOW
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F5F3]">
                <li>
                  <a
                    href={CODFIT_BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover-underline-anim hover:text-[#BDBDBD] transition-colors"
                  >
                    Instagram ({CODFIT_BRAND.handle})
                  </a>
                </li>
                <li>
                  <a
                    href="#codfit-lookbook-section"
                    onClick={(e) => {
                      if (activeView !== 'home') {
                        e.preventDefault();
                        navigateToView('home', 'LOOKBOOK', undefined);
                        setTimeout(() => {
                          document.getElementById('codfit-lookbook-section')?.scrollIntoView({ behavior: 'smooth' });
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

          {/* Massive Edge-to-Edge Wordmark: CODFIT (Matches giant CUTLINE in Image 3) */}
          <div className="pt-4 pb-8 overflow-hidden select-none">
            <div
              data-footer-wordmark
              className="font-display-cutline text-white uppercase leading-[0.82] tracking-[-0.045em] text-center w-full will-change-transform"
              style={{ fontSize: 'clamp(4.2rem, 19.5vw, 19.5rem)' }}
            >
              CODFIT
            </div>
          </div>

          {/* Bottom Bar: © 2026 CODFIT | PRIVACY · TERMS · COOKIES | BACK TO TOP ↑ */}
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#BDBDBD]/80">
            <div className="flex items-center gap-2.5">
              <img
                src={CODFIT_BRAND.logoPath}
                alt="CODFIT"
                className="w-5 h-5 rounded-full object-cover border border-white/25"
              />
              <span>© 2026 CODFIT ({CODFIT_BRAND.handle})</span>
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
              <span className="inline-block group-hover/top:-translate-y-1 transition-transform duration-300">↑</span>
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
        onClearCart={() =>
          setCart((prev) => prev.filter((item) => item.savedForLater))
        }
        onPlaceOrder={handlePlaceOrder}
      />

      {/* WhatsApp & Private Client Concierge Modal */}
      {conciergeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0B0B0B] border border-white/25 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[11px] tracking-[0.22em] uppercase text-[#BDBDBD]">
                  DIRECT WHATSAPP & SALON DESK
                </div>
                <h3 className="font-serif-luxury text-2xl text-white">
                  Private Client Concierge
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConciergeModalOpen(false)}
                className="p-1.5 text-[#BDBDBD] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#E8E8E8] leading-relaxed">
              Connect directly with our Mumbai & Milan bespoke stylists for private measurements, home trunk shows, or horology inquiries.
            </p>
            <textarea
              rows={3}
              value={conciergeNote}
              onChange={(e) => setConciergeNote(e.target.value)}
              placeholder="Enter your styling inquiry or preferred appointment time..."
              className="w-full bg-[#181818] border border-white/20 p-3 text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConciergeModalOpen(false);
                  setConciergeNote('');
                  showToast('Concierge Dispatch Sent — A Stylist Will Reach Out Shortly');
                }}
                className="px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold tracking-[0.2em] uppercase"
              >
                Dispatch to WhatsApp Concierge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discreet Floating WhatsApp Concierge Button */}
      <button
        type="button"
        onClick={() => setConciergeModalOpen(true)}
        title="Private Client WhatsApp Concierge"
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 px-4 py-2.5 bg-[#0B0B0B] border border-white/30 text-white text-xs tracking-[0.18em] uppercase hover:bg-white hover:text-[#050505] transition-colors shadow-2xl"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Concierge</span>
      </button>

      {/* Luxury Toast Notification */}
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
