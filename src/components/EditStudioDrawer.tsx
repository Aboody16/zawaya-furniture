import React, { useState } from "react";
import {
  Download,
  Palette,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
  Type,
  Upload,
  X,
} from "lucide-react";
import {
  FONT_PRESETS,
  MEDIA_LIBRARY,
  OFFICIAL_ZAWAYA_COLORS,
} from "../data/defaultStore";
import type {
  BannerSlide,
  CatalogItem,
  FontPresetId,
  Product,
  StoreData,
} from "../types";

interface EditStudioDrawerProps {
  store: StoreData;
  onUpdate: (next: StoreData) => void;
  onReset: () => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

type EditorTab = "products" | "catalogs" | "banners" | "brand" | "data";

const COLOR_LABELS: Array<{
  key: keyof StoreData["settings"]["colors"];
  label: string;
  note: string;
}> = [
  { key: "burgundy", label: "عنابي زوايا", note: "اللون الأساسي للشعار والأزرار" },
  { key: "deep", label: "عنابي داكن", note: "العناوين والنصوص والفوتر" },
  { key: "cream", label: "كريمي", note: "الخلفية الهادئة للمتجر" },
  { key: "honey", label: "عسلي", note: "النبضة والأسعار وأزرار الطلب" },
  { key: "rose", label: "وردي رملي", note: "الظلال والعمق واللمسات الدافئة" },
];

export const EditStudioDrawer: React.FC<EditStudioDrawerProps> = ({
  store,
  onUpdate,
  onReset,
  onClose,
  onToast,
}) => {
  const [tab, setTab] = useState<EditorTab>("products");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [importText, setImportText] = useState("");

  const editingProduct = editingProductId
    ? store.products.find((p) => p.id === editingProductId)
    : undefined;

  const updateProduct = (id: string, patch: Partial<Product>) => {
    onUpdate({
      ...store,
      products: store.products.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    });
  };

  const toggleProductTag = (p: Product, tag: Product["tags"][number]) => {
    const has = p.tags.includes(tag);
    updateProduct(p.id, {
      tags: has ? p.tags.filter((t) => t !== tag) : [...p.tags, tag],
    });
  };

  const addNewProduct = () => {
    const newId = `p-${Date.now()}`;
    const firstCat = store.categories[0];
    const newProd: Product = {
      id: newId,
      title: "قطعة أثاث جديدة — زوايا",
      subtitle: "خامة مختارة · تشطيب فاخر",
      description: "أضف وصف المنتج والمقاسات ومميزات الخامة من لوحة التعديل.",
      category: firstCat?.slug ?? "offices",
      subcategory: firstCat?.subcategories[0] ?? "مكاتب",
      price: 1200,
      oldPrice: 1450,
      wholesalePrice: 980,
      wholesaleMinQty: 4,
      dimensions: "180 × 80 × 75 سم",
      material: "خشب طبيعي + قماش فاخر",
      colors: ["كريمي", "عنابي زوايا"],
      image: MEDIA_LIBRARY[0].url,
      tags: ["latest", "featured"],
      inStock: true,
      leadTime: "متوفر في معرض حي الخمرة",
    };
    onUpdate({ ...store, products: [newProd, ...store.products] });
    setEditingProductId(newId);
    onToast("تمت إضافة منتج جديد — يمكنك تعديل تفاصيله الآن");
  };

  const deleteProduct = (id: string) => {
    onUpdate({
      ...store,
      products: store.products.filter((p) => p.id !== id),
    });
    if (editingProductId === id) setEditingProductId(null);
    onToast("تم حذف المنتج");
  };

  const updateCatalog = (id: string, patch: Partial<CatalogItem>) => {
    onUpdate({
      ...store,
      catalogs: store.catalogs.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const addCatalog = () => {
    const newCat: CatalogItem = {
      id: `catlog-${Date.now()}`,
      title: "كتالوج جديد — زوايا 2026",
      category: "offices",
      description: "أضف وصف الكتالوج ورابط Google Drive أو PDF.",
      year: "2026",
      sizeLabel: "PDF",
      hasPrices: false,
      isPublic: true,
      coverImage: MEDIA_LIBRARY[0].url,
      driveUrl: "https://drive.google.com/",
    };
    onUpdate({ ...store, catalogs: [newCat, ...store.catalogs] });
    onToast("تمت إضافة كتالوج جديد");
  };

  const deleteCatalog = (id: string) => {
    onUpdate({
      ...store,
      catalogs: store.catalogs.filter((c) => c.id !== id),
    });
    onToast("تم حذف الكتالوج");
  };

  const updateBanner = (id: string, patch: Partial<BannerSlide>) => {
    onUpdate({
      ...store,
      banners: store.banners.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      ),
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zawaya-store-config.json";
    a.click();
    URL.revokeObjectURL(url);
    onToast("تم تصدير إعدادات المتجر كملف JSON");
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText) as StoreData;
      if (!parsed.settings || !Array.isArray(parsed.products)) {
        throw new Error("invalid");
      }
      onUpdate(parsed);
      setImportText("");
      onToast("تم استيراد ومزامنة بيانات المتجر بنجاح");
    } catch {
      onToast("تعذّر الاستيراد — تأكد من صحة صيغة JSON");
    }
  };

  const selectedProdCatObj = editingProduct
    ? store.categories.find((c) => c.slug === editingProduct.category)
    : undefined;

  return (
    <div
      className="z-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="لوحة إدارة وتعديل المتجر"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="z-drawer wide">
        <div className="z-drawer-head">
          <h2>
            <Sliders size={19} />
            لوحة الإدارة (خاصة بالمالك)
          </h2>
          <button
            type="button"
            className="z-close-btn"
            onClick={onClose}
            aria-label="إغلاق لوحة التعديل"
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            background: "rgba(239, 156, 31, 0.15)",
            borderBottom: "1px solid rgba(239, 156, 31, 0.35)",
            padding: "0.55rem 1.25rem",
            fontSize: "0.78rem",
            color: "var(--z-deep)",
            fontWeight: 700,
          }}
        >
          وضع معاينة المالك: التعديلات هنا تُحفظ في متصفحك فقط ولا تظهر للزبائن
          حتى تُصدّر كملف JSON وتُرفع إلى GitHub.
        </div>

        <div className="z-tabs">
          <button
            type="button"
            className={`z-tab ${tab === "products" ? "active" : ""}`}
            onClick={() => setTab("products")}
          >
            المنتجات ({store.products.length})
          </button>
          <button
            type="button"
            className={`z-tab ${tab === "catalogs" ? "active" : ""}`}
            onClick={() => setTab("catalogs")}
          >
            الكتالوجات ({store.catalogs.length})
          </button>
          <button
            type="button"
            className={`z-tab ${tab === "banners" ? "active" : ""}`}
            onClick={() => setTab("banners")}
          >
            الواجهة ({store.banners.length})
          </button>
          <button
            type="button"
            className={`z-tab ${tab === "brand" ? "active" : ""}`}
            onClick={() => setTab("brand")}
          >
            الخط والألوان
          </button>
          <button
            type="button"
            className={`z-tab ${tab === "data" ? "active" : ""}`}
            onClick={() => setTab("data")}
          >
            استيراد / تصدير
          </button>
        </div>

        <div className="z-drawer-body">
          {tab === "products" && !editingProduct && (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                  gap: "0.75rem",
                }}
              >
                <span style={{ fontSize: "0.84rem", color: "var(--z-muted)" }}>
                  كل تعديل يُحفظ تلقائياً داخل متصفحك.
                </span>
                <button
                  type="button"
                  className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
                  onClick={addNewProduct}
                >
                  <Plus size={15} />
                  منتج جديد
                </button>
              </div>
              {store.products.map((p) => {
                const cat = store.categories.find((c) => c.slug === p.category);
                return (
                  <div key={p.id} className="z-item-row corner corner-sm">
                    <img src={p.image} alt={p.title} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: "0.88rem" }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "var(--z-muted)" }}>
                        {cat?.name} · {p.subcategory}
                      </div>
                      <div
                        style={{
                          fontSize: "0.79rem",
                          color: "var(--z-burgundy)",
                          fontWeight: 800,
                        }}
                      >
                        {p.price.toLocaleString("en-US")} ر.س
                        {p.wholesalePrice ? ` · جملة: ${p.wholesalePrice} ر.س` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="z-btn z-btn-outline z-btn-sm"
                      onClick={() => setEditingProductId(p.id)}
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label={`حذف ${p.title}`}
                      style={{
                        border: 0,
                        background: "transparent",
                        color: "#9e2537",
                        padding: "0.35rem",
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === "products" && editingProduct && (
            <div>
              <button
                type="button"
                className="z-btn z-btn-outline z-btn-sm"
                style={{ marginBottom: "1rem" }}
                onClick={() => setEditingProductId(null)}
              >
                ← العودة لقائمة المنتجات
              </button>

              <div className="z-field">
                <label>اسم المنتج</label>
                <input
                  className="z-input"
                  value={editingProduct.title}
                  onChange={(e) =>
                    updateProduct(editingProduct.id, { title: e.target.value })
                  }
                />
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label>رقم الموديل (Model / SKU)</label>
                  <input
                    className="z-input"
                    dir="ltr"
                    placeholder="مثال: 2401"
                    value={editingProduct.model ?? ""}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        model: e.target.value || undefined,
                      })
                    }
                  />
                </div>
                <div className="z-field">
                  <label>رابط المصدر (للمالك)</label>
                  <input
                    className="z-input"
                    dir="ltr"
                    placeholder="https://concentsa.com/..."
                    value={editingProduct.sourceUrl ?? ""}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        sourceUrl: e.target.value || undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label>القسم الرئيسي</label>
                  <select
                    className="z-select"
                    value={editingProduct.category}
                    onChange={(e) => {
                      const nextCat = store.categories.find(
                        (c) => c.slug === e.target.value
                      );
                      updateProduct(editingProduct.id, {
                        category: e.target.value,
                        subcategory: nextCat?.subcategories[0] ?? "",
                      });
                    }}
                  >
                    {store.categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="z-field">
                  <label>القسم الفرعي</label>
                  <select
                    className="z-select"
                    value={editingProduct.subcategory}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        subcategory: e.target.value,
                      })
                    }
                  >
                    {(selectedProdCatObj?.subcategories ?? []).map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="z-field">
                <label>وصف مختصر</label>
                <input
                  className="z-input"
                  value={editingProduct.subtitle}
                  onChange={(e) =>
                    updateProduct(editingProduct.id, { subtitle: e.target.value })
                  }
                />
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label>السعر (ر.س)</label>
                  <input
                    className="z-input"
                    type="number"
                    min={0}
                    value={editingProduct.price}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        price: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="z-field">
                  <label>السعر قبل الخصم</label>
                  <input
                    className="z-input"
                    type="number"
                    min={0}
                    value={editingProduct.oldPrice ?? ""}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        oldPrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label>سعر الجملة (ر.س)</label>
                  <input
                    className="z-input"
                    type="number"
                    min={0}
                    value={editingProduct.wholesalePrice ?? ""}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        wholesalePrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
                <div className="z-field">
                  <label>الحد الأدنى للجملة</label>
                  <input
                    className="z-input"
                    type="number"
                    min={1}
                    value={editingProduct.wholesaleMinQty ?? ""}
                    onChange={(e) =>
                      updateProduct(editingProduct.id, {
                        wholesaleMinQty: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div className="z-field">
                <label>التصنيف في الرئيسية</label>
                <div className="z-chip-row">
                  {(
                    [
                      ["best", "الأكثر مبيعاً"],
                      ["offer", "عروض وخصومات"],
                      ["latest", "وصل حديثاً"],
                      ["featured", "مقترحات لك"],
                    ] as Array<[Product["tags"][number], string]>
                  ).map(([tag, label]) => (
                    <button
                      key={tag}
                      type="button"
                      className={`z-chip corner corner-sm ${
                        editingProduct.tags.includes(tag) ? "active" : ""
                      }`}
                      onClick={() => toggleProductTag(editingProduct, tag)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="z-field">
                <label>اختر صورة من المكتبة</label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "0.45rem",
                  }}
                >
                  {MEDIA_LIBRARY.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        updateProduct(editingProduct.id, { image: m.url })
                      }
                      style={{
                        border:
                          editingProduct.image === m.url
                            ? "3px solid var(--z-honey)"
                            : "1px solid var(--z-border)",
                        padding: 0,
                        background: "none",
                        overflow: "hidden",
                      }}
                      title={m.label}
                    >
                      <img
                        src={m.url}
                        alt={m.label}
                        style={{ width: "100%", height: "48px", objectFit: "cover" }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="z-field">
                <label>الوصف الكامل</label>
                <textarea
                  className="z-textarea"
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    updateProduct(editingProduct.id, {
                      description: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          )}

          {tab === "catalogs" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "0.84rem", color: "var(--z-muted)" }}>
                  إدارة روابط الكتالوجات (Google Drive / PDF)
                </span>
                <button
                  type="button"
                  className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
                  onClick={addCatalog}
                >
                  <Plus size={15} />
                  كتالوج جديد
                </button>
              </div>
              {store.catalogs.map((cat) => (
                <div
                  key={cat.id}
                  style={{
                    background: "var(--z-surface)",
                    border: "1px solid var(--z-border)",
                    padding: "0.95rem",
                    marginBottom: "0.9rem",
                  }}
                  className="corner corner-sm"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.6rem",
                    }}
                  >
                    <strong style={{ fontSize: "0.88rem", color: "var(--z-burgundy)" }}>
                      {cat.title}
                    </strong>
                    <button
                      type="button"
                      onClick={() => deleteCatalog(cat.id)}
                      style={{
                        border: 0,
                        background: "transparent",
                        color: "#9e2537",
                      }}
                      aria-label="حذف الكتالوج"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="z-field">
                    <label>عنوان الكتالوج</label>
                    <input
                      className="z-input"
                      value={cat.title}
                      onChange={(e) =>
                        updateCatalog(cat.id, { title: e.target.value })
                      }
                    />
                  </div>
                  <div className="z-field">
                    <label>رابط الملف (Google Drive أو PDF)</label>
                    <input
                      className="z-input"
                      dir="ltr"
                      value={cat.driveUrl}
                      onChange={(e) =>
                        updateCatalog(cat.id, { driveUrl: e.target.value })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "banners" && (
            <div>
              {store.banners.map((b, idx) => (
                <div
                  key={b.id}
                  style={{
                    background: "var(--z-surface)",
                    border: "1px solid var(--z-border)",
                    padding: "1rem",
                    marginBottom: "1rem",
                  }}
                  className="corner corner-sm"
                >
                  <strong
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      color: "var(--z-burgundy)",
                    }}
                  >
                    الشريحة #{idx + 1}
                  </strong>
                  <div className="z-field">
                    <label>الوسم العلوي</label>
                    <input
                      className="z-input"
                      value={b.badge}
                      onChange={(e) =>
                        updateBanner(b.id, { badge: e.target.value })
                      }
                    />
                  </div>
                  <div className="z-field">
                    <label>العنوان الرئيسي</label>
                    <input
                      className="z-input"
                      value={b.title}
                      onChange={(e) =>
                        updateBanner(b.id, { title: e.target.value })
                      }
                    />
                  </div>
                  <div className="z-field">
                    <label>النص الفرعي</label>
                    <textarea
                      className="z-textarea"
                      rows={2}
                      value={b.subtitle}
                      onChange={(e) =>
                        updateBanner(b.id, { subtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="z-field">
                    <label>نص الزر</label>
                    <input
                      className="z-input"
                      value={b.buttonText}
                      onChange={(e) =>
                        updateBanner(b.id, { buttonText: e.target.value })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "brand" && (
            <div>
              <div className="z-field">
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    marginBottom: "0.3rem",
                  }}
                >
                  <Type size={16} color="var(--z-burgundy)" />
                  خط الموقع (تغيير فوري)
                </label>
                <div style={{ display: "grid", gap: "0.5rem" }}>
                  {(Object.keys(FONT_PRESETS) as FontPresetId[]).map((key) => {
                    const fp = FONT_PRESETS[key];
                    const active = store.settings.fontPreset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          onUpdate({
                            ...store,
                            settings: { ...store.settings, fontPreset: key },
                          });
                          onToast(`تم تطبيق خط ${fp.label}`);
                        }}
                        style={{
                          textAlign: "start",
                          padding: "0.7rem 0.9rem",
                          border: active
                            ? "2px solid var(--z-burgundy)"
                            : "1px solid var(--z-border)",
                          background: active
                            ? "rgba(118, 29, 51, 0.08)"
                            : "var(--z-surface)",
                          borderRadius: "6px",
                          fontFamily: fp.body,
                        }}
                      >
                        <div style={{ fontWeight: 800, fontSize: "0.95rem" }}>
                          {fp.label}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--z-muted)" }}>
                          {fp.note}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="z-field" style={{ marginTop: "1.1rem" }}>
                <label>اسم المتجر</label>
                <input
                  className="z-input"
                  value={store.settings.name}
                  onChange={(e) =>
                    onUpdate({
                      ...store,
                      settings: { ...store.settings, name: e.target.value },
                    })
                  }
                />
              </div>

              <div className="z-form-row">
                <div className="z-field">
                  <label>رقم الهاتف للعرض</label>
                  <input
                    className="z-input"
                    dir="ltr"
                    value={store.settings.phone}
                    onChange={(e) =>
                      onUpdate({
                        ...store,
                        settings: { ...store.settings, phone: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="z-field">
                  <label>رقم واتساب</label>
                  <input
                    className="z-input"
                    dir="ltr"
                    value={store.settings.whatsapp}
                    onChange={(e) =>
                      onUpdate({
                        ...store,
                        settings: { ...store.settings, whatsapp: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  margin: "1.25rem 0 0.75rem",
                }}
              >
                <strong
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                >
                  <Palette size={16} color="var(--z-burgundy)" />
                  ألوان الهوية البصرية
                </strong>
                <button
                  type="button"
                  className="z-btn z-btn-outline z-btn-sm"
                  onClick={() => {
                    onUpdate({
                      ...store,
                      settings: {
                        ...store.settings,
                        colors: { ...OFFICIAL_ZAWAYA_COLORS },
                      },
                    });
                    onToast("تم استعادة ألوان هوية زوايا الرسمية");
                  }}
                >
                  استعادة الرسمي
                </button>
              </div>
              {COLOR_LABELS.map((c) => (
                <div key={c.key} className="z-color-item corner corner-sm">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.88rem" }}>
                      {c.label}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--z-muted)" }}>
                      {c.note} ·{" "}
                      <span dir="ltr" style={{ fontFamily: "monospace" }}>
                        {store.settings.colors[c.key]}
                      </span>
                    </div>
                  </div>
                  <input
                    type="color"
                    className="z-color-input"
                    value={store.settings.colors[c.key]}
                    aria-label={c.label}
                    onChange={(e) =>
                      onUpdate({
                        ...store,
                        settings: {
                          ...store.settings,
                          colors: {
                            ...store.settings.colors,
                            [c.key]: e.target.value.toUpperCase(),
                          },
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {tab === "data" && (
            <div>
              <p style={{ fontSize: "0.9rem", color: "var(--z-muted)" }}>
                يمكنك مزامنة هيكل الأقسام الرئيسية والفرعية الجديد أو تصدير بيانات
                المتجر كملف JSON أو استيراد نسخة محفوظة.
              </p>
              <button
                type="button"
                className="z-btn z-btn-burgundy corner corner-sm"
                style={{ width: "100%", marginBottom: "1rem" }}
                onClick={handleExport}
              >
                <Download size={17} />
                تصدير بيانات المتجر (JSON)
              </button>

              <div className="z-field">
                <label>استيراد / مزامنة إعدادات JSON</label>
                <textarea
                  className="z-textarea"
                  rows={5}
                  dir="ltr"
                  placeholder='{"settings": ..., "categories": [...], "products": [...]}'
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="z-btn z-btn-outline"
                style={{ width: "100%", marginBottom: "1.5rem" }}
                onClick={handleImport}
              >
                <Upload size={16} />
                استيراد ومزامنة البيانات
              </button>

              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--z-border)",
                  margin: "1rem 0",
                }}
              />

              <button
                type="button"
                className="z-btn z-btn-deep corner corner-sm"
                style={{ width: "100%" }}
                onClick={() => {
                  onReset();
                  onToast("تم تحديث المتجر لأحدث هيكل أقسام وكتالوجات");
                }}
              >
                <RotateCcw size={16} />
                مزامنة / إعادة ضبط للهيكل المحدّث
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
