import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/**
 * useLenisScroll
 * Silky editorial inertial scrolling synchronized with GSAP ScrollTrigger.
 */
export function useLenisScroll(locked) {
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [locked]);

  return lenisRef;
}

/**
 * LuxuryClickFeedback
 * Refined laptop/desktop mouse-click ripple + champagne-rose micro-sparkle burst
 * and subtle magnetic cursor halo (automatically disabled on touch-only screens
 * and prefers-reduced-motion; zero DOM leaks).
 */
export function LuxuryClickFeedback() {
  const layerRef = useRef(null);
  const haloRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const isFinePointer = window.matchMedia?.("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return undefined;

    const layer = layerRef.current;
    const halo = haloRef.current;
    if (!layer || !halo) return undefined;

    let rafId = 0;
    const pos = { x: -100, y: -100, tx: -100, ty: -100, active: false };

    const onMove = (e) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!pos.active) {
        pos.active = true;
        halo.style.opacity = "1";
      }
      const interactive = e.target?.closest?.("button, a, [role='button'], .ed-portrait-card");
      halo.classList.toggle("is-hovering", Boolean(interactive));
    };

    const onLeave = () => {
      pos.active = false;
      halo.style.opacity = "0";
    };

    const onClickDown = (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const burst = document.createElement("div");
      burst.className = "luxury-click-burst";
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;

      const ringOuter = document.createElement("span");
      ringOuter.className = "click-ring-outer";
      const ringInner = document.createElement("span");
      ringInner.className = "click-ring-inner";
      burst.appendChild(ringOuter);
      burst.appendChild(ringInner);

      const angles = [0, 60, 120, 180, 240, 300];
      angles.forEach((deg) => {
        const spark = document.createElement("span");
        spark.className = "click-spark-petal";
        spark.style.setProperty("--spark-angle", `${deg}deg`);
        burst.appendChild(spark);
      });

      layer.appendChild(burst);

      halo.classList.add("is-clicking");
      window.setTimeout(() => halo.classList.remove("is-clicking"), 240);
      window.setTimeout(() => {
        if (burst.parentNode === layer) layer.removeChild(burst);
      }, 680);
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      pos.x += (pos.tx - pos.x) * 0.16;
      pos.y += (pos.ty - pos.y) * 0.16;
      halo.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
    };
    tick();

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onClickDown, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onClickDown);
    };
  }, []);

  return (
    <div ref={layerRef} className="luxury-cursor-layer" aria-hidden="true">
      <div ref={haloRef} className="luxury-cursor-halo" />
    </div>
  );
}

/**
 * FullscreenHeroBackdrop
 * Full-screen (100vw x 100svh) edge-to-edge changing images & HD looping video showcase
 * with smooth crossfades, slow Ken Burns motion, and interactive bottom cinema controls.
 */
