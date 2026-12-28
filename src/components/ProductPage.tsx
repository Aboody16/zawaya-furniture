import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import type { Category, Product, StoreSettings } from "../types";
import { getProductVariants } from "../utils/variants";
import { ProductCard } from "./ProductCard";
import { TryInRoomModal } from "./TryInRoomModal";

interface ProductPageProps {
  product: Product;
  allProducts: Product[];
  categories: Category[];
  settings: StoreSettings;
  onAdd: (product: Product, color: string, qty: number) => void;
  onOpenProduct: (product: Product) => void;
  onNavigateHome: () => void;
  onNavigateCategory: (slug: string, subcategory?: string) => void;
  onToast: (msg: string) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  product,
  allProducts,
  categories,
  settings,
  onAdd,
  onOpenProduct,
  onNavigateHome,
  onNavigateCategory,
  onToast,
}) => {
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0] ?? "حسب المعروض"
  );
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [addedPairs, setAddedPairs] = useState<string[]>([]);
  const [openAcc, setOpenAcc] = useState<"details" | "specs" | "shipping" | null>(
    "details"
  );
  const [tryInRoomOpen, setTryInRoomOpen] = useState(false);

  // Reset local selections when switching to another product
  React.useEffect(() => {
    setSelectedColor(product.colors[0] ?? "حسب المعروض");
    setQty(1);
    setAddedPairs([]);
    setTryInRoomOpen(false);
  }, [product.id]);

  const category = categories.find((c) => c.slug === product.category);
  const productVariants = useMemo(
    () => getProductVariants(product, allProducts),
    [product, allProducts]
  );

  const isWholesale = Boolean(
    product.wholesalePrice &&
      product.wholesaleMinQty &&
      qty >= product.wholesaleMinQty
  );
  const unitPrice =
    isWholesale && product.wholesalePrice
      ? product.wholesalePrice
      : product.price;
  const saving =
    product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice - product.price
      : 0;
  const discountPct =
    saving > 0 && product.oldPrice
      ? Math.round((saving / product.oldPrice) * 100)
      : 0;

  // "أضف معها" — up to 2 complementary items from the same category (different subcategory preferred)
  const pairSuggestions = useMemo(() => {
    const sameCatDiffSub = allProducts.filter(
      (p) =>
        p.id !== product.id &&
        p.category === product.category &&
        p.subcategory !== product.subcategory &&
        p.inStock
    );
    const sameCatAny = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category && p.inStock
    );
    const pool = sameCatDiffSub.length >= 2 ? sameCatDiffSub : sameCatAny;
    return pool.slice(0, 2);
  }, [allProducts, product.id, product.category, product.subcategory]);

  const relatedProducts = useMemo(() => {
    const sameSub = allProducts.filter(
      (p) =>
        p.id !== product.id &&
        p.category === product.category &&
        p.subcategory === product.subcategory
    );
    if (sameSub.length >= 4) return sameSub.slice(0, 4);
    const rest = allProducts.filter(
      (p) =>
        p.id !== product.id &&
        p.category === product.category &&
        !sameSub.some((s) => s.id === p.id)
    );
    return [...sameSub, ...rest].slice(0, 4);
  }, [allProducts, product.id, product.category, product.subcategory]);

  const bundledItems = pairSuggestions.filter((p) => addedPairs.includes(p.id));
  const bundleSum = bundledItems.reduce((sum, p) => sum + p.price, 0);
  const grandTotal = unitPrice * qty + bundleSum;
  const totalCount = qty + bundledItems.length;

  const productLink =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#product-${product.id}`
      : `https://aboody16.github.io/zawaya-furniture/#product-${product.id}`;

  const waLines = [
    `مرحباً ${settings.name}، أرغب بالاستفسار عن المنتج التالي:`,
    `• المنتج: ${product.title}`,
    product.model ? `• رقم الموديل: ${product.model}` : "",
    `• السعر: ${unitPrice.toLocaleString("en-US")} ر.س${
      isWholesale ? " (سعر الجملة)" : ""
    }`,
    qty > 1 ? `• الكمية: ${qty}` : "",
    `• اللون / التشطيب: ${selectedColor}`,
    ...bundledItems.map(
      (b) =>
        `• إضافة مرفقة: ${b.title}${b.model ? ` [موديل: ${b.model}]` : ""} (${b.price.toLocaleString("en-US")} ر.س)`
    ),
    `• الإجمالي التقديري: ${grandTotal.toLocaleString("en-US")} ر.س`,
    `• رابط المنتج: ${productLink}`,
  ].filter(Boolean);

  const waMessage = encodeURIComponent(waLines.join("\n"));

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: `${product.title}${product.model ? ` (موديل ${product.model})` : ""} — ${unitPrice} ر.س`,
          url: productLink,
        });
        return;
      }
      await navigator.clipboard.writeText(productLink);
      onToast("تم نسخ رابط المنتج بنجاح");
    } catch {
      onToast("يمكنك نسخ الرابط من شريط العنوان");
    }
  };

  const togglePair = (id: string) => {
    setAddedPairs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddBundleToCart = () => {
    onAdd(product, selectedColor, qty);
    bundledItems.forEach((b) => onAdd(b, b.colors[0] ?? "حسب المعروض", 1));
  };

  return (
    <main className="z-container z-pdp">
      {/* Top Breadcrumb (Home › Main Category › Subcategory › Product) */}
      <div className="z-dept-top">
        <nav className="z-breadcrumb" aria-label="مسار التنقل">
          <button type="button" onClick={onNavigateHome}>
            الرئيسية
          </button>
          <ChevronLeft size={14} aria-hidden="true" />
          {category && (
            <>
              <button
                type="button"
                onClick={() => onNavigateCategory(category.slug)}
              >
                {category.name}
              </button>
              <ChevronLeft size={14} aria-hidden="true" />
            </>
          )}
          {category && product.subcategory && (
            <>
              <button
                type="button"
                onClick={() =>
                  onNavigateCategory(category.slug, product.subcategory)
                }
              >
                {product.subcategory}
              </button>
              <ChevronLeft size={14} aria-hidden="true" />
            </>
          )}
          <span className="z-breadcrumb-current">{product.title}</span>
        </nav>

        <button
          type="button"
          className="z-btn z-btn-outline z-btn-sm"
          onClick={() =>
            category
              ? onNavigateCategory(category.slug, product.subcategory)
              : onNavigateHome()
          }
        >
          العودة إلى {product.subcategory || category?.name || "المتجر"}
        </button>
      </div>

      {/* Main 2-Column Product Layout */}
      <div className="z-pdp-grid">
        {/* Start Column: Large Image Gallery + Accordion Info */}
        <div>
          <div className="z-pdp-gallery">
            {discountPct > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "14px",
                  insetInlineStart: "14px",
                  display: "flex",
                  gap: "0.4rem",
                }}
              >
                <span className="z-badge z-badge-honey corner corner-sm">
                  خصم {discountPct}%
                </span>
              </div>
            )}
            <img src={product.image} alt={product.title} />
            <button
              type="button"
              className="z-tir-trigger-btn"
              onClick={() => setTryInRoomOpen(true)}
              aria-label="جرّبها في منزلك"
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>جرّبها في منزلك</span>
            </button>
          </div>

          {/* Accordion: معلومات عن المنتج */}
          <section className="z-accordion" aria-label="معلومات عن المنتج">
            <h2 className="z-accordion-title">معلومات عن المنتج</h2>

            <div className="z-acc-item">
              <button
                type="button"
                className="z-acc-btn"
                onClick={() =>
                  setOpenAcc((curr) => (curr === "details" ? null : "details"))
                }
              >
                <span>تفاصيل المنتج</span>
                {openAcc === "details" ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>
              {openAcc === "details" && (
                <div className="z-acc-body">{product.description}</div>
              )}
            </div>

            <div className="z-acc-item">
              <button
                type="button"
                className="z-acc-btn"
                onClick={() =>
                  setOpenAcc((curr) => (curr === "specs" ? null : "specs"))
                }
              >
                <span>المواصفات والمقاسات</span>
                {openAcc === "specs" ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>
              {openAcc === "specs" && (
                <div className="z-acc-body">
                  <div className="z-spec-grid">
                    {product.model && (
                      <div className="z-spec-cell">
                        <strong>رقم الموديل</strong>
                        <span dir="ltr" style={{ fontFamily: "monospace" }}>
                          {product.model}
                        </span>
                      </div>
                    )}
                    <div className="z-spec-cell">
                      <strong>القسم</strong>
                      <span>
                        {category?.name}
                        {product.subcategory ? ` · ${product.subcategory}` : ""}
                      </span>
                    </div>
                    <div className="z-spec-cell">
                      <strong>الأبعاد</strong>
                      <span>{product.dimensions}</span>
                    </div>
                    <div className="z-spec-cell">
                      <strong>الخامة</strong>
                      <span>{product.material}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="z-acc-item">
              <button
                type="button"
                className="z-acc-btn"
                onClick={() =>
                  setOpenAcc((curr) => (curr === "shipping" ? null : "shipping"))
                }
              >
                <span>التوصيل والتركيب والضمان</span>
                {openAcc === "shipping" ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>
              {openAcc === "shipping" && (
                <div className="z-acc-body">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <Truck size={16} color="var(--z-burgundy)" />
                    <span>{product.leadTime}</span>
                  </div>
                  <p style={{ margin: "0.45rem 0 0" }}>
                    متوفر التوصيل والتركيب داخل جدة مع خيار الاستلام المباشر من{" "}
                    {settings.showroom}، والشحن لجميع مدن المملكة.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* End Column (Sticky Purchase Panel) */}
        <aside className="z-pdp-panel">
          <div>
            <h1 className="z-pdp-title">{product.title}</h1>
            <div className="z-pdp-meta-line" style={{ marginTop: "0.3rem" }}>
              <span>{product.material}</span>
              <span>|</span>
              <span>{product.dimensions}</span>
            </div>
            {product.model && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  marginTop: "0.5rem",
                  padding: "0.22rem 0.65rem",
                  background: "rgba(118, 29, 51, 0.08)",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  color: "var(--z-burgundy)",
                }}
              >
                <span>رقم الموديل:</span>
                <span dir="ltr" style={{ fontFamily: "monospace" }}>
                  {product.model}
                </span>
              </div>
            )}
          </div>

          {saving > 0 && <span className="z-pdp-save-badge">وفّر الآن</span>}

          <div className="z-pdp-price-row">
            <div>
              <div>
                <span className="z-pdp-price">
                  {unitPrice.toLocaleString("en-US")} ر.س
                </span>
                {product.oldPrice && product.oldPrice > unitPrice && (
                  <span className="z-pdp-old">
                    {product.oldPrice.toLocaleString("en-US")} ر.س
                  </span>
                )}
              </div>
              {saving > 0 && (
                <div className="z-pdp-saving">
                  خصم {discountPct}%، وفّر {saving.toLocaleString("en-US")} ر.س
                </div>
              )}
              {isWholesale && (
                <div style={{ fontSize: "0.78rem", color: "#8b5604", fontWeight: 800, marginTop: "0.2rem" }}>
                  تم تفعيل سعر الجملة للكميات
                </div>
              )}
            </div>

            <div className="z-pdp-tools">
              <button
                type="button"
                className="z-pdp-circle-btn"
                onClick={handleShare}
                aria-label="نسخ ومشاركة رابط المنتج"
                title="مشاركة رابط المنتج"
              >
                <Share2 size={17} />
              </button>
              <button
                type="button"
                className={`z-pdp-circle-btn ${liked ? "active" : ""}`}
                onClick={() => {
                  setLiked((v) => !v);
                  onToast(liked ? "تمت الإزالة من المفضلة" : "تم الحفظ في المفضلة");
                }}
                aria-label="حفظ في المفضلة"
                title="المفضلة"
              >
                <Heart size={17} fill={liked ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          {product.wholesalePrice && product.wholesaleMinQty && (
            <div
              style={{
                background: "rgba(239, 156, 31, 0.14)",
                padding: "0.5rem 0.75rem",
                borderRadius: "7px",
                fontSize: "0.8rem",
                color: "#8b5604",
                fontWeight: 700,
              }}
            >
              سعر الجملة:{" "}
              <strong>{product.wholesalePrice.toLocaleString("en-US")} ر.س</strong>{" "}
              عند طلب {product.wholesaleMinQty} قطع أو أكثر.
            </div>
          )}

          {productVariants.length > 1 && (
            <div>
              <div
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                }}
              >
                الألوان والخيارات المتوفرة ({productVariants.length}):
              </div>
              <div className="z-variant-thumbs" style={{ gap: "0.5rem" }}>
                {productVariants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={`z-variant-thumb ${
                      v.id === product.id ? "active" : ""
                    }`}
                    style={{ width: "48px", height: "48px", borderRadius: "8px" }}
                    onClick={() => onOpenProduct(v)}
                    title={v.title}
                    aria-label={v.title}
                  >
                    <img src={v.image} alt={v.title} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 1 && (
            <div>
              <div
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  marginBottom: "0.4rem",
                }}
              >
                اللون / التشطيب:
              </div>
              <div className="z-chip-row">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`z-subcat-chip ${
                      selectedColor === c ? "active" : ""
                    }`}
                    onClick={() => setSelectedColor(c)}
                  >
                    {selectedColor === c && (
                      <Check
                        size={12}
                        style={{ marginInlineEnd: "4px", verticalAlign: "middle" }}
                      />
                    )}
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cross-sell Section: أضف معها */}
          {pairSuggestions.length > 0 && (
            <div className="z-pair-box">
              <h3 className="z-pair-heading">أضف معها</h3>
              {pairSuggestions.map((pair) => {
                const isAdded = addedPairs.includes(pair.id);
                return (
                  <div
                    key={pair.id}
                    className={`z-pair-card ${isAdded ? "added" : ""}`}
                  >
                    <img
                      src={pair.image}
                      alt={pair.title}
                      onClick={() => onOpenProduct(pair)}
                      style={{ cursor: "pointer" }}
                    />
                    <div className="z-pair-info">
                      <div
                        className="z-pair-title"
                        onClick={() => onOpenProduct(pair)}
                        style={{ cursor: "pointer" }}
                      >
                        {pair.title}
                      </div>
                      <div className="z-pair-price">
                        {pair.price.toLocaleString("en-US")} ر.س
                      </div>
                    </div>
                    <button
                      type="button"
                      className="z-pair-add-btn"
                      onClick={() => togglePair(pair.id)}
                    >
                      {isAdded ? "تمت الإضافة ✓" : "+ أضف"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Total Row */}
          <div className="z-pdp-total-row">
            <div>
              <strong style={{ fontSize: "0.95rem" }}>المجموع</strong>
              <span
                style={{
                  fontSize: "0.78rem",
                  color: "var(--z-muted)",
                  marginInlineStart: "0.35rem",
                }}
              >
                ({totalCount} {totalCount === 1 ? "منتج" : "منتجات"})
              </span>
            </div>
            <strong
              style={{
                fontSize: "1.25rem",
                fontWeight: 900,
                color: "var(--z-deep)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {grandTotal.toLocaleString("en-US")} ر.س
            </strong>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="z-pdp-cta-row">
            <div className="z-pdp-qty">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
              >
                <Minus size={15} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="زيادة الكمية"
              >
                <Plus size={15} />
              </button>
            </div>
            <button
              type="button"
              className="z-btn z-btn-burgundy corner corner-sm"
              onClick={handleAddBundleToCart}
            >
              <ShoppingBag size={18} />
              أضف إلى السلة
            </button>
          </div>

          {/* Installment Box (Tamara / Emkan / Tabby) */}
          <div className="z-installment-box">
            <div>
              <div style={{ fontWeight: 800, color: "var(--z-deep)" }}>
                اطلب الآن، ادفع لاحقاً
              </div>
              <div style={{ color: "var(--z-muted)", fontSize: "0.76rem" }}>
                ابتداءً من{" "}
                <strong style={{ color: "var(--z-deep)" }}>
                  {Math.ceil(grandTotal / 4).toLocaleString("en-US")} ر.س
                </strong>{" "}
                / شهرياً بدون فوائد
              </div>
            </div>
            <div className="z-pay-badges">
              <span className="z-pay-badge tamara">tamara</span>
              <span className="z-pay-badge emkan">emkan</span>
              <span className="z-pay-badge tabby">tabby</span>
            </div>
          </div>

          {/* WhatsApp Inquiry Button (includes link + model + price) */}
          <a
            href={`https://wa.me/${settings.whatsapp}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="z-btn z-btn-wa z-btn-sm corner corner-sm"
          >
            <MessageCircle size={17} />
            استفسر عن هذا المنتج عبر واتساب
          </a>
        </aside>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: "3.25rem" }}>
          <div className="z-section-head">
            <h2 className="z-section-title">
              <span className="z-title-diamond" />
              منتجات مشابهة قد تعجبك
            </h2>
          </div>
          <div className="z-prod-grid">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                category={categories.find((c) => c.slug === p.category)}
                variants={getProductVariants(p, allProducts)}
                onView={onOpenProduct}
                onAdd={(prod) => onAdd(prod, prod.colors[0] ?? "حسب المعروض", 1)}
              />
            ))}
          </div>
        </section>
      )}

      {tryInRoomOpen && (
        <TryInRoomModal
          product={product}
          selectedColor={selectedColor}
          onAddToCart={onAdd}
          onClose={() => setTryInRoomOpen(false)}
          onToast={onToast}
        />
      )}
    </main>
  );
};
