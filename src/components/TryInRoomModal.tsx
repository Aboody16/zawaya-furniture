import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flashlight,
  FlashlightOff,
  Image as ImageIcon,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { Product } from "../types";
import {
  DEFAULT_PLACEMENT,
  applyLocalPromptAdjustment,
  buildArabicEditPrompt,
  buildArabicPlacementPrompt,
  compressRoomImage,
  consumeTryInRoomQuota,
  exportCompositePng,
  getTryInRoomQuota,
  isServerAiConfigured,
  requestServerAiPlacement,
  triggerDownload,
  type PlacementState,
  type QuotaState,
} from "../services/tryInRoomService";

type Stage = "camera" | "loading" | "result" | "error";

interface TryInRoomModalProps {
  product: Product;
  selectedColor: string;
  onAddToCart: (product: Product, color: string, qty: number) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const PROMPT_SUGGESTIONS = [
  "أضف أطباقاً على الطاولة",
  "إضاءة دافئة مسائية",
  "كبّر حجم القطعة قليلاً",
  "قرّبها للأرض مع ظل أقوى",
];

export const TryInRoomModal: React.FC<TryInRoomModalProps> = ({
  product,
  selectedColor,
  onAddToCart,
  onClose,
  onToast,
}) => {
  const [stage, setStage] = useState<Stage>("camera");
  const [quota, setQuota] = useState<QuotaState>(() => getTryInRoomQuota());
  const [privacyAccepted, setPrivacyAccepted] = useState(true);

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);

