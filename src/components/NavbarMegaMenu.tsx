import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Search, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import gsap from 'gsap';
import { MainDepartment } from '../types.ts';
import {
  CODFIT_BRAND,
  CODFIT_ACCESSORIES_IMAGES,
  CODFIT_SUNGLASSES_IMAGES,
  CODFIT_SHIRTS_TEES_IMAGES,
} from '../data/catalog.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

export type ActiveView = 'home' | 'catalog' | 'story' | 'studio3d' | 'account' | 'admin';

interface NavbarMegaMenuProps {
  activeView: ActiveView;
  onNavigateView: (view: ActiveView) => void;
  onSelectCategory: (department: MainDepartment | 'All', category?: string, collection?: string) => void;
  cartCount: number;
  wishlistCount?: number;
  onOpenCart: () => void;
  onToggleSearch?: () => void;
}

const MEGA_MENU_CONFIG = {
  Clothing: {
    title: 'CODFIT (@CODFIT._) MENSWEAR & APPAREL',
    subtitle: 'Plaid button-down shirts, heavyweight graphic long-sleeve tees, outerwear & trousers',
    image: CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
    items: [
      'Jackets',
      'Shirts',
      'T-Shirts',
      'Trousers',
      'Jeans',
      'Formal Wear',
      'Casual Wear',
      'Ethnic Wear',
    ],
  },
  Sunglasses: {
    title: 'CODFIT EYEWEAR & SUNGLASSES DROP',
    subtitle: 'RB0502S 48□23-142 polarized acetate, crystal optical frames & Y2K speed shields',
    image: CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
    items: [
      'Polarized Sunglasses',
      'Crystal Optical',
      'Sport & Shield',
      'All Sunglasses',
    ],
  },
  Accessories: {
    title: 'CHAINS, PENDANTS & HOROLOGY',
    subtitle: '316L steel snake chains, Pavé & Ruby Gothic Crosses, Emerald Stars & 41mm Chronographs',
    image: CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
    items: [
      'Jewellery',
      'Premium Watches',
      'Wallets',
      'Belts',
      'Perfumes',
      'Bags',
      'Caps',
      'All Accessories',
    ],
  },
  Collections: {
    title: 'THE TRANSIT SERIES — DROP 01',
    subtitle: 'Extracted @codfit._ Instagram lookbook drops, limited releases & archive pieces',
    image: CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
    items: [
      'New Arrivals',
      'Signature',
      'Atelier Limited',
      'Best Sellers',
      'Archive Sale',
    ],
  },
};

