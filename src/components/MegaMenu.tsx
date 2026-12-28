import React, { useState } from "react";
import { BookOpen, ChevronLeft, Tag, X } from "lucide-react";
import type { Category, Product } from "../types";

interface MegaMenuProps {
  categories: Category[];
  products: Product[];
  topOffset?: number;
  onSelectCategory: (slug: string, subcategory?: string) => void;
  onOpenOffers: () => void;
  onOpenCatalogs: () => void;
  onOpenAllProducts: () => void;
  onClose: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({
  categories,
  products,
  topOffset,
  onSelectCategory,
  onOpenOffers,
  onOpenCatalogs,
  onOpenAllProducts,
  onClose,
}) => {
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug ?? "offices");
  const activeCat =
    categories.find((c) => c.slug === activeSlug) ?? categories[0];

  if (!activeCat) return null;

  const catProducts = products.filter((p) => p.category === activeCat.slug);
  const showcasePrimary = activeCat.image;
  const showcaseSecondary =
    catProducts.find((p) => p.image && p.image !== showcasePrimary)?.image ??
    activeCat.image;

  const posStyle =
    typeof topOffset === "number"
      ? ({ "--z-mega-top": `${Math.max(0, Math.round(topOffset))}px` } as React.CSSProperties)
      : undefined;

  return (
    <>
      <div
        className="z-mega-backdrop"
        style={posStyle}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="z-mega-panel"
        style={posStyle}
        role="region"
        aria-label="قائمة الأقسام الرئيسية والفرعية"
      >
        <div className="z-container z-mega-inner">
          {/* Column 1 (Start / Right in RTL): Main Categories with thumbnails */}
          <div className="z-mega-col z-mega-col-cats">
            <div className="z-mega-col-head">
              <span>الأقسام الرئيسية</span>
              <button
                type="button"
                className="z-mega-close-mobile"
                onClick={onClose}
                aria-label="إغلاق القائمة"
              >
                <X size={18} />
              </button>
            </div>
            <ul className="z-mega-cat-list">
              {categories.map((cat) => {
                const isActive = cat.slug === activeCat.slug;
                const thumb =
                  products.find((p) => p.category === cat.slug)?.image ??
                  cat.image;
                return (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      className={`z-mega-cat-btn ${isActive ? "active" : ""}`}
                      onMouseEnter={() => setActiveSlug(cat.slug)}
                      onFocus={() => setActiveSlug(cat.slug)}
                      onClick={() => setActiveSlug(cat.slug)}
                    >
                      <span className="z-mega-thumb">
                        <img src={thumb} alt="" loading="lazy" />
                      </span>
                      <span className="z-mega-cat-name">{cat.name}</span>
                      <ChevronLeft size={16} className="z-mega-arrow" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 2 (Middle): Active Category Subcategories */}
          <div className="z-mega-col z-mega-col-subs">
            <div className="z-mega-col-head">{activeCat.name}</div>
            <button
              type="button"
              className="z-mega-view-all"
              onClick={() => {
                onSelectCategory(activeCat.slug);
                onClose();
              }}
            >
              عرض الكل ({catProducts.length})
            </button>

            <ul className="z-mega-sub-list">
              {activeCat.subcategories.map((sub) => {
                const cnt = catProducts.filter((p) => p.subcategory === sub).length;
                return (
                  <li key={sub}>
                    <button
                      type="button"
                      className="z-mega-sub-btn"
                      onClick={() => {
                        onSelectCategory(activeCat.slug, sub);
                        onClose();
                      }}
                    >
                      <span>{sub}</span>
                      {cnt > 0 && <span className="z-mega-sub-cnt">{cnt}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="z-mega-quick-links">
              <button
                type="button"
                className="z-mega-quick-btn"
                onClick={() => {
                  onOpenOffers();
                  onClose();
                }}
              >
                <Tag size={15} />
                <span>العروض والخصومات</span>
              </button>
              <button
                type="button"
                className="z-mega-quick-btn"
                onClick={() => {
                  onOpenCatalogs();
                  onClose();
                }}
              >
                <BookOpen size={15} />
                <span>الكتالوجات (PDF)</span>
              </button>
              <button
                type="button"
                className="z-mega-quick-btn"
                onClick={() => {
                  onOpenAllProducts();
                  onClose();
                }}
              >
                <ChevronLeft size={15} />
                <span>تصفّح جميع المنتجات</span>
              </button>
            </div>
          </div>

          {/* Column 3 (End / Left in RTL): 2 Tall Showcase Promo Cards */}
          <div className="z-mega-col z-mega-col-cards">
            <button
              type="button"
              className="z-mega-promo"
              onClick={() => {
                onSelectCategory(activeCat.slug);
                onClose();
              }}
            >
              <img src={showcasePrimary} alt={activeCat.name} loading="lazy" />
              <span className="z-mega-promo-shade" />
              <span className="z-mega-promo-label">
                اكتشف تشكيلة {activeCat.name}
              </span>
            </button>
            <button
              type="button"
              className="z-mega-promo"
              onClick={() => {
                onOpenOffers();
                onClose();
              }}
            >
              <img
                src={showcaseSecondary}
                alt={`عروض ${activeCat.name}`}
                loading="lazy"
              />
              <span className="z-mega-promo-shade" />
              <span className="z-mega-promo-label">
                أحدث عروض {activeCat.name}
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
