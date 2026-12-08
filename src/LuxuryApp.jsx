import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CalendarPlus,
  Check,
  Clock,
  Compass,
  Gem,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Palette,
  Pause,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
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
import { BeautySilkScene } from "./components/BeautySilkScene";
import {
  BeforeAfterCompare,
  CreamyResultsTimeline,
  CreamyReviewsBand,
  FullscreenHeroBackdrop,
  HeroLiveStats,
  LuxuryClickFeedback,
  PinnedJourneyStage,
  PolaroidDeck,
  ReserveOrbitBadge,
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

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("browlicious_theme") || "light";
    } catch {
      return "light";
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("browlicious_lang") || "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("browlicious_theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem("browlicious_lang", lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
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
        }, 18000);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
    return undefined;
  }, []);

  const overlayActive = bookingOpen || showConsultPopup || mobileMenuOpen;

  const lenisRef = useLenisScroll(overlayActive);
  useEditorialReveal(appRef, currentPath);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentPath, lenisRef]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      if (y > 260 && y > lastY + 10 && !overlayActive) {
        setHideHeader(true);
      } else if (y < lastY - 6 || y <= 140) {
        setHideHeader(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlayActive]);

  useEffect(() => {
    if (overlayActive) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";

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
      num: "02",
      path: "/services",
      label: lang === "ta" ? "சிகிச்சைகள்" : "Services",
      drawerLabel: t.nav.services,
      match: (p) => p.startsWith("/services"),
    },
    {
      num: "03",
      path: "/academy",
      label: lang === "ta" ? "அகாடமி" : "Academy",
      drawerLabel: t.nav.academy,
      match: (p) => p === "/academy",
    },
    {
      num: "04",
      path: "/aftercare",
      label: lang === "ta" ? "பயணம்" : "Journey",
      drawerLabel: t.nav.journey,
      match: (p) => p === "/aftercare" || p === "/journey",
    },
    {
      num: "05",
      path: "/testimonials",
      label: lang === "ta" ? "முடிவுகள்" : "Results",
      drawerLabel: lang === "ta" ? "வாடிக்கையாளர் மாற்றங்கள்" : "Transformations",
      match: (p) => p === "/testimonials",
    },
    {
      num: "06",
      path: "/about",
      label: lang === "ta" ? "பற்றி" : "About",
      drawerLabel: t.nav.about,
      match: (p) => p === "/about",
    },
    {
      num: "07",
      path: "/blog",
      label: lang === "ta" ? "இதழ்" : "Journal",
      drawerLabel: t.nav.blog,
      match: (p) => p.startsWith("/blog") || p === "/resources",
    },
    {
      num: "08",
      path: "/contact",
      label: lang === "ta" ? "தொடர்பு" : "Contact",
      drawerLabel: t.nav.contact,
      match: (p) => p === "/contact",
    },
  ];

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
        theme={theme}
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
        theme={theme}
      />
    );
  }

  return (
    <div ref={appRef} className="browlicious-atelier" data-theme={theme}>
      <ScrollProgressLine />
      <LuxuryClickFeedback />

      {/* ====================================================================
          DESKTOP EDITORIAL HEADER + SYMMETRIC APP-STYLE MOBILE HEADER
          ==================================================================== */}
      <div
        className={`ed-header-shell ${isScrolled ? "is-scrolled" : ""} ${
          hideHeader ? "is-hidden-nav" : ""
        }`}
      >
        <header className="ed-navbar">
          <div className="ed-shell ed-navbar-inner">
            {/* Mobile Left: Symmetric Circular Menu Trigger */}
            <button
              type="button"
              className="ed-icon-circle-btn ed-mobile-left-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} strokeWidth={1.9} />
            </button>

            {/* Official Browlicious Horizontal Logo in Crisp White Jewel Pill on Logo-Pink Header */}
            <button
              type="button"
              className="ed-brand-btn"
              onClick={() => navigate("/")}
              aria-label="Browlicious Permanent Makeup Home"
            >
              <span className="ed-brand-logo-pill">
                <img
                  src={ASSETS.refBrowliciousLogoImg}
                  alt="Browlicious Permanent Makeup Logo"
                />
              </span>
            </button>

            {/* Desktop Direct 1-Click Links */}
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

            {/* Right Controls */}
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
                className="ed-icon-circle-btn ed-theme-desktop-only"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark velvet mode"}
                title={theme === "dark" ? "Light Couture Mode" : "Dark Velvet Mode"}
              >
                {theme === "dark" ? (
                  <Sun size={16} strokeWidth={1.9} />
                ) : (
                  <Moon size={16} strokeWidth={1.9} />
                )}
              </button>

              {/* Desktop Dual-Span Vertical Swap CTA */}
              <button
                type="button"
                className="ed-swap-cta"
                onClick={() => openBookingFor("Free Consultation")}
              >
                <span className="ed-swap-text-wrap">
                  <span>{lang === "ta" ? "முன்பதிவு" : "Book Consult"}</span>
                  <span>{lang === "ta" ? "இப்போதே பதிவ" : "Reserve Slot"}</span>
                </span>
                <ArrowUpRight size={14} strokeWidth={2.2} />
              </button>

              {/* Mobile Symmetric Right: Crisp Pearl-White Calendar Book Button on Logo-Pink Header */}
              <button
                type="button"
                className="ed-icon-circle-btn ed-mobile-book-icon"
                onClick={() => openBookingFor("Free Consultation")}
                aria-label="Book Appointment"
                style={{
                  background: "#ffffff",
                  borderColor: "#ffffff",
                  color: "#9e0d48",
                }}
              >
                <CalendarPlus size={17} strokeWidth={2} />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* ====================================================================
          NUMBERED FULLSCREEN LUXURY DRAWER (01–08 + EN/தமிழ் + THEME SWITCH)
          ==================================================================== */}
      {mobileMenuOpen && (
        <div
          className="ed-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="ed-drawer-inner">
            <div>
              <div className="ed-drawer-top">
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span className="ed-brand-crest" style={{ width: "36px", height: "36px" }}>
                    <img src={ASSETS.pmuClinicLogo} alt="Browlicious" />
                  </span>
                  <span className="ed-brand-name">Browlicious</span>
                </div>
                <button
                  type="button"
                  className="ed-modal-close"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ed-drawer-controls-row">
                <div className="ed-lang-switch" role="group" aria-label="Language selection">
                  <button
                    type="button"
                    className={`ed-lang-btn ${lang === "en" ? "active" : ""}`}
                    onClick={() => setLang("en")}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    className={`ed-lang-btn ${lang === "ta" ? "active" : ""}`}
                    onClick={() => setLang("ta")}
                  >
                    தமிழ்
                  </button>
                </div>

                <button
                  type="button"
                  className="ed-btn-outline-plum ed-btn-sm"
                  onClick={toggleTheme}
                >
                  {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                  {theme === "dark" ? "Light Mode" : "Dark Velvet"}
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
                  <span className="ed-drawer-link-left">
                    <span className="ed-drawer-num">01</span>
                    <span className="ed-drawer-label">{t.nav.home}</span>
                  </span>
                  <ArrowRight size={18} strokeWidth={1.6} />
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
                    <span className="ed-drawer-link-left">
                      <span className="ed-drawer-num">{item.num}</span>
                      <span className="ed-drawer-label">{item.drawerLabel || item.label}</span>
                    </span>
                    <ArrowRight size={18} strokeWidth={1.6} />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gap: "12px", paddingTop: "14px" }}>
              <button
                type="button"
                className="ed-btn-rose"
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
                <a href={`tel:${CLINIC_INFO.phoneCall}`} className="ed-btn-outline-plum ed-btn-sm">
                  <Phone size={14} /> {t.topbar.callNow}
                </a>
                <a
                  href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent("Hello Browlicious!")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-btn-outline-plum ed-btn-sm"
                >
                  <MessageCircle size={14} /> {t.topbar.whatsApp}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN ROUTE VIEWPORT
          ==================================================================== */}
      <main id="main-content">{PageContent}</main>

      {/* ====================================================================
          BLUSH TRUST VALUES RIBBON (DASHED CIRCULAR DARK-PINK ICONS)
          ==================================================================== */}
      <section className="ed-values-ribbon" aria-label="Clinical Standards">
        <div className="ed-shell">
          <div className="ed-safety-row">
            <div className="ed-safety-tile ed-scroll-card">
              <span className="ed-safety-dashed-icon">
                <ShieldCheck size={22} strokeWidth={1.7} />
              </span>
              <h5>{t.safetyStrip.badge1Title}</h5>
              <p>{t.safetyStrip.badge1Desc}</p>
            </div>
            <div className="ed-safety-tile ed-scroll-card">
              <span className="ed-safety-dashed-icon">
                <Palette size={22} strokeWidth={1.7} />
              </span>
              <h5>{t.safetyStrip.badge2Title}</h5>
              <p>{t.safetyStrip.badge2Desc}</p>
            </div>
            <div className="ed-safety-tile ed-scroll-card">
              <span className="ed-safety-dashed-icon">
                <Compass size={22} strokeWidth={1.7} />
              </span>
              <h5>{t.safetyStrip.badge3Title}</h5>
              <p>{t.safetyStrip.badge3Desc}</p>
            </div>
            <div className="ed-safety-tile ed-scroll-card">
              <span className="ed-safety-dashed-icon">
                <Gem size={22} strokeWidth={1.7} />
              </span>
              <h5>{t.safetyStrip.badge4Title}</h5>
              <p>{t.safetyStrip.badge4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          DEEP VELVET PLUM FOOTER (WITH OFFICIAL LOGO LOCKUP)
          ==================================================================== */}
      <footer className="ed-footer">
        <div className="ed-shell">
          <div className="ed-footer-grid">
            <div className="ed-footer-col">
              <div className="ed-footer-brand-row">
                <span className="ed-brand-crest" style={{ width: "44px", height: "44px" }}>
                  <img src={ASSETS.pmuClinicLogo} alt="Browlicious PMU Clinic Logo" />
                </span>
                <div>
                  <div className="ed-footer-brand">Browlicious</div>
                  <span className="ed-footer-sub">{t.footer.brandSub}</span>
                </div>
              </div>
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
                <a href={`tel:${CLINIC_INFO.phoneCall}`} style={{ color: "#ff85b3" }}>
                  {CLINIC_INFO.phone}
                </a>
              </p>
              <a
                href={CLINIC_INFO.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-rose ed-btn-sm"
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
          PERSISTENT QUICK-CONSULTATION BOTTOM DOCK
          ==================================================================== */}
      {!overlayActive && (
        <aside className="ed-sticky-dock" aria-label="Quick Consultation Bar">
          <div className="ed-shell ed-sticky-dock-inner">
            <div className="ed-dock-info">
              <MapPin size={14} style={{ color: "var(--accent)", flexShrink: 0 }} aria-hidden="true" />
              <span>
                {lang === "ta"
                  ? "அண்ணா நகர் கிழக்கு, சென்னை · முன்பதிவு மட்டும் · 10:00 AM – 8:00 PM"
                  : "Anna Nagar East, Chennai · Private Appointments · 10:00 AM – 8:00 PM"}
              </span>
            </div>

            <div className="ed-dock-actions">
              <a
                href={`tel:${CLINIC_INFO.phoneCall}`}
                className="ed-btn-outline-plum ed-btn-sm"
              >
                <Phone size={13} />
                {lang === "ta" ? "அழைக்க" : "Call"}
              </a>
              <button
                type="button"
                className="ed-btn-rose ed-btn-sm"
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
                className="ed-btn-outline-plum ed-btn-sm"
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
                <span className="ed-eyebrow" style={{ marginBottom: "6px" }}>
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
                      background: "var(--accent)",
                      color: "#ffffff",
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
                    className="ed-btn-rose"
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
                      className="ed-btn-outline-plum ed-btn-sm"
                      onClick={() => setBookingOpen(false)}
                    >
                      {t.bookingModal.btnCancel}
                    </button>
                    <button type="submit" className="ed-btn-rose ed-btn-sm">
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
          TIMED CONSULTATION POPUP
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
            aria-label="Free consultation invitation"
          >
            <button
              type="button"
              className="ed-modal-close"
              onClick={() => setShowConsultPopup(false)}
              aria-label="Close invitation"
            >
              <X size={16} />
            </button>
            <span className="ed-eyebrow" style={{ justifyContent: "center" }}>
              {lang === "ta" ? "உங்கள் அடுத்த படி" : "Your Next Step"}
            </span>
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "30px",
                fontWeight: 400,
                lineHeight: 1.15,
                margin: "0 0 12px",
              }}
            >
              {lang === "ta"
                ? "தினமும் உங்கள் சிறந்த வசீகர தோற்றம்."
                : "Your best features, every single day."}
            </h3>
            <p
              style={{
                fontSize: "14px",
                lineHeight: 1.7,
                color: "var(--ink-body)",
                margin: "0 0 24px",
              }}
            >
              {lang === "ta"
                ? "தினமும் புருவம் பென்சில் மற்றும் உதட்டுச் சாயம் இடும் சிரமத்தை விட்டுவிடுங்கள். பிரௌலிசியஸ் துர்காவிடம் இலவச ஆலோசனை பெறுங்கள்."
                : "Imagine skipping the brow pencil, lip liner and morning touch-ups. Book your free consultation with Durga at Browlicious Anna Nagar."}
            </p>
            <button
              type="button"
              className="ed-btn-rose"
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
                color: "var(--ink-muted)",
                fontSize: "11px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                marginTop: "16px",
                cursor: "pointer",
              }}
            >
              {lang === "ta" ? "தொடர்ந்து பார்க்க" : "Continue browsing"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   SHARED VISUAL SPLIT SUBPAGE HERO (RICH STUDIO & PRODUCT MOSAIC ON ALL PAGES)
   ========================================================================== */
function VisualSubpageHero({
  breadcrumb,
  eyebrow,
  titleStart,
  titleEm,
  lead,
  chips = [],
  primaryAction,
  secondaryAction,
  mainImage,
  topImage,
  bottomImage,
}) {
  return (
    <section className="ed-page-hero">
      <div className="ed-shell ed-page-hero-visual-grid">
        <div>
          <nav className="ed-breadcrumb" aria-label="Breadcrumb">
            {breadcrumb}
          </nav>
          <span className="ed-eyebrow">{eyebrow}</span>
          <h1 className="ed-page-h1">
            {titleStart}
            {titleEm && <em>{titleEm}</em>}
          </h1>
          <p className="ed-lead">{lead}</p>

          {chips.length > 0 && (
            <div className="ed-subhero-pills">
              {chips.map((chip) => (
                <span key={chip} className="ed-subhero-chip">
                  {chip}
                </span>
              ))}
            </div>
          )}

          {(primaryAction || secondaryAction) && (
            <div className="ed-action-inline" style={{ marginTop: "32px" }}>
              {primaryAction}
              {secondaryAction}
            </div>
          )}
        </div>

        <div className="ed-subhero-mosaic">
          <div className="ed-subhero-img-lg">
            <img src={mainImage.src} alt={mainImage.alt} />
          </div>
          <div className="ed-subhero-stack">
            <div className="ed-subhero-img-sm">
              <img src={topImage.src} alt={topImage.alt} />
            </div>
            <div className="ed-subhero-img-sm">
              <img src={bottomImage.src} alt={bottomImage.alt} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   PAGE 1: HOME PAGE — COUTURE SILK IVORY, BRANDED SHOP REEL & HD STUDIO FILM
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
  theme,
}) {
  const [selectedServiceFilter, setSelectedServiceFilter] = useState("Signature");
  const [selectedBrowTab, setSelectedBrowTab] = useState("microblading");
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(true);
  const filmRef = useRef(null);

  const toggleStudioFilm = () => {
    const vid = filmRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setFilmPlaying(true);
    } else {
      vid.pause();
      setFilmPlaying(false);
    }
  };

  const heroSlides = [
    {
      id: "ref-reception",
      type: "image",
      image: ASSETS.refReceptionHeroImg,
      objectPosition: "64% center",
      mobilePosition: "74% 34%",
      label: "Reception",
      labelTa: "வரவேற்பறை",
      title: "Browlicious Flagship Boutique · Chennai",
      titleTa: "பிரௌலிசியஸ் பர்மனென்ட் மேக்கப் கிளினிக்",
    },
    {
      id: "hero-hd-film",
      type: "video",
      videoSrc: "/browlicious-reel.mp4",
      poster: "/browlicious-reel-poster.jpg",
      label: "Studio Film",
      labelTa: "கிளினிக் வீடியோ",
      title: "Inside Browlicious · Live HD Cinema Tour",
      titleTa: "பிரௌலிசியஸ் கிளினிக் · நேரடி HD காட்சி",
    },
    {
      id: "ref-clinic-products",
      type: "image",
      image: ASSETS.refClinicInteriorImg,
      objectPosition: "center center",
      mobilePosition: "46% 45%",
      label: "Clinic & Products",
      labelTa: "கிளினிக் & பொருட்கள்",
      title: "Private Treatment Suite & EU Pigments",
      titleTa: "தனிப்பட்ட சிகிச்சை அறை & EU நிறமிகள்",
    },
    {
      id: "ref-microblading",
      type: "image",
      image: ASSETS.refMicrobladingHeroImg,
      objectPosition: "58% 30%",
      mobilePosition: "54% 22%",
      label: "Microblading",
      labelTa: "மைக்ரோபிளேடிங்",
      title: "Precision Hair-Stroke Brow Artistry",
      titleTa: "இயற்கை முடி-இழை புருவ கலைநுட்பம்",
    },
    {
      id: "ref-specialist",
      type: "image",
      image: ASSETS.refTreatmentBannerImg,
      objectPosition: "62% 28%",
      mobilePosition: "56% 22%",
      label: "Specialist",
      labelTa: "நிபுணர் சிகிச்சை",
      title: "100% Dedicated Permanent Makeup Specialists",
      titleTa: "100% பிரத்யேக பர்மனென்ட் மேக்கப் நிபுணர்கள்",
    },
  ];

  useEffect(() => {
    if (heroPaused) return undefined;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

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
          : "Fine hair-stroke brows that look like your own.",
      idealFor:
        lang === "ta"
          ? "சாதாரண மற்றும் உலர் சருமம், இடைவெளி உள்ள புருவங்களுக்கு மிகச் சிறந்தது."
          : "Normal to dry skin, thin or gappy brows, and anyone who wants a soft, realistic finish with no makeup look.",
      healedLook:
        lang === "ta"
          ? "இயற்கை முடி இழைகள் போன்ற அதிநுட்பமான தோற்றம்."
          : "Ultra-fine, realistic hair strokes following your natural brow growth pattern.",
      bestSkin: lang === "ta" ? "சாதாரண முதல் உலர் சருமம்" : "Normal to Dry Skin",
      longevity: lang === "ta" ? "12 முதல் 18 மாதங்கள்" : "12 to 18 Months",
      slug: "microblading",
      image: ASSETS.refMicrobladingCardImg,
    },
    "ombre-brows": {
      name: "Ombre (Powder) Brows",
      price: "₹15,999 (Includes Touch-up)",
      tag: lang === "ta" ? "பவுடர் கிரேடியன்ட்" : "Soft Powder Gradient",
      headline:
        lang === "ta"
          ? "மென்மையான பவுடர் மேக்கப் புருவ தோற்றம்"
          : "Soft, brushed-on definition, like brow makeup that never fades overnight.",
      idealFor:
        lang === "ta"
          ? "எண்ணெய் பசை அல்லது கலவை சருமம் உள்ளவர்களுக்கும், நேர்த்தியான மேக்கப் தோற்றம் விரும்புபவர்களுக்கும் ஏற்றது."
          : "Oily or combination skin, mature skin, and anyone who loves a defined, filled-in brow.",
      healedLook:
        lang === "ta"
          ? "முன்புறம் லேசாகவும் வால் பகுதி நேர்த்தியாகவும் இருக்கும் பவுடர் நிழல்."
          : "Soft powdered gradient — lighter at the front, gently defined through the tail.",
      bestSkin: lang === "ta" ? "எண்ணெய் அல்லது கலவை சருமம்" : "Oily to Combination Skin",
      longevity: lang === "ta" ? "18 முதல் 36 மாதங்கள்" : "18 to 36 Months",
      slug: "ombre-brows",
      image: ASSETS.refOmbreCardImg,
    },
    "combination-brows": {
      name: "Combination Brows",
      price: "₹16,999 (Includes Touch-up)",
      tag: lang === "ta" ? "ஹைபிரிட் (ஸ்ட்ரோக் + நிழல்)" : "Hybrid (Strokes + Shading)",
      headline:
        lang === "ta"
          ? "முடி இழை + பவுடர் நிழல் — இரண்டின் சிறந்த சங்கமம்"
          : "Strokes for realism. Shading for depth. The best of both.",
      idealFor:
        lang === "ta"
          ? "அனைத்து தோல் வகைகளுக்கும், குறைந்த புருவம் மற்றும் மெல்லிய வால் பகுதி உள்ளவர்களுக்கும் ஏற்றது."
          : "Almost every skin type, brows with gaps and thin tails, and anyone wanting definition with a softer front.",
      healedLook:
        lang === "ta"
          ? "முன்புறம் இயற்கை முடி இழைகளும் நடுவிலும் வால் பகுதியிலும் மென்மையான நிழலும்."
          : "Delicate front hair strokes blended into soft powder shading through the body and tail.",
      bestSkin: lang === "ta" ? "அனைத்து தோல் வகைகளும்" : "Most Skin Types",
      longevity: lang === "ta" ? "18 முதல் 24 மாதங்கள்" : "18 to 24 Months",
      slug: "combination-brows",
      image: ASSETS.refMicrobladingHeroImg,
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
              : "Lip Blush & Neutralization",
        }
      : activeBaTab === "Eyeliner"
        ? {
            before: ASSETS.testimonialEyelinerBeforeImg,
            after: ASSETS.testimonialEyelinerCloseupImg,
            label: lang === "ta" ? "பர்மனென்ட் ஐலைனர்" : "Permanent Eyeliner",
          }
        : {
            before: ASSETS.browsImg,
            after: ASSETS.testimonialBrowsResultImg,
            label:
              lang === "ta"
                ? "இயற்கையான ஹேர்-ஸ்ட்ரோக் மைக்ரோபிளேடிங்"
                : "Natural Hair-Stroke Microblading",
          };

  const topMarqueeWords = [
    "NANO BROWS",
    "MICROBLADING",
    "LIP BLUSH",
    "CLINICAL HYGIENE",
    "BESPOKE PMU",
    "CHENNAI CLINIC",
  ];
  const bottomMarqueeWords = [
    "Natural Elegance",
    "Healed Perfection",
    "Founder Durga",
    "Paramedical Care",
    "PMU Academy",
    "Timeless Beauty",
  ];

  return (
    <>
      {/* ====================================================================
          SECTION 1: PINNED FULL-SCREEN HERO -> CAPSULE ZOOM MORPH + LIVE COUNTERS
          ==================================================================== */}
      <FullscreenHeroBackdrop
        slides={heroSlides}
        activeIndex={heroSlideIdx}
        paused={heroPaused}
        onSelect={(idx) => setHeroSlideIdx(idx)}
        onTogglePause={() => setHeroPaused((p) => !p)}
        onBook={onBook}
        lang={lang}
      >
        <div className="hero-fs-copy">
          <div className="ed-hero-badge">
            <span className="ed-hero-cta-desktop">{t.hero.tag}</span>
            <span className="ed-hero-cta-mobile">
              {lang === "ta" ? "அண்ணா நகர் & கேளம்பாக்கம்" : "ANNA NAGAR & KELAMBAKKAM"}
            </span>
          </div>

          <h1 className="ed-hero-h1">
            {t.hero.headlineStart}
            <em>{t.hero.headlineEm}</em>
          </h1>

          <p className="ed-hero-sub">{t.hero.subheadline}</p>

          <div className="ed-hero-ctas">
            <button
              type="button"
              className="ed-btn-rose"
              onClick={() => onBook("Free Consultation")}
            >
              <span className="ed-hero-cta-desktop">{t.hero.btnConsultation}</span>
              <span className="ed-hero-cta-mobile">
                {lang === "ta" ? "இலவச ஆலோசனை" : "Free Consult"}
              </span>
              <ArrowUpRight size={15} />
            </button>
            <button
              type="button"
              className="ed-btn-glass"
              onClick={() => navigate("/services")}
            >
              <span className="ed-hero-cta-desktop">{t.hero.btnTreatments}</span>
              <span className="ed-hero-cta-mobile">
                {lang === "ta" ? "சிகிச்சைகள்" : "Treatments"}
              </span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Rapid Accelerating Live Counters (0->2 Hubs, 0->100% PMU Specialization, 0->5,000+ Clients) */}
          <HeroLiveStats lang={lang} />
        </div>
      </FullscreenHeroBackdrop>

      {/* ====================================================================
          SCROLL-SCRUBBED KINETIC VELOCITY RIBBON (MODERN 2026 SCROLL FX)
          ==================================================================== */}
      <div className="ed-kinetic-scroll-band" aria-hidden="true">
        <div className="ed-kinetic-row">
          <div className="ed-kinetic-track ed-kinetic-track-left">
            {[
              "BROWLICIOUS",
              "PERMANENT MAKEUP",
              "MICROBLADING",
              "LIP BLUSH",
              "SCALP MICROPIGMENTATION",
              "PARAMEDICAL ARTISTRY",
              "BROWLICIOUS",
              "PERMANENT MAKEUP",
            ].map((word, idx) => (
              <span key={`kl-${idx}`} className="ed-kinetic-word">
                {word}
                <span className="ed-kinetic-diamond" />
              </span>
            ))}
          </div>
        </div>
        <div className="ed-kinetic-row">
          <div className="ed-kinetic-track ed-kinetic-track-right">
            {[
              "Anna Nagar Flagship",
              "EU-Certified Pigments",
              "Healed Perfection",
              "5,000+ Clients",
              "Master Durga",
              "PMU Academy Chennai",
              "Anna Nagar Flagship",
              "EU-Certified Pigments",
            ].map((word, idx) => (
              <span key={`kr-${idx}`} className="ed-kinetic-word">
                {word}
                <span className="ed-kinetic-diamond" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ====================================================================
          SECTION 2: INSIDE OUR BOUTIQUE — HD BRAND FILM & STUDIO PRODUCTS
          ==================================================================== */}
      <section className="ed-film-band" aria-label="Inside Browlicious Studio">
        <div className="ed-shell">
          <div className="ed-film-grid ed-reveal">
            <div className="ed-video-frame ed-scroll-expand">
              <video
                ref={filmRef}
                src="/browlicious-reel.mp4"
                poster="/browlicious-reel-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
              <div className="ed-video-controls">
                <span className="ed-video-pill">
                  {lang === "ta"
                    ? "பிரௌலிசியஸ் கிளினிக் · நேரடி காட்சி"
                    : "BROWLICIOUS STUDIO FILM · HD"}
                </span>
                <button
                  type="button"
                  className="ed-video-play-btn"
                  onClick={toggleStudioFilm}
                  aria-label={filmPlaying ? "Pause studio film" : "Play studio film"}
                >
                  {filmPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
              </div>
            </div>

            <div>
              <span className="ed-eyebrow">
                {lang === "ta"
                  ? "அண்ணா நகர் கிழக்கு · பிரத்யேக கிளினிக்"
                  : "Inside Our Anna Nagar Boutique"}
              </span>
              <h2 className="ed-section-title">
                {lang === "ta" ? (
                  <>
                    ஒரு சலூன் அல்ல — <em>மருத்துவ அழகு ஆலயம்.</em>
                  </>
                ) : (
                  <>
                    Designed like a quiet <em>luxury atelier.</em>
                  </>
                )}
              </h2>
              <p className="ed-lead" style={{ marginBottom: "28px" }}>
                {lang === "ta"
                  ? "பிரௌலிசியஸ் பர்மனென்ட் மேக்கப் கிளினிக்கிற்குள் நுழைந்தவுடன், அமைதியான தனிப்பட்ட சிகிச்சை அறை, EU சான்றளிக்கப்பட்ட நிறமிகள், தங்க அளவுகோல் கருவிகள் மற்றும் ஒருமுறை மட்டுமே பயன்படுத்தப்படும் ஸ்டெரைல் ஊசிகள் உங்கள் கண்முன்னே திறக்கப்படுகின்றன."
                  : "Step inside Browlicious Permanent Makeup in Anna Nagar East — a calm, appointment-only travertine studio stocked exclusively with EU-certified pigments, golden-ratio calipers, medical numbing protocols, and sealed single-use cartridges opened right before your eyes."}
              </p>

              <div className="ed-action-inline">
                <button
                  type="button"
                  className="ed-btn-rose"
                  onClick={() => onBook("Private Studio Consultation")}
                >
                  {lang === "ta" ? "கிளினிக் சந்திப்பு பதிவ" : "Visit Our Studio"}
                  <ArrowUpRight size={15} />
                </button>
                <button
                  type="button"
                  className="ed-btn-outline-plum"
                  onClick={() => navigate("/services")}
                >
                  {lang === "ta" ? "அனைத்து சிகிச்சைகள்" : "Browse Treatments"}
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* 2-Card Boutique Shop Interior + Clinical Products Showcase */}
          <div className="ed-products-showcase">
            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refReceptionHeroImg}
                  alt="Browlicious Permanent Makeup luxury reception lounge in Chennai"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "சென்னை கிளினிக்" : "Anna Nagar Flagship"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "பிரௌலிசியஸ் பர்மனென்ட் மேக்கப் ஸ்டுடியோ"
                    : "Browlicious Permanent Makeup Boutique"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "இயற்கை வெளிச்சம் நிறைந்த வரவேற்பறை மற்றும் சுத்தமான தனிப்பட்ட சிகிச்சை அறையுடன், அவசரமில்லாத முழுமையான கவனம்."
                    : "A fluted-marble reception lounge, private blush velvet seating, and backlit product walls where every appointment is strictly one-to-one."}
                </p>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refClinicInteriorImg}
                  alt="Browlicious private treatment suite with gold PMU instruments, pigments, and neutralizing serums"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "ஸ்டுடியோ தயாரிப்புகள் & கருவிகள்" : "Studio Products & Pigments"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "EU நிறமிகள் & துல்லிய அளவீட்டு கருவிகள்"
                    : "EU-Certified Pigments & Precision Tools"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "நீலமாகவோ அல்லது சிவப்பாகவோ மாறாத ஹைபோஅலர்ஜெனிக் நிறமிகள், தங்க-விகித காலிப்பர்கள் மற்றும் மருத்துவ தர பராமரிப்பு சீரம்கள்."
                    : "Color-stable, heavy-metal-free EU pigments, golden-ratio brow calipers, neutralizing serums, and sterile trays calibrated for Indian skin undertones."}
                </p>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: SNAPPY 5-STAT TRUST BAR (GUARANTEED EXACT COUNTERS)
          ==================================================================== */}
      <section className="ed-metrics-strip" aria-label="Clinic Milestones">
        <div className="ed-shell">
          <div className="ed-stats-row">
            <div className="ed-stat-cell">
              <span className="ed-stat-num ed-count" data-target="5000" data-suffix="+">
                5,000+
              </span>
              <span className="ed-stat-label">
                {lang === "ta" ? "மகிழ்ச்சியான வாடிக்கையாளர்கள்" : "Clients Treated"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num ed-count" data-target="8" data-suffix="+ Yrs">
                8+ Yrs
              </span>
              <span className="ed-stat-label">
                {lang === "ta" ? "மருத்துவ PMU அனுபவம்" : "Experience"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num ed-count" data-target="350" data-suffix="+">
                350+
              </span>
              <span className="ed-stat-label">
                {lang === "ta" ? "5-நட்சத்திர மதிப்பீடுகள்" : "5-Star Reviews"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num ed-count" data-target="500" data-suffix="+">
                500+
              </span>
              <span className="ed-stat-label">
                {lang === "ta" ? "பயிற்சி பெற்ற கலைஞர்கள்" : "Artists Trained"}
              </span>
            </div>
            <div className="ed-stat-cell">
              <span className="ed-stat-num ed-count" data-target="100" data-suffix="%">
                100%
              </span>
              <span className="ed-stat-label">
                {lang === "ta" ? "ஸ்டெரைல் பாதுகாப்பு" : "Sterile Setup"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: PHILOSOPHY + STAGGERED 2-IMAGE PARALLAX COLLAGE
          ==================================================================== */}
      <section id="atelier-philosophy" className="ed-sanctuary-band">
        <div className="ed-shell">
          <div className="ed-sanctuary-grid">
            <div className="ed-reveal">
              <span className="ed-eyebrow">{t.philosophy.eyebrow}</span>
              <h2 className="ed-section-title">
                {t.philosophy.titleStart}
                <em>{t.philosophy.titleEm}</em>
              </h2>
              <p className="ed-lead" style={{ marginBottom: "28px" }}>
                {t.philosophy.desc}
              </p>
              <div className="ed-action-inline">
                <button
                  type="button"
                  className="ed-btn-rose"
                  onClick={() => onBook("Free Consultation")}
                >
                  {t.philosophy.btnConsultation}
                  <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="ed-btn-outline-plum"
                  onClick={() => navigate("/about")}
                >
                  {t.philosophy.btnStory}
                </button>
              </div>
            </div>

            {/* Opposing Dual-Speed Scrubbed Parallax Photo Collage */}
            <div className="ed-layered-collage">
              <div className="ed-collage-back ed-curtain">
                <img
                  src={ASSETS.refAboutArtistImg}
                  alt="Browlicious Master PMU Specialist Mapping Eyebrows in Luxury Clinic"
                  loading="lazy"
                />
              </div>
              <div className="ed-collage-front">
                <img
                  src={ASSETS.refMicrobladingHeroImg}
                  alt="Precision hair-stroke microblading artistry at Browlicious"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4: SIGNATURE TREATMENTS (DESKTOP 4-COL -> MOBILE SWIPE DECK!)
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
            <p className="ed-lead" style={{ maxWidth: "440px" }}>
              {t.featuredServices.desc}
            </p>
          </div>

          <div className="ed-filter-bar ed-reveal" role="tablist" aria-label="Filter treatments">
            {[
              { key: "Signature", label: lang === "ta" ? "முதன்மை (8)" : "Signature (8)" },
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

          <span className="ed-swipe-hint">
            <Sparkles size={13} />
            {lang === "ta" ? "பக்கவாட்டில் ஸ்வைப் செய்க →" : "Swipe cards horizontally →"}
          </span>

          <div className="ed-portrait-grid-4">
            {displayedTreatments.map((service) => (
              <Tilt3DCard
                key={service.slug}
                className="ed-portrait-card ed-scroll-card"
                maxTilt={5}
                onClick={() => navigate(`/services/${service.slug}`)}
              >
                <img src={service.image} alt={service.name} loading="lazy" />
                <div className="ed-portrait-scrim" />
                <div className="ed-portrait-top">
                  <span className="ed-portrait-price">
                    {service.price.split("(")[0].trim()}
                  </span>
                  <span className="ed-portrait-icon-badge" aria-hidden="true">
                    <Sparkles size={14} strokeWidth={1.8} />
                  </span>
                </div>
                <div className="ed-portrait-body">
                  <span className="ed-portrait-cat">{service.category}</span>
                  <h3 className="ed-portrait-title">{service.name}</h3>
                  <div className="ed-portrait-footer">
                    <span>{service.duration}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      {lang === "ta" ? "விவரம்" : "View Details"} <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div className="ed-center-cta ed-reveal">
            <button
              type="button"
              className="ed-btn-plum"
              onClick={() => navigate("/services")}
            >
              {t.servicesPage.viewAllBtn}
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: INTERACTIVE BROW DECISION GUIDE
          ==================================================================== */}
      <section className="ed-brow-guide-band">
        <div className="ed-shell">
          <div className="ed-section-header-row ed-reveal">
            <div>
              <span className="ed-eyebrow">{t.browGuide.eyebrow}</span>
              <h2 className="ed-section-title">{t.browGuide.title}</h2>
            </div>
            <p className="ed-lead" style={{ maxWidth: "440px" }}>
              {t.browGuide.desc}
            </p>
          </div>

          <div className="ed-filter-bar ed-reveal">
            {[
              { key: "microblading", label: lang === "ta" ? "மைக்ரோபிளேடிங்" : "Microblading" },
              { key: "ombre-brows", label: lang === "ta" ? "ஓம்ப்ரே புருவம்" : "Ombre Powder Brows" },
              { key: "combination-brows", label: lang === "ta" ? "காம்பினேஷன் புருவம்" : "Combination Brows" },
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

          <div className="ed-guide-card ed-scroll-card">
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
                  className="ed-btn-rose"
                  onClick={() => onBook(activeBrow.name)}
                >
                  {t.browGuide.btnBookThis}
                </button>
                <button
                  type="button"
                  className="ed-btn-outline-plum"
                  onClick={() => navigate(`/services/${activeBrow.slug}`)}
                >
                  {lang === "ta" ? "முழு விவரங்கள்" : "View Details"}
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
                  <th>{lang === "ta" ? "விவரம்" : "Details"}</th>
                </tr>
              </thead>
              <tbody>
                {BROW_COMPARISON_TABLE.map((row) => (
                  <tr key={row.technique}>
                    <td>
                      <strong style={{ color: "var(--ink)" }}>{row.technique}</strong>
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
          SECTION 6: CINEMA PINNED 3-COLUMN SPLIT JOURNEY STAGE
          ==================================================================== */}
      <PinnedJourneyStage
        eyebrow={t.homeJourney.eyebrow}
        title={t.homeJourney.title}
        lang={lang}
        onBook={onBook}
        onAftercare={() => navigate("/aftercare")}
        steps={[
          {
            step: "01",
            tag: lang === "ta" ? "இலவச ஆலோசனை" : "Private Consultation",
            title: CLIENT_JOURNEY_STEPS[0].title,
            desc: CLIENT_JOURNEY_STEPS[0].desc,
            leftImg: ASSETS.refReceptionHeroImg,
            rightImg: ASSETS.refClinicInteriorImg,
          },
          {
            step: "02",
            tag: lang === "ta" ? "தனிப்பயன் அளவீடு" : "Golden-Ratio Mapping",
            title: CLIENT_JOURNEY_STEPS[1].title,
            desc: CLIENT_JOURNEY_STEPS[1].desc,
            leftImg: ASSETS.refAboutArtistImg,
            rightImg: ASSETS.editorialProductsImg,
          },
          {
            step: "03",
            tag: lang === "ta" ? "பாதுகாப்பு & தயாரிப்பு" : "Patch Test & Numbing",
            title: `${CLIENT_JOURNEY_STEPS[2].title} & Safety`,
            desc: CLIENT_JOURNEY_STEPS[2].desc,
            leftImg: ASSETS.refClinicInteriorImg,
            rightImg: ASSETS.refTreatmentBannerImg,
          },
          {
            step: "04",
            tag: lang === "ta" ? "மருத்துவ PMU சிகிச்சை" : "Precision Artistry",
            title: CLIENT_JOURNEY_STEPS[3].title,
            desc: CLIENT_JOURNEY_STEPS[3].desc,
            leftImg: ASSETS.refMicrobladingHeroImg,
            rightImg: ASSETS.refPromoBannerImg,
          },
          {
            step: "05",
            tag: lang === "ta" ? "குணமடைதல் & டச்-அப்" : "Healing & 6–8 Week Perfecting",
            title: `${CLIENT_JOURNEY_STEPS[5].title} & Care`,
            desc: `${CLIENT_JOURNEY_STEPS[4].desc} ${CLIENT_JOURNEY_STEPS[5].desc}`,
            leftImg: ASSETS.testimonialBrowsResultImg,
            rightImg: ASSETS.refLipBlushingImg,
          },
        ]}
      />

      {/* ====================================================================
          SECTION 7: CINEMA PROMO BANNER WITH ROTATING DASHED-ORBIT SEAL
          ==================================================================== */}
      <section className="ed-promo-banner">
        <img
          src={ASSETS.refPromoBannerImg}
          alt=""
          aria-hidden="true"
          className="ed-promo-bg-img ed-parallax-img"
          loading="lazy"
        />
        <div className="ed-promo-scrim" aria-hidden="true" />

        <div className="ed-shell ed-promo-inner ed-reveal">
          <div className="ed-promo-copy">
            <span className="ed-eyebrow ed-eyebrow-light">
              {lang === "ta" ? "உங்கள் அடுத்த படி" : "Private Consultation · Chennai"}
            </span>
            <h2>
              {lang === "ta"
                ? "தினமும் உங்கள் சிறந்த வசீகர தோற்றம்."
                : "Your best features, every single day."}
            </h2>
            <p>
              {lang === "ta"
                ? "சென்னை அண்ணா நகர் கிழக்கு கிளினிக்கில் இலவச ஆலோசனை பெறவும். முழுமையாகப் பேசி உங்களுக்கேற்ற நீண்டகால அழகுத் திட்டத்தை வடிவமைக்கிறோம்."
                : "Book your free consultation in Anna Nagar East, Chennai. We take the time you need, answer all your questions, and design for the long term."}
            </p>
          </div>

          <ReserveOrbitBadge
            eyebrow={lang === "ta" ? "இப்போதே" : "RESERVE NOW"}
            label={lang === "ta" ? "இலவச ஆலோசனை" : "Free Consult"}
            onClick={() => onBook("Free Consultation")}
          />
        </div>
      </section>

      {/* ====================================================================
          SECTION 8: VELVET 3D SILK STAGE — MARQUEE + BEFORE/AFTER + POLAROIDS
          ==================================================================== */}
      <section className="ed-velvet-stage ed-on-dark">
        <BeautySilkScene theme="velvet" />

        <div className="ed-velvet-inner">
          <div className="ed-marquee-band" aria-label="Clinic Craftsmanship">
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
          </div>

          <div className="ed-transformations-band">
            <div className="ed-shell">
              <div className="ed-ba-layout ed-reveal">
                <div>
                  <span className="ed-eyebrow ed-eyebrow-light">{t.beforeAfter.eyebrow}</span>
                  <h2 className="ed-section-title">{t.beforeAfter.title}</h2>
                  <p className="ed-lead" style={{ marginBottom: "26px" }}>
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
                    {lang === "ta" ? "அனைத்து மாற்றங்களையும் காண்க" : "View All Transformations"}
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

              <CreamyReviewsBand
                stories={TRANSFORMATION_STORIES.slice(0, 3)}
                lang={lang}
                onBook={(treatment) => onBook(treatment)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 9: FOUNDER DURGA & BROWLICIOUS ACADEMY DUAL SHOWCASE
          ==================================================================== */}
      <section className="ed-dual-showcase-band">
        <div className="ed-shell">
          <div className="ed-dual-grid">
            <Tilt3DCard className="ed-feature-card ed-scroll-card" maxTilt={4}>
              <div className="ed-feature-media ed-curtain">
                <img src={ASSETS.founderImg} alt="Founder Durga - Master PMU Artist Chennai" />
              </div>
              <div className="ed-feature-content">
                <div>
                  <span className="ed-eyebrow">{t.homeFounder.eyebrow}</span>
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
                    className="ed-btn-rose ed-btn-sm"
                    onClick={() => onBook("Consultation with Durga")}
                  >
                    {t.homeFounder.btnBook}
                  </button>
                  <button
                    type="button"
                    className="ed-btn-outline-plum ed-btn-sm"
                    onClick={() => navigate("/about")}
                  >
                    {t.homeFounder.btnStory}
                  </button>
                </div>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="ed-feature-card ed-scroll-card" maxTilt={4}>
              <div className="ed-feature-media ed-curtain">
                <img
                  src={ASSETS.editorialAcademyImg}
                  alt="Browlicious PMU Academy Students & Training"
                />
              </div>
              <div className="ed-feature-content">
                <div>
                  <span className="ed-eyebrow">{t.academy.eyebrow}</span>
                  <h3>
                    {t.academy.titleStart}
                    <em>{t.academy.titleEm}</em>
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
                        : "Supervised live human model practice inside our Anna Nagar clinic"}
                    </li>
                    <li>
                      <Award size={15} className="ed-cred-icon" />
                      {lang === "ta"
                        ? "500+ வெற்றிகரமான மாணவர்கள் மற்றும் வாழ்நாள் வழிகாட்டல்"
                        : "500+ certified artists trained with lifetime mentorship from Durga"}
                    </li>
                  </ul>
                </div>
                <div className="ed-action-inline">
                  <button
                    type="button"
                    className="ed-btn-rose ed-btn-sm"
                    onClick={() => navigate("/academy")}
                  >
                    {lang === "ta" ? "அகாடமி படிப்புகள்" : "Explore Academy"}
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="ed-btn-outline-plum ed-btn-sm"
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
          SECTION 10: WHY BROWLICIOUS (6 CLINICAL PILLARS)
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
            <p className="ed-lead" style={{ maxWidth: "450px" }}>
              {t.pillars.desc}
            </p>
          </div>

          <div className="ed-pillars-grid">
            {t.pillars.items.map((item, idx) => {
              const IconComp = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div key={item.title} className="ed-pillar-cell ed-scroll-card">
                  <div className="ed-pillar-icon-wrap">
                    <IconComp size={20} strokeWidth={1.7} />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </div>
              );
            })}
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
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.about.breadcrumb}</span>
          </>
        }
        eyebrow={t.about.eyebrow}
        titleStart={t.about.titleStart}
        titleEm={t.about.titleEm}
        lead={t.about.lead}
        chips={
          lang === "ta"
            ? ["8+ ஆண்டுகள் PMU அனுபவம்", "5,000+ வாடிக்கையாளர்கள்", "அண்ணா நகர் கிளினிக்"]
            : ["8+ Years PMU Artistry", "5,000+ Clients Treated", "Anna Nagar Flagship"]
        }
        primaryAction={
          <button
            type="button"
            className="ed-btn-rose"
            onClick={() => onBook("Consultation with Durga")}
          >
            {t.about.btnBookDurga}
          </button>
        }
        secondaryAction={
          <button
            type="button"
            className="ed-btn-outline-plum"
            onClick={() => navigate("/services")}
          >
            {lang === "ta" ? "சிகிச்சைகள்" : "Explore Treatments"}
            <ArrowRight size={15} />
          </button>
        }
        mainImage={{
          src: ASSETS.founderImg,
          alt: "Master Durga - Founder of Browlicious Chennai",
        }}
        topImage={{
          src: ASSETS.refReceptionHeroImg,
          alt: "Browlicious Permanent Makeup Flagship Reception",
        }}
        bottomImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Browlicious private treatment suite and EU pigments",
        }}
      />

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-split-2 ed-reveal">
            <div>
              <div className="ed-about-portrait ed-curtain">
                <img src={ASSETS.founderImg} alt="Durga - Founder of Browlicious Chennai" />
              </div>
              <div
                style={{
                  marginTop: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <strong style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 400 }}>
                  {t.about.founderName}
                </strong>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "11px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--accent)",
                    fontWeight: 700,
                  }}
                >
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
                className="ed-btn-rose"
                onClick={() => onBook("Consultation with Durga")}
              >
                {t.about.btnBookDurga}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="ed-brow-guide-band">
        <div className="ed-shell ed-reveal">
          <span className="ed-eyebrow">{t.about.valuesEyebrow}</span>
          <h2 className="ed-section-title" style={{ marginBottom: "38px" }}>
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
                    : "Strict clinical protocol: single-use needles, sterile field, and pre-procedure patch testing.",
              },
              {
                num: "02",
                title: lang === "ta" ? "தனிப்பயன் வரைபடம்" : "Custom Mapping",
                desc:
                  lang === "ta"
                    ? "ஸ்டென்சில்கள் கிடையாது. உங்கள் முக எலும்பு அமைப்பு மற்றும் புன்னகைக்கு ஏற்ப அளவிடப்பட்டு வடிவமைக்கப்படுகிறது."
                    : "No stencils. Every arch, liner, and curve is measured and mapped to your unique facial bone structure.",
              },
              {
                num: "03",
                title: lang === "ta" ? "EU-சான்றளிக்கப்பட்ட நிறமிகள்" : "EU-Certified Pigments",
                desc:
                  lang === "ta"
                    ? "ஹைபோஅலர்ஜெனிக், நிலையான நிறமிகள் நீலமாகவோ சாம்பலாகவோ மாறாமல் அழகாக குணமாகும்."
                    : "Hypoallergenic, stable pigments that do not turn ash, blue or salmon pink as they fade.",
              },
              {
                num: "04",
                title: lang === "ta" ? "முழுமையான வழிகாட்டல்" : "Long-Term Mentorship",
                desc:
                  lang === "ta"
                    ? "அகாடமி மாணவர்களுக்கு வாழ்நாள் வழிகாட்டல் மற்றும் கிளினிக் வாடிக்கையாளர்களுக்கு முழுமையான பராமரிப்பு உதவி."
                    : "Lifetime advisory for academy graduates and ongoing healing support for every clinic client.",
              },
            ].map((val) => (
              <div key={val.num} className="ed-editorial-box ed-scroll-card">
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "26px",
                    fontWeight: 700,
                    color: "var(--accent)",
                  }}
                >
                  {val.num}
                </span>
                <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 400, margin: "8px 0 10px" }}>
                  {val.title}
                </h3>
                <p style={{ margin: 0, fontSize: "14.5px", lineHeight: 1.75, color: "var(--ink-body)" }}>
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
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.servicesPage.breadcrumb}</span>
          </>
        }
        eyebrow={t.servicesPage.eyebrow}
        titleStart={t.servicesPage.titleStart}
        titleEm={t.servicesPage.titleEm}
        lead={t.servicesPage.lead}
        chips={
          lang === "ta"
            ? ["14 மருத்துவ PMU சிகிச்சைகள்", "6–8 வார டச்-அப் உள்ளடக்கம்", "EU-சான்றளிக்கப்பட்ட நிறமிகள்"]
            : ["14 Clinical PMU Treatments", "Includes 6–8 Week Touch-Up", "EU-Certified Pigments"]
        }
        primaryAction={
          <button
            type="button"
            className="ed-btn-rose"
            onClick={() => onBook("Free Consultation")}
          >
            {t.hero.btnConsultation}
            <ArrowUpRight size={15} />
          </button>
        }
        secondaryAction={
          <button
            type="button"
            className="ed-btn-outline-plum"
            onClick={() => navigate("/testimonials")}
          >
            {lang === "ta" ? "வாடிக்கையாளர் முடிவுகள்" : "Healed Results"}
            <ArrowRight size={15} />
          </button>
        }
        mainImage={{
          src: ASSETS.refMicrobladingHeroImg,
          alt: "Precision microblading brow artistry at Browlicious",
        }}
        topImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Browlicious private treatment suite with gold PMU instruments and pigments",
        }}
        bottomImage={{
          src: ASSETS.refLipBlushingImg,
          alt: "Soft rose lip blush permanent makeup artistry",
        }}
      />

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
              <Tilt3DCard key={service.slug} className="ed-service-card ed-scroll-card" maxTilt={4}>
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
                      className="ed-btn-rose ed-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onBook(service.name)}
                    >
                      {t.servicesPage.bookBtn}
                    </button>
                    <button
                      type="button"
                      className="ed-btn-outline-plum ed-btn-sm"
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

          {/* Visual Boutique & Studio Products Band inside Services Page */}
          <div className="ed-products-showcase" style={{ marginTop: "76px" }}>
            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refReceptionHeroImg}
                  alt="Browlicious Permanent Makeup treatment boutique in Anna Nagar"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "தனிப்பட்ட சிகிச்சை அறை" : "Private Clinical Suite"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "பிரௌலிசியஸ் பர்மனென்ட் மேக்கப் கிளினிக்"
                    : "Calm, One-to-One Boutique Environment"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "கூட்டமில்லாத அமைதியான அண்ணா நகர் கிளினிக்கில் ஒவ்வொரு வடிவமைப்பும் முழு கவனத்துடன் செய்யப்படுகிறது."
                    : "No noisy salon chairs. Every consultation, mapping, and procedure happens privately inside our sunlit Anna Nagar sanctuary."}
                </p>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refClinicInteriorImg}
                  alt="Medical-grade pigments, golden ratio instruments and single-use tools"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "நிறமிகள் & ஸ்டெரைல் கருவிகள்" : "Medical Products & Safety"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "ஒருமுறை பயன்படுத்தும் ஊசிகள் & EU நிறமிகள்"
                    : "Single-Use Cartridges & EU Pigments"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "உங்கள் கண்முன்னே திறக்கப்படும் புதிய ஸ்டெரைல் ஊசிகள் மற்றும் இந்திய சருமத்திற்கு ஏற்ற நிறமிகள்."
                    : "Every needle cartridge is unsealed in front of you, paired with hypoallergenic EU pigments selected for graceful long-term healing."}
                </p>
              </div>
            </Tilt3DCard>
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
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.individualService.breadcrumbHome}
            </button>
            <span>/</span>
            <button type="button" onClick={() => navigate("/services")}>
              {t.individualService.breadcrumbServices}
            </button>
            <span>/</span>
            <span>{service.name}</span>
          </>
        }
        eyebrow={`${service.category} · ${t.individualService.clinicSub}`}
        titleStart={service.headline}
        lead={service.intro}
        chips={[service.price, service.duration, service.painLevel.split("(")[0].trim()]}
        primaryAction={
          <button
            type="button"
            className="ed-btn-rose"
            onClick={() => onBook(service.name)}
          >
            {service.cta || t.individualService.bookThisService}
            <ArrowUpRight size={15} />
          </button>
        }
        secondaryAction={
          <button
            type="button"
            className="ed-btn-outline-plum"
            onClick={() => navigate("/services")}
          >
            {lang === "ta" ? "அனைத்து சிகிச்சைகள்" : "All Treatments"}
          </button>
        }
        mainImage={{ src: service.image, alt: service.name }}
        topImage={{
          src: ASSETS.refReceptionHeroImg,
          alt: "Browlicious Permanent Makeup Clinic Anna Nagar",
        }}
        bottomImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Sterile clinical PMU instruments and EU pigments",
        }}
      />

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
                  : "The best technique is the one that suits your features, bone structure and lifestyle. At Browlicious, we map your shape, test your pigment shade and only start when you approve the design."}
              </p>

              <button
                type="button"
                className="ed-btn-rose"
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
              <span className="ed-eyebrow" style={{ marginBottom: "8px" }}>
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
                className="ed-btn-rose"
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
                className="ed-btn-outline-plum"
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
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.journey.breadcrumb}</span>
          </>
        }
        eyebrow={t.journey.eyebrow}
        titleStart={t.journey.titleStart}
        titleEm={t.journey.titleEm}
        lead={t.journey.lead}
        chips={
          lang === "ta"
            ? ["7-படி செயல்முறை", "மருத்துவ பராமரிப்பு கிட்", "6–8 வார டச்-அப்"]
            : ["7-Step Clinical Process", "Written Aftercare Balm", "6–8 Week Perfecting Visit"]
        }
        primaryAction={
          <button
            type="button"
            className="ed-btn-rose"
            onClick={() => onBook("Free Consultation")}
          >
            {t.hero.btnConsultation}
            <ArrowUpRight size={15} />
          </button>
        }
        mainImage={{
          src: ASSETS.refAboutArtistImg,
          alt: "Clinical PMU mapping and precision treatment process",
        }}
        topImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Clinical PMU serums, pigments and sterile instruments",
        }}
        bottomImage={{
          src: ASSETS.refReceptionHeroImg,
          alt: "Browlicious flagship clinic reception",
        }}
      />

      <section className="ed-horizon-section">
        <div className="ed-shell">
          <span className="ed-eyebrow">{t.journey.stagesEyebrow}</span>
          <h2 className="ed-section-title">{t.journey.stagesTitle}</h2>
          <p className="ed-lead">{t.journey.stagesDesc}</p>

          <div className="ed-journey-progress-track" aria-hidden="true">
            <div className="ed-journey-progress-fill" />
          </div>

          <div className="ed-horizon-grid">
            {CLIENT_JOURNEY_STEPS.map((step) => (
              <div key={step.step} className="ed-journey-card ed-scroll-card">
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
          <p className="ed-lead" style={{ marginBottom: "40px" }}>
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
                      "Keep the area clean and dry. Gently dab, never rub.",
                      "Apply only the thin layer of medical balm we recommend.",
                      "Skip makeup, steam, saunas, swimming and heavy workouts.",
                      "Avoid direct sun and tanning. Use SPF once healed.",
                      "Do not pick, scratch or peel. Let flakes fall off naturally.",
                    ]
                ).map((item, idx) => (
                  <li key={idx}>
                    <Check size={16} style={{ color: "var(--accent)", marginTop: "4px", flexShrink: 0 }} />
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
                className="ed-btn-rose"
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
   PAGE 6: BROWLICIOUS ACADEMY PAGE
   ========================================================================== */
function AcademyPage({ navigate, onBook, t, lang }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.academy.breadcrumb}</span>
          </>
        }
        eyebrow={t.academy.eyebrow}
        titleStart={t.academy.titleStart}
        titleEm={t.academy.titleEm}
        lead={t.academy.lead}
        chips={
          lang === "ta"
            ? ["6 சான்றளிக்கப்பட்ட படிப்புகள்", "நேரடி மனித மாடல்கள்", "தொழில்முறை ஸ்டார்ட்டர் கிட்"]
            : ["6 Accredited Courses", "Supervised Live Models", "Pro Starter Kit & Mentorship"]
        }
        primaryAction={
          <a
            href={`${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
              "Hello Browlicious Academy! Please send me the PMU course prospectus and upcoming batch dates.",
            )}`}
            target="_blank"
            rel="noreferrer"
            className="ed-btn-rose"
          >
            {t.academy.btnProspectus}
          </a>
        }
        secondaryAction={
          <button
            type="button"
            className="ed-btn-outline-plum"
            onClick={() => onBook("Academy Discovery Call")}
          >
            {t.academy.btnDiscovery}
          </button>
        }
        mainImage={{
          src: ASSETS.refTreatmentBannerImg,
          alt: "Hands-on PMU artistry mentorship at Browlicious Academy Chennai",
        }}
        topImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Professional PMU pigment vials, golden tools, and sterile studio suite",
        }}
        bottomImage={{
          src: ASSETS.refReceptionHeroImg,
          alt: "Browlicious Permanent Makeup flagship training clinic in Chennai",
        }}
      />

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
                  className="ed-btn-rose"
                >
                  {t.academy.btnProspectus}
                </a>
                <button
                  type="button"
                  className="ed-btn-outline-plum"
                  onClick={() => onBook("Academy Discovery Call")}
                >
                  {t.academy.btnDiscovery}
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>

            <div className="ed-about-portrait ed-curtain" style={{ height: "430px" }}>
              <img src={ASSETS.refAboutArtistImg} alt="Browlicious PMU Academy Chennai Training" />
            </div>
          </div>
        </div>
      </section>

      <section className="ed-brow-guide-band">
        <div className="ed-shell">
          <span className="ed-eyebrow">{t.academy.whyTrainEyebrow}</span>
          <h2 className="ed-section-title" style={{ marginBottom: "38px" }}>
            {t.academy.coursesTitle}
          </h2>

          <div className="ed-cards-grid-3">
            {ACADEMY_COURSES.map((course) => (
              <Tilt3DCard key={course.slug} className="ed-service-card ed-scroll-card" maxTilt={4}>
                <div className="ed-service-card-media">
                  <img src={course.image} alt={course.name} loading="lazy" />
                  <span className="ed-service-price-chip">{course.level}</span>
                </div>
                <div className="ed-service-card-body">
                  <span className="ed-service-cat-tag">{course.duration}</span>
                  <h3>{course.name}</h3>
                  <p>{course.target}</p>

                  <div className="ed-curriculum-box">
                    <strong style={{ color: "var(--ink)" }}>
                      {lang === "ta" ? "பாடத்திட்டம்:" : "Curriculum:"}
                    </strong>{" "}
                    {course.curriculum}
                  </div>

                  <div className="ed-card-footer-actions">
                    <button
                      type="button"
                      className="ed-btn-rose ed-btn-sm"
                      style={{ width: "100%" }}
                      onClick={() => onBook(`Course: ${course.name}`)}
                    >
                      {t.academy.applyNow}
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          {/* Visual Pro Starter Kit & Boutique Training Suite Showcase */}
          <div className="ed-products-showcase" style={{ marginTop: "68px" }}>
            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refClinicInteriorImg}
                  alt="Professional PMU student starter kit with golden instruments, serums, and EU pigments"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "மாணவர் பயிற்சி கிட்" : "Included Clinical Tools"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "தொழில்முறை PMU ஸ்டார்ட்டர் கிட் & லேடெக்ஸ் பயிற்சி"
                    : "Hands-On Calipers, Pigments & Latex Mastery"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "கோல்டன் ரேஷியோ காலிப்பர்கள், உயர்தர EU நிறமிகள் மற்றும் நடைமுறை பயிற்சி கருவிகளுடன் முதல் நாளிலிருந்தே பயிற்சி."
                    : "Train from day one with golden-ratio brow calipers, authentic EU pigments, practice skins, and clinical hygiene trays before advancing to live models."}
                </p>
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="ed-boutique-card ed-scroll-card" maxTilt={3}>
              <div className="ed-boutique-card-media">
                <img
                  src={ASSETS.refReceptionHeroImg}
                  alt="Browlicious Permanent Makeup flagship training clinic in Anna Nagar"
                  loading="lazy"
                />
              </div>
              <div className="ed-boutique-card-body">
                <span className="ed-service-cat-tag">
                  {lang === "ta" ? "நேரடி கிளினிக் பயிற்சி" : "Real Clinic Training Floor"}
                </span>
                <h3>
                  {lang === "ta"
                    ? "உண்மையான மருத்துவ சூழலில் நேரடி பயிற்சி"
                    : "Learn Inside a Working Luxury Clinic"}
                </h3>
                <p>
                  {lang === "ta"
                    ? "ஹோட்டல் அரங்குகளில் அல்ல — அண்ணா நகர் பிரௌலிசியஸ் கிளினிக்கின் நேரடி சிகிச்சை அறையில் சிறிய குழு பயிற்சி."
                    : "Small intimate batches held inside our working Anna Nagar clinic so you experience authentic consultation flow, sterile prep, and live client care."}
                </p>
              </div>
            </Tilt3DCard>
          </div>

          <div className="ed-editorial-box" style={{ maxWidth: "840px", margin: "68px auto 0" }}>
            <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "28px", fontWeight: 400, margin: "0 0 12px" }}>
              {t.academy.isForMeTitle}
            </h3>
            <p style={{ margin: "0 0 28px", fontSize: "15px", lineHeight: 1.75, color: "var(--ink-body)" }}>
              {t.academy.isForMeDesc}
            </p>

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
      </section>
    </div>
  );
}