export const NavbarMegaMenu: React.FC<NavbarMegaMenuProps> = ({
  activeView,
  onNavigateView,
  onSelectCategory,
  cartCount,
  wishlistCount = 0,
  onOpenCart,
  onToggleSearch,
}) => {
  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const isRevealedRef = useRef<boolean>(false);
  const [openMegaKey, setOpenMegaKey] = useState<keyof typeof MEGA_MENU_CONFIG | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Zero-rerender GSAP scroll-triggered floating reveal (>= 100px scroll)
  useEffect(() => {
    const el = navContainerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Start completely hidden at scrollY = 0
    gsap.set(el, {
      opacity: 0,
      y: -26,
      pointerEvents: 'none',
    });

    const applyVisibility = (shouldShow: boolean, immediate = false) => {
      if (isRevealedRef.current === shouldShow && !immediate) return;
      isRevealedRef.current = shouldShow;

      if (!shouldShow) {
        setOpenMegaKey(null);
      }

      gsap.to(el, {
        opacity: shouldShow ? 1 : 0,
        y: shouldShow ? 0 : -26,
        duration: immediate || reducedMotion ? 0 : shouldShow ? 0.46 : 0.34,
        ease: shouldShow ? 'power3.out' : 'power2.inOut',
        overwrite: 'auto',
        onStart: () => {
          if (shouldShow) {
            el.style.pointerEvents = 'auto';
          }
        },
        onComplete: () => {
          if (!shouldShow) {
            el.style.pointerEvents = 'none';
          }
        },
      });
    };

    const handleScroll = () => {
      const y = window.scrollY;
      // On home view, reveal ONLY once scrolled past ~100px; on secondary views, keep visible
      const shouldShow = activeView === 'home' ? y >= 100 : true;
      applyVisibility(shouldShow, false);
    };

    // Sync initial state on mount / view change
    const initialShow = activeView === 'home' ? window.scrollY >= 100 : true;
    applyVisibility(initialShow, true);

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeView]);

  const handleMegaItemClick = (groupKey: keyof typeof MEGA_MENU_CONFIG, item: string) => {
    setOpenMegaKey(null);
    setMobileMenuOpen(false);
    if (groupKey === 'Collections') {
      onSelectCategory('All', undefined, item);
    } else if (item.startsWith('All ')) {
      onSelectCategory(groupKey as MainDepartment, undefined, undefined);
    } else {
      onSelectCategory(groupKey as MainDepartment, item, undefined);
    }
  };

  return (
    <>
      {/* Fixed Floating Glassmorphism Navbar — Occupies zero layout space & completely hidden at top */}
      <div
        ref={navContainerRef}
        onMouseLeave={() => setOpenMegaKey(null)}
        className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 lg:px-10 opacity-0 -translate-y-6 pointer-events-none will-change-transform"
      >
        <div className="max-w-[1360px] mx-auto relative">
          <header className="bg-white/88 backdrop-blur-xl border border-black/[0.08] shadow-[0_10px_34px_rgba(0,0,0,0.06)] rounded-2xl px-5 sm:px-7 py-3.5 text-[#0B0B0B] flex items-center justify-between gap-4 transition-shadow duration-300">
            {/* LEFT: CODFIT Logo */}
            <div className="flex items-center shrink-0">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  setOpenMegaKey(null);
                  setMobileMenuOpen(false);
                  if (activeView !== 'home') {
                    onNavigateView('home');
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="inline-flex items-center gap-2.5 text-[#0B0B0B] whitespace-nowrap shrink-0 group"
              >
                <img
                  src={CODFIT_BRAND.logoPath}
                  alt="CODFIT"
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-black/20 shrink-0"
                />
                <span className="font-display-cutline text-lg sm:text-xl tracking-[0.06em] uppercase text-[#0B0B0B]">
                  CODFIT
                </span>
              </a>
            </div>

            {/* CENTER: SHOP | COLLECTION | LOOKBOOK | ABOUT */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center justify-center gap-7 lg:gap-9 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#0B0B0B] font-medium"
            >
              <button
                type="button"
                onMouseEnter={() => setOpenMegaKey('Clothing')}
                onClick={() => {
                  setOpenMegaKey(null);
                  onSelectCategory('All');
                }}
                className={`hover-underline-anim py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-70 ${
                  activeView === 'catalog' ? 'font-bold' : ''
                }`}
              >
                SHOP
              </button>

              <button
                type="button"
                onMouseEnter={() => setOpenMegaKey('Collections')}
                onClick={() => {
                  setOpenMegaKey(null);
                  onSelectCategory('All', undefined, 'New Arrivals');
                }}
                className="hover-underline-anim py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-70"
              >
                COLLECTION
              </button>

              <button
                type="button"
                onMouseEnter={() => setOpenMegaKey(null)}
                onClick={() => {
                  setOpenMegaKey(null);
                  if (activeView !== 'home') {
                    onNavigateView('home');
                    setTimeout(() => {
                      document.getElementById('codfit-lookbook-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 360);
                  } else {
                    document.getElementById('codfit-lookbook-section')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="hover-underline-anim py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-70"
              >
                LOOKBOOK
              </button>

              <button
                type="button"
                onMouseEnter={() => setOpenMegaKey(null)}
                onClick={() => {
                  setOpenMegaKey(null);
                  if (activeView !== 'home') {
                    onNavigateView('home');
                    setTimeout(() => {
                      document.getElementById('brand-story-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 360);
                  } else {
                    document.getElementById('brand-story-section')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="hover-underline-anim py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-70"
              >
                ABOUT
              </button>
            </nav>

            {/* RIGHT: Search | Wishlist | Shopping Bag | Menu */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 text-[#0B0B0B] shrink-0">
              {/* Search (Desktop + Mobile via drawer or menu) */}
              <button
                type="button"
                aria-label="Search CODFIT Archive"
                title="Search"
                onClick={() => {
                  setOpenMegaKey(null);
                  if (onToggleSearch) {
                    onToggleSearch();
                  } else {
                    onNavigateView('catalog');
                  }
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 stroke-[1.75]" />
                <span className="hidden xl:inline font-mono-tabular text-[10px] tracking-[0.14em] uppercase">
                  Search
                </span>
              </button>

              {/* Wishlist (Desktop) */}
              <button
                type="button"
                aria-label="Wishlist"
                title="Wishlist"
                onClick={() => {
                  setOpenMegaKey(null);
                  onNavigateView('account');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer relative"
              >
                <Heart className="w-4 h-4 stroke-[1.75]" />
                <span className="hidden xl:inline font-mono-tabular text-[10px] tracking-[0.14em] uppercase">
                  Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span className="font-mono-tabular text-[10px] font-bold text-[#0B0B0B]">
                    ({wishlistCount})
                  </span>
                )}
              </button>

              {/* Shopping Bag (Always visible on desktop & mobile) */}
              <button
                type="button"
                aria-label={`Shopping Bag (${cartCount})`}
                title="Shopping Bag"
                onClick={() => {
                  setOpenMegaKey(null);
                  onOpenCart();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
                <span className="hidden xl:inline font-mono-tabular text-[10px] tracking-[0.14em] uppercase">
                  Bag
                </span>
                <span className="font-mono-tabular text-[10px] font-semibold">
                  ({cartCount})
                </span>
              </button>

              {/* Menu / Hamburger Icon (Opens full navigation drawer on mobile or full archive menu on desktop) */}
              <button
                type="button"
                aria-label="Toggle Menu"
                title="Menu"
                onClick={() => {
                  setOpenMegaKey(null);
                  setMobileMenuOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4 stroke-[1.75]" />
                ) : (
                  <Menu className="w-4 h-4 stroke-[1.75]" />
                )}
                <span className="hidden xl:inline font-mono-tabular text-[10px] tracking-[0.14em] uppercase">
                  Menu
                </span>
              </button>
            </div>
          </header>

          {/* Desktop Floating Mega Menu Card */}
          <AnimatePresence>
            {openMegaKey && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="hidden md:block absolute left-0 right-0 top-[calc(100%+10px)] bg-white/95 backdrop-blur-2xl text-[#0B0B0B] border border-black/10 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.12)] overflow-hidden"
              >
                <div className="p-8 grid grid-cols-12 gap-8 items-stretch">
                  {/* Left Column: Department Overview + Division Switcher */}
                  <div className="col-span-4 flex flex-col justify-between border-r border-black/10 pr-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5 pb-1">
                        {(['Clothing', 'Sunglasses', 'Accessories', 'Collections'] as const).map(
                          (deptKey) => (
                            <button
                              key={deptKey}
                              type="button"
                              onMouseEnter={() => setOpenMegaKey(deptKey)}
                              onClick={() => {
                                setOpenMegaKey(null);
                                if (deptKey === 'Collections') {
                                  onSelectCategory('All');
                                } else {
                                  onSelectCategory(deptKey);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-md font-mono-tabular text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                                openMegaKey === deptKey
                                  ? 'bg-[#0B0B0B] text-white'
                                  : 'bg-black/5 text-[#0B0B0B]/70 hover:text-[#0B0B0B]'
                              }`}
                            >
                              {deptKey}
                            </button>
                          )
                        )}
                      </div>

                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#0B0B0B]/60">
                        CODFIT ({CODFIT_BRAND.handle}) · {openMegaKey.toUpperCase()}
                      </div>
                      <h3 className="font-display-cutline text-xl text-[#0B0B0B] uppercase leading-tight">
                        {MEGA_MENU_CONFIG[openMegaKey].title}
                      </h3>
                      <p className="text-xs text-[#0B0B0B]/70 leading-relaxed">
                        {MEGA_MENU_CONFIG[openMegaKey].subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const key = openMegaKey;
                        setOpenMegaKey(null);
                        if (key === 'Collections') {
                          onSelectCategory('All');
                        } else {
                          onSelectCategory(key as MainDepartment);
                        }
                      }}
                      className="inline-flex items-center gap-2 font-mono-tabular text-xs tracking-[0.18em] uppercase text-[#0B0B0B] font-semibold hover:opacity-65 transition-opacity mt-5 whitespace-nowrap cursor-pointer"
                    >
                      <span>View All {openMegaKey}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Middle Column: Category Index */}
                  <div className="col-span-4 grid grid-cols-2 gap-y-2.5 gap-x-6 content-start">
                    {MEGA_MENU_CONFIG[openMegaKey].items.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleMegaItemClick(openMegaKey, item)}
                        className="text-left font-mono-tabular text-xs tracking-[0.13em] uppercase text-[#0B0B0B]/75 hover:text-[#0B0B0B] hover:translate-x-1 transition-all py-1 whitespace-nowrap cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  {/* Right Column: Editorial Lookbook Preview */}
                  <div className="col-span-4 relative overflow-hidden rounded-xl border border-black/10 h-52 group">
                    <LuxuryImage
                      src={MEGA_MENU_CONFIG[openMegaKey].image}
                      alt={MEGA_MENU_CONFIG[openMegaKey].title}
                      className={`w-full h-full object-cover ${
                        openMegaKey === 'Clothing' ? 'object-top' : 'object-center'
                      } group-hover:scale-105 transition-transform duration-700`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
                      <span className="font-mono-tabular text-[10px] tracking-[0.22em] uppercase text-[#E8E8E8]">
                        @CODFIT._ DROP SPOTLIGHT
                      </span>
                      <span className="font-display-cutline text-base text-white mt-0.5 uppercase">
                        {MEGA_MENU_CONFIG[openMegaKey].title}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Smooth Full-Screen Navigation Menu Drawer (Mobile & Desktop Menu Button) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 bg-white/97 backdrop-blur-2xl text-[#0B0B0B] z-[60] overflow-y-auto px-6 sm:px-12 py-7 flex flex-col justify-between"
          >
            {/* Top Header Row inside Full-Screen Menu */}
            <div className="max-w-[1360px] w-full mx-auto flex items-center justify-between border-b border-black/10 pb-5">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateView('home');
                }}
                className="inline-flex items-center gap-2.5 text-[#0B0B0B]"
              >
                <img
                  src={CODFIT_BRAND.logoPath}
                  alt="CODFIT"
                  className="w-7 h-7 rounded-full object-cover border border-black/20"
                />
                <span className="font-display-cutline text-xl tracking-[0.06em] uppercase text-[#0B0B0B]">
                  CODFIT
                </span>
              </a>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onToggleSearch) {
                      onToggleSearch();
                    } else {
                      onNavigateView('catalog');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/15 font-mono-tabular text-[11px] tracking-[0.14em] uppercase text-[#0B0B0B] cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                  className="p-2 rounded-lg border border-black/15 text-[#0B0B0B] hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center Navigation Columns */}
            <div className="max-w-[1360px] w-full mx-auto py-8 space-y-8">
              <div className="flex flex-wrap items-center gap-4 border-b border-black/10 pb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('home');
                  }}
                  className="font-display-cutline text-2xl sm:text-3xl text-[#0B0B0B] uppercase tracking-tight hover:opacity-65 cursor-pointer"
                >
                  HOME
                </button>
                <span className="text-black/25">/</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSelectCategory('All');
                  }}
                  className="font-display-cutline text-2xl sm:text-3xl text-[#0B0B0B] uppercase tracking-tight hover:opacity-65 cursor-pointer"
                >
                  SHOP ALL
                </button>
                <span className="text-black/25">/</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('home');
                    setTimeout(() => {
                      document.getElementById('codfit-lookbook-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 220);
                  }}
                  className="font-display-cutline text-2xl sm:text-3xl text-[#0B0B0B] uppercase tracking-tight hover:opacity-65 cursor-pointer"
                >
                  LOOKBOOK
                </button>
                <span className="text-black/25">/</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('home');
                    setTimeout(() => {
                      document.getElementById('brand-story-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 220);
                  }}
                  className="font-display-cutline text-2xl sm:text-3xl text-[#0B0B0B] uppercase tracking-tight hover:opacity-65 cursor-pointer"
                >
                  ABOUT
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {(Object.keys(MEGA_MENU_CONFIG) as (keyof typeof MEGA_MENU_CONFIG)[]).map(
                  (groupKey) => (
                    <div key={groupKey} className="space-y-3">
                      <div className="font-display-cutline text-lg text-[#0B0B0B] tracking-wider uppercase">
                        {groupKey}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                        {MEGA_MENU_CONFIG[groupKey].items.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleMegaItemClick(groupKey, item)}
                            className="text-left font-mono-tabular text-xs tracking-[0.14em] uppercase text-[#0B0B0B]/75 hover:text-[#0B0B0B] py-1 cursor-pointer"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Bottom Utility Row */}
            <div className="max-w-[1360px] w-full mx-auto pt-6 border-t border-black/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('account');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-black/20 font-mono-tabular text-xs tracking-[0.16em] uppercase text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                >
                  Account &amp; Wishlist ({wishlistCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('studio3d');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-black/20 font-mono-tabular text-xs tracking-[0.16em] uppercase text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                >
                  3D Studio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateView('admin');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-black/20 font-mono-tabular text-xs tracking-[0.16em] uppercase text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors cursor-pointer"
                >
                  Admin Suite
                </button>
              </div>

              <div className="font-mono-tabular text-[11px] tracking-[0.18em] uppercase text-[#0B0B0B]/60">
                CODFIT ({CODFIT_BRAND.handle}) · FW/2026
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
