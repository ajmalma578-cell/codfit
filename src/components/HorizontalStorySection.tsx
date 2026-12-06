import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Product } from '../types.ts';
import {
  CODFIT_BRAND,
  CODFIT_SHIRTS_TEES_IMAGES,
  CODFIT_SUNGLASSES_IMAGES,
  CODFIT_ACCESSORIES_IMAGES,
} from '../data/catalog.ts';
import { LuxuryImage } from './LuxuryImage.tsx';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalStorySectionProps {
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onExploreAll: () => void;
}

export const HorizontalStorySection: React.FC<HorizontalStorySectionProps> = ({
  products,
  onOpenProduct,
  onExploreAll,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bgTypographyRef = useRef<HTMLDivElement>(null);

  const findProduct = (id: string) =>
    products.find((p) => p.id === id) || products[0];

  const editorialSlides = [
    {
      index: '01',
      eyebrow: 'SILHOUETTE 01 · SHIRTING',
      title: 'HERITAGE CHECK',
      caption: 'Olive-charcoal brushed flannel styled with relaxed denim proportions.',
      image: CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
      cropClass: 'object-top',
      product: findProduct('cf-cl-008'),
    },
    {
      index: '02',
      eyebrow: 'SILHOUETTE 02 · ARCHIVE TEE',
      title: 'TAROT EYELET',
      caption: '420 GSM vintage acid-wash jersey detailed with brushed collar grommets.',
      image: CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
      cropClass: 'object-top',
      product: findProduct('cf-cl-009'),
    },
    {
      index: '03',
      eyebrow: 'SILHOUETTE 03 · EYEWEAR',
      title: 'VELOCITY Y2K',
      caption: 'Curved UV400 mirror shields built for high-contrast glare & night transit.',
      image: CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
      cropClass: 'object-center',
      product: findProduct('cf-sg-005'),
    },
    {
      index: '04',
      eyebrow: 'SILHOUETTE 04 · HARDWARE',
      title: 'PAVÉ GOTHIC CROSS',
      caption: '316L stainless steel snake chain topped with dark floral bale & pavé CZ.',
      image: CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
      cropClass: 'object-center',
      product: findProduct('cf-ac-006'),
    },
    {
      index: '05',
      eyebrow: 'SILHOUETTE 05 · SHIRTING',
      title: 'STAR-DUST PLAID',
      caption: 'Midnight navy brushed twill button-down finished with cosmic star print.',
      image: CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
      cropClass: 'object-top',
      product: findProduct('cf-cl-004'),
    },
    {
      index: '06',
      eyebrow: 'SILHOUETTE 06 · JEWELLERY',
      title: 'EMERALD 4-POINT STAR',
      caption: 'Sculpted translucent sage-emerald star charm on a high-shine snake chain.',
      image: CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
      cropClass: 'object-center',
      product: findProduct('cf-ac-010'),
    },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const bgType = bgTypographyRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const getDistance = () => Math.max(0, track.scrollWidth - section.clientWidth + 96);

      const scrollTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(850, getDistance() * 0.85)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      if (bgType) {
        gsap.fromTo(
          bgType,
          { xPercent: 4 },
          {
            xPercent: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: () => `+=${Math.max(850, getDistance() * 0.85)}`,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      return () => {
        scrollTween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="horizontal-story-section"
      className="relative bg-[#050505] text-white border-b border-white/15 overflow-hidden py-16 lg:py-20"
    >
      {/* Oversized Parallax Background Typography (Different Speed from Images) */}
      <div
        ref={bgTypographyRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 left-0 whitespace-nowrap font-display-cutline uppercase text-white/[0.04] leading-none tracking-[-0.04em] will-change-transform"
        style={{ fontSize: 'clamp(5.5rem, 16vw, 15rem)' }}
      >
        CODFIT · THE TRANSIT SERIES · FW26 · {CODFIT_BRAND.handle}
      </div>

      {/* Section Top Header */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-6 lg:px-12 pb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="font-mono-tabular text-[11px] tracking-[0.22em] uppercase text-[#BDBDBD]">
            EDITORIAL STORYTELLING REEL · SCROLL TO ADVANCE
          </div>
          <h2
            className="font-display-cutline text-white uppercase tracking-[-0.035em] leading-none"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
          >
            CAMPAIGN SEQUENCE.
          </h2>
        </div>

        <button
          type="button"
          onClick={onExploreAll}
          className="px-5 py-2.5 border border-white/30 text-white font-mono-tabular text-[10px] tracking-[0.18em] uppercase hover:bg-white hover:text-[#0B0B0B] transition-colors cursor-pointer"
        >
          ARCHIVE CATALOGUE ↗
        </button>
      </div>

      {/* Horizontal Scroll Track (Pinned Scroll on Desktop, Smooth Swipe Strip on Mobile/Tablet) */}
      <div className="relative z-10 px-6 lg:px-12 overflow-x-auto lg:overflow-visible snap-x snap-mandatory">
        <div
          ref={trackRef}
          className="flex items-stretch gap-6 lg:gap-8 w-max will-change-transform"
        >
          {editorialSlides.map((slide) => (
            <article
              key={slide.index}
              onClick={() => slide.product && onOpenProduct(slide.product)}
              data-cursor="product"
              className="snap-start w-[78vw] sm:w-[340px] lg:w-[400px] shrink-0 bg-[#0B0B0B] border border-white/15 hover:border-white/45 transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-[4/4.6] bg-[#141414] overflow-hidden">
                <LuxuryImage
                  src={slide.image}
                  alt={slide.title}
                  className={`w-full h-full object-cover ${slide.cropClass} group-hover:scale-105 transition-transform duration-700`}
                />
                <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.2em] text-white uppercase">
                  FRAME {slide.index}
                </div>
                <div className="absolute bottom-3 right-3 bg-white text-[#0B0B0B] px-3 py-1.5 font-mono-tabular text-[10px] font-bold tracking-[0.16em] uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                  INSPECT ↗
                </div>
              </div>

              <div className="p-5 space-y-2">
                <div className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#BDBDBD]">
                  {slide.eyebrow}
                </div>
                <h3 className="font-display-cutline text-xl sm:text-2xl text-white uppercase tracking-[-0.02em] hover-underline-anim">
                  {slide.title}
                </h3>
                <p className="text-xs text-[#E8E8E8]/80 leading-relaxed line-clamp-2">
                  {slide.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
