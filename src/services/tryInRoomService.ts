import type { Product } from "../types";

export const TRY_IN_ROOM_DAILY_LIMIT = 5;
const QUOTA_STORAGE_KEY = "zawaya_try_in_room_quota_v1";

/**
 * Optional backend endpoint for real server-side AI image editing.
 * API keys MUST live only on that server (never in browser code).
 */
export const TRY_IN_ROOM_API_URL: string =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_TRY_IN_ROOM_API_URL?.trim() ?? "";

export interface QuotaState {
  date: string;
  used: number;
  limit: number;
  remaining: number;
}

export interface PlacementState {
  xPct: number; // 0..100 (center X percentage on room image)
  yPct: number; // 0..100 (bottom-center Y percentage on room image)
  scale: number; // 0.2..1.35 relative to room width
  perspective: number; // -20..20 deg rotateY feel
  brightness: number; // 0.65..1.35
  warmth: number; // -20..35 sepia/warmth shift
  shadowStrength: number; // 0..1
  blendMultiply: boolean; // helps white-bg catalog photos blend naturally onto floors/rooms
}

export const DEFAULT_PLACEMENT: PlacementState = {
  xPct: 50,
  yPct: 78,
  scale: 0.48,
  perspective: 0,
  brightness: 1,
  warmth: 0,
  shadowStrength: 0.55,
  blendMultiply: true,
};

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTryInRoomQuota(): QuotaState {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) {
      return {
        date: today,
        used: 0,
        limit: TRY_IN_ROOM_DAILY_LIMIT,
        remaining: TRY_IN_ROOM_DAILY_LIMIT,
      };
    }
    const parsed = JSON.parse(raw) as { date?: string; used?: number };
    const used = parsed.date === today && typeof parsed.used === "number" ? parsed.used : 0;
    return {
      date: today,
      used,
      limit: TRY_IN_ROOM_DAILY_LIMIT,
      remaining: Math.max(0, TRY_IN_ROOM_DAILY_LIMIT - used),
    };
  } catch {
    return {
      date: today,
      used: 0,
      limit: TRY_IN_ROOM_DAILY_LIMIT,
      remaining: TRY_IN_ROOM_DAILY_LIMIT,
    };
  }
}

export function consumeTryInRoomQuota(): QuotaState {
  const current = getTryInRoomQuota();
  const nextUsed = current.used + 1;
  try {
    localStorage.setItem(
      QUOTA_STORAGE_KEY,
      JSON.stringify({ date: current.date, used: nextUsed })
    );
  } catch {
    // ignore storage failures (private mode)
  }
  return {
    date: current.date,
    used: nextUsed,
    limit: current.limit,
    remaining: Math.max(0, current.limit - nextUsed),
  };
}

export function isServerAiConfigured(): boolean {
  return TRY_IN_ROOM_API_URL.length > 0;
}

export function buildArabicPlacementPrompt(product: Product): string {
  const parts = [
    `ضع قطعة الأثاث المرفقة (${product.title}${product.model ? ` — موديل ${product.model}` : ""}) تلقائياً على الأرض داخل صورة الغرفة المرفقة.`,
    product.dimensions && !product.dimensions.includes("تواصل")
      ? `التزم بمقاسات القطعة الواقعية: ${product.dimensions}.`
      : `اختر حجماً واقعياً متناسباً مع أبعاد الغرفة وبقية الأثاث.`,
    `الشروط: حافظ على شكل المنتج ولونه وخامته الأصلية تماماً دون أي تغيير، وحافظ على بقية الغرفة (الجدران والأرضية والإضاءة والأثاث الآخر) كما هي تماماً.`,
    `أضف منظوراً هندسياً طبيعياً وظلال تلامس واقعية على الأرض تتطابق مع اتجاه إضاءة الغرفة.`,
  ];
  return parts.join(" ");
}

