import React, { useState } from "react";
import { CheckCircle2, PackageCheck, Search, Star, Truck } from "lucide-react";
import type { Order, Review } from "../types";

interface TrackViewProps {
  orders: Order[];
  initialOrderId?: string;
  initialPhone?: string;
  onAddReview: (review: Review) => void;
  onBackHome: () => void;
}

const STATUS_STEPS: Array<{ key: Order["status"]; label: string }> = [
  { key: "confirmed", label: "تم تأكيد الطلب" },
  { key: "preparing", label: "تجهيز من المعرض" },
  { key: "shipping", label: "في طريق التوصيل والتركيب" },
  { key: "delivered", label: "تم التسليم" },
];

export const TrackView: React.FC<TrackViewProps> = ({
  orders,
  initialOrderId = "ZAW-1042",
  initialPhone = "",
  onAddReview,
  onBackHome,
}) => {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState(initialPhone);
  const [found, setFound] = useState<Order | null | undefined>(() =>
    initialOrderId
      ? orders.find(
          (o) => o.id.toUpperCase() === initialOrderId.toUpperCase()
        )
      : undefined
  );

  // Review form
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("جدة");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revDone, setRevDone] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const match = orders.find((o) => {
      const idOk = o.id.toUpperCase() === orderId.trim().toUpperCase();
      const phoneOk = !phone.trim() || o.phone.includes(phone.trim());
      return idOk && phoneOk;
    });
    setFound(match ?? null);
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    onAddReview({
      id: `r-${Date.now()}`,
      name: revName.trim(),
      city: revCity.trim() || "جدة",
      role: "عميل متجر زوايا",
      rating: revRating,
      comment: revComment.trim(),
      date: "الآن",
    });
    setRevDone(true);
    setRevName("");
    setRevComment("");
  };

  const activeIdx = found
    ? STATUS_STEPS.findIndex((s) => s.key === found.status)
    : -1;

  return (
    <main className="z-container z-section" style={{ paddingBottom: "2rem" }}>
      <div className="z-section-head">
        <div>
          <h1 className="z-section-title">
            <span className="z-title-diamond" />
            تتبع الطلب وتقييم التجربة
          </h1>
          <p className="z-section-sub">
            أدخل رقم طلبك لمتابعة حالته (مثال تجريبي: <strong>ZAW-1042</strong>)
          </p>
        </div>
        <button
          type="button"
          className="z-btn z-btn-outline z-btn-sm corner corner-sm"
          onClick={onBackHome}
        >
          العودة للرئيسية
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "1.5rem",
        }}
      >
        <div className="z-track-panel corner corner-sm">
          <form
            onSubmit={handleSearch}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.9rem",
              alignItems: "end",
            }}
          >
            <div className="z-field" style={{ marginBottom: 0 }}>
              <label htmlFor="t-id">رقم الطلب</label>
              <input
                id="t-id"
                className="z-input"
                dir="ltr"
                placeholder="ZAW-1042"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>
            <div className="z-field" style={{ marginBottom: 0 }}>
              <label htmlFor="t-phone">رقم الجوال (اختياري)</label>
              <input
                id="t-phone"
                className="z-input"
                dir="ltr"
                placeholder="0573904609"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="z-btn z-btn-burgundy corner corner-sm"
              style={{ height: "44px" }}
            >
              <Search size={17} />
              بحث عن الطلب
            </button>
          </form>

          {found === null && (
            <p
              style={{
                marginTop: "1.25rem",
                padding: "1rem",
                background: "rgba(118,29,51,0.08)",
                color: "var(--z-burgundy)",
                fontWeight: 700,
              }}
            >
              لم يتم العثور على طلب مطابق. جرّب الرقم التجريبي{" "}
              <strong dir="ltr">ZAW-1042</strong>.
            </p>
          )}

          {found && (
            <div style={{ marginTop: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  borderBottom: "1px solid var(--z-border)",
                  paddingBottom: "0.9rem",
                }}
              >
                <div>
                  <strong style={{ fontSize: "1.1rem" }}>
                    الطلب #{found.id}
                  </strong>
                  <div style={{ fontSize: "0.84rem", color: "var(--z-muted)" }}>
                    {found.customerName} · {found.createdAt}
                  </div>
                </div>
                <div style={{ textAlign: "end" }}>
                  <div style={{ fontWeight: 900, color: "var(--z-burgundy)" }}>
                    {found.total.toLocaleString("en-US")} ر.س
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--z-muted)" }}>
                    {found.zoneName}
                  </div>
                </div>
              </div>

              <div className="z-steps">
                {STATUS_STEPS.map((st, idx) => (
                  <div
                    key={st.key}
                    className={`z-step corner corner-sm ${
                      idx < activeIdx
                        ? "done"
                        : idx === activeIdx
                        ? "current"
                        : ""
                    }`}
                  >
                    {idx === 2 ? (
                      <Truck size={18} style={{ margin: "0 auto 0.35rem" }} />
                    ) : idx === 3 ? (
                      <PackageCheck
                        size={18}
                        style={{ margin: "0 auto 0.35rem" }}
                      />
                    ) : (
                      <CheckCircle2
                        size={18}
                        style={{ margin: "0 auto 0.35rem" }}
                      />
                    )}
                    <div>{st.label}</div>
                  </div>
                ))}
              </div>

              <ul
                style={{
                  margin: "1.25rem 0 0",
                  paddingInlineStart: "1.1rem",
                  fontSize: "0.9rem",
                  color: "var(--z-deep)",
                }}
              >
                {found.items.map((it, i) => (
                  <li key={i} style={{ marginBottom: "0.3rem" }}>
                    {it.title} ({it.color}) × {it.qty} —{" "}
                    <strong>
                      {(it.unitPrice * it.qty).toLocaleString("en-US")} ر.س
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="z-track-panel corner corner-sm">
          <h2 style={{ margin: "0 0 0.4rem", fontSize: "1.25rem", fontWeight: 900 }}>
            شاركنا رأيك في زوايا للأثاث
          </h2>
          <p style={{ margin: "0 0 1.2rem", fontSize: "0.88rem", color: "var(--z-muted)" }}>
            يظهر رأيك مباشرة في قسم «آراء العملاء» في الصفحة الرئيسية.
          </p>

          {revDone && (
            <div
              style={{
                padding: "0.85rem 1rem",
                background: "rgba(27, 122, 74, 0.12)",
                color: "#1B7A4A",
                fontWeight: 800,
                marginBottom: "1rem",
              }}
            >
              شكراً لك! تم نشر رأيك في الصفحة الرئيسية بنجاح.
            </div>
          )}

          <form onSubmit={handleReview}>
            <div className="z-form-row">
              <div className="z-field">
                <label htmlFor="r-name">الاسم</label>
                <input
                  id="r-name"
                  className="z-input"
                  required
                  placeholder="مثال: سارة القحطاني"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                />
              </div>
              <div className="z-field">
                <label htmlFor="r-city">الحي / المدينة</label>
                <input
                  id="r-city"
                  className="z-input"
                  value={revCity}
                  onChange={(e) => setRevCity(e.target.value)}
                />
              </div>
            </div>

            <div className="z-field">
              <label>التقييم</label>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    aria-label={`${star} نجوم`}
                    style={{
                      background: "transparent",
                      border: 0,
                      padding: "0.2rem",
                      color:
                        star <= revRating
                          ? "var(--z-honey)"
                          : "rgba(57,15,27,0.2)",
                    }}
                  >
                    <Star
                      size={24}
                      fill={star <= revRating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="z-field">
              <label htmlFor="r-comment">تعليقك</label>
              <textarea
                id="r-comment"
                className="z-textarea"
                rows={3}
                required
                placeholder="اكتب تجربتك مع جودة الأثاث أو التوصيل والتركيب..."
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="z-btn z-btn-honey corner corner-sm"
            >
              نشر الرأي
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};