/* ==========================================================================
   PAGE 7: CLIENT TRANSFORMATIONS PAGE (/testimonials)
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
            label: "Permanent Eyeliner",
          }
        : {
            before: ASSETS.browsImg,
            after: ASSETS.testimonialBrowsResultImg,
            label: "Natural Hair-Stroke Microblading",
          };

  return (
    <div>
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{lang === "ta" ? "வாடிக்கையாளர் மாற்றங்கள்" : "Transformations"}</span>
          </>
        }
        eyebrow={t.beforeAfter.eyebrow}
        titleStart={t.beforeAfter.title}
        lead={t.beforeAfter.desc}
        chips={
          lang === "ta"
            ? ["உண்மையான கிளினிக் முடிவுகள்", "குணமடைந்த பின் புகைப்படங்கள்", "5,000+ மகிழ்ச்சியான வாடிக்கையாளர்கள்"]
            : ["Real Healed Clinic Results", "Unfiltered Photography", "5,000+ Happy Clients"]
        }
        primaryAction={
          <button
            type="button"
            className="ed-btn-rose"
            onClick={() => onBook("Free Consultation")}
          >
            {t.hero.btnConsultation}
            <ArrowUpRight size={15} />
          </button>
        }
        mainImage={{
          src: ASSETS.testimonialBrowsResultImg,
          alt: "Healed microblading brow transformation at Browlicious",
        }}
        topImage={{
          src: ASSETS.testimonialLipsResultImg,
          alt: "Healed lip blush transformation at Browlicious",
        }}
        bottomImage={{
          src: ASSETS.testimonialEyelinerCloseupImg,
          alt: "Healed permanent lash-line eyeliner result",
        }}
      />

      <section className="ed-velvet-stage ed-on-dark">
        <BeautySilkScene theme="velvet" />
        <div className="ed-velvet-inner ed-transformations-band">
          <div className="ed-shell">
            <div className="ed-ba-layout">
              <div>
                <span className="ed-eyebrow ed-eyebrow-light">
                  {lang === "ta" ? "நேரடி ஒப்பீடு" : "Real Healed Results"}
                </span>
                <h2 className="ed-section-title">{t.beforeAfter.title}</h2>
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
                  className="ed-btn-rose"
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

            <CreamyReviewsBand
              stories={TRANSFORMATION_STORIES}
              lang={lang}
              onBook={(treatment) => onBook(treatment)}
            />
          </div>
        </div>
      </section>

      {/* Creamy Scroll-Scrubbed Alternating Healed-Results Timeline */}
      <CreamyResultsTimeline
        eyebrow={lang === "ta" ? "குணமடையும் அழகுப் பயணம்" : "The Healed-Result Curve"}
        title={
          lang === "ta" ? (
            <>
              முதல் நாளிலிருந்து <em>இயற்கை முழுமை</em> வரை.
            </>
          ) : (
            <>
              From Day One to <em>effortless healed beauty.</em>
            </>
          )
        }
        lead={
          lang === "ta"
            ? "ஒவ்வொரு வாரமும் உங்கள் புருவம் மற்றும் உதட்டின் நிறம் எவ்வளவு மென்மையாக, இயல்பாக குணமடைகிறது என்பதைப் பாருங்கள்."
            : "Every transformation is engineered for the healed result — not just the fresh clinic photo. Follow the serene progression from custom mapping to lasting softness."
        }
        milestones={[
          {
            step: "01",
            phase: lang === "ta" ? "நாள் 01 · அளவீடு" : "Day 01 · Golden-Ratio Design",
            title:
              lang === "ta"
                ? "முக அமைப்பு வரைபடம் & ஒப்புதல்"
                : "Custom Facial Mapping & Pigment Match",
            desc:
              lang === "ta"
                ? "கோல்டன் ரேஷியோ அளவீடு மூலம் உங்கள் முக எலும்பு அமைப்பிற்கு ஏற்ற வடிவத்தை வரைந்து, உங்கள் முழு ஒப்புதலுக்குப் பிறகே தொடங்குகிறோம்."
                : "Your brow arch or lip symmetry is measured to your bone structure and undertone — nothing begins until you love the pencil preview.",
            image: ASSETS.refAboutArtistImg,
          },
          {
            step: "02",
            phase: lang === "ta" ? "நாள் 01 · சிகிச்சை" : "Day 01 · Gentle Artistry",
            title:
              lang === "ta"
                ? "வலியில்லா மருத்துவ PMU சிகிச்சை"
                : "Comfort-First Precision Implantation",
            desc:
              lang === "ta"
                ? "மருத்துவ தர numbing கிரீம் மற்றும் EU-சான்றளிக்கப்பட்ட நிறமிகளுடன், நுட்பமான இயற்கை இழைகள் உருவாக்கப்படுகின்றன."
                : "Topical medical numbing and sealed single-use cartridges ensure a calm, serene 2-hour session inside our private Anna Nagar suite.",
            image: ASSETS.refMicrobladingHeroImg,
          },
          {
            step: "03",
            phase: lang === "ta" ? "நாட்கள் 04–10" : "Days 04–10 · Soft Settlement",
            title:
              lang === "ta"
                ? "மென்மையான செதில்கள் & நிறம் மென்மையாதல்"
                : "30–40% Natural Softening Phase",
            desc:
              lang === "ta"
                ? "முதல் சில நாட்களில் சற்று அடர்த்தியாகத் தெரிந்த நிறம், மென்மையாக 30–40% குறைந்து உங்கள் இயற்கை தோலுடன் ஒன்றாக மாறும்."
                : "Initial richness gently flakes and softens by 30–40%, transitioning from fresh definition into a whisper-soft, makeup-free tint.",
            image: ASSETS.refLipBlushingImg,
          },
          {
            step: "04",
            phase: lang === "ta" ? "வாரங்கள் 06–08" : "Weeks 06–08 · Included Touch-Up",
            title:
              lang === "ta"
                ? "முழுமைப்படுத்தும் டச்-அப் அமர்வு"
                : "Included Perfecting Session",
            desc:
              lang === "ta"
                ? "உங்கள் தோல் நிறமியை எவ்வாறு ஏற்றுக்கொண்டது என்பதைப் பரிசோதித்து, நுட்பமான நிறைவுகளைச் செய்து முழுமையாக்குகிறோம்."
                : "We evaluate healed pigment retention and refine any tiny strokes or tone nuances — locking in balanced symmetry for 18 to 36 months.",
            image: ASSETS.testimonialBrowsResultImg,
          },
        ]}
      />
    </div>
  );
}