export function buildArabicEditPrompt(product: Product, userPrompt: string): string {
  const trimmed = userPrompt.trim();
  return [
    buildArabicPlacementPrompt(product),
    trimmed ? `تعديل إضافي مطلوب: ${trimmed}.` : "",
    `نفّذ التعديل فقط مع الحفاظ على واقعية الإضاءة والظلال وشكل المنتج الأساسي.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Lightweight local prompt helper for instant zero-key visual tweaks when
 * no backend AI endpoint is connected yet.
 */
export function applyLocalPromptAdjustment(
  current: PlacementState,
  prompt: string
): { next: PlacementState; summary: string } {
  const p = prompt
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .toLowerCase();
  const next: PlacementState = { ...current };
  const changes: string[] = [];

  if (/(اكبر|أكبر|كبر|تكبير|كبير)/.test(p)) {
    next.scale = Math.min(1.25, +(next.scale + 0.14).toFixed(2));
    changes.push("تكبير حجم القطعة");
  }
  if (/(اصغر|أصغر|صغر|تصغير|صغير)/.test(p)) {
    next.scale = Math.max(0.22, +(next.scale - 0.12).toFixed(2));
    changes.push("تصغير حجم القطعة");
  }
  if (/(يمين|اليمين)/.test(p)) {
    next.xPct = Math.min(88, next.xPct + 12);
    changes.push("تحريكها لليمين");
  }
  if (/(يسار|اليسار|شمال)/.test(p)) {
    next.xPct = Math.max(12, next.xPct - 12);
    changes.push("تحريكها لليسار");
  }
  if (/(فوق|أعلى|اعلى|للأمام|ابعد|أبعد)/.test(p)) {
    next.yPct = Math.max(42, next.yPct - 8);
    changes.push("رفعها للأعلى");
  }
  if (/(تحت|أسفل|اسفل|أقرب|اقرب|الأرض|الارض)/.test(p)) {
    next.yPct = Math.min(96, next.yPct + 8);
    changes.push("إنزالها باتجاه الأرض");
  }
  if (/(أفتح|افتح|إضاءة|اضاءة|نور|مضيء|سطوع)/.test(p)) {
    next.brightness = Math.min(1.3, +(next.brightness + 0.12).toFixed(2));
    changes.push("زيادة الإضاءة");
  }
  if (/(أغمق|اغمق|خافت|معتم|هادئ|(^|\s)(ال)?ليل(ي|ة|\s|$))/.test(p)) {
    next.brightness = Math.max(0.68, +(next.brightness - 0.12).toFixed(2));
    changes.push("تخفيض الإضاءة");
  }
  if (/(دافئ|دافئة|أصفر|اصفر|شموع|مساء|مسائي|مسائية|مغيب)/.test(p)) {
    next.warmth = Math.min(35, next.warmth + 15);
    changes.push("إضافة إضاءة دافئة");
  }
  if (/(بارد|نهار|صباح)/.test(p)) {
    next.warmth = Math.max(-15, next.warmth - 15);
    changes.push("تعديل الإضاءة لنغمة طبيعية باردة");
  }
  if (/(^|\s)(ال)?ظل/.test(p)) {
    next.shadowStrength = Math.min(1, +(next.shadowStrength + 0.2).toFixed(2));
    changes.push("تقوية ظل التلامس على الأرض");
  }
  if (/(خلفية|شفاف|دمج)/.test(p)) {
    next.blendMultiply = !next.blendMultiply;
    changes.push(next.blendMultiply ? "تفعيل دمج الخلفية البيضاء" : "إظهار الصورة بألوانها الأصلية");
  }

  return {
    next,
    summary:
      changes.length > 0
        ? `تم تطبيق التعديل المحلي فوراً (${changes.join("، ")}).`
        : `لإضافة عناصر جديدة بالذكاء الاصطناعي مثل «${prompt.trim()}»، استخدم زر فتح Gemini أو ChatGPT بالأسفل مع الوصف الجاهز.`,
  };
}

export interface ServerAiResponse {
  imageDataUrl: string;
}

/**
 * Calls the optional server-side AI image-editing endpoint (no API key in browser).
 */
export async function requestServerAiPlacement(payload: {
  mode: "place" | "edit";
  roomImageDataUrl: string;
  productImageUrl: string;
  productTitle: string;
  productModel?: string;
  dimensions?: string;
  prompt: string;
}): Promise<ServerAiResponse> {
  if (!TRY_IN_ROOM_API_URL) {
    throw new Error("NO_SERVER_CONFIGURED");
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 55000);

  try {
    const res = await fetch(TRY_IN_ROOM_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(errText || `HTTP_${res.status}`);
    }
    const data = (await res.json()) as Partial<ServerAiResponse>;
    if (!data.imageDataUrl) {
      throw new Error("EMPTY_AI_RESPONSE");
    }
    return { imageDataUrl: data.imageDataUrl };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Loads an image safely, attempting CORS first for clean canvas export.
 */
function loadImage(src: string, crossOrigin?: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("IMAGE_LOAD_FAILED"));
    img.src = src;
  });
}

/**
 * Downscales an uploaded/captured customer photo in-memory to max 1440px JPEG
 * for fast rendering & low memory (never persisted or uploaded without consent).
 */
export async function compressRoomImage(fileOrDataUrl: File | string): Promise<string> {
  const src =
    typeof fileOrDataUrl === "string"
      ? fileOrDataUrl
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("FILE_READ_ERROR"));
          reader.readAsDataURL(fileOrDataUrl);
        });

  const img = await loadImage(src);
  const maxSide = 1440;
  let { width, height } = img;
  if (width > maxSide || height > maxSide) {
    if (width >= height) {
      height = Math.round((height * maxSide) / width);
      width = maxSide;
    } else {
      width = Math.round((width * maxSide) / height);
      height = maxSide;
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.9);
}

/**
 * Renders a downloadable composite image when CORS allows reading the product photo.
 * Returns null if the external product CDN blocks canvas readback.
 */
export async function exportCompositePng(
  roomDataUrl: string,
  productImageUrl: string,
  placement: PlacementState
): Promise<string | null> {
  try {
    const roomImg = await loadImage(roomDataUrl);
    const prodImg = await loadImage(productImageUrl, "anonymous");

    const canvas = document.createElement("canvas");
    canvas.width = roomImg.naturalWidth || 1080;
    canvas.height = roomImg.naturalHeight || 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(roomImg, 0, 0, canvas.width, canvas.height);

    const drawW = canvas.width * placement.scale;
    const aspect =
      prodImg.naturalWidth > 0 ? prodImg.naturalHeight / prodImg.naturalWidth : 1;
    const drawH = drawW * aspect;
    const centerX = (placement.xPct / 100) * canvas.width;
    const bottomY = (placement.yPct / 100) * canvas.height;
    const topY = bottomY - drawH;

    // Realistic soft contact floor shadow
    if (placement.shadowStrength > 0) {
      ctx.save();
      const shadowW = drawW * 0.86;
      const shadowH = Math.max(12, drawH * 0.14);
      const grad = ctx.createRadialGradient(
        centerX,
        bottomY - shadowH * 0.1,
        shadowW * 0.08,
        centerX,
        bottomY - shadowH * 0.1,
        shadowW * 0.55
      );
      grad.addColorStop(0, `rgba(20, 12, 10, ${0.48 * placement.shadowStrength})`);
      grad.addColorStop(1, "rgba(20, 12, 10, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(centerX, bottomY - shadowH * 0.1, shadowW * 0.55, shadowH * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw product with lighting & optional multiply blend for white backgrounds
    ctx.save();
    ctx.translate(centerX, bottomY);
    if (placement.perspective !== 0) {
      const skew = placement.perspective * 0.008;
      ctx.transform(1, skew * 0.18, skew * 0.25, 1, 0, 0);
    }
    const warmthFilter =
      placement.warmth > 0
        ? ` sepia(${(placement.warmth / 100).toFixed(2)})`
        : placement.warmth < 0
        ? ` hue-rotate(${placement.warmth * 0.5}deg)`
        : "";
    ctx.filter = `brightness(${placement.brightness})${warmthFilter}`;
    if (placement.blendMultiply) {
      ctx.globalCompositeOperation = "multiply";
    }
    ctx.drawImage(prodImg, -drawW / 2, topY - bottomY, drawW, drawH);
    ctx.restore();

    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export function triggerDownload(dataUrl: string, filename: string): void {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
