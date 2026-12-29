import React, { useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import type { DeliveryZone, Order, Product, StoreSettings } from "../types";

export interface CartEntry {
  productId: string;
  color: string;
  qty: number;
}

interface CartDrawerProps {
  cart: CartEntry[];
  products: Product[];
  zones: DeliveryZone[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, delta: number) => void;
  onRemove: (productId: string, color: string) => void;
  onCreateOrder: (order: Order) => void;
  onOpenTrack: (orderId: string, phone: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  cart,
  products,
  zones,
  settings,
  onClose,
  onUpdateQty,
  onRemove,
  onCreateOrder,
  onOpenTrack,
}) => {
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const zone = zones.find((z) => z.id === zoneId) ?? zones[0];

  const enriched = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      const isWholesale = Boolean(
        product.wholesalePrice &&
          product.wholesaleMinQty &&
          entry.qty >= product.wholesaleMinQty
      );
      const unitPrice =
        isWholesale && product.wholesalePrice
          ? product.wholesalePrice
          : product.price;
      return { ...entry, product, unitPrice, isWholesale };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotal = enriched.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );
  const deliveryFee = enriched.length > 0 ? (zone?.fee ?? 0) : 0;
  const total = subtotal + deliveryFee;

  const buildOrderMessage = (order: Order) => {
    const baseUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "https://aboody16.github.io/zawaya-furniture/";
    const lines = [
      `طلب جديد — ${settings.name}`,
      `رقم الطلب: ${order.id}`,
      `الاسم: ${order.customerName}`,
      `الجوال: ${order.phone}`,
      `منطقة التوصيل: ${order.zoneName}`,
      `──────────`,
      ...order.items.map(
        (i) =>
          `• ${i.title}${i.model ? ` [موديل: ${i.model}]` : ""} (${i.color}) × ${
            i.qty
          } = ${(i.unitPrice * i.qty).toLocaleString("en-US")} ر.س${
            i.isWholesale ? " [جملة]" : ""
          }\n  رابط المنتج: ${baseUrl}#/product/${encodeURIComponent(i.productId)}`
      ),
      `──────────`,
      `رسوم التوصيل: ${order.deliveryFee.toLocaleString("en-US")} ر.س`,
      `الإجمالي: ${order.total.toLocaleString("en-US")} ر.س`,
      order.notes ? `ملاحظات: ${order.notes}` : "",
    ].filter(Boolean);
    return encodeURIComponent(lines.join("\n"));
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enriched.length || !zone) return;
    const orderId = `ZAW-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: Order = {
      id: orderId,
      phone: phone.trim() || settings.phone,
      customerName: customerName.trim() || "عميل زوايا",
      zoneName: zone.name,
      deliveryFee,
      items: enriched.map((i) => ({
        productId: i.productId,
        model: i.product.model,
        title: i.product.title,
        color: i.color,
        qty: i.qty,
        unitPrice: i.unitPrice,
        isWholesale: i.isWholesale,
      })),
      total,
      status: "confirmed",
      createdAt: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || undefined,
    };
    onCreateOrder(newOrder);
    setConfirmedOrder(newOrder);
  };

  return (
    <div
      className="z-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="z-drawer">
        <div className="z-drawer-head">
          <h2>
            <ShoppingBag size={20} />
            {confirmedOrder ? "تم تأكيد طلبك" : `سلة التسوق (${enriched.length})`}
          </h2>
          <button
            type="button"
            className="z-close-btn"
            onClick={onClose}
            aria-label="إغلاق السلة"
          >
            <X size={18} />
          </button>
        </div>

        <div className="z-drawer-body">
          {confirmedOrder ? (
            <div style={{ textAlign: "center", paddingTop: "1rem" }}>
              <CheckCircle2
                size={54}
                color="#1B7A4A"
                style={{ margin: "0 auto 0.75rem" }}
              />
              <h3 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 900 }}>
                تم حفظ طلبك برقم {confirmedOrder.id}
              </h3>
              <p
                style={{
                  color: "var(--z-muted)",
                  fontSize: "0.9rem",
                  marginTop: "0.5rem",
                }}
              >
                أرسل تفاصيل الطلب الآن عبر واتساب لتأكيد موعد التوصيل والتركيب
                وطريقة الدفع (كاش / تحويل / تمارا وإمكان).
              </p>
              <div
                style={{
                  background: "var(--z-surface)",
                  border: "1px solid var(--z-border)",
                  padding: "1rem",
                  textAlign: "start",
                  margin: "1.2rem 0",
                  fontSize: "0.88rem",
                }}
                className="corner corner-sm"
              >
                <div>
                  <strong>المنطقة:</strong> {confirmedOrder.zoneName}
                </div>
                <div>
                  <strong>الإجمالي شامل التوصيل:</strong>{" "}
                  {confirmedOrder.total.toLocaleString("en-US")} ر.س
                </div>
                <div>
                  <strong>رقم الجوال للتتبع:</strong> {confirmedOrder.phone}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <a
                  href={`https://wa.me/${settings.whatsapp}?text=${buildOrderMessage(
                    confirmedOrder
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="z-btn z-btn-wa corner corner-sm"
                >
                  <MessageCircle size={18} />
                  إرسال الطلب عبر واتساب
                </a>
                <button
                  type="button"
                  className="z-btn z-btn-outline corner corner-sm"
                  onClick={() => {
                    onOpenTrack(confirmedOrder.id, confirmedOrder.phone);
                    onClose();
                  }}
                >
                  تتبع حالة الطلب
                </button>
              </div>
            </div>
          ) : enriched.length === 0 ? (
            <div style={{ textAlign: "center", paddingBlock: "3.5rem" }}>
              <ShoppingBag
                size={46}
                style={{ opacity: 0.25, margin: "0 auto 0.75rem" }}
              />
              <p style={{ fontWeight: 800, margin: 0 }}>سلتك فارغة حالياً</p>
              <p style={{ color: "var(--z-muted)", fontSize: "0.88rem" }}>
                تصفّح الأقسام وأضف قطع الأثاث المناسبة لزاويتك.
              </p>
            </div>
          ) : (
            <form id="z-checkout-form" onSubmit={handleCheckout}>
              {enriched.map((item) => (
                <div
                  key={`${item.productId}-${item.color}`}
                  className="z-item-row corner corner-sm"
                >
                  <img src={item.product.image} alt={item.product.title} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: "0.88rem",
                        lineHeight: 1.35,
                      }}
                    >
                      {item.product.title}
                    </div>
                    <div
                      style={{
                        fontSize: "0.76rem",
                        color: "var(--z-muted)",
                        marginTop: "2px",
                      }}
                    >
                      اللون: {item.color}{" "}
                      {item.isWholesale && (
                        <strong style={{ color: "#8b5604" }}>• سعر جملة</strong>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginTop: "0.45rem",
                        gap: "0.5rem",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 900,
                          color: "var(--z-burgundy)",
                          fontSize: "0.92rem",
                        }}
                      >
                        {(item.unitPrice * item.qty).toLocaleString("en-US")} ر.س
                      </span>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.2rem",
                          border: "1px solid var(--z-border)",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.productId, item.color, -1)
                          }
                          aria-label="تقليل"
                          style={{
                            border: 0,
                            background: "transparent",
                            padding: "0.2rem 0.4rem",
                          }}
                        >
                          <Minus size={13} />
                        </button>
                        <span
                          style={{
                            minWidth: "20px",
                            textAlign: "center",
                            fontSize: "0.8rem",
                            fontWeight: 800,
                          }}
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.productId, item.color, 1)
                          }
                          aria-label="زيادة"
                          style={{
                            border: 0,
                            background: "transparent",
                            padding: "0.2rem 0.4rem",
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.productId, item.color)}
                    aria-label="حذف"
                    style={{
                      border: 0,
                      background: "transparent",
                      color: "var(--z-muted)",
                      padding: "0.3rem",
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--z-border)",
                  margin: "1.1rem 0",
                }}
              />

              <div className="z-field">
                <label htmlFor="z-zone">
                  <Truck
                    size={14}
                    style={{ verticalAlign: "middle", marginInlineEnd: "4px" }}
                  />
                  منطقة التوصيل (جدة والمملكة)
                </label>
                <select
                  id="z-zone"
                  className="z-select"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {z.fee === 0 ? "مجاني" : `${z.fee} ر.س`}
                    </option>
                  ))}
                </select>
                {zone && (
                  <span style={{ fontSize: "0.78rem", color: "var(--z-muted)" }}>
                    المدة المتوقعة: {zone.eta}
                  </span>
                )}
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label htmlFor="z-cname">الاسم الكامل</label>
                  <input
                    id="z-cname"
                    className="z-input"
                    required
                    placeholder="مثال: أحمد العتيبي"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="z-field">
                  <label htmlFor="z-cphone">رقم الجوال</label>
                  <input
                    id="z-cphone"
                    className="z-input"
                    required
                    placeholder="05XXXXXXXX"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="z-field">
                <label htmlFor="z-cnotes">ملاحظات التوصيل أو التركيب (اختياري)</label>
                <input
                  id="z-cnotes"
                  className="z-input"
                  placeholder="مثال: الدور الثاني / طلب فاتورة جملة للمشروع"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </form>
          )}
        </div>

        {!confirmedOrder && enriched.length > 0 && (
          <div className="z-drawer-foot">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                marginBottom: "0.25rem",
              }}
            >
              <span>المجموع الفرعي</span>
              <strong>{subtotal.toLocaleString("en-US")} ر.س</strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                color: "var(--z-muted)",
                marginBottom: "0.55rem",
              }}
            >
              <span>رسوم التوصيل</span>
              <span>
                {deliveryFee === 0 ? "مجاني" : `${deliveryFee} ر.س`}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "1.12rem",
                fontWeight: 900,
                color: "var(--z-burgundy)",
                marginBottom: "0.25rem",
              }}
            >
              <span>الإجمالي</span>
              <span>{total.toLocaleString("en-US")} ر.س</span>
            </div>
            <div
              style={{
                fontSize: "0.75rem",
                color: "var(--z-muted)",
                marginBottom: "0.85rem",
              }}
            >
              أو قسّطها على 4 دفعات عبر تمارا وإمكان بقيمة{" "}
              <strong>{Math.ceil(total / 4).toLocaleString("en-US")} ر.س</strong>{" "}
              / شهرياً
            </div>
            <button
              type="submit"
              form="z-checkout-form"
              className="z-btn z-btn-honey corner corner-sm"
              style={{ width: "100%" }}
            >
              <MessageCircle size={18} />
              تأكيد الطلب والمتابعة عبر واتساب
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
