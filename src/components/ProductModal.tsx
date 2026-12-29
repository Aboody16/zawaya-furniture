import React, { useState } from "react";
import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import type { Category, Product, StoreSettings } from "../types";

interface ProductModalProps {
  product: Product;
  category?: Category;
  settings: StoreSettings;
  onClose: () => void;
  onAdd: (product: Product, color: string, qty: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  category,
  settings,
  onClose,
  onAdd,
}) => {
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0] ?? "كريمي"
  );
  const [qty, setQty] = useState(1);

  const isWholesale = Boolean(
    product.wholesalePrice &&
      product.wholesaleMinQty &&
      qty >= product.wholesaleMinQty
  );
  const unitPrice = isWholesale && product.wholesalePrice
    ? product.wholesalePrice
    : product.price;
  const total = unitPrice * qty;

  const productLink =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#/product/${encodeURIComponent(product.id)}`
      : `https://aboody16.github.io/zawaya-furniture/#/product/${encodeURIComponent(product.id)}`;

  const waLines = [
    `مرحباً ${settings.name}، أرغب بالاستفسار عن المنتج التالي:`,
    `• المنتج: ${product.title}`,
    product.model ? `• رقم الموديل: ${product.model}` : "",
    `• السعر: ${unitPrice.toLocaleString("en-US")} ر.س${
      isWholesale ? " (سعر الجملة)" : ""
    }`,
    qty > 1
      ? `• الكمية: ${qty} (الإجمالي التقديري: ${total.toLocaleString("en-US")} ر.س)`
      : `• اللون / التشطيب: ${selectedColor}`,
    qty > 1 ? `• اللون / التشطيب: ${selectedColor}` : "",
    `• رابط المنتج: ${productLink}`,
  ].filter(Boolean);

  const waMessage = encodeURIComponent(waLines.join("\n"));

  return (
    <div
      className="z-backdrop center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="z-modal corner corner-lg">
        <div className="z-drawer-head">
          <h3>
            {category?.name ?? "تفاصيل المنتج"}
            {product.subcategory ? ` · ${product.subcategory}` : ""}
          </h3>
          <button
            type="button"
            className="z-close-btn"
            onClick={onClose}
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>
        <div className="z-modal-grid">
          <div className="z-modal-img-wrap">
            <img src={product.image} alt={product.title} />
          </div>
          <div className="z-modal-content">
            <h2
              id="product-modal-title"
              style={{ margin: 0, fontSize: "1.35rem", fontWeight: 900 }}
            >
              {product.title}
            </h2>
            {product.model && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  width: "fit-content",
                  padding: "0.28rem 0.72rem",
                  background: "rgba(118, 29, 51, 0.08)",
                  border: "1px solid rgba(118, 29, 51, 0.2)",
                  color: "var(--z-burgundy)",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  borderRadius: "6px",
                }}
              >
                <span>رقم الموديل:</span>
                <span dir="ltr" style={{ fontFamily: "monospace", fontSize: "0.88rem" }}>
                  {product.model}
                </span>
              </div>
            )}
            <p style={{ margin: 0, color: "var(--z-muted)", fontSize: "0.92rem" }}>
              {product.description}
            </p>

            <div
              style={{
                background: "var(--z-surface)",
                border: "1px solid var(--z-border)",
                padding: "0.85rem 1rem",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: "0.5rem",
              }}
              className="corner corner-sm"
            >
              <div>
                <span className="z-price" style={{ fontSize: "1.45rem" }}>
                  {unitPrice.toLocaleString("en-US")} ر.س
                </span>
                {isWholesale && (
                  <span
                    className="z-badge z-badge-honey"
                    style={{ marginInlineStart: "0.5rem" }}
                  >
                    سعر الجملة مفعّل
                  </span>
                )}
              </div>
              <span style={{ fontSize: "0.8rem", color: "var(--z-muted)" }}>
                تقسيط 4 دفعات: {Math.ceil(total / 4).toLocaleString("en-US")} ر.س
              </span>
            </div>

            {product.wholesalePrice && product.wholesaleMinQty && (
              <p
                style={{
                  margin: 0,
                  fontSize: "0.82rem",
                  color: "#8b5604",
                  fontWeight: 700,
                }}
              >
                اطلب {product.wholesaleMinQty} قطع أو أكثر للحصول على سعر الجملة:{" "}
                {product.wholesalePrice.toLocaleString("en-US")} ر.س للقطعة.
              </p>
            )}

            <div>
              <div
                style={{
                  fontSize: "0.84rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                }}
              >
                اللون / التشطيب:
              </div>
              <div className="z-chip-row">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`z-chip corner corner-sm ${
                      selectedColor === c ? "active" : ""
                    }`}
                    onClick={() => setSelectedColor(c)}
                  >
                    {selectedColor === c && (
                      <Check
                        size={13}
                        style={{ marginInlineEnd: "0.25rem", verticalAlign: "middle" }}
                      />
                    )}
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.6rem",
                fontSize: "0.82rem",
                color: "var(--z-muted)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  alignItems: "center",
                  background: "var(--z-surface-soft)",
                  padding: "0.55rem 0.7rem",
                }}
              >
                <Ruler size={15} color="var(--z-burgundy)" />
                <span>{product.dimensions}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  alignItems: "center",
                  background: "var(--z-surface-soft)",
                  padding: "0.55rem 0.7rem",
                }}
              >
                <Truck size={15} color="var(--z-burgundy)" />
                <span>{product.leadTime}</span>
              </div>
            </div>

            <div style={{ fontSize: "0.82rem" }}>
              <strong>الخامة:</strong> {product.material}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginTop: "0.4rem",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  border: "1.5px solid var(--z-border)",
                  background: "var(--z-surface)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  style={{
                    border: 0,
                    background: "transparent",
                    padding: "0.55rem 0.7rem",
                  }}
                >
                  <Minus size={15} />
                </button>
                <span
                  style={{
                    minWidth: "34px",
                    textAlign: "center",
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="زيادة الكمية"
                  style={{
                    border: 0,
                    background: "transparent",
                    padding: "0.55rem 0.7rem",
                  }}
                >
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                className="z-btn z-btn-burgundy corner corner-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  onAdd(product, selectedColor, qty);
                  onClose();
                }}
              >
                <ShoppingBag size={17} />
                أضف للسلة — {total.toLocaleString("en-US")} ر.س
              </button>
            </div>

            <a
              href={`https://wa.me/${settings.whatsapp}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="z-btn z-btn-wa z-btn-sm corner corner-sm"
            >
              <MessageCircle size={16} />
              استفسر عن هذا المنتج عبر واتساب
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
