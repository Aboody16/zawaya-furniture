import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import { DEFAULT_STORE, FONT_PRESETS } from "./data/defaultStore";
import { ZawayaLogo, ZawayaMark } from "./components/ZawayaLogo";
import { IsometricCategoryIcon } from "./components/IsometricIcons";
import { ProductCard } from "./components/ProductCard";
import { ProductPage } from "./components/ProductPage";
import { MegaMenu } from "./components/MegaMenu";
import { CartDrawer, type CartEntry } from "./components/CartDrawer";
import { EditStudioDrawer } from "./components/EditStudioDrawer";
import { TrackView } from "./components/TrackView";
import { getProductVariants } from "./utils/variants";
import { parseHash, pushRoute } from "./utils/router";
import type { Order, Product, Review, StoreData } from "./types";

const STORAGE_KEY = "zawaya_store_v7";
const CART_KEY = "zawaya_cart_v1";

type ViewMode = "home" | "catalog" | "product" | "catalogs" | "track";

function loadStore(): StoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE;
    const parsed = JSON.parse(raw) as StoreData;
    if (
      !parsed?.settings ||
      !Array.isArray(parsed?.products) ||
      !Array.isArray(parsed?.categories)
    ) {
      return DEFAULT_STORE;
    }
    return {
      ...DEFAULT_STORE,
      ...parsed,
      settings: {
        ...DEFAULT_STORE.settings,
        ...parsed.settings,
        fontPreset: parsed.settings.fontPreset ?? DEFAULT_STORE.settings.fontPreset,
        colors: {
          ...DEFAULT_STORE.settings.colors,
          ...(parsed.settings?.colors ?? {}),
        },
      },
      catalogs: Array.isArray(parsed.catalogs)
        ? parsed.catalogs
        : DEFAULT_STORE.catalogs,
    };
  } catch {
    return DEFAULT_STORE;
  }
}

function loadCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ProductSection({
  title,
  subtitle,
  products,
  allProducts,
  categories,
  onMore,
  onView,
  onAdd,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
  allProducts: Product[];
  categories: StoreData["categories"];
  onMore: () => void;
  onView: (p: Product) => void;
  onAdd: (p: Product) => void;
}) {
  if (!products.length) return null;
  return (
    <section className="z-container z-section">
      <div className="z-section-head">
        <div>
          <h2 className="z-section-title">
            <span className="z-title-diamond" />
            {title}
          </h2>
          {subtitle && <p className="z-section-sub">{subtitle}</p>}
        </div>
        <button type="button" className="z-link-more" onClick={onMore}>
          عرض الكل
        </button>
      </div>
      <div className="z-prod-grid">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            category={categories.find((c) => c.slug === p.category)}
            variants={getProductVariants(p, allProducts)}
            onView={onView}
            onAdd={onAdd}
          />
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [store, setStore] = useState<StoreData>(loadStore);
  const [cart, setCart] = useState<CartEntry[]>(loadCart);
  const [view, setView] = useState<ViewMode>("home");
  const [slide, setSlide] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  const [catalogFilterCat, setCatalogFilterCat] = useState<string>("all");
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );
  const [visibleCount, setVisibleCount] = useState(24);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [trackPrefill, setTrackPrefill] = useState<{
    id: string;
    phone: string;
  }>({
    id: "ZAW-1042",
    phone: "",
  });
  const [toast, setToast] = useState<string | null>(null);

  // Sync live brand colors & selected font into CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const { burgundy, deep, cream, honey, rose } = store.settings.colors;
    const font = FONT_PRESETS[store.settings.fontPreset] ?? FONT_PRESETS.cairo;
    root.style.setProperty("--z-burgundy", burgundy);
    root.style.setProperty("--z-deep", deep);
    root.style.setProperty("--z-cream", cream);
    root.style.setProperty("--z-honey", honey);
    root.style.setProperty("--z-rose", rose);
    root.style.setProperty("--z-font-body", font.body);
    root.style.setProperty("--z-font-display", font.display);
    document.title = `${store.settings.name} | ${store.settings.subtitle}`;
  }, [store.settings]);

  useEffect(() => {
    setVisibleCount(24);
  }, [selectedCategory, selectedSubcategory, onlyOffers, searchTerm, sortBy]);

  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [megaTop, setMegaTop] = useState<number>(110);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close MegaMenu / Search panel on Escape and keep anchored flush below the sticky header
  useEffect(() => {
    if (!megaOpen && !searchOpen) return;
    const measure = () => {
      if (headerRef.current) {
        setMegaTop(headerRef.current.getBoundingClientRect().bottom);
      }
    };
    measure();
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [megaOpen, searchOpen]);

  // Full URL Routing + Browser Back/Forward History (popstate & hashchange)
  useEffect(() => {
    const syncFromHash = () => {
      const route = parseHash(window.location.hash || "");
      setMegaOpen(false);
      setSearchOpen(false);
      setCartOpen(false);

      if (route.type === "admin") {
        setEditorOpen(true);
        return;
      }

      if (route.type === "home") {
        setActiveProduct(null);
        setView("home");
        return;
      }

      if (route.type === "product") {
        const match = store.products.find((p) => p.id === route.productId);
        if (match) {
          setActiveProduct(match);
          setView("product");
          window.scrollTo({ top: 0 });
        } else {
          setActiveProduct(null);
          setView("home");
        }
        return;
      }

      if (route.type === "category") {
        const catExists = store.categories.some((c) => c.slug === route.slug);
        if (!catExists) {
          setView("home");
          return;
        }
        setSelectedCategory(route.slug);
        setSelectedSubcategory(route.subcategory ?? "all");
        setOnlyOffers(false);
        setActiveProduct(null);
        setView("catalog");
        window.scrollTo({ top: 0 });
        return;
      }

      if (route.type === "offers") {
        setSelectedCategory("all");
        setSelectedSubcategory("all");
        setOnlyOffers(true);
        setActiveProduct(null);
        setView("catalog");
        window.scrollTo({ top: 0 });
        return;
      }

      if (route.type === "search") {
        setSelectedCategory("all");
        setSelectedSubcategory("all");
        setOnlyOffers(false);
        setSearchTerm(route.query);
        setActiveProduct(null);
        setView("catalog");
        window.scrollTo({ top: 0 });
        return;
      }

      if (route.type === "products") {
        setSelectedCategory("all");
        setSelectedSubcategory("all");
        setOnlyOffers(false);
        setSearchTerm("");
        setActiveProduct(null);
        setView("catalog");
        window.scrollTo({ top: 0 });
        return;
      }

      if (route.type === "catalogs") {
        setActiveProduct(null);
        setView("catalogs");
        window.scrollTo({ top: 0 });
        return;
      }

      if (route.type === "track") {
        setActiveProduct(null);
        setView("track");
        window.scrollTo({ top: 0 });
      }
    };

    syncFromHash();
    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [store.products, store.categories]);

  // Update browser tab title dynamically for the active page
  useEffect(() => {
    const brand = store.settings.name;
    if (view === "product" && activeProduct) {
      document.title = `${activeProduct.title} | ${brand}`;
    } else if (view === "catalog") {
      const catObj = store.categories.find((c) => c.slug === selectedCategory);
      if (catObj && selectedSubcategory !== "all") {
        document.title = `${selectedSubcategory} — ${catObj.name} | ${brand}`;
      } else if (catObj) {
        document.title = `${catObj.name} | ${brand}`;
      } else if (onlyOffers) {
        document.title = `العروض والخصومات | ${brand}`;
      } else if (searchTerm.trim()) {
        document.title = `بحث: ${searchTerm.trim()} | ${brand}`;
      } else {
        document.title = `جميع المنتجات | ${brand}`;
      }
    } else if (view === "catalogs") {
      document.title = `الكتالوجات | ${brand}`;
    } else if (view === "track") {
      document.title = `تتبع الطلب | ${brand}`;
    } else {
      document.title = `${brand} | ${store.settings.subtitle}`;
    }
  }, [
    view,
    activeProduct,
    selectedCategory,
    selectedSubcategory,
    onlyOffers,
    searchTerm,
    store.categories,
    store.settings.name,
    store.settings.subtitle,
  ]);

  const goHome = () => {
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(null);
    setView("home");
    pushRoute({ type: "home" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goCatalogs = () => {
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(null);
    setView("catalogs");
    pushRoute({ type: "catalogs" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goTrack = () => {
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(null);
    setView("track");
    pushRoute({ type: "track" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goSearch = (query: string) => {
    const trimmed = query.trim();
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(null);
    setSelectedCategory("all");
    setSelectedSubcategory("all");
    setOnlyOffers(false);
    setSearchTerm(trimmed);
    setView("catalog");
    pushRoute(trimmed ? { type: "search", query: trimmed } : { type: "products" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProductPage = (product: Product) => {
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(product);
    setView("product");
    pushRoute({ type: "product", productId: product.id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseEditor = () => {
    setEditorOpen(false);
    if (window.location.hash === "#admin" || window.location.hash === "#/admin") {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        pushRoute({ type: "home" }, true);
      }
    }
  };

  // Persist edits & cart
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota issues
    }
  }, [store]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota issues
    }
  }, [cart]);

  // Auto-advance hero carousel
  useEffect(() => {
    if (view !== "home" || store.banners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlide((s) => (s + 1) % store.banners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [view, store.banners.length]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const addToCart = (product: Product, color?: string, qty = 1) => {
    const chosenColor = color ?? product.colors[0] ?? "كريمي";
    setCart((prev) => {
      const idx = prev.findIndex(
        (e) => e.productId === product.id && e.color === chosenColor
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { productId: product.id, color: chosenColor, qty }];
    });
    showToast(`تمت إضافة «${product.title}» إلى السلة`);
  };

  const updateCartQty = (productId: string, color: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.productId === productId && e.color === color
            ? { ...e, qty: e.qty + delta }
            : e
        )
        .filter((e) => e.qty > 0)
    );
  };

  const removeFromCart = (productId: string, color: string) => {
    setCart((prev) =>
      prev.filter((e) => !(e.productId === productId && e.color === color))
    );
  };

  const handleCreateOrder = (order: Order) => {
    setStore((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    setCart([]);
    showToast(`تم إنشاء الطلب ${order.id} بنجاح`);
  };

  const handleAddReview = (review: Review) => {
    setStore((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
    showToast("تم نشر رأيك في الصفحة الرئيسية");
  };

  const openCatalog = (opts?: {
    category?: string;
    subcategory?: string;
    offers?: boolean;
  }) => {
    const cat = opts?.category ?? "all";
    const sub = opts?.subcategory ?? "all";
    const offersFlag = Boolean(opts?.offers);
    setMegaOpen(false);
    setSearchOpen(false);
    setActiveProduct(null);
    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setOnlyOffers(offersFlag);
    setView("catalog");
    if (offersFlag && cat === "all") {
      pushRoute({ type: "offers" });
    } else if (cat !== "all") {
      pushRoute({
        type: "category",
        slug: cat,
        subcategory: sub !== "all" ? sub : undefined,
      });
    } else {
      pushRoute({ type: "products" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBannerTarget = (target: string) => {
    if (target === "catalogs") {
      goCatalogs();
      return;
    }
    if (target === "offers") return openCatalog({ offers: true });
    if (target.startsWith("cat:")) {
      return openCatalog({ category: target.slice(4) });
    }
    openCatalog();
  };

  const totalCartItems = cart.reduce((sum, e) => sum + e.qty, 0);

  const best = useMemo(
    () => store.products.filter((p) => p.tags.includes("best")).slice(0, 4),
    [store.products]
  );
  const offers = useMemo(
    () =>
      store.products
        .filter(
          (p) => p.tags.includes("offer") || (p.oldPrice && p.oldPrice > p.price)
        )
        .slice(0, 4),
    [store.products]
  );
  const latest = useMemo(
    () => store.products.filter((p) => p.tags.includes("latest")).slice(0, 4),
    [store.products]
  );
  const featured = useMemo(
    () => store.products.filter((p) => p.tags.includes("featured")).slice(0, 4),
    [store.products]
  );

  const activeCategoryObj = useMemo(
    () =>
      selectedCategory === "all"
        ? undefined
        : store.categories.find((c) => c.slug === selectedCategory),
    [store.categories, selectedCategory]
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = store.products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory)
        return false;
      if (selectedSubcategory !== "all" && p.subcategory !== selectedSubcategory)
        return false;
      if (
        onlyOffers &&
        !(p.tags.includes("offer") || (p.oldPrice && p.oldPrice > p.price))
      ) {
        return false;
      }
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          (p.model ?? "").toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
        );
      }
      return true;
    });
    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [
    store.products,
    selectedCategory,
    selectedSubcategory,
    onlyOffers,
    searchTerm,
    sortBy,
  ]);

  const liveSearchMatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return store.products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.model ?? "").toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [store.products, searchTerm]);

  const filteredCatalogs = useMemo(
    () =>
      catalogFilterCat === "all"
        ? store.catalogs
        : store.catalogs.filter((c) => c.category === catalogFilterCat),
    [store.catalogs, catalogFilterCat]
  );

  const banner = store.banners[slide % Math.max(1, store.banners.length)];

  const navItems: Array<{
    label: string;
    active: boolean;
    hasMenu?: boolean;
    action: () => void;
  }> = [
    {
      label: "الرئيسية",
      active: view === "home" && !megaOpen && !searchOpen,
      action: goHome,
    },
    {
      label: "المنتجات",
      active: megaOpen || (view === "catalog" && !onlyOffers),
      hasMenu: true,
      action: () => {
        setSearchOpen(false);
        setMegaOpen((v) => !v);
      },
    },
    {
      label: "العروض",
      active: view === "catalog" && onlyOffers && !megaOpen,
      action: () => openCatalog({ category: "all", offers: true }),
    },
    {
      label: "تتبع",
      active: view === "track" && !megaOpen,
      action: goTrack,
    },
    {
      label: "الكتالوجات",
      active: view === "catalogs" && !megaOpen,
      action: goCatalogs,
    },
  ];

  const activeSubcatHighlight =
    activeCategoryObj?.subcategoryHighlights?.[selectedSubcategory];

  return (
    <div>
      {/* Top Info Bar — Ultra-slim strip */}
      <div className="z-topbar">
        <div className="z-container z-topbar-inner">
          <span className="z-topbar-item">
            <MapPin size={11} color="var(--z-honey)" />
            <span>{store.settings.showroom}</span>
          </span>
          <span className="z-topbar-item z-topbar-mid">
            <Truck size={11} color="var(--z-honey)" />
            <span>{store.settings.installmentNote}</span>
          </span>
          <a
            className="z-topbar-item z-topbar-phone"
            href={`https://wa.me/${store.settings.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            <Phone size={13} />
            <span>{store.settings.phone}</span>
          </a>
        </div>
      </div>

      {/* Single-Row Sticky Header — Logo + Nav Links + Editor + Cart all on ONE line */}
      <header className="z-header" ref={headerRef}>
        <div className="z-container z-header-inner">
          <button
            type="button"
            className="z-brand-btn"
            onClick={goHome}
            aria-label="العودة للصفحة الرئيسية"
          >
            <ZawayaLogo
              variant="on-dark"
              size="md"
              compactMobile
              brandName={store.settings.name}
              englishName={store.settings.englishName}
            />
          </button>

          <nav className="z-nav-links" aria-label="التنقل الرئيسي">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`z-nav-btn ${item.active ? "active" : ""}`}
                onClick={item.action}
                aria-expanded={item.hasMenu ? megaOpen : undefined}
                style={
                  item.hasMenu
                    ? { display: "inline-flex", alignItems: "center", gap: "0.2rem" }
                    : undefined
                }
              >
                <span>{item.label}</span>
                {item.hasMenu && (
                  <ChevronDown
                    size={13}
                    style={{
                      transition: "transform 0.18s ease",
                      transform: megaOpen ? "rotate(180deg)" : "none",
                    }}
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="z-header-actions">
            <button
              type="button"
              className={`z-search-icon-btn ${searchOpen ? "active" : ""}`}
              onClick={() => {
                setMegaOpen(false);
                setSearchOpen((v) => !v);
              }}
              aria-label="بحث في المنتجات"
              title="بحث"
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              className="z-icon-btn accent corner corner-sm"
              onClick={() => setCartOpen(true)}
              aria-label={`فتح السلة (${totalCartItems} منتجات)`}
            >
              <ShoppingBag size={15} />
              <span className="z-hide-sm">السلة</span>
              <span className="z-badge-count">{totalCartItems}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3-Column Mega-Menu Dropdown */}
      {megaOpen && (
        <MegaMenu
          categories={store.categories}
          products={store.products}
          topOffset={megaTop}
          onSelectCategory={(slug, sub) =>
            openCatalog({ category: slug, subcategory: sub, offers: false })
          }
          onOpenOffers={() => openCatalog({ category: "all", offers: true })}
          onOpenCatalogs={goCatalogs}
          onOpenAllProducts={() => openCatalog({ category: "all", offers: false })}
          onClose={() => setMegaOpen(false)}
        />
      )}

      {/* Slide-Down Global Search Panel */}
      {searchOpen && (
        <>
          <div
            className="z-search-backdrop"
            style={{ "--z-mega-top": `${Math.max(0, Math.round(megaTop))}px` } as React.CSSProperties}
            onClick={() => setSearchOpen(false)}
            aria-hidden="true"
          />
          <div
            className="z-search-panel"
            style={{ "--z-mega-top": `${Math.max(0, Math.round(megaTop))}px` } as React.CSSProperties}
            role="search"
            aria-label="البحث في متجر زوايا"
          >
            <div className="z-container z-search-panel-inner">
              <form
                className="z-search-panel-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  goSearch(searchTerm);
                }}
              >
                <div className="z-search-panel-field">
                  <Search size={17} aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    className="z-search-panel-input"
                    placeholder="ابحث باسم المنتج أو رقم الموديل أو القسم..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="z-search-clear-btn"
                      onClick={() => setSearchTerm("")}
                      aria-label="مسح البحث"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="z-search-panel-close"
                  onClick={() => setSearchOpen(false)}
                  aria-label="إغلاق البحث"
                >
                  <X size={18} />
                </button>
              </form>

              {searchTerm.trim() && (
                <>
                  {liveSearchMatches.length > 0 ? (
                    <>
                      <div className="z-search-results">
                        {liveSearchMatches.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            className="z-search-hit"
                            onClick={() => {
                              setSearchOpen(false);
                              openProductPage(p);
                            }}
                          >
                            <img src={p.image} alt="" loading="lazy" />
                            <div className="z-search-hit-body">
                              <div className="z-search-hit-title">{p.title}</div>
                              <div className="z-search-hit-meta">
                                {p.subcategory && <span>{p.subcategory}</span>}
                                {p.model && (
                                  <span dir="ltr" style={{ fontFamily: "monospace" }}>
                                    #{p.model}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="z-search-hit-price">
                              {p.price.toLocaleString("en-US")} ر.س
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
                        style={{ alignSelf: "flex-start" }}
                        onClick={() => goSearch(searchTerm)}
                      >
                        عرض جميع النتائج للبحث «{searchTerm.trim()}»
                      </button>
                    </>
                  ) : (
                    <p
                      style={{
                        margin: "0.25rem 0",
                        fontSize: "0.86rem",
                        color: "var(--z-muted)",
                        fontWeight: 700,
                      }}
                    >
                      لا توجد منتجات مطابقة لـ «{searchTerm.trim()}». جرّب البحث برقم الموديل أو كلمة أقصر.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* HOME VIEW */}
      {view === "home" && (
        <main>
          {banner && (
            <section className="z-hero" aria-label={banner.title || "العروض الرئيسية"}>
              <button
                type="button"
                className="z-hero-img-btn"
                onClick={() => handleBannerTarget(banner.target)}
                aria-label={banner.title || "عرض القسم"}
              >
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="z-hero-img"
                  style={{ objectPosition: "center" }}
                />
              </button>

              {store.banners.length > 1 && (
                <div className="z-hero-controls">
                  <button
                    type="button"
                    className="z-slide-arrow corner corner-sm"
                    aria-label="العرض السابق"
                    onClick={() =>
                      setSlide(
                        (s) =>
                          (s + store.banners.length - 1) % store.banners.length
                      )
                    }
                  >
                    <ChevronRight size={16} />
                  </button>
                  {store.banners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`z-hero-dot ${
                        i === slide % store.banners.length ? "active" : ""
                      }`}
                      aria-label={`الشريحة ${i + 1}`}
                      onClick={() => setSlide(i)}
                    />
                  ))}
                  <button
                    type="button"
                    className="z-slide-arrow corner corner-sm"
                    aria-label="العرض التالي"
                    onClick={() =>
                      setSlide((s) => (s + 1) % store.banners.length)
                    }
                  >
                    <ChevronLeft size={16} />
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Isometric 6-Category Strip */}
          <section
            className="z-iso-strip z-pattern-deep"
            aria-label="لكل مكان زاويته"
          >
            <div className="z-container">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.15rem",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 900 }}>
                  لكل مكان زاويته
                </h2>
                <span style={{ fontSize: "0.84rem", color: "var(--z-rose)" }}>
                  {store.categories.length} أقسام رئيسية ·{" "}
                  {store.categories.reduce(
                    (sum, c) => sum + c.subcategories.length,
                    0
                  )}{" "}
                  قسماً فرعياً متكاملاً
                </span>
              </div>
              <div className="z-iso-grid">
                {store.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="z-iso-item corner corner-sm"
                    onClick={() => openCatalog({ category: c.slug })}
                  >
                    <IsometricCategoryIcon type={c.iconKey} />
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: "0.84rem",
                        textAlign: "center",
                        lineHeight: 1.3,
                      }}
                    >
                      {c.name}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "var(--z-rose)" }}>
                      {c.subcategories.length} أقسام فرعية
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Asymmetric Category Grid */}
          <section className="z-container z-section">
            <div className="z-section-head">
              <div>
                <h2 className="z-section-title">
                  <span className="z-title-diamond" />
                  تصفّح حسب القسم
                </h2>
                <p className="z-section-sub">
                  اختر القسم الرئيسي لتصفّح منتجاته وأقسامه الفرعية
                </p>
              </div>
              <button
                type="button"
                className="z-link-more"
                onClick={() => openCatalog()}
              >
                كل الأقسام
              </button>
            </div>

            <div className="z-cat-grid">
              {store.categories.slice(0, 5).map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={`z-cat-card corner ${
                    i === 0 ? "featured corner-lg" : ""
                  }`}
                  onClick={() => openCatalog({ category: c.slug })}
                >
                  <img src={c.image} alt={c.name} loading="lazy" />
                  <span className="z-cat-shade" />
                  <span className="z-cat-meta">
                    <span className="z-cat-name">{c.name}</span>
                    {i === 0 && (
                      <span className="z-cat-desc">{c.description}</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <ProductSection
            title="الأكثر مبيعاً"
            subtitle="اختيارات عملائنا للمكاتب والكافيهات والمنازل والمنشآت في جدة"
            products={best}
            categories={store.categories}
            allProducts={store.products}
            onMore={() => openCatalog()}
            onView={openProductPage}
            onAdd={(p) => addToCart(p)}
          />

          {offers.length > 0 && (
            <div className="z-offers-band">
              <ProductSection
                title="عروض وخصومات"
                subtitle="وفّر أكثر على القطع المختارة وباقات المشاريع"
                products={offers}
                categories={store.categories}
                allProducts={store.products}
                onMore={() => openCatalog({ offers: true })}
                onView={openProductPage}
                onAdd={(p) => addToCart(p)}
              />
            </div>
          )}

          <ProductSection
            title="وصل حديثاً"
            subtitle="الكاونتر الرخامي، طقم البارات، أثاث الروضات والجامعات، والمظلات الخارجية"
            products={latest}
            categories={store.categories}
            allProducts={store.products}
            onMore={() => openCatalog()}
            onView={openProductPage}
            onAdd={(p) => addToCart(p)}
          />

          {/* Marketing Callout Split */}
          <section className="z-container">
            <div className="z-promo-split corner corner-lg">
              <div
                className="z-promo-card z-pattern-honey"
                style={{ color: "var(--z-deep)" }}
              >
                <span style={{ fontWeight: 900, fontSize: "0.85rem" }}>
                  كتالوجات رسمية محدثة لعام 2026
                </span>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "clamp(1.7rem, 3vw, 2.3rem)",
                    fontWeight: 900,
                  }}
                >
                  تصفّح الكتالوجات الكاملة
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: "1rem",
                    fontWeight: 600,
                    maxWidth: "460px",
                  }}
                >
                  اطّلع على كتالوج كافيهات زوايا بالأسعار وبروفايلات المكاتب
                  والمدارس والأثاث الخارجي والمنزلي في خانة الكتالوجات.
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.65rem",
                    marginTop: "0.5rem",
                  }}
                >
                  <button
                    type="button"
                    className="z-btn z-btn-deep corner corner-sm"
                    onClick={goCatalogs}
                  >
                    <BookOpen size={17} />
                    فتح الكتالوجات
                  </button>
                  <button
                    type="button"
                    className="z-btn z-btn-outline"
                    style={{
                      borderColor: "var(--z-deep)",
                      color: "var(--z-deep)",
                    }}
                    onClick={goTrack}
                  >
                    تتبع طلبك
                  </button>
                </div>
              </div>

              <div
                className="z-promo-card z-pattern-burgundy"
                style={{ color: "var(--z-cream)" }}
              >
                <ZawayaMark
                  variant="on-dark"
                  style={{ width: "68px", height: "58px" }}
                />
                <h3 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 900 }}>
                  نوصّل ونركّب
                </h3>
                <p
                  style={{
                    margin: 0,
                    color: "rgba(254, 245, 236, 0.86)",
                    fontSize: "0.95rem",
                  }}
                >
                  وتقسيطك مع تمارا وإمكان — أسعار جملة خاصة للمقاهي والمطاعم
                  والمدارس والجامعات والروضات والمكاتب من حي الخمرة، جدة.
                </p>
                <div style={{ marginTop: "0.5rem" }}>
                  <a
                    href={`https://wa.me/${store.settings.whatsapp}?text=${encodeURIComponent(
                      "مرحباً زوايا للأثاث، لدي مشروع وأرغب بتسعير جملة."
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="z-btn z-btn-honey corner corner-sm"
                  >
                    <MessageCircle size={17} />
                    تواصل عبر واتساب
                  </a>
                </div>
              </div>
            </div>
          </section>

          <ProductSection
            title="مقترحات لك"
            subtitle="قطع متناغمة تملأ زاويتك بنفس روح الهوية"
            products={featured}
            allProducts={store.products}
            categories={store.categories}
            onMore={() => openCatalog()}
            onView={openProductPage}
            onAdd={(p) => addToCart(p)}
          />

          {/* Customer Reviews */}
          <section className="z-container z-section">
            <div className="z-section-head">
              <div>
                <h2 className="z-section-title">
                  <span className="z-title-diamond" />
                  آراء العملاء
                </h2>
                <p className="z-section-sub">
                  تجارب حقيقية لعملاء التجزئة وأصحاب المشاريع في جدة
                </p>
              </div>
              <button
                type="button"
                className="z-link-more"
                onClick={goTrack}
              >
                اكتب رأيك بعد الاستلام
              </button>
            </div>
            <div className="z-reviews-grid">
              {store.reviews.map((r) => (
                <figure key={r.id} className="z-review-card corner corner-sm">
                  <div
                    className="z-stars"
                    role="img"
                    aria-label={`${r.rating} من 5`}
                  >
                    {Array.from({ length: r.rating }, (_, i) => (
                      <Star key={i} size={16} fill="currentColor" />
                    ))}
                  </div>
                  <blockquote>«{r.comment}»</blockquote>
                  <figcaption>
                    <div style={{ fontWeight: 900, fontSize: "0.94rem" }}>
                      {r.name}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--z-muted)" }}>
                      {r.role} · {r.city} · {r.date}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* Trust Pillars */}
          <section className="z-container" aria-label="لماذا زوايا">
            <div className="z-pillars">
              {[
                {
                  I: Truck,
                  t: "رسوم التوصيل واضحة",
                  d: "تختار منطقتك في جدة وترى الرسوم ومدة التوصيل والتركيب قبل التأكيد.",
                },
                {
                  I: BadgeCheck,
                  t: "طلبك أمامك",
                  d: "تابع حالة الطلب لحظياً برقمه ورقم جوالك من صفحة تتبع الطلب.",
                },
                {
                  I: MessageCircle,
                  t: "نتفق عبر واتساب",
                  d: "أرسل تفاصيل طلبك مباشرة ونتفق معك على الدفع والتقسيط مع تمارا وإمكان.",
                },
              ].map(({ I, t, d }) => (
                <div key={t} className="z-pillar">
                  <span className="z-pillar-icon corner corner-sm">
                    <I size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* PRODUCTS CATALOG VIEW — Dedicated Department Page OR All-Products Directory */}
      {view === "catalog" && (
        <main
          className="z-container z-section"
          style={activeCategoryObj ? { paddingTop: "1.65rem" } : undefined}
        >
          {activeCategoryObj ? (
            <>
              {/* Breadcrumb & actions ABOVE the banner */}
              <div className="z-dept-top">
                <nav className="z-breadcrumb" aria-label="مسار التنقل">
                  <button
                    type="button"
                    onClick={goHome}
                  >
                    الرئيسية
                  </button>
                  <ChevronLeft size={14} aria-hidden="true" />
                  {selectedSubcategory !== "all" ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          openCatalog({ category: activeCategoryObj.slug })
                        }
                      >
                        {activeCategoryObj.name}
                      </button>
                      <ChevronLeft size={14} aria-hidden="true" />
                      <span className="z-breadcrumb-current">
                        {selectedSubcategory}
                      </span>
                    </>
                  ) : (
                    <span className="z-breadcrumb-current">
                      {activeCategoryObj.name}
                    </span>
                  )}
                </nav>

                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="z-btn z-btn-outline z-btn-sm"
                    onClick={() => openCatalog({ category: "all" })}
                  >
                    كل الأقسام
                  </button>
                </div>
              </div>

              {/* When inside a specific SUBCATEGORY → Abyat-style compact horizontal thumbnail-pill strip! */}
              {selectedSubcategory !== "all" ? (
                <>
                  <h1 className="z-sub-header-title">{selectedSubcategory}</h1>

                  <div
                    className="z-sub-strip"
                    role="tablist"
                    aria-label={`الأقسام الفرعية داخل ${activeCategoryObj.name}`}
                  >
                    {/* "All in department" pill */}
                    <button
                      type="button"
                      className="z-sub-pill"
                      onClick={() =>
                        openCatalog({ category: activeCategoryObj.slug })
                      }
                    >
                      <span className="z-sub-pill-thumb cover">
                        <img src={activeCategoryObj.image} alt="" loading="lazy" />
                      </span>
                      <span>جميع {activeCategoryObj.name}</span>
                      <span className="z-sub-pill-count">
                        (
                        {
                          store.products.filter(
                            (p) => p.category === activeCategoryObj.slug
                          ).length
                        }
                        )
                      </span>
                    </button>

                    <span className="z-sub-divider" aria-hidden="true" />

                    {/* Sibling subcategory pills side-by-side with product thumbnail */}
                    {activeCategoryObj.subcategories.map((sub) => {
                      const subProducts = store.products.filter(
                        (p) =>
                          p.category === activeCategoryObj.slug &&
                          p.subcategory === sub
                      );
                      const subThumb =
                        subProducts[0]?.image ?? activeCategoryObj.image;
                      const isActive = selectedSubcategory === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`z-sub-pill ${isActive ? "active" : ""}`}
                          onClick={() =>
                            openCatalog({
                              category: activeCategoryObj.slug,
                              subcategory: sub,
                            })
                          }
                        >
                          <span
                            className={`z-sub-pill-thumb ${
                              subProducts[0]?.image ? "" : "cover"
                            }`}
                          >
                            <img src={subThumb} alt="" loading="lazy" />
                          </span>
                          <span>{sub}</span>
                          {subProducts.length > 0 && (
                            <span className="z-sub-pill-count">
                              ({subProducts.length})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {activeSubcatHighlight && (
                    <div
                      className="z-subcat-note"
                      style={{ marginBottom: "0.9rem", borderRadius: "8px" }}
                    >
                      {activeSubcatHighlight}
                    </div>
                  )}

                  {/* Compact Single-Row Count + Search + Sort Bar */}
                  <div className="z-compact-bar">
                    <div className="z-compact-controls">
                      <span
                        style={{
                          fontSize: "0.86rem",
                          fontWeight: 800,
                          color: "var(--z-muted)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {filteredProducts.length} منتج
                      </span>
                      {searchTerm.trim() && (
                        <span className="z-active-search-chip">
                          <span>البحث: {searchTerm.trim()}</span>
                          <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            aria-label="مسح البحث"
                          >
                            <X size={13} />
                          </button>
                        </span>
                      )}
                      <button
                        type="button"
                        className={`z-compact-pill ${onlyOffers ? "active" : ""}`}
                        onClick={() => setOnlyOffers((v) => !v)}
                      >
                        {onlyOffers && <Check size={13} />}
                        العروض فقط
                      </button>
                    </div>

                    <select
                      className="z-select"
                      style={{
                        width: "auto",
                        minWidth: "160px",
                        height: "38px",
                        paddingBlock: 0,
                        borderRadius: "999px",
                        background: "#FFFFFF",
                      }}
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="ترتيب المنتجات"
                    >
                      <option value="default">الأكثر تطابقاً</option>
                      <option value="price-asc">السعر: من الأقل للأعلى</option>
                      <option value="price-desc">السعر: من الأعلى للأقل</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  {/* Distinctive Department Hero Banner */}
                  <section
                    className="z-dept-banner"
                    aria-label={`بنر قسم ${activeCategoryObj.name}`}
                    style={{ borderRadius: "10px" }}
                  >
                    <img
                      src={activeCategoryObj.image}
                      alt={activeCategoryObj.name}
                      className="z-dept-banner-img"
                      style={{ objectPosition: "center" }}
                    />
                  </section>

                  {/* Subcategories as Visual Page Cards directly BELOW the Banner */}
                  <section
                    className="z-subpages-sec"
                    aria-label={`الأقسام الفرعية داخل ${activeCategoryObj.name}`}
                  >
                    <div className="z-subpages-head">
                      <h2 className="z-subpages-title">
                        <span className="z-title-diamond" />
                        الأقسام الفرعية داخل {activeCategoryObj.name}
                      </h2>
                    </div>

                    <div className="z-subpages-grid">
                      {activeCategoryObj.subcategories.map((sub) => {
                        const subProducts = store.products.filter(
                          (p) =>
                            p.category === activeCategoryObj.slug &&
                            p.subcategory === sub
                        );
                        const subThumb =
                          subProducts[0]?.image ?? activeCategoryObj.image;
                        return (
                          <button
                            key={sub}
                            type="button"
                            className="z-subpage-card"
                            onClick={() =>
                              openCatalog({
                                category: activeCategoryObj.slug,
                                subcategory: sub,
                              })
                            }
                          >
                            <div
                              className={`z-subpage-media ${
                                subProducts[0]?.image ? "" : "cover"
                              }`}
                            >
                              <img src={subThumb} alt={sub} loading="lazy" />
                              <span className="z-subpage-badge">
                                {subProducts.length}
                              </span>
                            </div>
                            <div className="z-subpage-body">
                              <span className="z-subpage-name">{sub}</span>
                              <ChevronLeft size={15} className="z-subpage-arrow" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Compact Sort / Offers Bar (Search moved to top header magnifying glass) */}
                  <div className="z-filter-bar-compact">
                    <div className="z-filter-bar-controls">
                      <select
                        className="z-select"
                        style={{
                          width: "auto",
                          minWidth: "155px",
                          height: "38px",
                          paddingBlock: 0,
                        }}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                        aria-label="ترتيب المنتجات"
                      >
                        <option value="default">الترتيب الافتراضي</option>
                        <option value="price-asc">السعر: من الأقل للأعلى</option>
                        <option value="price-desc">السعر: من الأعلى للأقل</option>
                      </select>

                      <button
                        type="button"
                        className={`z-chip corner corner-sm ${
                          onlyOffers ? "active" : ""
                        }`}
                        onClick={() => setOnlyOffers((v) => !v)}
                      >
                        {onlyOffers && (
                          <Check
                            size={13}
                            style={{ marginInlineEnd: "4px", verticalAlign: "middle" }}
                          />
                        )}
                        العروض فقط
                      </button>

                      {searchTerm.trim() && (
                        <span className="z-active-search-chip">
                          <span>البحث: {searchTerm.trim()}</span>
                          <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            aria-label="مسح البحث"
                          >
                            <X size={13} />
                          </button>
                        </span>
                      )}
                    </div>

                    <span
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--z-muted)",
                        fontWeight: 700,
                      }}
                    >
                      {filteredProducts.length} منتج
                    </span>
                  </div>

                  <div className="z-products-heading-row">
                    <h2 className="z-products-heading">
                      <span className="z-title-diamond" />
                      {activeCategoryObj.name}
                    </h2>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="z-section-head">
                <div>
                  <h1 className="z-section-title">
                    <span className="z-title-diamond" />
                    {onlyOffers
                      ? "العروض والخصومات"
                      : searchTerm.trim()
                      ? `نتائج البحث: «${searchTerm.trim()}»`
                      : "جميع منتجات زوايا للأثاث"}
                  </h1>
                  <p className="z-section-sub">
                    عرض {filteredProducts.length} منتج · أسعار قطاعي واضحة مع تسعير
                    جملة للكميات
                  </p>
                </div>
              </div>

              <div className="z-filter-bar-compact" style={{ flexDirection: "column", alignItems: "stretch" }}>
                <div className="z-filter-bar-controls" style={{ justifyContent: "space-between" }}>
                  <div className="z-filter-bar-controls">
                    <select
                      className="z-select"
                      style={{
                        width: "auto",
                        minWidth: "155px",
                        height: "38px",
                        paddingBlock: 0,
                      }}
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="ترتيب المنتجات"
                    >
                      <option value="default">الترتيب الافتراضي</option>
                      <option value="price-asc">السعر: من الأقل للأعلى</option>
                      <option value="price-desc">السعر: من الأعلى للأقل</option>
                    </select>

                    <button
                      type="button"
                      className={`z-chip corner corner-sm ${
                        onlyOffers ? "active" : ""
                      }`}
                      onClick={() => setOnlyOffers((v) => !v)}
                    >
                      {onlyOffers && (
                        <Check
                          size={13}
                          style={{ marginInlineEnd: "4px", verticalAlign: "middle" }}
                        />
                      )}
                      العروض فقط
                    </button>

                    {searchTerm.trim() && (
                      <span className="z-active-search-chip">
                        <span>البحث: {searchTerm.trim()}</span>
                        <button
                          type="button"
                          onClick={() => setSearchTerm("")}
                          aria-label="مسح البحث"
                        >
                          <X size={13} />
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Category Pills shown ONLY on All-Products view */}
                <div className="z-chip-row" style={{ width: "100%" }}>
                  <button
                    type="button"
                    className={`z-chip corner corner-sm ${
                      selectedCategory === "all" ? "active" : ""
                    }`}
                    onClick={() => openCatalog({ category: "all" })}
                  >
                    الكل ({store.products.length})
                  </button>
                  {store.categories.map((c) => {
                    const count = store.products.filter(
                      (p) => p.category === c.slug
                    ).length;
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        className="z-chip corner corner-sm"
                        onClick={() => openCatalog({ category: c.slug })}
                      >
                        {c.name} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {filteredProducts.length === 0 ? (
            <div
              style={{
                background: "var(--z-surface)",
                border: "1px solid var(--z-border)",
                padding: "3rem",
                textAlign: "center",
              }}
              className="corner corner-sm"
            >
              <p style={{ fontWeight: 800, margin: 0 }}>
                لا توجد منتجات مضافة بعد في هذا القسم الفرعي.
              </p>
              <p
                style={{
                  color: "var(--z-muted)",
                  fontSize: "0.88rem",
                  margin: "0.45rem 0 1.2rem",
                }}
              >
                يمكنك التواصل معنا مباشرة عبر واتساب للاستفسار عن التوفر
                والموديلات الخاصة بهذا القسم.
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: "0.65rem",
                }}
              >
                <a
                  href={`https://wa.me/${store.settings.whatsapp}?text=${encodeURIComponent(
                    `مرحباً ${store.settings.name}، أبحث عن منتجات في قسم ${
                      activeCategoryObj?.name ?? "الأثاث"
                    }${
                      selectedSubcategory !== "all"
                        ? ` — ${selectedSubcategory}`
                        : ""
                    }.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="z-btn z-btn-wa z-btn-sm corner corner-sm"
                >
                  <MessageCircle size={15} />
                  اطلب عبر واتساب
                </a>
                <button
                  type="button"
                  className="z-btn z-btn-outline z-btn-sm"
                  onClick={() => {
                    setSearchTerm("");
                    openCatalog({
                      category: activeCategoryObj ? activeCategoryObj.slug : "all",
                    });
                  }}
                >
                  عرض كل منتجات القسم
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="z-prod-grid">
                {filteredProducts.slice(0, visibleCount).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    category={store.categories.find((c) => c.slug === p.category)}
                    variants={getProductVariants(p, store.products)}
                    onView={openProductPage}
                    onAdd={(prod) => addToCart(prod)}
                  />
                ))}
              </div>
              {filteredProducts.length > visibleCount && (
                <div style={{ textAlign: "center", marginTop: "2rem" }}>
                  <button
                    type="button"
                    className="z-btn z-btn-burgundy corner corner-sm"
                    onClick={() => setVisibleCount((n) => n + 24)}
                  >
                    عرض المزيد من المنتجات (متبقٍ{" "}
                    {filteredProducts.length - visibleCount})
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      )}

      {/* PDF CATALOGS VIEW (الكتالوجات) */}
      {view === "catalogs" && (
        <main className="z-container z-section">
          <div className="z-section-head">
            <div>
              <h1 className="z-section-title">
                <span className="z-title-diamond" />
                كتالوجات وبروفايلات زوايا للأثاث
              </h1>
              <p className="z-section-sub">
                تصفّح وحمّل الكتالوجات الرسمية مباشرة من Google Drive أو اطلب
                عرض سعر للمشاريع عبر واتساب.
              </p>
            </div>
          </div>

          <div
            className="z-filter-bar corner corner-sm"
            style={{ marginBottom: "1.5rem" }}
          >
            <div className="z-chip-row" style={{ width: "100%" }}>
              <button
                type="button"
                className={`z-chip corner corner-sm ${
                  catalogFilterCat === "all" ? "active" : ""
                }`}
                onClick={() => setCatalogFilterCat("all")}
              >
                جميع الكتالوجات ({store.catalogs.length})
              </button>
              {store.categories.map((c) => {
                const count = store.catalogs.filter(
                  (k) => k.category === c.slug
                ).length;
                if (count === 0) return null;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    className={`z-chip corner corner-sm ${
                      catalogFilterCat === c.slug ? "active" : ""
                    }`}
                    onClick={() => setCatalogFilterCat(c.slug)}
                  >
                    {c.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="z-catalog-grid">
            {filteredCatalogs.map((cat) => {
              const catObj = store.categories.find(
                (c) => c.slug === cat.category
              );
              const waText = encodeURIComponent(
                `مرحباً ${store.settings.name}، أرغب بنسخة من: ${cat.title} وتسعير الكميات.`
              );
              return (
                <article key={cat.id} className="z-catalog-card corner corner-sm">
                  <div className="z-catalog-cover">
                    <img src={cat.coverImage} alt={cat.title} loading="lazy" />
                    <span className="z-catalog-shade" />
                    <div className="z-catalog-meta-top">
                      <span className="z-badge z-badge-burgundy corner corner-sm">
                        <FileText
                          size={11}
                          style={{ marginInlineEnd: "3px", verticalAlign: "middle" }}
                        />
                        {cat.year}
                      </span>
                      {cat.hasPrices && (
                        <span className="z-badge z-badge-honey corner corner-sm">
                          بالأسعار
                        </span>
                      )}
                      {!cat.isPublic && (
                        <span className="z-badge z-badge-rose corner corner-sm">
                          <Lock
                            size={10}
                            style={{ marginInlineEnd: "3px", verticalAlign: "middle" }}
                          />
                          رابط خاص
                        </span>
                      )}
                    </div>
                    <span className="z-catalog-size">{cat.sizeLabel}</span>
                  </div>

                  <div className="z-catalog-body">
                    <span className="z-card-cat">
                      {catObj?.name ?? "كتالوج عام"}
                    </span>
                    <h2 className="z-catalog-title">{cat.title}</h2>
                    <p className="z-catalog-desc">{cat.description}</p>
                    <div className="z-catalog-actions">
                      <a
                        href={cat.driveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
                      >
                        <ExternalLink size={15} />
                        فتح الكتالوج
                      </a>
                      <a
                        href={`https://wa.me/${store.settings.whatsapp}?text=${waText}`}
                        target="_blank"
                        rel="noreferrer"
                        className="z-btn z-btn-wa z-btn-sm corner corner-sm"
                        aria-label={`طلب ${cat.title} عبر واتساب`}
                        style={{ paddingInline: "0.7rem" }}
                      >
                        <MessageCircle size={16} />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div
            className="z-subcat-note"
            style={{ marginTop: "1.75rem", borderRadius: "6px" }}
          >
            <strong>ملاحظة للوصول العام:</strong> كتالوج{" "}
            <strong>«كتالوج كافيهات زوايا — بالأسعار»</strong> مفعّل للعرض العام
            لأي زائر. بقية ملفات Drive الموسومة بـ «رابط خاص» يمكن فتحها الآن
            من حساب المالك أو مشاركتها للعامة عند نشر المتجر.
          </div>
        </main>
      )}

      {/* TRACK VIEW */}
      {view === "track" && (
        <TrackView
          orders={store.orders}
          initialOrderId={trackPrefill.id}
          initialPhone={trackPrefill.phone}
          onAddReview={handleAddReview}
          onBackHome={goHome}
        />
      )}

      {/* FULL PRODUCT PAGE VIEW */}
      {view === "product" && activeProduct && (
        <ProductPage
          product={activeProduct}
          allProducts={store.products}
          categories={store.categories}
          settings={store.settings}
          onAdd={addToCart}
          onOpenProduct={openProductPage}
          onNavigateHome={goHome}
          onNavigateCategory={(slug, sub) =>
            openCatalog({ category: slug, subcategory: sub, offers: false })
          }
          onToast={showToast}
        />
      )}

      {/* Footer */}
      <footer className="z-footer z-pattern-deep">
        <div className="z-container">
          <div className="z-footer-grid">
            <div>
              <ZawayaLogo
                variant="on-dark"
                size="lg"
                brandName={store.settings.name}
                englishName={store.settings.englishName}
              />
              <p
                style={{
                  marginTop: "0.9rem",
                  fontSize: "0.88rem",
                  color: "rgba(254, 245, 236, 0.8)",
                  maxWidth: "320px",
                }}
              >
                {store.settings.tagline} — مكاتب، كافيهات ومطاعم، بارات، مدارس
                وجامعات وروضات، أثاث خارجي، ومنزلي. {store.settings.showroom}.
              </p>
            </div>

            <div>
              <h4>الأقسام الرئيسية</h4>
              <ul className="z-footer-list">
                {store.categories.map((c) => (
                  <li key={c.slug}>
                    <button
                      type="button"
                      onClick={() => openCatalog({ category: c.slug })}
                    >
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4>روابط سريعة</h4>
              <ul className="z-footer-list">
                <li>
                  <button
                    type="button"
                    onClick={goCatalogs}
                  >
                    الكتالوجات والبروفايلات
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCatalog({ offers: true })}
                  >
                    العروض والخصومات
                  </button>
                </li>
                <li>
                  <button type="button" onClick={goTrack}>
                    تتبع الطلب
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4>تواصل معنا</h4>
              <ul className="z-footer-list">
                <li>
                  <a
                    href={`https://wa.me/${store.settings.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--z-honey)", fontWeight: 800 }}
                    dir="ltr"
                  >
                    {store.settings.phone}
                  </a>
                </li>
                <li dir="ltr">{store.settings.handle}</li>
                <li dir="ltr">
                  <a
                    href={store.settings.website}
                    target="_blank"
                    rel="noreferrer"
                    className="z-footer-link"
                  >
                    {store.settings.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </a>
                </li>
                <li>{store.settings.showroom}</li>
              </ul>

              {/* Social Media Icons: TikTok, Instagram, YouTube */}
              <div className="z-social-row" aria-label="حسابات التواصل الاجتماعي">
                <a
                  href={`https://www.tiktok.com/${store.settings.handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="z-social-btn"
                  aria-label="تيك توك زوايا للأثاث"
                  title="TikTok"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
                <a
                  href={`https://www.instagram.com/${store.settings.handle.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="z-social-btn"
                  aria-label="إنستغرام زوايا للأثاث"
                  title="Instagram"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={`https://www.youtube.com/${store.settings.handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="z-social-btn"
                  aria-label="يوتيوب زوايا للأثاث"
                  title="YouTube"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.52 3.55 12 3.55 12 3.55s-7.52 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.86.51 9.38.51 9.38.51s7.52 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="z-footer-bottom">
            <span>© 2026 {store.settings.name}. جميع الحقوق محفوظة.</span>
            <span>
              الخط النشط:{" "}
              {FONT_PRESETS[store.settings.fontPreset]?.label ?? "Cairo"} · زاوية
              30°
            </span>
          </div>
        </div>
      </footer>

      {/* Always-visible Floating WhatsApp Button (bottom-left) */}
      <a
        href={`https://wa.me/${store.settings.whatsapp}?text=${encodeURIComponent(
          `مرحباً ${store.settings.name}، أرغب بالاستفسار عن منتجاتكم.`
        )}`}
        target="_blank"
        rel="noreferrer"
        className="z-wa-float"
        aria-label="تواصل معنا مباشرة عبر واتساب"
        title="تواصل معنا عبر واتساب"
      >
        <svg viewBox="0 0 32 32" fill="currentColor" className="z-wa-float-icon" aria-hidden="true">
          <path d="M16.01 3C8.84 3 3.01 8.83 3.01 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3Zm0 23.62c-1.97 0-3.9-.53-5.59-1.53l-.4-.24-3.96 1.04 1.06-3.86-.26-.41A10.58 10.58 0 0 1 5.39 16c0-5.86 4.76-10.62 10.62-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.85-4.76 10.62-10.61 10.62Zm5.82-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55l-.61-.01c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.44 5.46 4.82.76.33 1.36.52 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.74.27-1.38.19-1.51-.08-.14-.29-.22-.61-.38Z" />
        </svg>
        <span className="z-wa-float-label">واتساب</span>
      </a>

      {/* Active Modals & Drawers */}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          products={store.products}
          zones={store.zones}
          settings={store.settings}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onCreateOrder={handleCreateOrder}
          onOpenTrack={(id, phone) => {
            setTrackPrefill({ id, phone });
            goTrack();
          }}
        />
      )}

      {editorOpen && (
        <EditStudioDrawer
          store={store}
          onUpdate={setStore}
          onReset={() => {
            localStorage.removeItem(STORAGE_KEY);
            setStore(DEFAULT_STORE);
          }}
          onClose={handleCloseEditor}
          onToast={showToast}
        />
      )}

      {toast && (
        <div
          className="z-toast corner corner-sm"
          role="status"
          aria-live="polite"
        >
          <Check size={16} color="var(--z-honey)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
