import React from "react";
import { Eye, ShoppingBag } from "lucide-react";
import type { Category, Product } from "../types";

interface ProductCardProps {
  product: Product;
  category?: Category;
  onView: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  category,
  onView,
  onAdd,
}) => {
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  return (
    <article className="z-card corner corner-sm">
      <button
        type="button"
        className="z-card-media"
        onClick={() => onView(product)}
        aria-label={`عرض تفاصيل ${product.title}`}
      >
        <img src={product.image} alt={product.title} loading="lazy" />
        <div className="z-card-badges">
          {discount > 0 && (
            <span className="z-badge z-badge-honey corner corner-sm">
              خصم {discount}%
            </span>
          )}
          {product.tags.includes("best") && (
            <span className="z-badge z-badge-burgundy corner corner-sm">
              الأكثر مبيعاً
            </span>
          )}
          {product.tags.includes("latest") && !product.tags.includes("best") && (
            <span className="z-badge z-badge-rose corner corner-sm">
              وصل حديثاً
            </span>
          )}
        </div>
      </button>

      <div className="z-card-body">
        <span className="z-card-cat">
          {category?.name ?? "أثاث زوايا"}
          {product.subcategory ? ` · ${product.subcategory}` : ""}
        </span>
        <h3 className="z-card-title">
          <button
            type="button"
            onClick={() => onView(product)}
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
            {product.title}
          </button>
        </h3>
        <p className="z-card-sub">{product.subtitle}</p>
        {product.model && (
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
              {product.model}
            </span>
          </span>
        )}

        {product.wholesalePrice && product.wholesaleMinQty && (
          <span className="z-wholesale-hint">
            سعر الجملة {product.wholesalePrice.toLocaleString("en-US")} ر.س (من{" "}
            {product.wholesaleMinQty} قطع)
          </span>
        )}

        <div className="z-card-price-row">
          <div>
            <span className="z-price">
              {product.price.toLocaleString("en-US")} ر.س
            </span>
            {product.oldPrice && (
              <span className="z-old-price">
                {product.oldPrice.toLocaleString("en-US")}
              </span>
            )}
          </div>
          <span style={{ fontSize: "0.73rem", color: "var(--z-muted)" }}>
            أو {Math.ceil(product.price / 4).toLocaleString("en-US")} ر.س × 4
          </span>
        </div>

        <div className="z-card-actions">
          <button
            type="button"
            className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
            onClick={() => onAdd(product)}
          >
            <ShoppingBag size={16} aria-hidden="true" />
            أضف للسلة
          </button>
          <button
            type="button"
            className="z-btn z-btn-outline z-btn-sm"
            onClick={() => onView(product)}
            aria-label={`معاينة ${product.title}`}
            style={{ paddingInline: "0.7rem" }}
          >
            <Eye size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