/* ==========================================================================
   PAGE 8: BLOG & EDITORIAL JOURNAL PAGE
   ========================================================================== */
function BlogPage({ navigate, onBook, t, lang }) {
  const [activeArticle, setActiveArticle] = useState(1);

  return (
    <div>
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.blogPage.breadcrumb}</span>
          </>
        }
        eyebrow={t.blogPage.eyebrow}
        titleStart={t.blogPage.titleStart}
        titleEm={t.blogPage.titleEm}
        lead={t.blogPage.lead}
        chips={
          lang === "ta"
            ? ["புருவம் & உதடு வழிகாட்டிகள்", "PMU தொழில் கட்டுரைகள்", "12-வார அழகு இதழ்"]
            : ["Brow & Lip Guides", "PMU Career Insights", "12-Week Beauty Journal"]
        }
        mainImage={{
          src: ASSETS.refMicrobladingHeroImg,
          alt: "Browlicious Beauty Editorial Journal",
        }}
        topImage={{
          src: ASSETS.refTreatmentBannerImg,
          alt: "Becoming a PMU artist in Chennai",
        }}
        bottomImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Pigment chemistry and aftercare products",
        }}
      />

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
                <strong>Meta Description:</strong> Not sure which PMU brow technique to choose?
                Compare microblading, ombre and combination brows by skin type, look and longevity.
              </div>

              <p>
                Choosing a brow technique can feel like choosing between three languages you do not
                speak. Here is the plain-English version.
              </p>

              <h2>1. Microblading</h2>
              <p>
                Microblading creates fine, hair-like strokes with a handheld blade. It is ideal for
                normal to dry skin and gives the most natural, subtle look. Longevity is typically
                12 to 18 months.
              </p>

              <h2>2. Ombre / Powder Brows</h2>
              <p>
                Applied with a digital machine in soft pixelated layers, ombre brows look like
                softly filled brow powder. Excellent for oily and mature skin types. Lasts 2 to 3
                years.
              </p>

              <h2>3. Combination Brows</h2>
              <p>
                Hair strokes at the front with soft shading through the body and tail. The most
                versatile technique for clients wanting natural definition with density.
              </p>

              <div style={{ marginTop: "32px" }}>
                <button
                  type="button"
                  className="ed-btn-rose"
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
                <span>By Durga · Browlicious Chennai</span>
              </div>

              <h1>How to Become a PMU Artist in Chennai: Step-by-Step</h1>

              <p>
                Permanent makeup is one of the fastest-growing aesthetics careers in India. Here is
                Durga&apos;s realistic roadmap to entering the industry safely and successfully.
              </p>

              <h2>Step 1: Build Foundational Bloodborne Pathogen Knowledge</h2>
              <p>
                Clinical hygiene, sterilization, cross-contamination prevention and medical
                consultation ethics come before drawing hair strokes.
              </p>

              <h2>Step 2: Train with Live Models Under Direct Supervision</h2>
              <p>
                Latex skin practice is only the first step. Browlicious Academy ensures every
                student works on verified live human models under the direct eye of master artists.
              </p>

              <h2>Step 3: Invest in High-Grade Medical Pigments &amp; Needles</h2>
              <p>
                Cheap pigments turn orange or blue. We teach pigment chemistry, undertone matching
                and EU-compliant pigment selection.
              </p>

              <div style={{ marginTop: "32px" }}>
                <button
                  type="button"
                  className="ed-btn-rose"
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
              <span className="ed-eyebrow">Local SEO Strategy</span>
              <h2 className="ed-section-title" style={{ fontSize: "34px", marginBottom: "20px" }}>
                12-Week Blog Editorial Calendar
              </h2>
              <div className="ed-table-wrap">
                <table className="ed-table">
                  <thead>
                    <tr>
                      <th>Week</th>
                      <th>Topic</th>
                      <th>Target Chennai Keyword</th>
                      <th>Audience</th>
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
   PAGE 9: CONTACT PAGE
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
      <VisualSubpageHero
        breadcrumb={
          <>
            <button type="button" onClick={() => navigate("/")}>
              {t.nav.home}
            </button>
            <span>/</span>
            <span>{t.contact.breadcrumb}</span>
          </>
        }
        eyebrow={t.contact.eyebrow}
        titleStart={t.contact.titleStart}
        titleEm={t.contact.titleEm}
        lead={t.contact.lead}
        chips={
          lang === "ta"
            ? ["அண்ணா நகர் கிழக்கு, சென்னை", "10:00 AM – 8:00 PM", "முன்பதிவு மட்டும்"]
            : ["Anna Nagar East, Chennai", "10:00 AM – 8:00 PM", "Private Appointments Only"]
        }
        primaryAction={
          <a href={`tel:${CLINIC_INFO.phoneCall}`} className="ed-btn-rose">
            <Phone size={15} />
            {CLINIC_INFO.phone}
          </a>
        }
        secondaryAction={
          <a
            href={CLINIC_INFO.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="ed-btn-outline-plum"
          >
            <MapPin size={15} />
            {lang === "ta" ? "கூகுள் மேப்" : "Google Maps"}
          </a>
        }
        mainImage={{
          src: ASSETS.refReceptionHeroImg,
          alt: "Browlicious Permanent Makeup Anna Nagar East Clinic",
        }}
        topImage={{
          src: ASSETS.refClinicInteriorImg,
          alt: "Browlicious private treatment suite and pigments",
        }}
        bottomImage={{
          src: ASSETS.refAboutArtistImg,
          alt: "Clinical PMU consultation and treatment room",
        }}
      />

      <section className="ed-alabaster-band">
        <div className="ed-shell">
          <div className="ed-split-2">
            <div className="ed-editorial-box ed-editorial-box-plum">
              <span className="ed-eyebrow ed-eyebrow-light">{t.contact.directEyebrow}</span>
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
                  <MapPin size={18} style={{ color: "#ff85b3", flexShrink: 0, marginTop: "3px" }} />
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
                      style={{ color: "#ff85b3", fontSize: "12px", fontWeight: 700 }}
                    >
                      {t.contact.mapsLink}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Phone size={18} style={{ color: "#ff85b3", flexShrink: 0, marginTop: "3px" }} />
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
                      style={{ color: "#ff85b3", fontSize: "12px", fontWeight: 700 }}
                    >
                      {t.contact.waLink}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Mail size={18} style={{ color: "#ff85b3", flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", marginBottom: "4px" }}>Email</strong>
                    <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-on-dark-muted)" }}>
                      {CLINIC_INFO.email}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px" }}>
                  <Clock size={18} style={{ color: "#ff85b3", flexShrink: 0, marginTop: "3px" }} />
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
                      background: "var(--accent)",
                      color: "#ffffff",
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

                  <button type="submit" className="ed-btn-rose" style={{ width: "100%" }}>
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
