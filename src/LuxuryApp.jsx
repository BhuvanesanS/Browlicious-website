import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Compass,
  Gem,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import "./luxury-clinic.css";
import { TRANSLATIONS } from "./translations";
import {
  ACADEMY_COURSES,
  ACADEMY_FAQS,
  ASSETS,
  BLOG_EDITORIAL_PLAN,
  BROW_COMPARISON_TABLE,
  CLIENT_JOURNEY_STEPS,
  CLINIC_FAQS,
  CLINIC_INFO,
  INDIVIDUAL_SERVICES,
  TRANSFORMATION_STORIES,
} from "./contentData";
import { GoldenRatioScene } from "./components/GoldenRatioScene";
import {
  BeforeAfterCompare,
  CircularEmblem,
  PolaroidDeck,
  ScrollProgressLine,
  Tilt3DCard,
  useEditorialReveal,
  useLenisScroll,
} from "./components/MotionPrimitives";

const PILLAR_ICONS = [
  Compass,
  Palette,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  GraduationCap,
];

function useNavigation() {
  const [currentPath, setCurrentPath] = useState(
    typeof window !== "undefined" ? window.location.pathname || "/" : "/",
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || "/");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (path) => {
    if (path !== currentPath) {
      window.history.pushState({}, "", path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return { currentPath, navigate };
}

export function LuxuryApp() {
  const { currentPath, navigate } = useNavigation();
  const appRef = useRef(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("browlicious_lang") || "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("browlicious_lang", lang);
    } catch {
      // Ignore storage quota / privacy mode issues
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Booking Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingService, setBookingService] = useState("Microblading");
  const [bookingDate, setBookingDate] = useState("Tomorrow");
  const [bookingTime, setBookingTime] = useState("10:30 AM");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [bookingSent, setBookingSent] = useState(false);

  // Before/After Comparator State
  const [baPosition, setBaPosition] = useState(50);
  const [activeBaTab, setActiveBaTab] = useState("Brows");

  // Timed Consultation Popup
  const [showConsultPopup, setShowConsultPopup] = useState(false);
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("browlicious_consult_popup_seen");
      if (!seen) {
        const timer = window.setTimeout(() => {
          setShowConsultPopup(true);
          sessionStorage.setItem("browlicious_consult_popup_seen", "true");
        }, 12000);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
    return undefined;
  }, []);

  const overlayActive = bookingOpen || showConsultPopup || mobileMenuOpen;

  // Lenis inertial smooth scrolling + GSAP ScrollTrigger reveals
  const lenisRef = useLenisScroll(overlayActive);
  useEditorialReveal(appRef, currentPath);

  // Scroll back to top via Lenis on route changes
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentPath, lenisRef]);

  // Smart scroll-aware header (hides bronze announcement bar, collapses cleanly on scroll down)
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 36);
      if (y > 220 && y > lastY + 8 && !overlayActive) {
        setHideHeader(true);
      } else if (y < lastY - 6 || y <= 140) {
        setHideHeader(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlayActive]);

  // Body scroll lock & Escape key handler for overlays
  useEffect(() => {
    if (overlayActive) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setBookingOpen(false);
        setShowConsultPopup(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [overlayActive]);

  const openBookingFor = (serviceName) => {
    if (serviceName) setBookingService(serviceName);
    setBookingSent(false);
    setBookingOpen(true);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const trimmedName = clientName.trim();
    const trimmedPhone = clientPhone.trim();
    if (!trimmedName || !trimmedPhone) {
      window.alert(
        lang === "ta"
          ? "உங்கள் பெயர் மற்றும் தொலைபேசி எண்ணை உள்ளிடவும்."
          : "Please provide your name and phone number.",
      );
      return;
    }

    const message = [
      "✨ *NEW APPOINTMENT ENQUIRY - BROWLICIOUS CHENNAI*",
      "---------------------------------------",
      `👤 *Client Name:* ${trimmedName}`,
      `📞 *Mobile:* ${trimmedPhone}`,
      `📧 *Email:* ${clientEmail.trim() || "Not provided"}`,
      `💄 *Treatment / Course:* ${bookingService}`,
      `📅 *Preferred Date:* ${bookingDate}`,
      `⏰ *Preferred Time:* ${bookingTime}`,
      `📝 *Notes / Goals:* ${clientNotes.trim() || "None"}`,
      "---------------------------------------",
      "Please confirm my booking slot and send clinic details.",
    ].join("\n");

    window.open(
      `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setBookingSent(true);
  };

  const navItems = [
    {
      path: "/services",
      label: lang === "ta" ? "சிகிச்சைகள்" : "Services",
      drawerLabel: t.nav.services,
      match: (p) => p.startsWith("/services"),
    },
    {
      path: "/academy",
      label: lang === "ta" ? "அகாடமி" : "Academy",
      drawerLabel: t.nav.academy,
      match: (p) => p === "/academy",
    },
    {
      path: "/aftercare",
      label: lang === "ta" ? "பயணம்" : "Journey",
      drawerLabel: t.nav.journey,
      match: (p) => p === "/aftercare" || p === "/journey",
    },
    {
      path: "/testimonials",
      label: lang === "ta" ? "முடிவுகள்" : "Results",
      drawerLabel: lang === "ta" ? "வாடிக்கையாளர் மாற்றங்கள்" : "Transformations",
      match: (p) => p === "/testimonials",
    },
    {
      path: "/about",
      label: lang === "ta" ? "பற்றி" : "About",
      drawerLabel: t.nav.about,
      match: (p) => p === "/about",
    },
    {
      path: "/blog",
      label: lang === "ta" ? "இதழ்" : "Journal",
      drawerLabel: t.nav.blog,
      match: (p) => p.startsWith("/blog") || p === "/resources",
    },
    {
      path: "/contact",
      label: lang === "ta" ? "தொடர்பு" : "Contact",
      drawerLabel: t.nav.contact,
      match: (p) => p === "/contact",
    },
  ];

  // Route selection
  let PageContent = null;
  if (currentPath === "/" || currentPath === "") {
    PageContent = (
      <HomePage
        navigate={navigate}
        onBook={openBookingFor}
        baPosition={baPosition}
        setBaPosition={setBaPosition}
        activeBaTab={activeBaTab}
        setActiveBaTab={setActiveBaTab}
        lang={lang}
        t={t}
      />
    );
  } else if (currentPath === "/about") {
    PageContent = (
      <AboutPage navigate={navigate} onBook={openBookingFor} t={t} lang={lang} />
    );
  } else if (currentPath === "/services") {
    PageContent = (
      <ServicesDirectoryPage
        navigate={navigate}
        onBook={openBookingFor}
        t={t}
        lang={lang}
      />
    );
  } else if (currentPath.startsWith("/services/")) {
    const slug = currentPath.replace("/services/", "").replace(/\/$/, "").trim();
    const serviceData = INDIVIDUAL_SERVICES[slug];
    PageContent = serviceData ? (
      <IndividualServicePage
        service={serviceData}
        navigate={navigate}
        onBook={openBookingFor}
        t={t}
        lang={lang}
      />
    ) : (
      <ServicesDirectoryPage
        navigate={navigate}
        onBook={openBookingFor}
        t={t}
        lang={lang}
      />
    );
  } else if (currentPath === "/aftercare" || currentPath === "/journey") {
    PageContent = (
      <JourneyAftercarePage
        navigate={navigate}
        onBook={openBookingFor}
        t={t}
        lang={lang}
      />
    );
  } else if (currentPath === "/academy") {
    PageContent = (
      <AcademyPage navigate={navigate} onBook={openBookingFor} t={t} lang={lang} />
    );
  } else if (currentPath === "/testimonials") {
    PageContent = (
      <TestimonialsPage
        navigate={navigate}
        onBook={openBookingFor}
        baPosition={baPosition}
        setBaPosition={setBaPosition}
        activeBaTab={activeBaTab}
        setActiveBaTab={setActiveBaTab}
        t={t}
        lang={lang}
      />
    );
  } else if (currentPath.startsWith("/blog") || currentPath === "/resources") {
    PageContent = (
      <BlogPage navigate={navigate} onBook={openBookingFor} t={t} lang={lang} />
    );
  } else if (currentPath === "/contact") {
    PageContent = (
      <ContactPage navigate={navigate} onBook={openBookingFor} t={t} lang={lang} />
    );
  } else {
    PageContent = (
      <HomePage
        navigate={navigate}
        onBook={openBookingFor}
        baPosition={baPosition}
        setBaPosition={setBaPosition}
        activeBaTab={activeBaTab}
        setActiveBaTab={setActiveBaTab}
        lang={lang}
        t={t}
      />
    );
  }

  return (
    <div ref={appRef} className="browlicious-atelier">
      <ScrollProgressLine />

      {/* ====================================================================
          PHIACADEMY-INSPIRED BRONZE ANNOUNCEMENT BAR + FIXED EDITORIAL HEADER
          ==================================================================== */}
      <div
        className={`ed-header-shell ${isScrolled ? "is-scrolled" : ""} ${
          hideHeader ? "is-hidden-nav" : ""
        }`}
      >
        <aside className="ed-topbar" aria-label="Clinic Announcement">
          <div className="ed-shell ed-topbar-inner">
            <div className="ed-topbar-left">
              <span>{t.topbar.location}</span>
              <span className="ed-topbar-dot"> • </span>
              <span className="ed-topbar-long">{t.topbar.announcement}</span>
              <span className="ed-topbar-short">
                {lang === "ta" ? "5,000+ வாடிக்கையாளர்கள்" : "5,000+ Happy Clients"}
              </span>
            </div>
            <div className="ed-topbar-right">
              <a href={`tel:${CLINIC_INFO.phoneCall}`} className="ed-topbar-link">
                <Phone size={12} strokeWidth={2} />
                {CLINIC_INFO.phone}
              </a>
              <a
                href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
                  "Hello Browlicious! I would like to book a consultation.",
                )}`}
                target="_blank"
                rel="noreferrer"
                className="ed-topbar-link"
              >
                <MessageCircle size={12} strokeWidth={2} />
                {t.topbar.whatsApp}
              </a>
            </div>
          </div>
        </aside>

        <header className="ed-navbar">
          <div className="ed-shell ed-navbar-inner">
            <button
              type="button"
              className="ed-brand-btn"
              onClick={() => navigate("/")}
            >
              <span className="ed-brand-crest" aria-hidden="true">
                <svg viewBox="0 0 44 44" width="38" height="38">
                  <defs>
                    <linearGradient id="crestGold" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#e8cea7" />
                      <stop offset="0.5" stopColor="#a37c51" />
                      <stop offset="1" stopColor="#75522f" />
                    </linearGradient>
                  </defs>
                  <circle cx="22" cy="22" r="20" fill="#0d0b0a" stroke="url(#crestGold)" strokeWidth="1.2" />
                  <circle cx="22" cy="22" r="16.5" fill="none" stroke="rgba(215,183,140,0.32)" strokeWidth="0.6" />
                  <text
                    x="22"
                    y="28.5"
                    textAnchor="middle"
                    fill="#f2f1f0"
                    fontFamily="Old Standard TT, Georgia, serif"
                    fontSize="20"
                  >
                    B
                  </text>
                </svg>
              </span>
              <span className="ed-brand-text">
                <span className="ed-brand-name">Browlicious</span>
                <span className="ed-brand-sub">PMU Clinic &amp; Academy</span>
              </span>
            </button>

            <nav className="ed-nav-links" aria-label="Primary Navigation">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className={`ed-nav-link ${item.match(currentPath) ? "active" : ""}`}
                  onClick={() => navigate(item.path)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="ed-nav-right">
              <div
                className="ed-lang-switch"
                role="group"
                aria-label="Language Switcher"
              >
                <button
                  type="button"
                  className={`ed-lang-btn ${lang === "en" ? "active" : ""}`}
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`ed-lang-btn ${lang === "ta" ? "active" : ""}`}
                  onClick={() => setLang("ta")}
                  aria-pressed={lang === "ta"}
                >
                  தமிழ்
                </button>
              </div>

              <button
                type="button"
                className="ed-btn-gold ed-btn-sm"
                onClick={() => openBookingFor("Free Consultation")}
              >
                {lang === "ta" ? "முன்பதிவு" : "Book Consult"}
                <ArrowUpRight size={14} strokeWidth={2} />
              </button>

              <button
                type="button"
                className="ed-mobile-trigger"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={20} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* ====================================================================
          MOBILE FULLSCREEN EDITORIAL DRAWER
          ==================================================================== */}
      {mobileMenuOpen && (
        <div className="ed-mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div>
            <div className="ed-drawer-top">
              <span className="ed-brand-name">Browlicious</span>
              <button
                type="button"
                className="ed-modal-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="ed-drawer-nav">
              <button
                type="button"
                className={`ed-drawer-link ${currentPath === "/" ? "active" : ""}`}
                onClick={() => {
                  navigate("/");
                  setMobileMenuOpen(false);
                }}
              >
                <span>{t.nav.home}</span>
                <ArrowRight size={18} strokeWidth={1.5} />
              </button>
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className={`ed-drawer-link ${item.match(currentPath) ? "active" : ""}`}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                >
                  <span>{item.drawerLabel || item.label}</span>
                  <ArrowRight size={18} strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            <button
              type="button"
              className="ed-btn-gold"
              style={{ width: "100%" }}
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingFor("Free Consultation");
              }}
            >
              {t.nav.bookConsultation}
              <ArrowUpRight size={15} />
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <a href={`tel:${CLINIC_INFO.phoneCall}`} className="ed-btn-glass">
                <Phone size={14} /> {t.topbar.callNow}
              </a>
              <a
                href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent("Hello Browlicious!")}`}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-glass"
              >
                <MessageCircle size={14} /> {t.topbar.whatsApp}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN ROUTE VIEWPORT
          ==================================================================== */}
      <main id="main-content">{PageContent}</main>

      {/* ====================================================================
          SOLID PURE BLACK EDITORIAL FOOTER (#000000)
          ==================================================================== */}
      <footer className="ed-footer">
        <div className="ed-shell">
          <div className="ed-footer-grid">
            <div className="ed-footer-col">
              <div className="ed-footer-brand">Browlicious</div>
              <span className="ed-footer-sub">{t.footer.brandSub}</span>
              <p className="ed-footer-about">{t.footer.about}</p>
              <div className="ed-action-inline">
                <a
                  href={CLINIC_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-btn-glass ed-btn-sm"
                >
                  Instagram <ArrowUpRight size={13} />
                </a>
                <a
                  href={CLINIC_INFO.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-btn-outline-light ed-btn-sm"
                >
                  {lang === "ta" ? "கூகுள் மேப்" : "Google Maps"}
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>

            <div className="ed-footer-col">
              <h5>{t.footer.colTreatments}</h5>
              <ul className="ed-footer-links">
                <li>
                  <button type="button" onClick={() => navigate("/services/microblading")}>
                    {lang === "ta" ? "மைக்ரோபிளேடிங்" : "Microblading"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/ombre-brows")}>
                    {lang === "ta" ? "ஓம்ப்ரே பவுடர் புருவம்" : "Ombre (Powder) Brows"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/combination-brows")}>
                    {lang === "ta" ? "காம்பினேஷன் புருவம்" : "Combination Brows"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/lip-blush")}>
                    {lang === "ta" ? "லிப் பிளஷ்" : "Lip Blush"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/dark-lip-correction")}>
                    {lang === "ta" ? "கருமை உதடு நீக்கம்" : "Dark Lip Pigmentation"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/eyeliner")}>
                    {lang === "ta" ? "பர்மனென்ட் ஐலைனர்" : "Permanent Eyeliner"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/services/smp-men")}>
                    {lang === "ta" ? "ஸ்கால்ப் மைக்ரோபிக்மென்டேஷன்" : "SMP for Men & Women"}
                  </button>
                </li>
              </ul>
            </div>

            <div className="ed-footer-col">
              <h5>{t.footer.colClinic}</h5>
              <ul className="ed-footer-links">
                <li>
                  <button type="button" onClick={() => navigate("/about")}>
                    {t.nav.about} &amp; Durga
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/testimonials")}>
                    {lang === "ta" ? "வாடிக்கையாளர் மாற்றங்கள்" : "Client Transformations"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/aftercare")}>
                    {lang === "ta" ? "7-படி சிகிச்சை முறை & FAQ" : "7-Step Journey & FAQ"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/academy")}>
                    {t.nav.academy}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/blog")}>
                    {lang === "ta" ? "12-வார அழகு இதழ்" : "Journal & Editorial Hub"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("/contact")}>
                    {lang === "ta" ? "தொடர்பு & கிளினிக் முகவரி" : `${t.nav.contact} & Location`}
                  </button>
                </li>
              </ul>
            </div>

            <div className="ed-footer-col ed-footer-visit">
              <h5>{t.footer.colVisit}</h5>
              <p>
                <b>Browlicious PMU Clinic</b>
                <br />
                {CLINIC_INFO.address}
              </p>
              <p>
                <b>{t.footer.hoursTitle}</b>
                <br />
                {lang === "ta"
                  ? "திங்கள் - ஞாயிறு: 10:00 AM – 8:00 PM (முன்பதிவு மட்டுமே)"
                  : CLINIC_INFO.hours}
              </p>
              <p>
                <b>{t.footer.phoneTitle}</b>
                <br />
                <a href={`tel:${CLINIC_INFO.phoneCall}`} style={{ color: "var(--bronze-light)" }}>
                  {CLINIC_INFO.phone}
                </a>
              </p>
              <a
                href={CLINIC_INFO.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-gold ed-btn-sm"
                style={{ marginTop: "6px" }}
              >
                <MapPin size={13} />
                {lang === "ta" ? "வழிகாட்டுதல் பெறுக" : "Get Directions"}
              </a>
            </div>
          </div>

          <div className="ed-footer-bottom">
            <span>
              © {new Date().getFullYear()} Browlicious | {t.footer.rights}
            </span>
            <div className="ed-footer-lang">
              <span>{lang === "ta" ? "மொழி:" : "Language:"}</span>
              <button
                type="button"
                className={lang === "en" ? "active" : ""}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <span style={{ opacity: 0.35 }}>|</span>
              <button
                type="button"
                className={lang === "ta" ? "active" : ""}
                onClick={() => setLang("ta")}
              >
                தமிழ்
              </button>
            </div>
            <span>{t.footer.sanctuary}</span>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          PERSISTENT FROSTED BOTTOM CONSULTATION BAR (PHIACADEMY SIGNATURE)
          ==================================================================== */}
      {!overlayActive && (
        <aside className="ed-sticky-dock" aria-label="Quick Consultation Bar">
          <div className="ed-shell ed-sticky-dock-inner">
            <div className="ed-dock-info">
              <span className="ed-dock-pulse" aria-hidden="true" />
              <span>
                {lang === "ta"
                  ? "அண்ணா நகர் கிழக்கு, சென்னை · முன்பதிவு மட்டும் · 10:00 AM – 8:00 PM"
                  : "Anna Nagar East, Chennai · Private Appointments · 10:00 AM – 8:00 PM"}
              </span>
            </div>

            <div className="ed-dock-actions">
              <a
                href={`tel:${CLINIC_INFO.phoneCall}`}
                className="ed-btn-glass ed-btn-sm"
              >
                <Phone size={13} />
                {lang === "ta" ? "அழைக்க" : "Call"}
              </a>
              <button
                type="button"
                className="ed-btn-gold ed-btn-sm"
                onClick={() => openBookingFor("Free Consultation")}
              >
                <span className="ed-dock-label-desktop">
                  {lang === "ta" ? "இலவச ஆலோசனை" : "Book Free Consultation"}
                </span>
                <span className="ed-dock-label-mobile">
                  {lang === "ta" ? "முன்பதிவு" : "Book Free"}
                </span>
                <ArrowUpRight size={13} />
              </button>
              <a
                href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
                  "Hello Browlicious! I would like to make an enquiry.",
                )}`}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-glass ed-btn-sm"
              >
                <MessageCircle size={13} />
                {lang === "ta" ? "வாட்ஸ்அப்" : "WhatsApp"}
              </a>
            </div>
          </div>
        </aside>
      )}

      {/* ====================================================================
          REUSABLE BOOKING MODAL
          ==================================================================== */}
      {bookingOpen && (
        <div
          className="ed-modal-backdrop"
          onClick={() => setBookingOpen(false)}
        >
          <div
            className="ed-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-booking-title"
          >
            <div className="ed-modal-header">
              <div>
                <span className="ed-eyebrow ed-eyebrow-gold" style={{ marginBottom: "6px" }}>
                  {t.bookingModal.eyebrow}
                </span>
                <h2 id="modal-booking-title" className="ed-modal-title">
                  {t.bookingModal.title}
                </h2>
              </div>
              <button
                type="button"
                className="ed-modal-close"
                onClick={() => setBookingOpen(false)}
                aria-label="Close booking form"
              >
                <X size={16} />
              </button>
            </div>

            <div className="ed-modal-body">
              <p
                style={{
                  fontSize: "13.5px",
                  color: "var(--ink-muted)",
                  margin: "0 0 20px",
                  lineHeight: 1.65,
                }}
              >
                {t.bookingModal.desc}
              </p>

              {bookingSent ? (
                <div style={{ textAlign: "center", padding: "24px 0" }}>
                  <div
                    style={{
                      width: "54px",
                      height: "54px",
                      borderRadius: "50%",
                      background: "var(--obsidian)",
                      color: "var(--bronze-light)",
                      display: "grid",
                      placeItems: "center",
                      margin: "0 auto 16px",
                    }}
                  >
                    <Check size={24} />
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "26px",
                      fontWeight: 400,
                      margin: "0 0 8px",
                    }}
                  >
                    {t.bookingModal.sentTitle}
                  </h3>
                  <p
                    style={{
                      fontSize: "13.5px",
                      color: "var(--ink-muted)",
                      margin: "0 0 22px",
                    }}
                  >
                    {t.bookingModal.sentDesc}
                  </p>
                  <a
                    href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
                      `Hello Browlicious! I would like to book ${bookingService} on ${bookingDate} for ${clientName}.`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-btn-gold"
                  >
                    {t.bookingModal.btnOpenChat}
                  </a>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit}>
                  <div className="ed-form-grid-2">
                    <div className="ed-field">
                      <label htmlFor="bk-service">{t.bookingModal.serviceLabel}</label>
                      <select
                        id="bk-service"
                        value={bookingService}
                        onChange={(e) => setBookingService(e.target.value)}
                      >
                        {Object.values(INDIVIDUAL_SERVICES).map((s) => (
                          <option key={s.slug} value={s.name}>
                            {s.name} ({s.price})
                          </option>
                        ))}
                        <option value="Browlicious PMU Academy Course">
                          {lang === "ta"
                            ? "பிரௌலிசியஸ் PMU அகாடமி பயிற்சி"
                            : "Browlicious PMU Academy Course"}
                        </option>
                        <option value="General Free Consultation">
                          {lang === "ta"
                            ? "இலவச ஆலோசனைக் கட்டம்"
                            : "General Free Consultation"}
                        </option>
                      </select>
                    </div>

                    <div className="ed-field">
                      <label htmlFor="bk-date">{t.bookingModal.dateLabel}</label>
                      <select
                        id="bk-date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                      >
                        <option value="Today">{lang === "ta" ? "இன்று" : "Today"}</option>
                        <option value="Tomorrow">{lang === "ta" ? "நாளை" : "Tomorrow"}</option>
                        <option value="This Friday">{lang === "ta" ? "இந்த வெள்ளி" : "This Friday"}</option>
                        <option value="This Saturday">{lang === "ta" ? "இந்த சனி" : "This Saturday"}</option>
                        <option value="This Sunday">{lang === "ta" ? "இந்த ஞாயிறு" : "This Sunday"}</option>
                        <option value="Next Week">{lang === "ta" ? "அடுத்த வாரம்" : "Next Week"}</option>
                      </select>
                    </div>
                  </div>

                  <div className="ed-form-grid-2">
                    <div className="ed-field">
                      <label htmlFor="bk-name">{t.bookingModal.nameLabel}</label>
                      <input
                        id="bk-name"
                        type="text"
                        required
                        placeholder={lang === "ta" ? "உங்கள் முழு பெயர்" : "Your full name"}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                      />
                    </div>

                    <div className="ed-field">
                      <label htmlFor="bk-phone">{t.bookingModal.phoneLabel}</label>
                      <input
                        id="bk-phone"
                        type="tel"
                        required
                        placeholder="+91 97103 XXXXX"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ed-form-grid-2">
                    <div className="ed-field">
                      <label htmlFor="bk-time">
                        {lang === "ta" ? "விருப்பமான நேரம்" : "Preferred Slot"}
                      </label>
                      <select
                        id="bk-time"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                      >
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="12:30 PM">12:30 PM</option>
                        <option value="03:00 PM">03:00 PM</option>
                        <option value="05:30 PM">05:30 PM</option>
                      </select>
                    </div>
                    <div className="ed-field">
                      <label htmlFor="bk-email">{t.bookingModal.emailLabel}</label>
                      <input
                        id="bk-email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="bk-notes">{t.bookingModal.notesLabel}</label>
                    <textarea
                      id="bk-notes"
                      rows={2}
                      placeholder={
                        lang === "ta"
                          ? "உங்கள் புருவம் அல்லது உதடு பற்றிய குறிப்புகள்..."
                          : "Tell us a little about your brows, lips or skin goals..."
                      }
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "12px",
                      marginTop: "20px",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      className="ed-btn-outline-dark ed-btn-sm"
                      onClick={() => setBookingOpen(false)}
                    >
                      {t.bookingModal.btnCancel}
                    </button>
                    <button type="submit" className="ed-btn-gold ed-btn-sm">
                      {t.bookingModal.btnConfirm}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TIMED EDITORIAL CONSULTATION POPUP
          ==================================================================== */}
      {showConsultPopup && (
        <div
          className="ed-modal-backdrop"
          onClick={() => setShowConsultPopup(false)}
        >
          <div
            className="ed-popup-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Private consultation invitation"
          >
            <button
              type="button"
              className="ed-modal-close"
              onClick={() => setShowConsultPopup(false)}
              aria-label="Close invitation"
            >
              <X size={16} />
            </button>
            <span className="ed-eyebrow ed-eyebrow-gold" style={{ justifyContent: "center" }}>
              {lang === "ta" ? "தனிப்பட்ட ஆலோசனை" : "Private Atelier Invitation"}
            </span>
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "32px",
                fontWeight: 400,
                lineHeight: 1.15,
                margin: "0 0 14px",
              }}
            >
              {lang === "ta" ? (
                <>
                  தினமும் உங்கள் <em>சிறந்த வசீகர தோற்றம்.</em>
                </>
              ) : (
                <>
                  Your finest features, <em>every single morning.</em>
                </>
              )}
            </h3>
            <p
              style={{
                fontSize: "14px",
                lineHeight: 1.7,
                color: "var(--ink-on-dark-muted)",
                margin: "0 0 26px",
              }}
            >
              {lang === "ta"
                ? "பிரௌலிசியஸ் நிறுவனர் துர்காவுடன் அண்ணா நகர் கிளினிக்கில் இலவச கோல்டன்-ரேஷியோ ஆலோசனை பெறுங்கள்."
                : "Schedule a complimentary Golden Ratio facial mapping consultation with Master Durga at our Anna Nagar clinic."}
            </p>
            <button
              type="button"
              className="ed-btn-gold"
              style={{ width: "100%" }}
              onClick={() => {
                setShowConsultPopup(false);
                openBookingFor("Free Consultation");
              }}
            >
              {t.nav.bookConsultation}
              <ArrowUpRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => setShowConsultPopup(false)}
              style={{
                background: "none",
                border: "none",
                color: "var(--ink-on-dark-soft)",
                fontSize: "11px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                marginTop: "16px",
                cursor: "pointer",
              }}
            >
              {lang === "ta" ? "தொடர்ந்து பார்க்க" : "Continue Exploring"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   PAGE 1: HOME PAGE — 11 COUTURE SECTIONS + REAL-TIME 3D WEBGL
   ========================================================================== */
function HomePage({
  navigate,
  onBook,
  baPosition,
  setBaPosition,
  activeBaTab,
  setActiveBaTab,
  lang,
  t,
}) {
  const [selectedServiceFilter, setSelectedServiceFilter] = useState("Signature");
  const [selectedBrowTab, setSelectedBrowTab] = useState("microblading");

  const allServices = Object.values(INDIVIDUAL_SERVICES);
  const signatureSlugs = [
    "microblading",
    "ombre-brows",
    "combination-brows",
    "lip-blush",
    "dark-lip-correction",
    "eyeliner",
    "smp-men",
    "paramedical",
  ];

  const displayedTreatments =
    selectedServiceFilter === "Signature"
      ? signatureSlugs.map((slug) => INDIVIDUAL_SERVICES[slug]).filter(Boolean)
      : allServices.filter((s) => s.category === selectedServiceFilter);

  const browTechniques = {
    microblading: {
      name: "Microblading",
      price: "₹14,999 (Includes Touch-up)",
      tag: lang === "ta" ? "இயற்கை முடி இழை" : "Natural Hair Strokes",
      headline:
        lang === "ta"
          ? "இயற்கையான மெல்லிய முடி இழை வடிவம்"
          : "Fine hair-stroke brows crafted to blend seamlessly into your natural growth.",
      idealFor:
        lang === "ta"
          ? "சாதாரண மற்றும் உலர் சருமம், இடைவெளி உள்ள புருவங்களுக்கு மிகச் சிறந்தது."
          : "Normal to dry skin, sparse or over-plucked brows seeking a soft, feathery bare-skin finish.",
      healedLook:
        lang === "ta"
          ? "இயற்கை முடி இழைகள் போன்ற அதிநுட்பமான தோற்றம்."
          : "Ultra-fine, realistic strokes following your natural brow flow.",
      bestSkin: lang === "ta" ? "சாதாரண முதல் உலர் சருமம்" : "Normal to Dry Skin",
      longevity: lang === "ta" ? "12 முதல் 18 மாதங்கள்" : "12 to 18 Months",
      slug: "microblading",
      image: ASSETS.testimonialBrowsNaturalImg,
    },
    "ombre-brows": {
      name: "Ombre (Powder) Brows",
      price: "₹15,999 (Includes Touch-up)",
      tag: lang === "ta" ? "பவுடர் கிரேடியன்ட்" : "Soft Powder Gradient",
      headline:
        lang === "ta"
          ? "மென்மையான பவுடர் மேக்கப் புருவ தோற்றம்"
          : "Airy, pixelated brow definition that heals like brushed couture powder.",
      idealFor:
        lang === "ta"
          ? "எண்ணெய் பசை அல்லது கலவை சருமம் உள்ளவர்களுக்கும், நேர்த்தியான மேக்கப் தோற்றம் விரும்புபவர்களுக்கும் ஏற்றது."
          : "Oily, combination, or mature skin types wanting polished symmetry and long retention.",
      healedLook:
        lang === "ta"
          ? "முன்புறம் லேசாகவும் வால் பகுதி நேர்த்தியாகவும் இருக்கும் பவுடர் நிழல்."
          : "Soft misty gradient — translucent at the bulb, crisply sculpted toward the tail.",
      bestSkin: lang === "ta" ? "எண்ணெய் அல்லது கலவை சருமம்" : "Oily to Combination Skin",
      longevity: lang === "ta" ? "18 முதல் 36 மாதங்கள்" : "18 to 36 Months",
      slug: "ombre-brows",
      image: ASSETS.testimonialBrowsResultImg,
    },
    "combination-brows": {
      name: "Combination Brows",
      price: "₹16,999 (Includes Touch-up)",
      tag: lang === "ta" ? "ஹைபிரிட் (ஸ்ட்ரோக் + நிழல்)" : "Hybrid Artistry",
      headline:
        lang === "ta"
          ? "முடி இழை + பவுடர் நிழல் — இரண்டின் சிறந்த சங்கமம்"
          : "Micro-strokes at the front for realism, velvet shading through the arch for depth.",
      idealFor:
        lang === "ta"
          ? "அனைத்து தோல் வகைகளுக்கும் மற்றும் இயற்கையான அடர்த்தி விரும்புபவர்களுக்கும் மிகவும் பிரபலமான தேர்வு."
          : "Virtually every skin type seeking natural front hair strokes paired with defined body density.",
      healedLook:
        lang === "ta"
          ? "முன்புறம் இயற்கை முடி இழைகளும் நடுவிலும் வால் பகுதியிலும் மென்மையான நிழலும்."
          : "Feathered hair strokes at the bulb transitioning into airy shading through the tail.",
      bestSkin: lang === "ta" ? "அனைத்து தோல் வகைகளும்" : "Most Skin Types (Universal)",
      longevity: lang === "ta" ? "18 முதல் 24 மாதங்கள்" : "18 to 24 Months",
      slug: "combination-brows",
      image: ASSETS.browTreatmentImg,
    },
  };

  const activeBrow =
    browTechniques[selectedBrowTab] || browTechniques.microblading;

  const baSlide =
    activeBaTab === "Lips"
      ? {
          before: ASSETS.testimonialLipsRestImg,
          after: ASSETS.testimonialLipsResultImg,
          label:
            lang === "ta"
              ? "லிப் பிளஷ் & நியூட்ராலைசேஷன்"
              : "Lip Blush & Dark Lip Neutralization",
        }
      : activeBaTab === "Eyeliner"
        ? {
            before: ASSETS.testimonialEyelinerBeforeImg,
            after: ASSETS.testimonialEyelinerCloseupImg,
            label: lang === "ta" ? "பர்மனென்ட் ஐலைனர்" : "Lash-Line Permanent Eyeliner",
          }
        : {
            before: ASSETS.browsImg,
            after: ASSETS.testimonialBrowsResultImg,
            label:
              lang === "ta"
                ? "இயற்கையான ஹேர்-ஸ்ட்ரோக் மைக்ரோபிளேடிங்"
                : "Natural Hair-Stroke & Combination Brows",
          };

  const scrollToPhilosophy = () => {
    const el = document.getElementById("atelier-philosophy");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const collageImages = [
    ASSETS.aboutImg,
    ASSETS.browTreatmentImg,
    ASSETS.lipBlushImg,
    ASSETS.testimonialBrowsResultImg,
    ASSETS.academyImg,
    ASSETS.testimonialLipsResultImg,
    ASSETS.galleryFourImg,
    ASSETS.testimonialBrowsNaturalImg,
  ];

  const topMarqueeWords = [
    "GOLDEN RATIO 1.618",
    "MICROBLADING",
    "LIP BLUSH",
    "CLINICAL HYGIENE",
    "BESPOKE PMU",
    "CHENNAI ATELIER",
  ];
  const bottomMarqueeWords = [
    "Natural Elegance",
    "Healed Perfection",
    "Master Durga",
    "Paramedical Restoration",
    "Accredited Academy",
    "Timeless Artistry",
  ];

  return (
    <>
      {/* ====================================================================
          SECTION 1: FULL-VIEWPORT OBSIDIAN HERO + 3D GOLDEN RATIO WEBGL
          ==================================================================== */}
      <section className="ed-hero">
        <GoldenRatioScene variant="hero" />

        <div className="ed-shell ed-hero-grid">
          <div>
            <div className="ed-hero-tag">
              <span className="ed-hero-tag-dot" />
              {t.hero.tag}
            </div>

            <h1 className="ed-hero-h1">
              {t.hero.headlineStart}
              <em>{t.hero.headlineEm}</em>
            </h1>

            <p className="ed-hero-sub">{t.hero.subheadline}</p>

            <div className="ed-hero-ctas">
              <button
                type="button"
                className="ed-btn-gold"
                onClick={() => onBook("Free Consultation")}
              >
                {t.hero.btnConsultation}
                <ArrowUpRight size={15} />
              </button>
              <button
                type="button"
                className="ed-btn-glass"
                onClick={() => navigate("/services")}
              >
                {t.hero.btnTreatments}
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="ed-hero-proof">
              <div className="ed-avatar-stack">
                <img src={ASSETS.testimonialBrowsNaturalImg} alt="Verified Browlicious client" />
                <img src={ASSETS.testimonialLipsResultImg} alt="Verified Lip Blush client" />
                <img src={ASSETS.testimonialBrowsResultImg} alt="Verified Microblading client" />
                <span className="ed-avatar-count">5k+</span>
              </div>
              <div className="ed-proof-copy">
                <span className="ed-proof-stars" aria-label="5 out of 5 stars">
                  ★★★★★
                </span>
                <b>{t.hero.socialProof1}</b>
                <span>{t.hero.socialProof2}</span>
              </div>
            </div>
          </div>

          <div className="ed-hero-visual">
            <Tilt3DCard className="ed-hero-portrait-card" maxTilt={6}>
              <span className="ed-hero-phi-caption">Φ 1.618 · Golden Ratio</span>
              <div className="ed-hero-emblem-anchor">
                <CircularEmblem
                  size={108}
                  onClick={scrollToPhilosophy}
                  ariaLabel="Scroll to Browlicious philosophy"
                />
              </div>
              <div className="ed-hero-portrait-inner">
                <img
                  src={ASSETS.aboutImg}
                  alt="Precision hair-stroke microblading artistry at Browlicious Chennai"
                />
                <div className="ed-hero-portrait-scrim" />
                <div className="ed-hero-portrait-footer">
                  <div className="ed-hero-hygiene-pill">
                    <strong>
                      <ShieldCheck size={14} />
                      {t.hero.hygieneTitle}
                    </strong>
                    <p>{t.hero.hygieneDesc}</p>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: OBSIDIAN GLOBAL MISSION + 5-COLUMN ARCHITECTURAL STATS
          ==================================================================== */}
      <section className="ed-stats-band ed-on-dark">
        <div className="ed-shell">
          <div className="ed-mission-split ed-reveal">
            <div>
              <span className="ed-eyebrow ed-eyebrow-gold">
                {lang === "ta" ? "சென்னையின் முதன்மை அழகியல் மையம்" : "The Browlicious Standard"}
              </span>
              <h2 className="ed-mission-kicker">
                {lang === "ta" ? (
                  <>
                    துல்லியமான கலைநயம். <em>மருத்துவ சுகாதாரம்.</em>
                  </>
                ) : (
                  <>
                    European precision. <em>Medical-grade artistry.</em>
                  </>
                )}
              </h2>
            </div>
            <p className="ed-mission-body">
              {lang === "ta"
                ? "அண்ணா நகர் கிழக்கில் அமைந்துள்ள பிரௌலிசியஸ் கிளினிக் & அகாடமி, ஒவ்வொரு முகத்தின் எலும்பு அமைப்பிற்கும் கோல்டன் ரேஷியோ அளவீட்டின் அடிப்படையில் மென்மையான, இயற்கையான பர்மனன்ட் மேக்கப் சிகிச்சைகளையும், நேரடி பயிற்சிகளையும் வழங்குகிறது."
                : "Inside our Anna Nagar East sanctuary, every brow arch, lip neutralization, scalp density map, and paramedical restoration is engineered with Golden Ratio calipers and REACH-compliant pigments — built to heal soft, authentic, and enduring."}
            </p>
          </div>

          <div className="ed-stats-row ed-reveal">
            <div className="ed-stat-cell">
              <span className="ed-stat-num">5,000+</span>
              <span className="ed-stat-label">
                {lang === "ta" ? "மகிழ்ச்சியான வாடிக்கையாளர்கள்" : "Clients Treated"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num">8+ Yrs</span>
              <span className="ed-stat-label">
                {lang === "ta" ? "மருத்துவ PMU அனுபவம்" : "Clinical Mastery"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num">350+</span>
              <span className="ed-stat-label">
                {lang === "ta" ? "5-நட்சத்திர மதிப்பீடுகள்" : "5-Star Reviews"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num">500+</span>
              <span className="ed-stat-label">
                {lang === "ta" ? "பயிற்சி பெற்ற கலைஞர்கள்" : "Artists Certified"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num">100%</span>
              <span className="ed-stat-label">
                {lang === "ta" ? "ஸ்டெரைல் பாதுகாப்பு" : "Single-Use Sterile"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: WARM ALABASTER BRAND PHILOSOPHY (#f2f1f0)
          ==================================================================== */}
      <section id="atelier-philosophy" className="ed-alabaster-band">
        <div className="ed-shell ed-reveal">
          <span className="ed-eyebrow">{t.philosophy.eyebrow}</span>
          <h2 className="ed-section-title" style={{ maxWidth: "980px" }}>
            {t.philosophy.titleStart}
            <em>{t.philosophy.titleEm}</em>
          </h2>
          <div className="ed-philosophy-rule" />
          <div className="ed-philosophy-grid">
            <p className="ed-philosophy-copy">{t.philosophy.desc}</p>
            <div className="ed-philosophy-actions">
              <p className="ed-philosophy-note">
                {lang === "ta"
                  ? "ஒவ்வொரு சிகிச்சைக்கும் முன் உங்கள் முக அமைப்பிற்கு ஏற்ப வரைந்து காட்டி, உங்கள் முழு ஒப்புதலுக்குப் பிறகே தொடங்குகிறோம்."
                  : "Nothing begins until we map your bone structure, test custom-blended undertone pigments, and receive your complete approval."}
              </p>
              <div className="ed-action-inline">
                <button
                  type="button"
                  className="ed-btn-dark"
                  onClick={() => onBook("Free Consultation")}
                >
                  {t.philosophy.btnConsultation}
                  <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="ed-btn-outline-dark"
                  onClick={() => navigate("/about")}
                >
                  {t.philosophy.btnStory}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4: ALABASTER 4-COLUMN PORTRAIT TREATMENT SHOWCASE + 3D TILT
          ==================================================================== */}
      <section className="ed-treatments-band">
        <div className="ed-shell">
          <div className="ed-section-header-row ed-reveal">
            <div>
              <span className="ed-eyebrow">{t.featuredServices.eyebrow}</span>
              <h2 className="ed-section-title">
                {t.featuredServices.titleStart}
                <em>{t.featuredServices.titleEm}</em>
              </h2>
            </div>
            <p className="ed-lead" style={{ color: "var(--ink-body)", maxWidth: "460px" }}>
              {t.featuredServices.desc}
            </p>
          </div>

          <div className="ed-filter-bar ed-reveal" role="tablist" aria-label="Filter treatments">
            {[
              { key: "Signature", label: lang === "ta" ? "முதன்மை சிகிச்சைகள் (8)" : "Signature Curated (8)" },
              { key: "Brows", label: t.servicesPage.browsTab },
              { key: "Lips & Eyes", label: t.servicesPage.lipsEyesTab },
              { key: "Scalp Micropigmentation", label: t.servicesPage.smpTab },
              { key: "Paramedical Tattooing", label: t.servicesPage.paramedicalTab },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selectedServiceFilter === tab.key}
                className={`ed-filter-pill ${selectedServiceFilter === tab.key ? "active" : ""}`}
                onClick={() => setSelectedServiceFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="ed-portrait-grid-4">
            {displayedTreatments.map((service) => (
              <Tilt3DCard
                key={service.slug}
                className="ed-portrait-card ed-reveal"
                maxTilt={6}
                onClick={() => navigate(`/services/${service.slug}`)}
              >
                <img src={service.image} alt={service.name} loading="lazy" />
                <div className="ed-portrait-scrim" />
                <div className="ed-portrait-top">
                  <span className="ed-portrait-cat">{service.category}</span>
                  <span className="ed-portrait-price">
                    {service.price.split("(")[0].trim()}
                  </span>
                </div>
                <div className="ed-portrait-body">
                  <h3 className="ed-portrait-title">{service.name}</h3>
                  <p className="ed-portrait-sub">{service.headline}</p>
                  <div className="ed-portrait-footer">
                    <span>{service.duration}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      {lang === "ta" ? "விவரம்" : "Explore"} <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div className="ed-center-cta ed-reveal">
            <button
              type="button"
              className="ed-btn-dark"
              onClick={() => navigate("/services")}
            >
              {t.servicesPage.viewAllBtn}
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: INTERACTIVE BROW TECHNIQUE DECISION ATELIER
          ==================================================================== */}
      <section className="ed-brow-guide-band">
        <div className="ed-shell">
          <div className="ed-section-header-row ed-reveal">
            <div>
              <span className="ed-eyebrow">{t.browGuide.eyebrow}</span>
              <h2 className="ed-section-title">{t.browGuide.title}</h2>
            </div>
            <p className="ed-lead" style={{ color: "var(--ink-body)", maxWidth: "460px" }}>
              {t.browGuide.desc}
            </p>
          </div>

          <div className="ed-filter-bar ed-reveal">
            {[
              { key: "microblading", label: lang === "ta" ? "மைக்ரோபிளேடிங்" : "Microblading (Hair Strokes)" },
              { key: "ombre-brows", label: lang === "ta" ? "ஓம்ப்ரே பவுடர் புருவம்" : "Ombre Powder Brows" },
              { key: "combination-brows", label: lang === "ta" ? "காம்பினேஷன் புருவம்" : "Combination Brows (Hybrid)" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`ed-filter-pill ${selectedBrowTab === tab.key ? "active" : ""}`}
                onClick={() => setSelectedBrowTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="ed-guide-card ed-reveal">
            <div className="ed-guide-photo">
              <img src={activeBrow.image} alt={activeBrow.name} loading="lazy" />
            </div>

            <div>
              <span className="ed-guide-tag">{activeBrow.tag}</span>
              <h3 className="ed-guide-title">{activeBrow.name}</h3>
              <p className="ed-guide-headline">{activeBrow.headline}</p>

              <div className="ed-guide-specs">
                <div className="ed-guide-spec-item">
                  <span>{t.browGuide.idealLabel}</span>
                  <b>{activeBrow.idealFor}</b>
                </div>
                <div className="ed-guide-spec-item">
                  <span>{t.browGuide.lookLabel}</span>
                  <b>{activeBrow.healedLook}</b>
                </div>
                <div className="ed-guide-spec-item">
                  <span>{t.browGuide.skinLabel}</span>
                  <b>{activeBrow.bestSkin}</b>
                </div>
                <div className="ed-guide-spec-item">
                  <span>{t.browGuide.longevityLabel}</span>
                  <b>
                    {activeBrow.longevity} · {activeBrow.price}
                  </b>
                </div>
              </div>

              <div className="ed-action-inline">
                <button
                  type="button"
                  className="ed-btn-dark"
                  onClick={() => onBook(activeBrow.name)}
                >
                  {t.browGuide.btnBookThis}
                </button>
                <button
                  type="button"
                  className="ed-btn-outline-dark"
                  onClick={() => navigate(`/services/${activeBrow.slug}`)}
                >
                  {lang === "ta" ? "முழு விவரங்கள்" : "Read Full Guide"}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="ed-table-wrap ed-reveal">
            <table className="ed-table">
              <thead>
                <tr>
                  <th>{t.browGuide.colTechnique}</th>
                  <th>{t.browGuide.colLook}</th>
                  <th>{t.browGuide.colSkin}</th>
                  <th>{t.browGuide.colLongevity}</th>
                  <th>{lang === "ta" ? "பக்கம்" : "Explore"}</th>
                </tr>
              </thead>
              <tbody>
                {BROW_COMPARISON_TABLE.map((row) => (
                  <tr key={row.technique}>
                    <td>
                      <strong style={{ color: "var(--ink-dark)" }}>{row.technique}</strong>
                    </td>
                    <td>{row.look}</td>
                    <td>{row.bestSkin}</td>
                    <td>{row.longevity}</td>
                    <td>
                      <button
                        type="button"
                        className="ed-table-link"
                        onClick={() => navigate(`/services/${row.slug}`)}
                      >
                        {lang === "ta" ? "விவரம் →" : "Details →"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 6: ARCHITECTURAL HORIZON SPLIT (7-STEP PMU JOURNEY)
          ==================================================================== */}
      <section className="ed-horizon-section">
        <div className="ed-shell">
          <div className="ed-horizon-head ed-reveal">
            <span className="ed-eyebrow">{t.homeJourney.eyebrow}</span>
            <h2 className="ed-section-title">{t.homeJourney.title}</h2>
            <p className="ed-lead" style={{ color: "var(--ink-body)" }}>
              {t.homeJourney.desc}
            </p>
          </div>

          <div className="ed-horizon-grid">
            {CLIENT_JOURNEY_STEPS.map((step) => (
              <Tilt3DCard key={step.step} className="ed-journey-card ed-reveal" maxTilt={5}>
                <span className="ed-journey-num">{step.step}</span>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              </Tilt3DCard>
            ))}

            <div className="ed-journey-card ed-journey-cta-card ed-reveal">
              <span className="ed-journey-num" style={{ color: "var(--bronze-light)" }}>
                Φ
              </span>
              <div>
                <h4>
                  {lang === "ta" ? "முழு பராமரிப்பு & கேள்விகள்" : "Healing & Aftercare Guide"}
                </h4>
                <p>
                  {lang === "ta"
                    ? "சிகிச்சைக்குப் பிறகு 7-10 நாட்கள் பராமரிப்பு மற்றும் முழு FAQ வழிகாட்டி."
                    : "Explore our day-by-day healing protocol, contraindications, and complete FAQ."}
                </p>
                <button
                  type="button"
                  className="ed-btn-gold ed-btn-sm"
                  onClick={() => navigate("/aftercare")}
                >
                  {lang === "ta" ? "வழிகாட்டியைக் காண்க" : "Read Aftercare"}
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 7: DUAL OPPOSITE-DIRECTION SERIF MARQUEE (PHIACADEMY)
          ==================================================================== */}
      <section className="ed-marquee-band" aria-label="Atelier Craftsmanship Highlights">
        <div className="ed-marquee-row">
          <div className="ed-marquee-track">
            {[...topMarqueeWords, ...topMarqueeWords].map((word, idx) => (
              <span key={`top-${idx}`} className="ed-marquee-item">
                {word}
                <span className="ed-marquee-sep" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
        <div className="ed-marquee-row is-reverse">
          <div className="ed-marquee-track">
            {[...bottomMarqueeWords, ...bottomMarqueeWords].map((word, idx) => (
              <span key={`bot-${idx}`} className="ed-marquee-item">
                {word}
                <span className="ed-marquee-sep" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 8: BEFORE/AFTER COMPARATOR + FANNED POLAROID SUCCESS DECK
          ==================================================================== */}
      <section className="ed-transformations-band ed-on-dark">
        <div className="ed-shell">
          <div className="ed-ba-layout ed-reveal">
            <div>
              <span className="ed-eyebrow ed-eyebrow-gold">{t.beforeAfter.eyebrow}</span>
              <h2 className="ed-section-title" style={{ color: "#ffffff" }}>
                {t.beforeAfter.title}
              </h2>
              <p
                className="ed-lead"
                style={{ color: "var(--ink-on-dark-muted)", marginBottom: "28px" }}
              >
                {t.beforeAfter.desc}
              </p>

              <div className="ed-filter-bar" style={{ marginBottom: "24px" }}>
                {[
                  { key: "Brows", label: t.beforeAfter.tabBrows },
                  { key: "Lips", label: t.beforeAfter.tabLips },
                  { key: "Eyeliner", label: t.beforeAfter.tabEyeliner },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`ed-filter-pill ed-filter-pill-dark ${
                      activeBaTab === tab.key ? "active" : ""
                    }`}
                    onClick={() => {
                      setActiveBaTab(tab.key);
                      setBaPosition(50);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="ed-btn-outline-light ed-btn-sm"
                onClick={() => navigate("/testimonials")}
              >
                {lang === "ta" ? "அனைத்து மாற்றங்களையும் காண்க" : "View All Client Transformations"}
                <ArrowRight size={14} />
              </button>
            </div>

            <BeforeAfterCompare
              beforeImg={baSlide.before}
              afterImg={baSlide.after}
              labelBefore={t.beforeAfter.labelBefore}
              labelAfter={t.beforeAfter.labelAfter}
              caption={`${baSlide.label} · ${t.beforeAfter.caption}`}
              position={baPosition}
              onChangePosition={setBaPosition}
            />
          </div>

          <div className="ed-reveal">
            <PolaroidDeck
              stories={TRANSFORMATION_STORIES}
              lang={lang}
              onInspectService={(slug) => navigate(`/services/${slug}`)}
              onBook={(treatment) => onBook(treatment)}
            />
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 9: FOUNDER DURGA & BROWLICIOUS ACADEMY DUAL DARK CARDS
          ==================================================================== */}
      <section className="ed-dual-showcase-band ed-on-dark">
        <div className="ed-shell">
          <div className="ed-dual-grid">
            {/* Founder Durga Card */}
            <Tilt3DCard className="ed-feature-dark-card ed-reveal" maxTilt={4}>
              <div className="ed-feature-media">
                <img src={ASSETS.founderImg} alt="Founder Durga - Master PMU Artist Chennai" />
                <div className="ed-feature-media-scrim" />
              </div>
              <div className="ed-feature-content">
                <div>
                  <span className="ed-eyebrow ed-eyebrow-gold">{t.homeFounder.eyebrow}</span>
                  <h3>
                    {t.homeFounder.title} — <em>Master Artist</em>
                  </h3>
                  <p>“{t.homeFounder.quote}”</p>
                  <ul className="ed-cred-list">
                    <li>
                      <Check size={15} className="ed-cred-icon" />
                      {t.homeFounder.cred1}
                    </li>
                    <li>
                      <Check size={15} className="ed-cred-icon" />
                      {t.homeFounder.cred2}
                    </li>
                    <li>
                      <Check size={15} className="ed-cred-icon" />
                      {t.homeFounder.cred3}
                    </li>
                    <li>
                      <Check size={15} className="ed-cred-icon" />
                      {t.homeFounder.cred4}
                    </li>
                  </ul>
                </div>
                <div className="ed-action-inline">
                  <button
                    type="button"
                    className="ed-btn-gold ed-btn-sm"
                    onClick={() => onBook("Consultation with Durga")}
                  >
                    {t.homeFounder.btnBook}
                  </button>
                  <button
                    type="button"
                    className="ed-btn-glass ed-btn-sm"
                    onClick={() => navigate("/about")}
                  >
                    {t.homeFounder.btnStory}
                  </button>
                </div>
              </div>
            </Tilt3DCard>

            {/* Browlicious PMU Academy Card */}
            <Tilt3DCard className="ed-feature-dark-card ed-reveal" maxTilt={4}>
              <div className="ed-feature-media">
                <img src={ASSETS.academyImg} alt="Browlicious PMU Academy Students & Live Model Training" />
                <div className="ed-feature-media-scrim" />
              </div>
              <div className="ed-feature-content">
                <div>
                  <span className="ed-eyebrow ed-eyebrow-gold">{t.academy.eyebrow}</span>
                  <h3>
                    {lang === "ta" ? (
                      <>
                        பிரௌலிசியஸ் <em>PMU அகாடமி</em>
                      </>
                    ) : (
                      <>
                        Train with Masters, <em>Lead the Craft.</em>
                      </>
                    )}
                  </h3>
                  <p>{t.academy.standardsP1}</p>
                  <ul className="ed-cred-list">
                    <li>
                      <GraduationCap size={15} className="ed-cred-icon" />
                      {lang === "ta"
                        ? "6 சான்றளிக்கப்பட்ட படிப்புகள்: புருவம், உதடு, SMP & பாராமெடிக்கல்"
                        : "6 Accredited Courses: Brows, Lips, Eyeliner, SMP & Paramedical"}
                    </li>
                    <li>
                      <Check size={15} className="ed-cred-icon" />
                      {lang === "ta"
                        ? "நேரடி மனித மாடல்கள் பயிற்சி மற்றும் சிறிய வகுப்புகள்"
                        : "Supervised live human model practice inside our real clinic"}
                    </li>
                    <li>
                      <Award size={15} className="ed-cred-icon" />
                      {lang === "ta"
                        ? "500+ வெற்றிகரமான மாணவர்கள் மற்றும் வாழ்நாள் வழிகாட்டல்"
                        : "500+ certified graduates with lifetime mentorship from Durga"}
                    </li>
                  </ul>
                </div>
                <div className="ed-action-inline">
                  <button
                    type="button"
                    className="ed-btn-gold ed-btn-sm"
                    onClick={() => navigate("/academy")}
                  >
                    {lang === "ta" ? "அகாடமி படிப்புகள்" : "Explore Academy"}
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="ed-btn-glass ed-btn-sm"
                    onClick={() => onBook("Academy Discovery Call")}
                  >
                    {t.academy.btnDiscovery}
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 10: SIX UNCOMPROMISING PILLARS + CLINICAL HYGIENE STRIP
          ==================================================================== */}
      <section className="ed-pillars-band">
        <div className="ed-shell">
          <div className="ed-section-header-row ed-reveal">
            <div>
              <span className="ed-eyebrow">{t.pillars.eyebrow}</span>
              <h2 className="ed-section-title">
                {t.pillars.titleStart}
                <em>{t.pillars.titleEm}</em>
              </h2>
            </div>
            <p className="ed-lead" style={{ color: "var(--ink-body)", maxWidth: "460px" }}>
              {t.pillars.desc}
            </p>
          </div>

          <div className="ed-pillars-grid ed-reveal">
            {t.pillars.items.map((item, idx) => {
              const IconComp = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div key={item.title} className="ed-pillar-cell">
                  <div className="ed-pillar-icon-wrap">
                    <IconComp size={20} strokeWidth={1.6} />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </div>
              );
            })}
          </div>

          <div className="ed-safety-row ed-reveal">
            <div className="ed-safety-tile">
              <ShieldCheck size={22} strokeWidth={1.6} />
              <h5>{t.safetyStrip.badge1Title}</h5>
              <p>{t.safetyStrip.badge1Desc}</p>
            </div>
            <div className="ed-safety-tile">
              <Palette size={22} strokeWidth={1.6} />
              <h5>{t.safetyStrip.badge2Title}</h5>
              <p>{t.safetyStrip.badge2Desc}</p>
            </div>
            <div className="ed-safety-tile">
              <Compass size={22} strokeWidth={1.6} />
              <h5>{t.safetyStrip.badge3Title}</h5>
              <p>{t.safetyStrip.badge3Desc}</p>
            </div>
            <div className="ed-safety-tile">
              <Gem size={22} strokeWidth={1.6} />
              <h5>{t.safetyStrip.badge4Title}</h5>
              <p>{t.safetyStrip.badge4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 11: FULL-BLEED DIAGONAL COLLAGE CLOSING CTA
          ==================================================================== */}
      <section className="ed-collage-cta">
        <div className="ed-collage-bg" aria-hidden="true">
          {collageImages.map((src, i) => (
            <div key={i} className="ed-collage-tile">
              <img src={src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
        <div className="ed-collage-scrim" aria-hidden="true" />

        <div className="ed-shell ed-collage-inner ed-reveal">
          <span className="ed-eyebrow ed-eyebrow-gold" style={{ justifyContent: "center" }}>
            {lang === "ta" ? "உங்கள் அடுத்த படி" : "Begin Your Transformation"}
          </span>
          <h2>
            {lang === "ta" ? (
              <>
                தினமும் உங்கள் <em>சிறந்த வசீகர தோற்றம்.</em>
              </>
            ) : (
              <>
                Your finest features, <em>effortlessly timeless.</em>
              </>
            )}
          </h2>
          <p>
            {lang === "ta"
              ? "சென்னை அண்ணா நகர் கிழக்கு கிளினிக்கில் இலவச ஆலோசனை பெறவும். உங்கள் முக அமைப்பிற்கேற்ற நீண்டகால அழகுத் திட்டத்தை வடிவமைக்கிறோம்."
              : "Book your complimentary private consultation in Anna Nagar East, Chennai. Unhurried mapping, honest guidance, and healed artistry crafted for the long term."}
          </p>
          <div className="ed-action-inline" style={{ justifyContent: "center" }}>
            <button
              type="button"
              className="ed-btn-gold"
              onClick={() => onBook("Free Consultation")}
            >
              {t.hero.btnConsultation}
              <ArrowUpRight size={15} />
            </button>
            <button
              type="button"
              className="ed-btn-glass"
              onClick={() => navigate("/contact")}
            >
              {lang === "ta" ? "கிளினிக் முகவரி & தொடர்பு" : "Visit Anna Nagar Clinic"}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

/* ==========================================================================
   PAGE 2: ABOUT US PAGE
   ========================================================================== */
function AboutPage({ navigate, onBook, t, lang }) {
  return (
    <div>
      <section className="ed-page-hero">
        <GoldenRatioScene variant="compact" />
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.about.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.about.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.about.titleStart}
            <em>{t.about.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.about.lead}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-split-2 ed-reveal">
            <div>
              <div className="ed-about-portrait">
                <img src={ASSETS.founderImg} alt="Durga - Founder of Browlicious Chennai" />
              </div>
              <div style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <strong style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 400 }}>
                  {t.about.founderName}
                </strong>
                <span style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--bronze-dark)", fontWeight: 700 }}>
                  {t.about.founderRole}
                </span>
              </div>
            </div>

            <div>
              <span className="ed-eyebrow">
                {lang === "ta" ? "நிறுவனரை சந்தியுங்கள்" : "Meet The Founder"}
              </span>
              <h2 className="ed-section-title">{t.about.storyTitle}</h2>
              <p style={{ fontSize: "15.5px", lineHeight: 1.85, color: "var(--ink-body)", marginBottom: "18px" }}>
                {t.about.story1}
              </p>
              <p style={{ fontSize: "15.5px", lineHeight: 1.85, color: "var(--ink-body)", marginBottom: "18px" }}>
                {t.about.story2}
              </p>
              <p style={{ fontSize: "15.5px", lineHeight: 1.85, color: "var(--ink-body)", marginBottom: "28px" }}>
                {t.about.story3}
              </p>

              <button
                type="button"
                className="ed-btn-dark"
                onClick={() => onBook("Consultation with Durga")}
              >
                {t.about.btnBookDurga}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="ed-stats-band ed-on-dark">
        <div className="ed-shell ed-reveal">
          <span className="ed-eyebrow ed-eyebrow-gold">{t.about.valuesEyebrow}</span>
          <h2 className="ed-section-title" style={{ color: "#ffffff", marginBottom: "40px" }}>
            {t.about.valuesTitleStart}
            <em>{t.about.valuesTitleEm}</em>
          </h2>

          <div className="ed-split-2">
            {[
              {
                num: "01",
                title: lang === "ta" ? "பாதுகாப்பு முதன்மை" : "Safety First",
                desc:
                  lang === "ta"
                    ? "கடுமையான மருத்துவ நடைமுறை: ஒருமுறை மட்டுமே பயன்படுத்தும் ஊசிகள் மற்றும் முன்கூட்டிய ஒவ்வாமை பரிசோதனை."
                    : "Strict clinical protocol: single-use EO-sterilized cartridges, sterile field, and pre-procedure patch testing.",
              },
              {
                num: "02",
                title: lang === "ta" ? "தனிப்பயன் வரைபடம்" : "Golden Ratio Mapping",
                desc:
                  lang === "ta"
                    ? "ஸ்டென்சில்கள் கிடையாது. உங்கள் முக எலும்பு அமைப்பு மற்றும் புன்னகைக்கு ஏற்ப அளவிடப்பட்டு வடிவமைக்கப்படுகிறது."
                    : "Zero stencils. Every arch, lip contour, and liner is mapped with precision calipers to your bone structure.",
              },
              {
                num: "03",
                title: lang === "ta" ? "EU-சான்றளிக்கப்பட்ட நிறமிகள்" : "EU-Certified Pigments",
                desc:
                  lang === "ta"
                    ? "ஹைபோஅலர்ஜெனிக், நிலையான நிறமிகள் நீலமாகவோ சாம்பலாகவோ மாறாமல் அழகாக குணமாகும்."
                    : "Hypoallergenic REACH-compliant pigments formulated to fade gracefully without shifting ash, blue, or salmon.",
              },
              {
                num: "04",
                title: lang === "ta" ? "முழுமையான வழிகாட்டல்" : "Lifetime Mentorship",
                desc:
                  lang === "ta"
                    ? "அகாடமி மாணவர்களுக்கு வாழ்நாள் வழிகாட்டல் மற்றும் கிளினிக் வாடிக்கையாளர்களுக்கு முழுமையான பராமரிப்பு உதவி."
                    : "Continuous post-healing care for every clinic client and lifetime advisory for every Browlicious Academy graduate.",
              },
            ].map((val) => (
              <div key={val.num} className="ed-editorial-box ed-editorial-box-dark">
                <span style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: "28px", color: "var(--bronze-light)" }}>
                  {val.num}
                </span>
                <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 400, margin: "8px 0 10px" }}>
                  {val.title}
                </h3>
                <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.75, color: "var(--ink-on-dark-muted)" }}>
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 3: SERVICES DIRECTORY PAGE (ALL 14 TREATMENTS)
   ========================================================================== */
function ServicesDirectoryPage({ navigate, onBook, t, lang }) {
  const [selectedGroup, setSelectedGroup] = useState("All");
  const groups = [
    { key: "All", label: t.servicesPage.allTab },
    { key: "Brows", label: t.servicesPage.browsTab },
    { key: "Lips & Eyes", label: t.servicesPage.lipsEyesTab },
    { key: "Scalp Micropigmentation", label: t.servicesPage.smpTab },
    { key: "Paramedical Tattooing", label: t.servicesPage.paramedicalTab },
  ];

  const allServices = Object.values(INDIVIDUAL_SERVICES);
  const filtered =
    selectedGroup === "All"
      ? allServices
      : allServices.filter((s) => s.category === selectedGroup);

  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.servicesPage.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.servicesPage.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.servicesPage.titleStart}
            <em>{t.servicesPage.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.servicesPage.lead}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-filter-bar">
            {groups.map((grp) => (
              <button
                key={grp.key}
                type="button"
                className={`ed-filter-pill ${selectedGroup === grp.key ? "active" : ""}`}
                onClick={() => setSelectedGroup(grp.key)}
              >
                {grp.label}
              </button>
            ))}
          </div>

          <div className="ed-cards-grid-3">
            {filtered.map((service) => (
              <Tilt3DCard key={service.slug} className="ed-service-card" maxTilt={4}>
                <div className="ed-service-card-media">
                  <img src={service.image} alt={service.name} loading="lazy" />
                  <span className="ed-service-price-chip">{service.price}</span>
                </div>
                <div className="ed-service-card-body">
                  <span className="ed-service-cat-tag">{service.category}</span>
                  <h3>{service.name}</h3>
                  <p>{service.headline}</p>

                  <div className="ed-spec-strip">
                    <div className="ed-spec-cell">
                      <span>{t.servicesPage.durationLabel}</span>
                      <b>{service.duration}</b>
                    </div>
                    <div className="ed-spec-cell">
                      <span>{t.servicesPage.painLabel}</span>
                      <b>{service.painLevel.split("(")[0].trim()}</b>
                    </div>
                    <div className="ed-spec-cell">
                      <span>{t.servicesPage.healingLabel}</span>
                      <b>{service.healingAndLongevity.split(",")[0].slice(0, 26)}</b>
                    </div>
                  </div>

                  <div className="ed-card-footer-actions">
                    <button
                      type="button"
                      className="ed-btn-dark ed-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onBook(service.name)}
                    >
                      {t.servicesPage.bookBtn}
                    </button>
                    <button
                      type="button"
                      className="ed-btn-outline-dark ed-btn-sm"
                      onClick={() => navigate(`/services/${service.slug}`)}
                    >
                      {t.servicesPage.detailsBtn}
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div style={{ marginTop: "76px" }}>
            <span className="ed-eyebrow">
              {lang === "ta" ? "ஒப்பீட்டு வழிகாட்டி" : "Comparison Guide"}
            </span>
            <h2 className="ed-section-title" style={{ fontSize: "clamp(28px, 3vw, 40px)" }}>
              {t.servicesPage.tableTitle}
            </h2>
            <div className="ed-table-wrap">
              <table className="ed-table">
                <thead>
                  <tr>
                    <th>{t.servicesPage.thTechnique}</th>
                    <th>{t.servicesPage.thLook}</th>
                    <th>{t.servicesPage.thSkin}</th>
                    <th>{t.servicesPage.thLongevity}</th>
                    <th>{lang === "ta" ? "விவரங்கள்" : "Details"}</th>
                  </tr>
                </thead>
                <tbody>
                  {BROW_COMPARISON_TABLE.map((row) => (
                    <tr key={row.technique}>
                      <td>
                        <strong>{row.technique}</strong>
                      </td>
                      <td>{row.look}</td>
                      <td>{row.bestSkin}</td>
                      <td>{row.longevity}</td>
                      <td>
                        <button
                          type="button"
                          className="ed-table-link"
                          onClick={() => navigate(`/services/${row.slug}`)}
                        >
                          {t.servicesPage.detailsBtn} →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 4: INDIVIDUAL SERVICE DETAIL PAGE
   ========================================================================== */
function IndividualServicePage({ service, navigate, onBook, t, lang }) {
  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.individualService.breadcrumbHome}
            </button>
            <span>/</span>
            <button type="button" onClick={() => navigate("/services")}>
              {t.individualService.breadcrumbServices}
            </button>
            <span>/</span>
            <span>{service.name}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">
            {service.category} · {t.individualService.clinicSub}
          </span>
          <h1 className="ed-page-h1">{service.headline}</h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {service.intro}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-detail-layout">
            <div className="ed-detail-prose">
              <h2>{t.individualService.whoItsFor}</h2>
              <div className="ed-highlight-callout">
                <strong>{t.individualService.idealFor}</strong> {service.idealFor}
              </div>

              <h2>{t.individualService.whatToExpect}</h2>
              <p>{service.whatToExpect}</p>

              <h2>{t.individualService.healingAndLongevity}</h2>
              <p>{service.healingAndLongevity}</p>

              <h2>{t.individualService.whoShouldWait}</h2>
              <div className="ed-caution-callout">
                <strong>{t.individualService.caution}</strong> {service.notIdealIf}
              </div>

              {service.showBrowComparison && (
                <div style={{ margin: "36px 0" }}>
                  <h2>{t.servicesPage.tableTitle}</h2>
                  <div className="ed-table-wrap">
                    <table className="ed-table">
                      <thead>
                        <tr>
                          <th>{t.servicesPage.thTechnique}</th>
                          <th>{t.servicesPage.thLook}</th>
                          <th>{t.servicesPage.thSkin}</th>
                          <th>{t.servicesPage.thLongevity}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {BROW_COMPARISON_TABLE.map((row) => (
                          <tr key={row.technique}>
                            <td>
                              <strong>{row.technique}</strong>
                            </td>
                            <td>{row.look}</td>
                            <td>{row.bestSkin}</td>
                            <td>{row.longevity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <h2>{t.individualService.ctaTitle}</h2>
              <p>
                {lang === "ta"
                  ? "சிறந்த அழகு முறை என்பது உங்கள் முக அமைப்பிற்கும் வாழ்க்கை முறைக்கும் முழுமையாகப் பொருந்துவதே ஆகும். பிரௌலிசியஸில், உங்கள் முக அமைப்பை அளவிட்டு, நிறமிகளைப் பரிசோதித்து, உங்கள் ஒப்புதலுக்குப் பின்னரே சிகிச்சையைத் தொடங்குகிறோம்."
                  : "The ideal technique is the one engineered for your bone structure, skin type, and lifestyle. At Browlicious, we map your design and test pigment shades before a single stroke begins."}
              </p>

              <button
                type="button"
                className="ed-btn-gold"
                onClick={() => onBook(service.name)}
              >
                {t.individualService.bookThisService}
                <ArrowUpRight size={15} />
              </button>
            </div>

            <aside className="ed-sticky-sidebar">
              <div className="ed-sidebar-img">
                <img src={service.image} alt={service.name} />
              </div>
              <span className="ed-eyebrow ed-eyebrow-gold" style={{ marginBottom: "8px" }}>
                {service.category}
              </span>
              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "28px", fontWeight: 400, margin: "0 0 18px" }}>
                {service.name}
              </h3>

              <div className="ed-sidebar-row">
                <span>{lang === "ta" ? "கட்டணம்" : "Investment"}</span>
                <b>{service.price}</b>
              </div>
              <div className="ed-sidebar-row">
                <span>{t.individualService.durationLabel}</span>
                <b>{service.duration}</b>
              </div>
              <div className="ed-sidebar-row">
                <span>{t.individualService.painLabel}</span>
                <b>{service.painLevel}</b>
              </div>
              <div className="ed-sidebar-row" style={{ borderBottom: "none" }}>
                <span>{t.individualService.healingLabel}</span>
                <b>{service.healingAndLongevity.split(",")[0]}</b>
              </div>

              <button
                type="button"
                className="ed-btn-gold"
                style={{ width: "100%", marginTop: "22px" }}
                onClick={() => onBook(service.name)}
              >
                {service.cta || t.individualService.bookThisService}
                <ArrowUpRight size={14} />
              </button>

              <a
                href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
                  `Hello Browlicious! I would like to enquire about ${service.name}.`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-glass"
                style={{ width: "100%", marginTop: "10px" }}
              >
                <MessageCircle size={14} />
                {t.individualService.chatWhatsApp}
              </a>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 5: JOURNEY, AFTERCARE & FAQ PAGE
   ========================================================================== */
function JourneyAftercarePage({ navigate, onBook, t, lang }) {
  const [activeFaq, setActiveFaq] = useState(0);

  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.journey.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.journey.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.journey.titleStart}
            <em>{t.journey.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.journey.lead}
          </p>
        </div>
      </section>

      <section className="ed-horizon-section">
        <div className="ed-shell">
          <div className="ed-horizon-head">
            <span className="ed-eyebrow">{t.journey.stagesEyebrow}</span>
            <h2 className="ed-section-title">{t.journey.stagesTitle}</h2>
            <p className="ed-lead" style={{ color: "var(--ink-body)" }}>
              {t.journey.stagesDesc}
            </p>
          </div>

          <div className="ed-horizon-grid">
            {CLIENT_JOURNEY_STEPS.map((step) => (
              <div key={step.step} className="ed-journey-card">
                <span className="ed-journey-num">{step.step}</span>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <span className="ed-eyebrow">{t.journey.aftercareEyebrow}</span>
          <h2 className="ed-section-title">{t.journey.aftercareTitle}</h2>
          <p className="ed-lead" style={{ color: "var(--ink-body)", marginBottom: "40px" }}>
            {t.journey.aftercareDesc}
          </p>

          <div className="ed-split-2">
            <div className="ed-editorial-box">
              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 400, margin: "0 0 20px" }}>
                {t.journey.firstDaysTitle}
              </h3>
              <ul className="ed-aftercare-list">
                {(lang === "ta"
                  ? [
                      "சிகிச்சை பெற்ற பகுதியை சுத்தமாகவும் உலர்வாகவும் வைத்திருக்கவும். எப்போதும் மென்மையாக ஒத்தி எடுக்கவும், தேய்க்க வேண்டாம்.",
                      "நாங்கள் பரிந்துரைக்கும் மெல்லிய மருத்துவ பாம் மட்டுமே பூசவும்.",
                      "மேக்கப், நீராவி, சானா, நீச்சல் மற்றும் கடுமையான உடற்பயிற்சிகளைத் தவிர்க்கவும்.",
                      "நேரடி வெயிலைத் தவிர்க்கவும். குணமாகிய பின் தினமும் சன்ஸ்கிரீன் (SPF) பயன்படுத்தவும்.",
                      "செதில்களைக் கிள்ளவோ அல்லது உரிக்கவோ வேண்டாம். அவை இயற்கையாக உதிரட்டும்.",
                    ]
                  : [
                      "Keep the treated area clean and dry. Gently dab with sterile cotton — never rub.",
                      "Apply only the ultra-thin layer of medical aftercare balm provided by Browlicious.",
                      "Avoid makeup, steam rooms, saunas, swimming, and heavy sweating during week one.",
                      "Avoid direct UV sun exposure; protect healed pigment daily with broad-spectrum SPF.",
                      "Never pick, scratch, or peel flaking skin — allow pigment to settle naturally.",
                    ]
                ).map((item, idx) => (
                  <li key={idx}>
                    <Check size={16} style={{ color: "var(--bronze)", marginTop: "4px", flexShrink: 0 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ed-editorial-box">
              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 400, margin: "0 0 14px" }}>
                {t.journey.longTermTitle}
              </h3>
              <p style={{ fontSize: "14.5px", lineHeight: 1.75, color: "var(--ink-body)", margin: "0 0 24px" }}>
                {t.journey.longTermDesc}
              </p>

              <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 400, margin: "0 0 10px" }}>
                {t.journey.isForMeTitle}
              </h4>
              <p style={{ fontSize: "14px", lineHeight: 1.7, color: "var(--ink-muted)", margin: 0 }}>
                {t.journey.isForMeDesc}
              </p>
            </div>
          </div>

          <div style={{ maxWidth: "840px", margin: "76px auto 0" }}>
            <span className="ed-eyebrow">{t.journey.faqEyebrow}</span>
            <h2 className="ed-section-title" style={{ marginBottom: "24px" }}>
              {t.journey.faqTitle}
            </h2>

            {CLINIC_FAQS.map((faq, idx) => (
              <div key={faq.q} className="ed-faq-item">
                <button
                  type="button"
                  className="ed-faq-trigger"
                  onClick={() => setActiveFaq(activeFaq === idx ? -1 : idx)}
                  aria-expanded={activeFaq === idx}
                >
                  <span>{faq.q}</span>
                  <span className="ed-faq-icon">{activeFaq === idx ? "−" : "+"}</span>
                </button>
                {activeFaq === idx && (
                  <div className="ed-faq-body">
                    <p style={{ margin: 0 }}>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}

            <div className="ed-center-cta">
              <button
                type="button"
                className="ed-btn-dark"
                onClick={() => onBook("General Enquiry")}
              >
                {lang === "ta"
                  ? "உங்கள் கேள்விகளுடன் இலவச ஆலோசனை பெறவும்"
                  : "Bring Your Questions — Book a Free Consultation"}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 6: BROWLICIOUS ACADEMY PAGE (FIXED DATA BINDINGS + FAQS)
   ========================================================================== */
function AcademyPage({ navigate, onBook, t, lang }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      <section className="ed-page-hero">
        <GoldenRatioScene variant="compact" />
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.academy.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.academy.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.academy.titleStart}
            <em>{t.academy.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.academy.lead}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-split-2">
            <div>
              <span className="ed-eyebrow">{t.academy.standardsEyebrow}</span>
              <h2 className="ed-section-title">{t.academy.standardsTitle}</h2>
              <p style={{ fontSize: "15.5px", lineHeight: 1.85, color: "var(--ink-body)", marginBottom: "18px" }}>
                {t.academy.standardsP1}
              </p>
              <p style={{ fontSize: "15.5px", lineHeight: 1.85, color: "var(--ink-body)", marginBottom: "28px" }}>
                {t.academy.standardsP2}
              </p>
              <div className="ed-action-inline">
                <a
                  href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
                    "Hello Browlicious Academy! Please send me the PMU course prospectus and upcoming batch dates.",
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-btn-gold"
                >
                  {t.academy.btnProspectus}
                </a>
                <button
                  type="button"
                  className="ed-btn-outline-dark"
                  onClick={() => onBook("Academy Discovery Call")}
                >
                  {t.academy.btnDiscovery}
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>

            <div className="ed-about-portrait" style={{ height: "440px" }}>
              <img src={ASSETS.academyImg} alt="Browlicious PMU Academy Chennai Training" />
            </div>
          </div>
        </div>
      </section>

      <section className="ed-stats-band ed-on-dark">
        <div className="ed-shell">
          <span className="ed-eyebrow ed-eyebrow-gold">{t.academy.whyTrainEyebrow}</span>
          <h2 className="ed-section-title" style={{ color: "#ffffff", marginBottom: "40px" }}>
            {t.academy.coursesTitle}
          </h2>

          <div className="ed-cards-grid-3">
            {ACADEMY_COURSES.map((course) => (
              <Tilt3DCard
                key={course.slug}
                className="ed-service-card ed-service-card-dark"
                maxTilt={4}
              >
                <div className="ed-service-card-media">
                  <img src={course.image} alt={course.name} loading="lazy" />
                  <span className="ed-service-price-chip">{course.level}</span>
                </div>
                <div className="ed-service-card-body">
                  <span className="ed-service-cat-tag">{course.duration}</span>
                  <h3>{course.name}</h3>
                  <p>{course.target}</p>

                  <div className="ed-curriculum-box">
                    <strong style={{ color: "var(--bronze-glow)" }}>
                      {lang === "ta" ? "பாடத்திட்டம்:" : "Curriculum:"}
                    </strong>{" "}
                    {course.curriculum}
                  </div>

                  <div className="ed-card-footer-actions">
                    <button
                      type="button"
                      className="ed-btn-gold ed-btn-sm"
                      style={{ width: "100%" }}
                      onClick={() => onBook(`Academy Course: ${course.name}`)}
                    >
                      {t.academy.applyNow}
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div
            className="ed-editorial-box ed-editorial-box-dark"
            style={{ maxWidth: "840px", margin: "64px auto 0" }}
          >
            <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "28px", fontWeight: 400, margin: "0 0 12px" }}>
              {t.academy.isForMeTitle}
            </h3>
            <p style={{ margin: "0 0 28px", fontSize: "15px", lineHeight: 1.75, color: "var(--ink-on-dark-muted)" }}>
              {t.academy.isForMeDesc}
            </p>

            <div className="ed-faq-dark">
              {ACADEMY_FAQS.map((faq, idx) => (
                <div key={faq.q} className="ed-faq-item">
                  <button
                    type="button"
                    className="ed-faq-trigger"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    aria-expanded={openFaq === idx}
                  >
                    <span>{faq.q}</span>
                    <span className="ed-faq-icon">{openFaq === idx ? "−" : "+"}</span>
                  </button>
                  {openFaq === idx && (
                    <div className="ed-faq-body">
                      <p style={{ margin: 0 }}>{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 7: CLIENT TRANSFORMATIONS & RESULTS PAGE (/testimonials)
   ========================================================================== */
function TestimonialsPage({
  navigate,
  onBook,
  baPosition,
  setBaPosition,
  activeBaTab,
  setActiveBaTab,
  t,
  lang,
}) {
  const baSlide =
    activeBaTab === "Lips"
      ? {
          before: ASSETS.testimonialLipsRestImg,
          after: ASSETS.testimonialLipsResultImg,
          label: "Lip Blush & Neutralization",
        }
      : activeBaTab === "Eyeliner"
        ? {
            before: ASSETS.testimonialEyelinerBeforeImg,
            after: ASSETS.testimonialEyelinerCloseupImg,
            label: "Permanent Lash-Line Eyeliner",
          }
        : {
            before: ASSETS.browsImg,
            after: ASSETS.testimonialBrowsResultImg,
            label: "Microblading & Combination Brows",
          };

  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{lang === "ta" ? "வாடிக்கையாளர் மாற்றங்கள்" : "Transformations"}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.beforeAfter.eyebrow}</span>
          <h1 className="ed-page-h1">
            {lang === "ta" ? (
              <>
                உண்மையான <em>குணமடைந்த அழகு.</em>
              </>
            ) : (
              <>
                Real Chennai clients, <em>healed perfection.</em>
              </>
            )}
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.beforeAfter.desc}
          </p>
        </div>
      </section>

      <section className="ed-transformations-band ed-on-dark">
        <div className="ed-shell">
          <div className="ed-ba-layout">
            <div>
              <span className="ed-eyebrow ed-eyebrow-gold">
                {lang === "ta" ? "நேரடி ஒப்பீடு" : "Interactive Comparison"}
              </span>
              <h2 className="ed-section-title" style={{ color: "#ffffff" }}>
                {t.beforeAfter.title}
              </h2>
              <div className="ed-filter-bar">
                {[
                  { key: "Brows", label: t.beforeAfter.tabBrows },
                  { key: "Lips", label: t.beforeAfter.tabLips },
                  { key: "Eyeliner", label: t.beforeAfter.tabEyeliner },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`ed-filter-pill ed-filter-pill-dark ${
                      activeBaTab === tab.key ? "active" : ""
                    }`}
                    onClick={() => {
                      setActiveBaTab(tab.key);
                      setBaPosition(50);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="ed-btn-gold"
                onClick={() => onBook("Free Consultation")}
              >
                {t.hero.btnConsultation}
                <ArrowUpRight size={15} />
              </button>
            </div>

            <BeforeAfterCompare
              beforeImg={baSlide.before}
              afterImg={baSlide.after}
              labelBefore={t.beforeAfter.labelBefore}
              labelAfter={t.beforeAfter.labelAfter}
              caption={`${baSlide.label} · ${t.beforeAfter.caption}`}
              position={baPosition}
              onChangePosition={setBaPosition}
            />
          </div>

          <PolaroidDeck
            stories={TRANSFORMATION_STORIES}
            lang={lang}
            onInspectService={(slug) => navigate(`/services/${slug}`)}
            onBook={(treatment) => onBook(treatment)}
          />
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 8: BLOG & EDITORIAL JOURNAL PAGE (FIXED 12-WEEK TABLE FIELDS)
   ========================================================================== */
function BlogPage({ navigate, onBook, t, lang }) {
  const [activeArticle, setActiveArticle] = useState(1);

  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.blogPage.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.blogPage.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.blogPage.titleStart}
            <em>{t.blogPage.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.blogPage.lead}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-filter-bar" style={{ justifyContent: "center" }}>
            <button
              type="button"
              className={`ed-filter-pill ${activeArticle === 1 ? "active" : ""}`}
              onClick={() => setActiveArticle(1)}
            >
              {t.blogPage.tab1}
            </button>
            <button
              type="button"
              className={`ed-filter-pill ${activeArticle === 2 ? "active" : ""}`}
              onClick={() => setActiveArticle(2)}
            >
              {t.blogPage.tab2}
            </button>
            <button
              type="button"
              className={`ed-filter-pill ${activeArticle === 3 ? "active" : ""}`}
              onClick={() => setActiveArticle(3)}
            >
              {t.blogPage.tab3}
            </button>
          </div>

          {activeArticle === 1 && (
            <article className="ed-article-reader">
              <div className="ed-article-meta">
                <span className="ed-article-badge">
                  {lang === "ta" ? "வழிகாட்டி" : "Client Guide"}
                </span>
                <span>By Durga · Browlicious Chennai</span>
              </div>

              <h1>Microblading vs Ombre vs Combination Brows</h1>

              <div className="ed-highlight-callout">
                <strong>Summary:</strong> Compare microblading, ombre powder, and combination brows
                by skin type, healed finish, and longevity before your consultation.
              </div>

              <p>
                Choosing a brow technique can feel like choosing between three languages you do not
                speak. Here is our clear, clinical breakdown for Chennai skin types and climate.
              </p>

              <h2>1. Microblading</h2>
              <p>
                Microblading creates ultra-fine, hair-like strokes with a sterile handheld blade. It
                is ideal for normal to dry skin and yields the most natural, bare-skin texture.
                Longevity is typically 12 to 18 months.
              </p>

              <h2>2. Ombre / Powder Brows</h2>
              <p>
                Applied with a digital PMU machine in airy pixelated layers, ombre brows heal like
                softly brushed brow powder. Excellent for oily, combination, and mature skin types,
                lasting 18 to 36 months.
              </p>

              <h2>3. Combination Brows</h2>
              <p>
                Delicate hair strokes at the front paired with velvet powder shading through the
                arch and tail — our most requested universal technique for natural fullness and
                enduring symmetry.
              </p>

              <div style={{ marginTop: "32px" }}>
                <button
                  type="button"
                  className="ed-btn-dark"
                  onClick={() => onBook("Brow Consultation")}
                >
                  {t.hero.btnConsultation}
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          )}

          {activeArticle === 2 && (
            <article className="ed-article-reader">
              <div className="ed-article-meta">
                <span className="ed-article-badge">
                  {lang === "ta" ? "தொழில் வழிகாட்டி" : "Career Guide"}
                </span>
                <span>By Durga · Browlicious Academy</span>
              </div>

              <h1>How to Become a PMU Artist in Chennai: Step-by-Step</h1>

              <p>
                Permanent makeup is one of the fastest-growing luxury aesthetics careers in India.
                Here is Master Durga&apos;s grounded roadmap to building a safe, respected practice.
              </p>

              <h2>Step 1: Master Clinical Hygiene &amp; Skin Anatomy</h2>
              <p>
                Bloodborne pathogen safety, sterile barrier protocol, needle depth control, and
                ethical client screening always come before drawing your first hair stroke.
              </p>

              <h2>Step 2: Train on Live Human Models Under Supervision</h2>
              <p>
                Latex pads teach hand motion, but real skin teaches elasticity, undertone response,
                and pressure. At Browlicious Academy, every student trains on live models directly
                beside senior artists.
              </p>

              <h2>Step 3: Invest in REACH-Compliant Medical Pigments</h2>
              <p>
                Understanding pigment chemistry and Fitzpatrick skin undertones ensures your work
                heals soft and true without shifting grey, orange, or blue.
              </p>

              <div style={{ marginTop: "32px" }}>
                <button
                  type="button"
                  className="ed-btn-dark"
                  onClick={() => onBook("Academy Discovery Call")}
                >
                  {t.academy.btnDiscovery}
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          )}

          {activeArticle === 3 && (
            <div style={{ maxWidth: "1000px", marginInline: "auto" }}>
              <span className="ed-eyebrow">Editorial Calendar</span>
              <h2 className="ed-section-title" style={{ fontSize: "34px", marginBottom: "20px" }}>
                12-Week PMU Knowledge Roadmap
              </h2>
              <div className="ed-table-wrap">
                <table className="ed-table">
                  <thead>
                    <tr>
                      <th>Week</th>
                      <th>Article Topic</th>
                      <th>Focus Keyword</th>
                      <th>Reader</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BLOG_EDITORIAL_PLAN.map((plan) => (
                      <tr key={plan.week}>
                        <td>
                          <strong>Week {String(plan.week).padStart(2, "0")}</strong>
                        </td>
                        <td>{plan.title}</td>
                        <td>
                          <code>{plan.keyword}</code>
                        </td>
                        <td>
                          <span className="ed-service-cat-tag">{plan.audience}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 9: CONTACT & PRIVATE BOOKING PAGE
   ========================================================================== */
function ContactPage({ navigate, t, lang }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    treatment: "Microblading",
    preferredDate: "Tomorrow",
    message: "",
    consent: false,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    if (!trimmedName || !trimmedPhone || !formData.consent) {
      window.alert(
        lang === "ta"
          ? "அனைத்து தேவையான விவரங்களை நிரப்பி ஒப்புதல் அளியுங்கள்."
          : "Please fill out all required fields and accept the consent.",
      );
      return;
    }

    const text = [
      "✨ *NEW CONTACT ENQUIRY - BROWLICIOUS CHENNAI*",
      "---------------------------------------",
      `👤 *Name:* ${trimmedName}`,
      `📞 *Mobile:* ${trimmedPhone}`,
      `📧 *Email:* ${formData.email.trim() || "Not provided"}`,
      `💄 *Service:* ${formData.treatment}`,
      `📅 *Preferred Date:* ${formData.preferredDate}`,
      `📝 *Note:* ${formData.message.trim() || "None"}`,
      "---------------------------------------",
      "Transmitted from Browlicious Website.",
    ].join("\n");

    window.open(
      `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setSubmitted(true);
  };

  return (
    <div>
      <section className="ed-page-hero">
        <div className="ed-shell ed-page-hero-inner">
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.contact.breadcrumb}</span>
          </nav>
          <span className="ed-eyebrow ed-eyebrow-gold">{t.contact.eyebrow}</span>
          <h1 className="ed-page-h1">
            {t.contact.titleStart}
            <em>{t.contact.titleEm}</em>
          </h1>
          <p className="ed-lead" style={{ color: "var(--ink-on-dark-muted)" }}>
            {t.contact.lead}
          </p>
        </div>
      </section>

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-split-2">
            <div className="ed-editorial-box ed-editorial-box-dark">
              <span className="ed-eyebrow ed-eyebrow-gold">{t.contact.directEyebrow}</span>
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "34px",
                  fontWeight: 400,
                  margin: "0 0 28px",
                }}
              >
                {t.contact.directTitle}
              </h2>

              <div style={{ display: "grid", gap: "22px" }}>
                <div style={{ display: "flex", gap: "14px" }}>
                  <MapPin size={18} style={{ color: "var(--bronze-light)", flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", marginBottom: "4px" }}>
                      Browlicious PMU Clinic · Chennai
                    </strong>
                    <p style={{ margin: "0 0 8px", fontSize: "14px", color: "var(--ink-on-dark-muted)" }}>
                      {CLINIC_INFO.address}
                    </p>
                    <a
                      href={CLINIC_INFO.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "var(--bronze-light)", fontSize: "12px", fontWeight: 700 }}
                    >
                      {t.contact.mapsLink}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Phone size={18} style={{ color: "var(--bronze-light)", flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", marginBottom: "4px" }}>
                      Phone &amp; WhatsApp
                    </strong>
                    <p style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 700 }}>
                      <a href={`tel:${CLINIC_INFO.phoneCall}`} style={{ textDecoration: "none" }}>
                        {CLINIC_INFO.phone}
                      </a>
                    </p>
                    <a
                      href={CLINIC_INFO.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "var(--bronze-light)", fontSize: "12px", fontWeight: 700 }}
                    >
                      {t.contact.waLink}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Mail size={18} style={{ color: "var(--bronze-light)", flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", marginBottom: "4px" }}>Email</strong>
                    <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-on-dark-muted)" }}>
                      {CLINIC_INFO.email}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Clock size={18} style={{ color: "var(--bronze-light)", flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", marginBottom: "4px" }}>Hours</strong>
                    <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-on-dark-muted)" }}>
                      {lang === "ta"
                        ? "திங்கள் - ஞாயிறு: 10:00 AM – 8:00 PM (முன்பதிவு மட்டுமே)"
                        : CLINIC_INFO.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="ed-editorial-box">
              <span className="ed-eyebrow">
                {lang === "ta" ? "நேரடி முன்பதிவு" : "Direct Enquiry"}
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "34px",
                  fontWeight: 400,
                  margin: "0 0 8px",
                }}
              >
                {t.contact.formTitle}
              </h2>
              <p style={{ fontSize: "14px", color: "var(--ink-muted)", margin: "0 0 24px" }}>
                {t.contact.formDesc}
              </p>

              {submitted ? (
                <div style={{ textAlign: "center", padding: "36px 0" }}>
                  <div
                    style={{
                      width: "54px",
                      height: "54px",
                      borderRadius: "50%",
                      background: "var(--obsidian)",
                      color: "var(--bronze-light)",
                      display: "grid",
                      placeItems: "center",
                      margin: "0 auto 14px",
                    }}
                  >
                    <Check size={24} />
                  </div>
                  <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 400 }}>
                    {t.contact.thankYouTitle}
                  </h3>
                  <p style={{ fontSize: "14px", color: "var(--ink-muted)" }}>
                    {t.contact.thankYouDesc}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="ed-form-grid-2">
                    <div className="ed-field">
                      <label htmlFor="ct-name">{t.contact.nameLabel}</label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        placeholder={lang === "ta" ? "உங்கள் பெயர்" : "Your full name"}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="ed-field">
                      <label htmlFor="ct-phone">{t.contact.phoneLabelInput}</label>
                      <input
                        id="ct-phone"
                        type="tel"
                        required
                        placeholder="+91 97103 XXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="ct-email">{t.contact.emailLabelInput}</label>
                    <input
                      id="ct-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="ed-form-grid-2">
                    <div className="ed-field">
                      <label htmlFor="ct-service">{t.contact.treatmentLabel}</label>
                      <select
                        id="ct-service"
                        value={formData.treatment}
                        onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                      >
                        {Object.values(INDIVIDUAL_SERVICES).map((s) => (
                          <option key={s.slug} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                        <option value="Academy Course Enquiry">
                          {lang === "ta" ? "அகாடமி பயிற்சி விவரம்" : "Academy Course Enquiry"}
                        </option>
                        <option value="General Free Consultation">
                          {lang === "ta" ? "இலவச ஆலோசனைக் கட்டம்" : "General Free Consultation"}
                        </option>
                      </select>
                    </div>
                    <div className="ed-field">
                      <label htmlFor="ct-date">{t.contact.dateLabel}</label>
                      <select
                        id="ct-date"
                        value={formData.preferredDate}
                        onChange={(e) =>
                          setFormData({ ...formData, preferredDate: e.target.value })
                        }
                      >
                        <option value="Today">{lang === "ta" ? "இன்று" : "Today"}</option>
                        <option value="Tomorrow">{lang === "ta" ? "நாளை" : "Tomorrow"}</option>
                        <option value="This Weekend">
                          {lang === "ta" ? "இந்த வார இறுதி" : "This Weekend"}
                        </option>
                        <option value="Next Week">
                          {lang === "ta" ? "அடுத்த வாரம்" : "Next Week"}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="ct-notes">{t.contact.notesLabel}</label>
                    <textarea
                      id="ct-notes"
                      rows={3}
                      placeholder={
                        lang === "ta"
                          ? "உங்கள் கேள்விகள் அல்லது விருப்பங்களை இங்கு பகிரவும்..."
                          : "Share anything about your brows, skin history or training goals..."
                      }
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "22px" }}>
                    <input
                      type="checkbox"
                      id="consent"
                      required
                      checked={formData.consent}
                      onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                      style={{ marginTop: "4px" }}
                    />
                    <label
                      htmlFor="consent"
                      style={{ fontSize: "12px", color: "var(--ink-muted)", lineHeight: 1.55 }}
                    >
                      {lang === "ta"
                        ? "கிளினிக் சந்திப்பை உறுதிப்படுத்த வாட்ஸ்அப் அல்லது தொலைபேசி மூலம் என்னை தொடர்பு கொள்ள சம்மதிக்கிறேன்."
                        : "I consent to Browlicious contacting me via WhatsApp or phone to confirm appointment availability and answer questions."}
                    </label>
                  </div>

                  <button type="submit" className="ed-btn-gold" style={{ width: "100%" }}>
                    {t.contact.btnSubmit}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