  // Image / generation state (in-memory only — NEVER saved)
  const [roomImage, setRoomImage] = useState<string | null>(null);
  const [serverResultUrl, setServerResultUrl] = useState<string | null>(null);
  const [placement, setPlacement] = useState<PlacementState>(DEFAULT_PLACEMENT);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loadingMsg, setLoadingMsg] = useState("الرجاء الانتظار");

  // Result interaction state
  const [comparing, setComparing] = useState(false);
  const [compareSplit, setCompareSplit] = useState(50);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editPrompt, setEditPrompt] = useState("");
  const [lastPromptNote, setLastPromptNote] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Drag-to-move refs
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const serverMode = isServerAiConfigured();

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        "الكاميرا غير متاحة في هذا المتصفح. يمكنك اختيار صورة غرفتك من المعرض مباشرة."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 1920 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      const track = stream.getVideoTracks()[0];
      const caps = track?.getCapabilities?.() as { torch?: boolean } | undefined;
      setTorchSupported(Boolean(caps && caps.torch));
      setCameraReady(true);
    } catch {
      setCameraError(
        "تعذّر الوصول إلى الكاميرا (تحقق من الصلاحية). يمكنك إعادة المحاولة أو اختيار صورة من المعرض."
      );
    }
  };

  // Mount: lock scroll, bind Escape, start camera
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editOpen) setEditOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    void startCamera();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) {
      onToast("الفلاش غير مدعوم في هذا الجهاز أو المتصفح");
      return;
    }
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      onToast("تعذّر تشغيل الفلاش على هذا الجهاز");
    }
  };

  const runPlacement = async (compressedRoom: string) => {
    const currentQuota = getTryInRoomQuota();
    setQuota(currentQuota);
    if (currentQuota.remaining <= 0) {
      setErrorMsg(
        `وصلت للحد اليومي (${currentQuota.limit} محاولات اليوم). جرّب مجدداً غداً أو أرسل صورة غرفتك عبر واتساب لمساعدتك.`
      );
      setStage("error");
      return;
    }

    setRoomImage(compressedRoom);
    setServerResultUrl(null);
    setPlacement(DEFAULT_PLACEMENT);
    setLastPromptNote(null);
    setComparing(false);
    setLoadingMsg("الرجاء الانتظار");
    setStage("loading");

    try {
      if (serverMode) {
        const aiRes = await requestServerAiPlacement({
          mode: "place",
          roomImageDataUrl: compressedRoom,
          productImageUrl: product.image,
          productTitle: product.title,
          productModel: product.model,
          dimensions: product.dimensions,
          prompt: buildArabicPlacementPrompt(product),
        });
        setServerResultUrl(aiRes.imageDataUrl);
      } else {
        // Brief realistic delay for the waiting screen before local interactive preview
        await new Promise((resolve) => window.setTimeout(resolve, 950));
      }
      setQuota(consumeTryInRoomQuota());
      setStage("result");
    } catch {
      setErrorMsg(
        "حدث خطأ أثناء تجهيز المعاينة. يرجى التأكد من الاتصال والمحاولة مرة أخرى."
      );
      setStage("error");
    }
  };

  const handleCapture = async () => {
    if (!privacyAccepted) {
      onToast("يرجى الموافقة على معالجة الصورة مؤقتاً داخل جهازك أولاً");
      return;
    }
    if (!cameraReady || !videoRef.current) {
      fileInputRef.current?.click();
      return;
    }
    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1080;
      canvas.height = video.videoHeight || 1440;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("NO_CTX");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const rawDataUrl = canvas.toDataURL("image/jpeg", 0.92);
      stopCamera();
      const compressed = await compressRoomImage(rawDataUrl);
      await runPlacement(compressed);
    } catch {
      setErrorMsg("تعذّر التقاط الصورة من الكاميرا. جرّب اختيار صورة من المعرض.");
      setStage("error");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!privacyAccepted) {
      onToast("يرجى الموافقة على معالجة الصورة مؤقتاً أولاً");
      return;
    }
    if (!file.type.startsWith("image/")) {
      onToast("يرجى اختيار ملف صورة صالح");
      return;
    }
    try {
      stopCamera();
      const compressed = await compressRoomImage(file);
      await runPlacement(compressed);
    } catch {
      setErrorMsg("تعذّر قراءة الصورة المختارة. جرّب صورة أخرى.");
      setStage("error");
    }
  };

  const handleDownload = async () => {
    if (!roomImage || downloading) return;
    setDownloading(true);
    try {
      if (serverResultUrl) {
        triggerDownload(serverResultUrl, `zawaya-room-${product.id}.jpg`);
        onToast("تم تنزيل صورة المعاينة");
        return;
      }
      const composite = await exportCompositePng(
        roomImage,
        product.image,
        placement
      );
      if (composite) {
        triggerDownload(composite, `zawaya-room-${product.id}.png`);
        onToast("تم تنزيل صورة الغرفة مع المنتج");
      } else {
        triggerDownload(roomImage, `zawaya-room-original-${product.id}.jpg`);
        onToast(
          "تم تنزيل صورة غرفتك — تعذّر دمج صورة المنتج تلقائياً بسبب قيود المصدر، يمكنك أخذ لقطة شاشة للمعاينة"
        );
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleApplyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = editPrompt.trim();
    if (!text) {
      onToast("اكتب وصف التعديل أولاً (مثال: أضف أطباقاً على الطاولة)");
      return;
    }
    if (!roomImage) return;

    const currentQuota = getTryInRoomQuota();
    setQuota(currentQuota);
    if (serverMode && currentQuota.remaining <= 0) {
      onToast(`وصلت للحد اليومي (${currentQuota.limit} محاولات اليوم)`);
      return;
    }

    setEditOpen(false);
    setLoadingMsg("الرجاء الانتظار");
    setStage("loading");

    try {
      if (serverMode) {
        const baseImage = serverResultUrl || roomImage;
        const aiRes = await requestServerAiPlacement({
          mode: "edit",
          roomImageDataUrl: baseImage,
          productImageUrl: product.image,
          productTitle: product.title,
          productModel: product.model,
          dimensions: product.dimensions,
          prompt: buildArabicEditPrompt(product, text),
        });
        setServerResultUrl(aiRes.imageDataUrl);
        setQuota(consumeTryInRoomQuota());
        setLastPromptNote(`تم تطبيق التعديل: «${text}»`);
        setEditPrompt("");
        setStage("result");
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 650));
        const { next, summary } = applyLocalPromptAdjustment(placement, text);
        setPlacement(next);
        setLastPromptNote(summary);
        setStage("result");
      }
    } catch {
      setErrorMsg("تعذّر تنفيذ التعديل الآن. يرجى المحاولة مجدداً.");
      setStage("error");
    }
  };

  const fullHandoffPrompt = buildArabicEditPrompt(
    product,
    editPrompt || "ضعه بظل ومنظور واقعي على الأرض"
  );

  const handleCopyPromptAndOpen = async (target: "gemini" | "chatgpt" | "roomsgpt") => {
    try {
      await navigator.clipboard.writeText(fullHandoffPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2500);
      onToast("تم نسخ الوصف الجاهز — الصقه وأرفق صورة الغرفة والمنتج");
    } catch {
      onToast("يمكنك نسخ الوصف يدوياً من المربع");
    }
    const url =
      target === "gemini"
        ? "https://gemini.google.com/app"
        : target === "chatgpt"
        ? "https://chatgpt.com/"
        : "https://www.roomsgpt.io/";
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Drag handlers for moving the furniture directly inside the result frame
  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!stageBoxRef.current) return;
    const rect = stageBoxRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(30, Math.min(98, ((clientY - rect.top) / rect.height) * 100));
    setPlacement((prev) => ({ ...prev, xPct, yPct }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (serverResultUrl || comparing) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleRetake = () => {
    setRoomImage(null);
    setServerResultUrl(null);
    setComparing(false);
    setControlsOpen(false);
    setEditOpen(false);
    setLastPromptNote(null);
    setStage("camera");
    void startCamera();
  };

  const productFilterStyle = (() => {
    const parts = [`brightness(${placement.brightness})`];
    if (placement.warmth > 0) parts.push(`sepia(${(placement.warmth / 100).toFixed(2)})`);
    else if (placement.warmth < 0) parts.push(`hue-rotate(${placement.warmth * 0.5}deg)`);
    return parts.join(" ");
  })();

  return (
    <div
      className="z-tir-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="جرّب المنتج في منزلك"
      dir="rtl"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="z-tir-hidden-input"
        onChange={handleFileChange}
      />

      {/* Top Bar */}
      <div className="z-tir-topbar">
        <button
          type="button"
          className="z-tir-icon-btn"
          onClick={onClose}
          aria-label="إغلاق"
        >
          <X size={22} />
        </button>

        <div className="z-tir-title-pill">
          <Sparkles size={14} />
          <span>جرّبها في منزلك</span>
        </div>

        <span className="z-tir-quota-pill">
          متبقي {quota.remaining}/{quota.limit} اليوم
        </span>
      </div>

      {/* 1) CAMERA / GALLERY SCREEN */}
      {stage === "camera" && (
        <div className="z-tir-camera-screen">
          <div className="z-tir-viewfinder">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`z-tir-video ${cameraReady ? "visible" : ""}`}
            />

            {!cameraReady && (
              <div className="z-tir-camera-fallback">
                <div className="z-tir-fallback-card">
                  <Sparkles size={28} color="#EF9C1F" />
                  <h3>صوّر غرفتك أو اختر صورة من المعرض</h3>
                  <p>
                    {cameraError ||
                      "وجّه الكاميرا نحو المساحة المطلوبة على الأرض لنضع المنتج بحجم ومنظور مناسبين."}
                  </p>
                  <div className="z-tir-fallback-actions">
                    <button
                      type="button"
                      className="z-btn z-btn-honey z-btn-sm corner corner-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImageIcon size={17} />
                      اختيار صورة من المعرض
                    </button>
                    <button
                      type="button"
                      className="z-btn z-btn-ghost z-btn-sm"
                      onClick={() => void startCamera()}
                    >
                      <RotateCcw size={15} />
                      إعادة محاولة الكاميرا
                    </button>
                  </div>
                </div>
              </div>
            )}

            {cameraReady && (
              <div className="z-tir-floor-guide" aria-hidden="true">
                <span>ضع المساحة الفارغة من الأرض داخل الإطار</span>
              </div>
            )}

            {/* Selected product mini badge */}
            <div className="z-tir-prod-chip">
              <img src={product.image} alt="" />
              <div>
                <strong>{product.title}</strong>
                <span>{product.dimensions}</span>
              </div>
            </div>
          </div>

          <label className="z-tir-privacy">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
            />
            <ShieldCheck size={15} />
            <span>
              لا يتم حفظ صورك أبداً — تُعالج مؤقتاً للمعاينة فقط وتُحذف عند الإغلاق.
            </span>
          </label>

          {/* Exact bottom camera controls: Flash | Big Shutter | Gallery */}
          <div className="z-tir-camera-controls">
            <button
              type="button"
              className={`z-tir-side-btn ${torchOn ? "active" : ""}`}
              onClick={() => void toggleTorch()}
              aria-label="الفلاش"
              title="الفلاش"
            >
              {torchOn ? <Flashlight size={22} /> : <FlashlightOff size={22} />}
              <span>الفلاش</span>
            </button>

            <button
              type="button"
              className="z-tir-shutter"
              onClick={() => void handleCapture()}
              aria-label="التقاط الصورة"
              title="التقاط الصورة"
            >
              <span className="z-tir-shutter-inner" />
            </button>

            <button
              type="button"
              className="z-tir-side-btn"
              onClick={() => fileInputRef.current?.click()}
              aria-label="اختيار صورة من المعرض"
              title="المعرض"
            >
              <ImageIcon size={22} />
              <span>المعرض</span>
            </button>
          </div>
        </div>
      )}

      {/* 2) WAITING SCREEN (Dimmed photo + orange spinner + الرجاء الانتظار) */}
      {stage === "loading" && (
        <div className="z-tir-loading-screen">
          {roomImage && (
            <img
              src={serverResultUrl || roomImage}
              alt=""
              className="z-tir-loading-bg"
            />
          )}
          <div className="z-tir-loading-scrim" />
          <div className="z-tir-loading-center">
            <div className="z-tir-spinner" aria-hidden="true" />
            <p className="z-tir-loading-text">{loadingMsg}</p>
            <span className="z-tir-loading-sub">
              {serverMode
                ? "يتم دمج المنتج على الأرض بظل ومنظور واقعي عبر الذكاء الاصطناعي..."
                : "يتم تحضير المعاينة الفورية ومواءمة الظل مع غرفتك..."}
            </span>
          </div>
        </div>
      )}

      {/* ERROR SCREEN */}
      {stage === "error" && (
        <div className="z-tir-error-screen">
          <div className="z-tir-fallback-card">
            <h3>عذراً، لم تكتمل المحاولة</h3>
            <p>{errorMsg}</p>
            <div className="z-tir-fallback-actions">
              <button
                type="button"
                className="z-btn z-btn-honey z-btn-sm corner corner-sm"
                onClick={handleRetake}
              >
                <RotateCcw size={16} />
                إعادة المحاولة
              </button>
              <button
                type="button"
                className="z-btn z-btn-ghost z-btn-sm"
                onClick={onClose}
              >
                العودة لصفحة المنتج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3) RESULT SCREEN */}
      {stage === "result" && roomImage && (
        <div className="z-tir-result-scroll">
          <div className="z-tir-result-wrap">
            {/* Result Canvas / Stage */}
            <div
              ref={stageBoxRef}
              className={`z-tir-result-stage ${!serverResultUrl && !comparing ? "draggable" : ""}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {/* Original Room Image */}
              <img
                src={roomImage}
                alt="صورة الغرفة الأصلية"
                className="z-tir-room-img"
                draggable={false}
              />

              {/* Result Layer (clipped when comparing with split slider) */}
              <div
                className="z-tir-after-layer"
                style={
                  comparing
                    ? { clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }
                    : undefined
                }
              >
                {serverResultUrl ? (
                  <img
                    src={serverResultUrl}
                    alt={`${product.title} في منزلك`}
                    className="z-tir-room-img"
                    draggable={false}
                  />
                ) : (
                  <>
                    {/* Soft floor contact shadow */}
                    {placement.shadowStrength > 0 && (
                      <div
                        className="z-tir-floor-shadow"
                        style={{
                          left: `${placement.xPct}%`,
                          top: `${placement.yPct}%`,
                          width: `${placement.scale * 88}%`,
                          opacity: placement.shadowStrength,
                        }}
                      />
                    )}
                    {/* Placed Product */}
                    <img
                      src={product.image}
                      alt={product.title}
                      className={`z-tir-placed-prod ${
                        placement.blendMultiply ? "blend-multiply" : ""
                      }`}
                      style={{
                        left: `${placement.xPct}%`,
                        top: `${placement.yPct}%`,
                        width: `${placement.scale * 100}%`,
                        transform: `translate(-50%, -94%) perspective(700px) rotateY(${placement.perspective}deg)`,
                        filter: productFilterStyle,
                      }}
                      draggable={false}
                    />
                  </>
                )}
              </div>

              {/* Split Compare Divider Line */}
              {comparing && (
                <>
                  <div
                    className="z-tir-compare-line"
                    style={{ right: `${compareSplit}%` }}
                  />
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={compareSplit}
                    onChange={(e) => setCompareSplit(Number(e.target.value))}
                    className="z-tir-compare-range"
                    aria-label="شريط المقارنة بين الصورة الأصلية والنتيجة"
                  />
                  <span className="z-tir-compare-label after">بعد</span>
                  <span className="z-tir-compare-label before">قبل</span>
                </>
              )}

              {/* Floating Action Icons ON Image: Cart, Download, Compare Arrow */}
              <div
                className="z-tir-float-actions"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="z-tir-float-btn primary"
                  onClick={() => onAddToCart(product, selectedColor, 1)}
                  aria-label="إضافة المنتج للسلة"
                  title="إضافة للسلة"
                >
                  <ShoppingBag size={18} />
                </button>
                <button
                  type="button"
                  className="z-tir-float-btn"
                  onClick={() => void handleDownload()}
                  disabled={downloading}
                  aria-label="تنزيل الصورة"
                  title="تنزيل"
                >
                  <Download size={18} />
                </button>
                <button
                  type="button"
                  className={`z-tir-float-btn ${comparing ? "active" : ""}`}
                  onClick={() => setComparing((v) => !v)}
                  aria-label="مقارنة مع الصورة الأصلية"
                  title="مقارنة قبل / بعد"
                >
                  <ArrowLeftRight size={18} />
                </button>
              </div>

              {/* Hint badge */}
              <div className="z-tir-drag-hint">
                {comparing
                  ? "اسحب الشريط للمقارنة مع الصورة الأصلية"
                  : serverResultUrl
                  ? "نتيجة ذكاء اصطناعي تقريبية"
                  : "اسحب القطعة لتحريكها على الأرض"}
              </div>
            </div>

            {/* Secondary action row directly below image: عدّل بالوصف + Quick sliders + Retake */}
            <div className="z-tir-below-actions">
              <button
                type="button"
                className="z-tir-edit-trigger"
                onClick={() => setEditOpen(true)}
              >
                <Sparkles size={17} />
                <span>عدّل بالوصف</span>
              </button>

              {!serverResultUrl && (
                <button
                  type="button"
                  className={`z-tir-tool-pill ${controlsOpen ? "active" : ""}`}
                  onClick={() => setControlsOpen((v) => !v)}
                >
                  <SlidersHorizontal size={15} />
                  <span>ضبط</span>
                </button>
              )}

              <button
                type="button"
                className="z-tir-tool-pill"
                onClick={handleRetake}
              >
                <RotateCcw size={15} />
                <span>صورة أخرى</span>
              </button>
            </div>

            {/* Local Interactive Fine-Tuning Sliders (Scale / Perspective / Shadow / Light) */}
            {controlsOpen && !serverResultUrl && (
              <div className="z-tir-sliders-card">
                <label className="z-tir-slider-row">
                  <span>الحجم ({Math.round(placement.scale * 100)}%)</span>
                  <input
                    type="range"
                    min={0.22}
                    max={1.15}
                    step={0.02}
                    value={placement.scale}
                    onChange={(e) =>
                      setPlacement((p) => ({ ...p, scale: Number(e.target.value) }))
                    }
                  />
                </label>
                <label className="z-tir-slider-row">
                  <span>المنظور ({placement.perspective}°)</span>
                  <input
                    type="range"
                    min={-20}
                    max={20}
                    step={1}
                    value={placement.perspective}
                    onChange={(e) =>
                      setPlacement((p) => ({
                        ...p,
                        perspective: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label className="z-tir-slider-row">
                  <span>الإضاءة</span>
                  <input
                    type="range"
                    min={0.65}
                    max={1.35}
                    step={0.05}
                    value={placement.brightness}
                    onChange={(e) =>
                      setPlacement((p) => ({
                        ...p,
                        brightness: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label className="z-tir-slider-row">
                  <span>قوة الظل</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={placement.shadowStrength}
                    onChange={(e) =>
                      setPlacement((p) => ({
                        ...p,
                        shadowStrength: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label className="z-tir-check-row">
                  <input
                    type="checkbox"
                    checked={placement.blendMultiply}
                    onChange={(e) =>
                      setPlacement((p) => ({
                        ...p,
                        blendMultiply: e.target.checked,
                      }))
                    }
                  />
                  <span>دمج الخلفية البيضاء تلقائياً مع الغرفة</span>
                </label>
              </div>
            )}

            {lastPromptNote && (
              <div className="z-tir-note-banner">{lastPromptNote}</div>
            )}

            {/* Product Card Under Result Image */}
            <div className="z-tir-product-card">
              <img src={product.image} alt={product.title} />
              <div className="z-tir-product-info">
                <strong>{product.title}</strong>
                <span className="z-tir-product-dims">
                  المقاسات: {product.dimensions}
                </span>
                <span className="z-tir-product-price">
                  {product.price.toLocaleString("en-US")} ر.س
                </span>
              </div>
              <button
                type="button"
                className="z-btn z-btn-burgundy z-btn-sm corner corner-sm"
                onClick={() => onAddToCart(product, selectedColor, 1)}
              >
                <ShoppingBag size={16} />
                أضف للسلة
              </button>
            </div>

            {/* Required Approximation Disclaimer */}
            <p className="z-tir-disclaimer">
              تنبيه: النتيجة تقريبية لأغراض المعاينة فقط، وقد تختلف الأبعاد الفعلية أو
              درجات الألوان عن الواقع حسب إضاءة المكان.
            </p>
          </div>
        </div>
      )}

      {/* 4) EDIT BY PROMPT BOTTOM SHEET ("حدّث غرفتك") */}
      {editOpen && (
        <div
          className="z-tir-sheet-backdrop"
          onClick={() => setEditOpen(false)}
          aria-hidden="false"
        >
          <div
            className="z-tir-sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="حدّث غرفتك"
          >
            <div className="z-tir-sheet-handle" aria-hidden="true" />
            <div className="z-tir-sheet-head">
              <h3>حدّث غرفتك</h3>
              <button
                type="button"
                className="z-tir-sheet-close"
                onClick={() => setEditOpen(false)}
                aria-label="إغلاق لوحة التعديل"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApplyEdit} className="z-tir-sheet-form">
              <textarea
                rows={3}
                className="z-tir-sheet-input"
                placeholder="مثال: أضف أطباقاً على الطاولة"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
              />

              <div className="z-tir-chips">
                {PROMPT_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="z-tir-chip"
                    onClick={() => setEditPrompt(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <button type="submit" className="z-tir-orange-btn">
                <Sparkles size={17} />
                <span>صمّم الآن</span>
              </button>
            </form>

            {!serverMode && (
              <div className="z-tir-free-handoff">
                <div className="z-tir-free-handoff-title">
                  تعديل واقعي مجاني بالذكاء الاصطناعي (بدون مفتاح API):
                </div>
                <p>
                  المعاينة الحالية داخل المتجر تعدّل الحجم والموضع والإضاءة والظل
                  فوراً. ولإضافة عناصر جديدة (مثل أطباق أو نباتات) بدقة فوتوغرافية،
                  انسخ الوصف الجاهز وافتح أحد المواقع المجانية التالية مع إرفاق صورة
                  الغرفة والمنتج:
                </p>
                <div className="z-tir-handoff-btns">
                  <button
                    type="button"
                    className="z-tir-handoff-btn"
                    onClick={() => void handleCopyPromptAndOpen("gemini")}
                  >
                    {copiedPrompt ? <Check size={14} /> : <Copy size={14} />}
                    <span>Gemini مجاناً</span>
                    <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    className="z-tir-handoff-btn"
                    onClick={() => void handleCopyPromptAndOpen("chatgpt")}
                  >
                    <Copy size={14} />
                    <span>ChatGPT مجاناً</span>
                    <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    className="z-tir-handoff-btn"
                    onClick={() => void handleCopyPromptAndOpen("roomsgpt")}
                  >
                    <span>RoomsGPT</span>
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
