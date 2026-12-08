import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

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
      duration: 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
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
 * useEditorialReveal
 * Orchestrates rich beauty-magazine GSAP ScrollTrigger animations:
 * - `.ed-reveal`: smooth upward editorial glide
 * - `.ed-curtain`: silk clip-path image curtain unveil + gentle zoom settle
 * - `.ed-parallax-img`: continuous scrubbed scroll parallax inside frames
 * - `.ed-count`: animated stat counter on scroll entry
 * - `.ed-journey-progress-fill`: scroll-scrubbed 7-step timeline line draw
 * - `.ed-hero-float`: scroll-linked hero frame parallax lift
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
      // 1. Smooth editorial block reveals
      el.querySelectorAll(".ed-reveal").forEach((node) => {
        gsap.fromTo(
          node,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: node,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      // 2. Silk clip-path curtain unveils for photography
      el.querySelectorAll(".ed-curtain").forEach((frame) => {
        const img = frame.querySelector("img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(10% 0% 0% 0% round 16px)", opacity: 0.35 },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            opacity: 1,
            duration: 1.05,
            ease: "power3.out",
            clearProps: "clipPath,opacity",
            scrollTrigger: {
              trigger: frame,
              start: "top 86%",
              once: true,
            },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.12 },
            {
              scale: 1,
              duration: 1.25,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: frame,
                start: "top 86%",
                once: true,
              },
            },
          );
        }
      });

      // 3. Continuous scrubbed scroll parallax on feature photographs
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
              scrub: 1.1,
            },
          },
        );
      });

      // 4. Hero frame scroll depth glide
      const heroFloat = el.querySelector(".ed-hero-float");
      const heroSec = el.querySelector(".ed-hero");
      if (heroFloat && heroSec) {
        gsap.to(heroFloat, {
          y: -38,
          ease: "none",
          scrollTrigger: {
            trigger: heroSec,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      // 5. Scroll-scrubbed timeline progress fill in 7-step journey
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
              start: "top 72%",
              end: "bottom 75%",
              scrub: 0.8,
            },
          },
        );
      }

      // 6. Animated numerical counters on scroll
      el.querySelectorAll(".ed-count").forEach((node) => {
        const target = Number(node.getAttribute("data-target") || 0);
        const suffix = node.getAttribute("data-suffix") || "";
        if (!target) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.45,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(counter.val);
            node.textContent = `${rounded.toLocaleString("en-IN")}${suffix}`;
          },
        });
      });
    }, el);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [containerRef, routeKey]);
}

/**
 * Tilt3DCard
 * Perspective 3D luxury card with silky rose-pearl specular sheen on pointer hover.
 */
export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 6,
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
 * CircularEmblem
 * Rotating luxury circular couture seal on soft blush-pearl glass.
 */
export function CircularEmblem({
  text = "BROWLICIOUS • PMU CLINIC & ACADEMY • ",
  size = 104,
  onClick,
  ariaLabel = "Scroll to explore",
}) {
  return (
    <button
      type="button"
      className="circular-emblem-btn"
      style={{ width: `${size}px`, height: `${size}px` }}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <svg
        viewBox="0 0 140 140"
        className="circular-emblem-svg"
        aria-hidden="true"
      >
        <defs>
          <path
            id="browlicious-circle-text"
            d="M 70, 70 m -53, 0 a 53,53 0 1,1 106,0 a 53,53 0 1,1 -106,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="none"
          stroke="rgba(216, 86, 135, 0.38)"
          strokeWidth="1"
        />
        <text
          fill="#280d1e"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="2.2"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath href="#browlicious-circle-text" startOffset="2%">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="circular-emblem-center" aria-hidden="true">
        ✦
      </span>
    </button>
  );
}

/**
 * ScrollProgressLine
 * Hairline couture rose-gold progress bar along top edge.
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
            offset === 0 ? 0 : offset % 2 === 1 ? -depthIndex * 18 : depthIndex * 18;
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
 * Precision interactive healed-result drag comparator with smooth pointer + keyboard support.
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
