import React, { useEffect, useState } from "react";
import { Eye, ShoppingBag } from "lucide-react";
import type { Category, Product } from "../types";

interface ProductCardProps {
  product: Product;
  category?: Category;
  variants?: Product[];
  onView: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  category,
  variants,
  onView,
  onAdd,
}) => {
  const variantList = variants && variants.length > 0 ? variants : [product];
  const [selectedId, setSelectedId] = useState(product.id);
  useEffect(() => {
    setSelectedId(product.id);
  }, [product.id]);
  const current =
    variantList.find((v) => v.id === selectedId) ?? product;

  const discount =
    current.oldPrice && current.oldPrice > current.price
      ? Math.round(((current.oldPrice - current.price) / current.oldPrice) * 100)
      : 0;

  return (
    <article className="z-card corner corner-sm">
      <button
        type="button"
        className="z-card-media"
        onClick={() => onView(current)}
        aria-label={`عرض تفاصيل ${current.title}`}
      >
        <img src={current.image} alt={current.title} loading="lazy" />
        <div className="z-card-badges">
          {discount > 0 && (
            <span className="z-badge z-badge-honey corner corner-sm">
              خصم {discount}%
            </span>
          )}
          {current.tags.includes("best") && (
            <span className="z-badge z-badge-burgundy corner corner-sm">
              الأكثر مبيعاً
            </span>
          )}
          {current.tags.includes("latest") && !current.tags.includes("best") && (
            <span className="z-badge z-badge-rose corner corner-sm">
              وصل حديثاً
            </span>
          )}
        </div>
      </button>

      <div className="z-card-body">
        <span className="z-card-cat">
          {category?.name ?? "أثاث زوايا"}
          {current.subcategory ? ` · ${current.subcategory}` : ""}
        </span>
        <h3 className="z-card-title">
          <button
            type="button"
            onClick={() => onView(current)}
            style={{
              background: "none",
              border: 0,
              padding: 0,
              textAlign: "start",
              fontWeight: "inherit",
              fontSize: "inherit",
              color: "inherit",
            }}
          >
            {current.title}
          </button>
        </h3>
        <p className="z-card-sub">{current.subtitle}</p>
        {current.model && (
          <span
            className="z-card-cat"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              width: "fit-content",
              padding: "0.14rem 0.5rem",
              background: "rgba(118, 29, 51, 0.07)",
              borderRadius: "4px",
              fontSize: "0.72rem",
              fontWeight: 800,
            }}
          >
            <span>الموديل:</span>
            <span dir="ltr" style={{ fontFamily: "monospace" }}>
              {current.model}
            </span>
          </span>
        )}

        {/* Miniature Variant Image Thumbnails (Abyat-style swatches under card) */}
        <div
          className="z-variant-thumbs"
          aria-label={
            variantList.length > 1
              ? `ألوان وخيارات ${current.title}`
              : "معاينة سريعة"
          }
        >
          {variantList.slice(0, 5).map((v) => {
            const isActive = v.id === current.id;
            return (
              <button
                key={v.id}
                type="button"
                className={`z-variant-thumb ${isActive ? "active" : ""}`}
                onClick={() => setSelectedId(v.id)}
                title={v.colors[0] || v.title}
                aria-label={v.colors[0] || v.title}
              >
                <img src={v.image} alt="" loading="lazy" />
              </button>
            );
          })}
          {variantList.length > 5 && (
            <span className="z-variant-more">+{variantList.length - 5}</span>
          )}
        </div>

        {current.wholesalePrice && current.wholesaleMinQty && (
          <span className="z-wholesale-hint">
            سعر الجملة {current.wholesalePrice.toLocaleString("en-US")} ر.س (من{" "}
            {current.wholesaleMinQty} قطع)
          </span>
        )}

        <div className="z-card-price-row">
          <div>
            <span className="z-price">
              {current.price.toLocaleString("en-US")} ر.س
            </span>
            {current.oldPrice && (
              <span className="z-old-price">
                {current.oldPrice.toLocaleString("en-US")}
              </span>
            )}
          </div>
          <span style={{ fontSize: "0.73rem", color: "var(--z-muted)" }}>
            أو {Math.ceil(current.price / 4).toLocaleString("en-US")} ر.س × 4
          </span>
        </div>

        <div className="z-card-actions">
          <button
            type="button"
            className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
            onClick={() => onAdd(current)}
          >
            <ShoppingBag size={16} aria-hidden="true" />
            أضف للسلة
          </button>
          <button
            type="button"
            className="z-btn z-btn-outline z-btn-sm"
            onClick={() => onView(current)}
            aria-label={`معاينة ${current.title}`}
            style={{ paddingInline: "0.7rem" }}
          >
            <Eye size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
