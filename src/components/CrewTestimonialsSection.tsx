import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { CmsBrandInfo, Product } from '../types.ts';

interface CrewTestimonialsSectionProps {
  brand: CmsBrandInfo;
  products: Product[];
  onOpenProduct: (product: Product) => void;
}

const MAIN_QUOTE_TEXT =
  '“The Star-Dust Navy Plaid drapes effortlessly right out of the box — heavyweight cotton and clean boutique stitching.”';

export const CrewTestimonialsSection: React.FC<CrewTestimonialsSectionProps> = ({
  brand,
  products,
  onOpenProduct,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const quoteRef = useRef<HTMLQuoteElement | null>(null);
  const cursorWrapRef = useRef<HTMLSpanElement | null>(null);
  const avatarRef = useRef<HTMLImageElement | null>(null);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const roleRef = useRef<HTMLDivElement | null>(null);
  const cardsGridRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const hasStartedRef = useRef(false);
  const metaCardsRevealedRef = useRef(false);

  const tokenizedWords = useMemo(() => {
    const rawTokens = MAIN_QUOTE_TEXT.split(/(\s+)/);
    let globalCharIndex = 0;
    return rawTokens.map((token) => {
      const isSpace = /^\s+$/.test(token);
      const chars = Array.from(token).map((ch) => ({
        ch,
        idx: globalCharIndex++,
        isSpace,
      }));
      return { token, isSpace, chars };
    });
  }, []);

  const totalCharCount = useMemo(
    () => tokenizedWords.reduce((acc, t) => acc + t.chars.length, 0),
    [tokenizedWords]
  );

  const leadProduct = useMemo(
    () =>
      products.find((p) => p.id === 'cf-cl-004') ||
      products.find((p) => p.category === 'Shirts') ||
      products[0],
    [products]
  );

  const crewReviews = useMemo(() => {
    const prod1 =
      products.find((p) => p.id === 'cf-sg-001') ||
      products.find((p) => p.department === 'Sunglasses') ||
      products[0];
    const prod2 =
      products.find((p) => p.id === 'cf-cl-011') ||
      products.find((p) => p.category === 'T-Shirts') ||
      products[0];
    const prod3 =
      products.find((p) => p.id === 'cf-cl-008') ||
      products.find((p) => p.id === 'cf-cl-007') ||
      products.find((p) => p.category === 'Shirts') ||
      products[0];

    return [
      {
        quote:
          '"Picked up the RB0502S Jet Black Polarized sunglasses for the coastal glare around Chavakkad — unmatched optical clarity and zero frame fatigue."',
        author: 'FAZHAN — CHAVAKKAD',
        avatar: prod1?.primaryImage || '',
        product: prod1,
      },
      {
        quote:
          '"The heavyweight 290 GSM Burgundy Archive Tee holds its boxy streetwear drape effortlessly through the Guruvayoor weather."',
        author: 'AJMAL — GURUVAYOOR',
        avatar: prod2?.primaryImage || '',
        product: prod2,
      },
      {
        quote:
          '"Ordered the Olive-Charcoal Heritage Check Shirt for evening rides around Pavaratty. The brushed flannel weave and fit are top tier."',
        author: 'SHANAVAS — PAVARATTY',
        avatar: prod3?.primaryImage || '',
        product: prod3,
      },
    ];
  }, [products]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const quoteEl = quoteRef.current;
    const cursorEl = cursorWrapRef.current;
    if (!sectionEl || !quoteEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const activeCharNodes = charRefs.current
      .slice(0, totalCharCount)
      .filter(Boolean) as HTMLSpanElement[];
    const activeCards = cardRefs.current.filter(Boolean) as HTMLDivElement[];

    if (reducedMotion) {
      if (eyebrowRef.current) gsap.set(eyebrowRef.current, { opacity: 1, y: 0 });
      activeCharNodes.forEach((node) => {
        node.style.opacity = '1';
        node.style.transform = 'translate3d(0, 0, 0)';
      });
      if (cursorEl) cursorEl.style.display = 'none';
      if (avatarRef.current) gsap.set(avatarRef.current, { opacity: 1, scale: 1 });
      if (nameRef.current) gsap.set(nameRef.current, { opacity: 1, y: 0 });
      if (roleRef.current) gsap.set(roleRef.current, { opacity: 1, y: 0 });
      if (activeCards.length) gsap.set(activeCards, { opacity: 1, y: 0 });
      return;
    }

    if (eyebrowRef.current) gsap.set(eyebrowRef.current, { opacity: 0, y: 14 });
    if (avatarRef.current) gsap.set(avatarRef.current, { opacity: 0, scale: 0.86 });
    if (nameRef.current) gsap.set(nameRef.current, { opacity: 0, y: 12 });
    if (roleRef.current) gsap.set(roleRef.current, { opacity: 0, y: 12 });
    if (activeCards.length) gsap.set(activeCards, { opacity: 0, y: 24 });
    if (cursorEl) {
      cursorEl.style.opacity = '0';
      cursorEl.style.display = 'block';
    }

    const timeoutIds: number[] = [];
    let isCancelled = false;

    const revealAuthorAndCards = (immediateDelayOffset = 0) => {
      if (metaCardsRevealedRef.current || isCancelled) return;
      metaCardsRevealedRef.current = true;

      if (avatarRef.current) {
        gsap.to(avatarRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.55,
          delay: immediateDelayOffset,
          ease: 'power3.out',
        });
      }
      if (nameRef.current) {
        gsap.to(nameRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: immediateDelayOffset + 0.1,
          ease: 'power3.out',
        });
      }
      if (roleRef.current) {
        gsap.to(roleRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: immediateDelayOffset + 0.2,
          ease: 'power3.out',
        });
      }
      if (activeCards.length) {
        gsap.to(activeCards, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.12,
          delay: immediateDelayOffset + 0.28,
          ease: 'power3.out',
        });
      }
    };

    const positionCursorAtChar = (charNode: HTMLSpanElement, edge: 'left' | 'right') => {
      if (!cursorEl || !quoteEl) return;
      const charRect = charNode.getBoundingClientRect();
      const quoteRect = quoteEl.getBoundingClientRect();
      if (charRect.height === 0) return;

      const rawX =
        edge === 'left' ? charRect.left - quoteRect.left : charRect.right - quoteRect.left;
      const clampedX = Math.max(
        0,
        Math.min(rawX + (edge === 'right' ? 1.5 : 0), quoteRect.width - 3)
      );
      const topY = charRect.top - quoteRect.top + charRect.height * 0.12;
      const cursorHeight = Math.max(18, Math.round(charRect.height * 0.78));

      cursorEl.style.height = `${cursorHeight}px`;
      cursorEl.style.transform = `translate3d(${clampedX}px, ${topY}px, 0)`;
    };

    const startSequence = () => {
      if (hasStartedRef.current || isCancelled) return;
      hasStartedRef.current = true;

      if (eyebrowRef.current) {
        gsap.to(eyebrowRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
        });
      }

      const isMobile = window.innerWidth < 768;
      const charDelayMs = isMobile ? 22 : 29;

      const startTypingTimer = window.setTimeout(() => {
        if (isCancelled) return;
        const firstNode = charRefs.current[0];
        if (firstNode && cursorEl) {
          positionCursorAtChar(firstNode, 'left');
          cursorEl.style.opacity = '1';
        }

        let currentIdx = 0;

        const stepNextChar = () => {
          if (isCancelled) return;
          if (currentIdx >= totalCharCount) {
            const fadeTimer = window.setTimeout(() => {
              if (isCancelled) return;
              if (cursorEl) {
                cursorEl.style.opacity = '0';
              }
              const hideTimer = window.setTimeout(() => {
                if (isCancelled || !cursorEl) return;
                cursorEl.style.display = 'none';
              }, 420);
              timeoutIds.push(hideTimer);
            }, 460);
            timeoutIds.push(fadeTimer);

            revealAuthorAndCards(0.05);
            return;
          }

          const node = charRefs.current[currentIdx];
          if (node) {
            node.style.opacity = '1';
            node.style.transform = 'translate3d(0, 0, 0)';
            if (node.dataset.space !== 'true') {
              positionCursorAtChar(node, 'right');
            }
          }

          currentIdx += 1;
          const nextTimer = window.setTimeout(stepNextChar, charDelayMs);
          timeoutIds.push(nextTimer);
        };

        stepNextChar();
      }, 220);

      timeoutIds.push(startTypingTimer);
    };

    const triggerThreshold = window.innerWidth < 768 ? 0.25 : 0.3;
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= triggerThreshold * 0.9) {
            startSequence();
            sectionObserver.disconnect();
            break;
          }
        }
      },
      { threshold: [triggerThreshold, 0.3, 0.45] }
    );
    sectionObserver.observe(sectionEl);

    let cardsObserver: IntersectionObserver | null = null;
    if (cardsGridRef.current) {
      cardsObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && hasStartedRef.current) {
              revealAuthorAndCards(0);
              cardsObserver?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.2 }
      );
      cardsObserver.observe(cardsGridRef.current);
    }

    return () => {
      isCancelled = true;
      sectionObserver.disconnect();
      cardsObserver?.disconnect();
      timeoutIds.forEach((id) => window.clearTimeout(id));
    };
  }, [totalCharCount]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#ECECE9] text-[#0B0B0B] border-b border-black/15 overflow-x-hidden"
    >
      <div className="max-w-[1340px] mx-auto py-14 sm:py-20 lg:py-24 px-5 sm:px-6 lg:px-12 space-y-10 sm:space-y-14">
        {/* Top Centered Editorial Pull-Quote */}
        <div className="text-center space-y-5 sm:space-y-6">
          <div
            ref={eyebrowRef}
            className="font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#0B0B0B]/70 will-change-transform"
          >
            WHAT THE CREW SAYS
          </div>

          <blockquote
            ref={quoteRef}
            aria-label={MAIN_QUOTE_TEXT}
            className="relative text-[#0B0B0B] font-normal tracking-[-0.02em] leading-[1.38] md:leading-[1.24] max-w-3xl mx-auto"
            style={{ fontSize: 'clamp(1.625rem, 4.2vw, 2.65rem)' }}
          >
            <span aria-hidden="true" className="block">
              {tokenizedWords.map((wordObj, wordIdx) =>
                wordObj.isSpace ? (
                  <React.Fragment key={`sp-${wordIdx}`}>
                    {wordObj.chars.map((charObj) => (
                      <span
                        key={charObj.idx}
                        ref={(el) => {
                          charRefs.current[charObj.idx] = el;
                        }}
                        data-space="true"
                        className="opacity-0 transition-opacity duration-150 ease-out"
                      >
                        {charObj.ch}
                      </span>
                    ))}
                  </React.Fragment>
                ) : (
                  <span key={`wd-${wordIdx}`} className="inline-block whitespace-nowrap">
                    {wordObj.chars.map((charObj) => (
                      <span
                        key={charObj.idx}
                        ref={(el) => {
                          charRefs.current[charObj.idx] = el;
                        }}
                        className="inline-block opacity-0 translate-y-[3px] will-change-[opacity,transform]"
                        style={{
                          transition:
                            'opacity 160ms ease-out, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        {charObj.ch}
                      </span>
                    ))}
                  </span>
                )
              )}
            </span>

            <span
              ref={cursorWrapRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-400 ease-out will-change-transform"
            >
              <span className="crew-cursor-blink block w-[2px] h-full bg-[#0B0B0B]" />
            </span>
          </blockquote>

          {/* Centered Reviewer Avatar + Verified Buyer Meta */}
          <div className="inline-flex items-center gap-3.5 text-left pt-1">
            {leadProduct?.primaryImage && (
              <img
                ref={avatarRef}
                src={leadProduct.primaryImage}
                alt="Fazhan — Pavaratty"
                className="w-10 h-10 rounded-full object-cover object-top border border-black/20 will-change-transform shrink-0"
              />
            )}
            <div className="font-mono-tabular uppercase">
              <div
                ref={nameRef}
                className="text-[11px] font-semibold tracking-[0.16em] text-[#0B0B0B] will-change-transform"
              >
                FAZHAN — PAVARATTY / CHAVAKKAD
              </div>
              <div
                ref={roleRef}
                className="text-[10px] tracking-[0.16em] text-[#0B0B0B]/60 mt-0.5 will-change-transform"
              >
                VERIFIED BUYER · STAR-DUST NAVY PLAID ({brand.handle})
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Crew Review Cards */}
        <div ref={cardsGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2">
          {crewReviews.map((rev, i) => (
            <div
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              data-cursor="product"
              onClick={() => rev.product && onOpenProduct(rev.product)}
              className="bg-[#F6F6F4] p-6 sm:p-8 flex flex-col justify-between min-h-[165px] sm:min-h-[180px] border border-black/10 hover:border-black/30 hover:-translate-y-0.5 transition-all cursor-pointer will-change-transform"
            >
              <p className="text-sm sm:text-base text-[#0B0B0B] leading-relaxed">{rev.quote}</p>

              <div className="flex items-center gap-3 pt-5 sm:pt-6">
                {rev.avatar && (
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="w-7 h-7 rounded-full object-cover object-top border border-black/15"
                  />
                )}
                <span className="font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#0B0B0B]/75">
                  {rev.author}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Full-Width White Trust Strip */}
      <div className="bg-[#F7F7F5] border-t border-black/10 py-4 sm:py-5 px-5 sm:px-6">
        <div className="max-w-[1340px] mx-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-center font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.15em] sm:tracking-[0.18em] uppercase text-[#0B0B0B]/85">
          <span>FREE SHIPPING OVER ₹5,000</span>
          <span className="hidden sm:inline text-[#0B0B0B]">•</span>
          <span>30-DAY FREE RETURNS</span>
          <span className="hidden sm:inline text-[#0B0B0B]">•</span>
          <span>LIFETIME REPAIRS</span>
          <span className="hidden sm:inline text-[#0B0B0B]">•</span>
          <span>SECURE CHECKOUT</span>
        </div>
      </div>
    </section>
  );
};