export function FullscreenHeroBackdrop({
  slides,
  activeIndex,
  paused,
  onSelect,
  onTogglePause,
  lang,
  children,
}) {
  const videoRefs = useRef({});
  const total = slides.length;
  const activeSlide = slides[activeIndex] || slides[0];

  useEffect(() => {
    slides.forEach((slide, i) => {
      const vid = videoRefs.current[slide.id];
      if (!vid) return;
      vid.muted = true;
      vid.defaultMuted = true;
      if (i === activeIndex && !paused) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, paused, slides]);

  return (
    <section className="ed-hero-fullscreen" aria-label="Browlicious Showcase">
      {/* Edge-to-edge full-screen changing images & HD video layer */}
      <div className="hero-fs-media-layer">
        {slides.map((slide, i) => {
          const isActive = i === activeIndex;
          return (
            <div
              key={slide.id}
              className={`hero-fs-slide ${isActive ? "is-active" : ""}`}
              aria-hidden={!isActive}
            >
              {slide.type === "video" ? (
                <video
                  ref={(el) => {
                    videoRefs.current[slide.id] = el;
                  }}
                  src={slide.videoSrc}
                  poster={slide.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-label="Browlicious Studio HD Film"
                >
                  <source src={slide.videoSrc} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={slide.image}
                  alt={slide.title || ""}
                  className="hero-fs-slide-img"
                  style={{
                    "--pos-desktop": slide.objectPosition || "center center",
                    "--pos-mobile": slide.mobilePosition || slide.objectPosition || "center center",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Logo-tinted luxury directional scrim for crisp white typography */}
      <div className="hero-fs-scrim" aria-hidden="true" />

      {/* Main Hero Copy, CTAs & Stats */}
      <div className="ed-shell hero-fs-inner">{children}</div>

      {/* Interactive Bottom Cinema Slide Switcher (Images + HD Video) */}
      <div className="hero-fs-controls-wrap">
        <div className="ed-shell hero-fs-controls-bar">
          <div className="hero-fs-now-playing">
            <button
              type="button"
              className="hero-fs-play-btn"
              onClick={onTogglePause}
              aria-label={paused ? "Resume hero showcase" : "Pause hero showcase"}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <div className="hero-fs-now-text">
              <span className="hero-fs-counter">
                {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                {activeSlide?.type === "video" ? " · HD FILM" : ""}
              </span>
              <strong>
                {lang === "ta" && activeSlide?.titleTa
                  ? activeSlide.titleTa
                  : activeSlide?.title}
              </strong>
            </div>
          </div>

          <div
            className="hero-fs-slide-tabs"
            role="tablist"
            aria-label="Full-screen hero slides"
          >
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                className={`hero-fs-tab ${i === activeIndex ? "is-active" : ""} ${
                  paused ? "is-paused" : ""
                }`}
                onClick={() => onSelect(i)}
              >
                <span className="hero-fs-tab-label">
                  {String(i + 1).padStart(2, "0")}{" "}
                  {lang === "ta" && slide.labelTa ? slide.labelTa : slide.label}
                </span>
                <span className="hero-fs-tab-track">
                  <span className="hero-fs-tab-fill" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * HeroMediaShowcase
 * Auto-crossfading luxury visual reel ("images that change") with slow Ken Burns motion,
 * clickable slide progress timeline, and pause/play toggle.
 */
export function HeroMediaShowcase({ slides, onBook, lang }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = slides.length;

  useEffect(() => {
    if (paused || total <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  const current = slides[index] || slides[0];

  return (
    <div className="hero-reel-card">
      <div className="hero-reel-viewport">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`hero-reel-slide ${i === index ? "is-active" : ""}`}
            aria-hidden={i !== index}
          >
            <img src={slide.image} alt={slide.alt} />
          </div>
        ))}
        <div className="hero-reel-scrim" />

        <div className="hero-reel-top-row">
          <span className="hero-reel-tag">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
            {lang === "ta" ? slideLabel(current, "ta") : current.label}
          </span>
          <button
            type="button"
            className="hero-reel-pause"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>

        <div className="hero-reel-bottom">
          <div className="hero-reel-caption-row">
            <div>
              <strong>{lang === "ta" ? current.titleTa || current.title : current.title}</strong>
              <span>{lang === "ta" ? current.subTa || current.sub : current.sub}</span>
            </div>
            {current.ctaService && (
              <button
                type="button"
                className="hero-reel-mini-cta"
                onClick={() => onBook(current.ctaService)}
              >
                {lang === "ta" ? "முன்பதிவு" : "Book"}
                <ArrowUpRight size={13} />
              </button>
            )}
          </div>

          <div className="hero-reel-bars" role="tablist" aria-label="Hero showcase slides">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${slide.label}`}
                className={`hero-reel-bar ${i === index ? "is-active" : ""} ${
                  paused ? "is-paused" : ""
                }`}
                onClick={() => setIndex(i)}
              >
                <span className="hero-reel-bar-fill" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function slideLabel(slide, lang) {
  return lang === "ta" && slide.labelTa ? slide.labelTa : slide.label;
}

/**
 * useEditorialReveal
 * Smooth Mobile & Desktop GSAP ScrollTrigger choreography:
 * - `.ed-reveal`: clean editorial fade-lift
 * - `.ed-scroll-card`: smooth staggered card reveal
 * - `.ed-curtain`: silk clip-path photography unveil + zoom settle
 * - `.ed-collage-back` / `.ed-collage-front`: opposing dual-speed parallax
 * - `.ed-parallax-img`: scrubbed vertical parallax
 * - `.ed-journey-progress-fill`: scroll-scrubbed 7-step journey progress line
 * - `.ed-count`: snappy guaranteed-final-value counters
 */
export function useEditorialReveal(containerRef, routeKey) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // 1. Modern Hero Scroll-Zoom, Parallax & Soft Bottom-Radius Morph
      const heroStage = el.querySelector(".ed-hero-fullscreen");
      const heroMedia = el.querySelector(".hero-fs-media-layer");
      const heroInner = el.querySelector(".hero-fs-inner");
      if (heroStage && heroMedia) {
        gsap.fromTo(
          heroMedia,
          { scale: 1, yPercent: 0 },
          {
            scale: 1.12,
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: heroStage,
              start: "top top",
              end: "bottom top",
              scrub: 0.75,
            },
          },
        );
        gsap.fromTo(
          heroStage,
          { borderBottomLeftRadius: "0px", borderBottomRightRadius: "0px" },
          {
            borderBottomLeftRadius: "32px",
            borderBottomRightRadius: "32px",
            ease: "none",
            scrollTrigger: {
              trigger: heroStage,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      }
      if (heroStage && heroInner) {
        gsap.fromTo(
          heroInner,
          { y: 0, opacity: 1 },
          {
            y: -48,
            opacity: 0.12,
            ease: "none",
            scrollTrigger: {
              trigger: heroStage,
              start: "top top",
              end: "75% top",
              scrub: 0.65,
            },
          },
        );
      }

      // 2. Scroll-Scrubbed Kinetic Typography Velocity Ribbon
      const kineticBand = el.querySelector(".ed-kinetic-scroll-band");
      const kineticLeft = el.querySelector(".ed-kinetic-track-left");
      const kineticRight = el.querySelector(".ed-kinetic-track-right");
      if (kineticBand && kineticLeft) {
        gsap.fromTo(
          kineticLeft,
          { xPercent: 0 },
          {
            xPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: kineticBand,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
            },
          },
        );
      }
      if (kineticBand && kineticRight) {
        gsap.fromTo(
          kineticRight,
          { xPercent: -14 },
          {
            xPercent: 2,
            ease: "none",
            scrollTrigger: {
              trigger: kineticBand,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
            },
          },
        );
      }

      // 3. Apple/Dior Cinema Frame Scale-Expand on Scroll
      el.querySelectorAll(".ed-scroll-expand").forEach((frame) => {
        gsap.fromTo(
          frame,
          { scale: 0.91, y: 26, opacity: 0.72 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top 92%",
              end: "top 34%",
              scrub: 0.7,
            },
          },
        );
      });

      // 4. Editorial Baseline Mask-Wipe Section Titles
      el.querySelectorAll(".ed-section-title").forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 30, opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.85,
            ease: "power4.out",
            clearProps: "transform,opacity,clipPath",
            scrollTrigger: {
              trigger: heading,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      el.querySelectorAll(".ed-reveal").forEach((node) => {
        gsap.fromTo(
          node,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: node,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      // 5. Modern 3D Perspective Lift & Unfold Cards
      el.querySelectorAll(".ed-scroll-card").forEach((card, idx) => {
        gsap.fromTo(
          card,
          { y: 46, opacity: 0, scale: 0.95, rotateX: 6, transformPerspective: 900 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotateX: 0,
            duration: 0.76,
            delay: (idx % 4) * 0.055,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              once: true,
            },
          },
        );
      });

      // 6. Live Center-Viewport Spotlight Illumination on 7-Step Journey Cards
      el.querySelectorAll(".ed-journey-card").forEach((stepCard) => {
        ScrollTrigger.create({
          trigger: stepCard,
          start: "top 68%",
          end: "bottom 32%",
          toggleClass: "is-spotlight",
        });
      });

      el.querySelectorAll(".ed-curtain").forEach((frame) => {
        const img = frame.querySelector("img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(8% 0% 0% 0% round 20px)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0% round 20px)",
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "clipPath,opacity",
            scrollTrigger: {
              trigger: frame,
              start: "top 88%",
              once: true,
            },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.09 },
            {
              scale: 1,
              duration: 1.15,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: frame,
                start: "top 88%",
                once: true,
              },
            },
          );
        }
      });

      const collageStage = el.querySelector(".ed-layered-collage");
      const collageBack = el.querySelector(".ed-collage-back");
      const collageFront = el.querySelector(".ed-collage-front");
      if (collageStage && collageBack) {
        gsap.fromTo(
          collageBack,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: collageStage,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      }
      if (collageStage && collageFront) {
        gsap.fromTo(
          collageFront,
          { yPercent: 10 },
          {
            yPercent: -10,
            ease: "none",
            scrollTrigger: {
              trigger: collageStage,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      }

      el.querySelectorAll(".ed-parallax-img").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement || img,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.05,
            },
          },
        );
      });

      const progressBar = el.querySelector(".ed-journey-progress-fill");
      const journeyWrap = el.querySelector(".ed-horizon-section");
      if (progressBar && journeyWrap) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: journeyWrap,
              start: "top 76%",
              end: "bottom 72%",
              scrub: 0.7,
            },
          },
        );
      }

      el.querySelectorAll(".ed-count").forEach((node) => {
        const target = Number(node.getAttribute("data-target") || 0);
        const suffix = node.getAttribute("data-suffix") || "";
        if (!target) return;
        const counter = { val: Math.round(target * 0.25) };
        gsap.to(counter, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 92%",
            once: true,
          },
          onUpdate: () => {
            node.textContent = `${Math.round(counter.val).toLocaleString("en-IN")}${suffix}`;
          },
          onComplete: () => {
            node.textContent = `${target.toLocaleString("en-IN")}${suffix}`;
          },
        });
      });
    }, el);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 160);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [containerRef, routeKey]);
}

/**
 * Tilt3DCard
 * Perspective 3D luxury card with silky specular sheen on hover.
 */
export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 5,
  onClick,
  style,
}) {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);
    el.style.setProperty("--tilt-rx", `${rotateX.toFixed(2)}deg`);
    el.style.setProperty("--tilt-ry", `${rotateY.toFixed(2)}deg`);
    el.style.setProperty("--sheen-x", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--sheen-y", `${(py * 100).toFixed(1)}%`);
    el.classList.add("is-tilting");
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
    el.classList.remove("is-tilting");
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-3d-card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      style={style}
    >
      <div className="tilt-3d-sheen" aria-hidden="true" />
      {children}
    </div>
  );
}

/**
 * ReserveOrbitBadge
 * Animated dashed-orbit circular CTA seal.
 */
export function ReserveOrbitBadge({
  eyebrow = "RESERVE NOW",
  label = "Free Consult",
  onClick,
}) {
  return (
    <button
      type="button"
      className="reserve-orbit-btn"
      onClick={onClick}
      aria-label={`${eyebrow} ${label}`}
    >
      <span className="reserve-orbit-dashed" aria-hidden="true" />
      <span className="reserve-orbit-inner">
        <span className="reserve-orbit-eyebrow">{eyebrow}</span>
        <strong className="reserve-orbit-label">{label}</strong>
        <ArrowUpRight size={18} strokeWidth={1.8} />
      </span>
    </button>
  );
}

/**
 * ScrollProgressLine
 * Hairline deep berry-rose reading progress bar.
 */
export function ScrollProgressLine() {
  const barRef = useRef(null);

  useEffect(() => {
    const update = () => {
      if (!barRef.current) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
      barRef.current.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-fill" />
    </div>
  );
}

/**
 * PolaroidDeck
 * Interactive fanned 3D Polaroid client stories deck.
 */
export function PolaroidDeck({ stories, lang, onInspectService, onBook }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = stories.length;

  const goPrev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const goNext = () => setActiveIndex((i) => (i + 1) % total);

  const active = stories[activeIndex] || stories[0];
  const rotations = [0, -7, 6, -4, 5];

  return (
    <div className="polaroid-showcase-grid">
      <div className="polaroid-stage" aria-live="polite">
        {stories.map((story, idx) => {
          const offset = (idx - activeIndex + total) % total;
          const isFront = offset === 0;
          const depthIndex = Math.min(offset, 4);
          const rot = rotations[depthIndex] || 0;
          const shiftX =
            offset === 0 ? 0 : offset % 2 === 1 ? -depthIndex * 16 : depthIndex * 16;
          const shiftY = depthIndex * 8;
          const scale = 1 - depthIndex * 0.045;
          const zIndex = total - offset;

          return (
            <button
              key={story.id}
              type="button"
              onClick={() => (isFront ? goNext() : setActiveIndex(idx))}
              className={`polaroid-card ${isFront ? "is-front" : ""}`}
              style={{
                zIndex,
                transform: `translate3d(${shiftX}px, ${shiftY}px, ${-depthIndex * 32}px) rotate(${rot}deg) scale(${scale})`,
                opacity: offset > 3 ? 0.35 : 1,
              }}
              aria-label={`View ${story.client} ${story.treatment} transformation`}
            >
              <div className="polaroid-photo-wrap">
                <img
                  src={story.image}
                  alt={`${story.treatment} healed result for ${story.client}`}
                  loading="lazy"
                />
                <span className="polaroid-healed-chip">{story.healedTime}</span>
              </div>
              <div className="polaroid-caption-bar">
                <span className="polaroid-client">{story.client}</span>
                <span className="polaroid-treatment">{story.treatment}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="polaroid-editorial-panel">
        <span className="ed-eyebrow ed-eyebrow-light">
          {lang === "ta" ? "வாடிக்கையாளர் அனுபவங்கள்" : "Client Stories"}
        </span>
        <h3 className="polaroid-panel-title">
          {lang === "ta" ? (
            <>
              உண்மையான <em>குணமடைந்த முடிவுகள்</em>
            </>
          ) : (
            <>
              Real clients, <em>healed beauty.</em>
            </>
          )}
        </h3>

        <blockquote className="polaroid-quote">
          “{lang === "ta" ? active.quoteTa : active.quoteEn}”
        </blockquote>

        <div className="polaroid-meta-row">
          <div>
            <strong>{active.client}</strong>
            <span>
              {active.treatment} · {active.location}
            </span>
          </div>
          <span className="polaroid-counter">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        <div className="polaroid-controls-row">
          <div className="polaroid-nav-arrows">
            <button
              type="button"
              className="circle-arrow-btn"
              onClick={goPrev}
              aria-label="Previous client story"
            >
              <ArrowLeft size={18} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              className="circle-arrow-btn"
              onClick={goNext}
              aria-label="Next client story"
            >
              <ArrowRight size={18} strokeWidth={1.6} />
            </button>
          </div>

          <div className="polaroid-cta-links">
            <button
              type="button"
              className="ed-btn-glass"
              onClick={() => onInspectService(active.slug)}
            >
              {lang === "ta" ? "சிகிச்சை விவரம்" : "Explore Treatment"}
            </button>
            <button
              type="button"
              className="ed-btn-rose"
              onClick={() => onBook(active.treatment)}
            >
              {lang === "ta" ? "முன்பதிவு செய்க" : "Book Similar Look"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * BeforeAfterCompare
 * Precision interactive healed-result drag comparator.
 */
export function BeforeAfterCompare({
  beforeImg,
  afterImg,
  labelBefore,
  labelAfter,
  caption,
  position,
  onChangePosition,
}) {
  const stageRef = useRef(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    onChangePosition(Math.min(Math.max(pct, 4), 96));
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="ba-editorial-frame">
      <div
        ref={stageRef}
        className="ba-editorial-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <img
          src={afterImg}
          alt={labelAfter}
          className="ba-stage-img"
          draggable={false}
        />
        <div
          className="ba-before-clip"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImg}
            alt={labelBefore}
            className="ba-stage-img"
            draggable={false}
          />
        </div>

        <div className="ba-divider-line" style={{ left: `${position}%` }}>
          <div className="ba-divider-knob" aria-hidden="true">
            <Sparkles size={14} strokeWidth={1.6} />
          </div>
        </div>

        <span className="ba-tag ba-tag-before">{labelBefore}</span>
        <span className="ba-tag ba-tag-after">{labelAfter}</span>

        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          onChange={(e) => onChangePosition(Number(e.target.value))}
          aria-label="Compare before and healed after result"
          className="ba-a11y-range"
        />
      </div>
      {caption && <p className="ba-editorial-caption">{caption}</p>}
    </div>
  );
}
