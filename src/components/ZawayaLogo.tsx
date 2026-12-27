import React from "react";

interface LogoProps {
  variant?: "on-dark" | "on-light" | "glass";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  brandName?: string;
  englishName?: string;
}

/**
 * الرمز الهندسي: كنبة في زاوية (زاوية 30° + نقطة عسلية)
 */
export const ZawayaMark: React.FC<{
  variant?: "on-dark" | "on-light" | "glass";
  style?: React.CSSProperties;
}> = ({ variant = "on-dark", style }) => {
  const mergedStyle: React.CSSProperties = { width: "100%", height: "100%", display: "block", ...style };
  if (variant === "glass") {
    return (
      <svg viewBox="0 0 180 155" style={mergedStyle} aria-hidden="true">
        <defs>
          <linearGradient id="zGlassTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#E0A496" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#EF9C1F" stopOpacity="0.46" />
          </linearGradient>
          <linearGradient id="zGlassSide" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#761D33" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="zGlassGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD07A" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#EF9C1F" stopOpacity="0.88" />
          </linearGradient>
          <filter id="zSoftShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1A050B" floodOpacity="0.45" />
          </filter>
        </defs>
        <g filter="url(#zSoftShadow)">
          {/* Outer back faces */}
          <polygon points="90,14 18,56 18,88 42,102 42,70 90,42" fill="url(#zGlassSide)" stroke="rgba(255,255,255,0.72)" strokeWidth="1.6" />
          <polygon points="90,14 162,56 162,88 138,102 138,70 90,42" fill="url(#zGlassTop)" stroke="rgba(255,255,255,0.68)" strokeWidth="1.6" />
          {/* Top rim L-shape */}
          <polygon points="90,14 162,56 144,67 90,35 36,67 18,56" fill="rgba(255,255,255,0.38)" stroke="rgba(255,255,255,0.86)" strokeWidth="1.5" />
          {/* Inner seat L-shape */}
          <polygon points="90,42 138,70 138,102 90,74" fill="rgba(239,156,31,0.32)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.4" />
          <polygon points="90,42 42,70 42,102 90,74" fill="rgba(224,164,150,0.28)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.4" />
          <polygon points="90,74 138,102 114,116 90,102 66,116 42,102" fill="rgba(254,245,236,0.26)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.4" />
          {/* Floating diamond dot (النقطة) */}
          <polygon points="90,114 114,129 90,144 66,129" fill="url(#zGlassGold)" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
        </g>
      </svg>
    );
  }

  const isDark = variant === "on-dark";
  const topRim = isDark ? "#FEF5EC" : "#761D33";
  const leftSide = isDark ? "#E0A496" : "#390F1B";
  const rightSide = isDark ? "#C68377" : "#5B1628";
  const innerSeat = isDark ? "#FFFFFF" : "#E0A496";
  const diamond = "#EF9C1F";

  return (
    <svg viewBox="0 0 120 104" style={mergedStyle} aria-hidden="true">
      {/* Isometric L-sofa chevron top rim */}
      <polygon points="60,8 108,36 94,44 60,24 26,44 12,36" fill={topRim} />
      {/* Outer left & right arm walls */}
      <polygon points="12,36 26,44 26,64 12,56" fill={leftSide} />
      <polygon points="108,36 94,44 94,64 108,56" fill={rightSide} />
      {/* Inner backrest */}
      <polygon points="60,24 94,44 94,60 60,40" fill={rightSide} />
      <polygon points="60,24 26,44 26,60 60,40" fill={leftSide} />
      {/* Seat surface */}
      <polygon points="60,40 94,60 80,68 60,56 40,68 26,60" fill={innerSeat} />
      {/* Front bevels */}
      <polygon points="26,60 40,68 40,76 26,68" fill={rightSide} />
      <polygon points="94,60 80,68 80,76 94,68" fill={leftSide} />
      {/* Honey diamond dot (النقطة) */}
      <polygon points="60,72 74,81 60,90 46,81" fill={diamond} />
    </svg>
  );
};

export const ZawayaLogo: React.FC<LogoProps & { compactMobile?: boolean }> = ({
  variant = "on-dark",
  showTagline = true,
  size = "md",
  brandName = "زوايا",
  englishName = "ZAWAYA FURNITURE",
  compactMobile = false,
}) => {
  const isDark = variant === "on-dark";
  const textColor = isDark ? "var(--z-cream)" : "var(--z-burgundy)";
  const subColor = isDark ? "rgba(254, 245, 236, 0.78)" : "var(--z-deep)";
  const markStyle: React.CSSProperties =
    size === "lg"
      ? { width: "56px", height: "48px", flexShrink: 0 }
      : size === "sm"
      ? { width: "36px", height: "32px", flexShrink: 0 }
      : { width: "44px", height: "40px", flexShrink: 0 };
  const fontSize = size === "lg" ? "1.55rem" : size === "sm" ? "1.15rem" : "1.3rem";

  return (
    <span className="z-logo" style={{ display: "inline-flex", alignItems: "center", gap: compactMobile ? "0.35rem" : "0.65rem" }}>
      <span className={compactMobile ? "z-logo-mark-wrap" : undefined} style={compactMobile ? undefined : markStyle}>
        <ZawayaMark variant={variant} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.05, textAlign: "start" }}>
        <span
          className={compactMobile ? "z-logo-title-text" : undefined}
          style={{
            ...(compactMobile ? {} : { fontSize }),
            fontWeight: 900,
            color: textColor,
            letterSpacing: "-0.01em",
            display: "inline-flex",
            alignItems: "baseline",
            gap: "0.22rem",
            whiteSpace: "nowrap",
          }}
        >
          <span>{brandName.replace(" للأثاث", "")}</span>
          <span
            style={{
              width: "6px",
              height: "6px",
              display: "inline-block",
              background: "var(--z-honey)",
              transform: "rotate(45deg)",
              marginBottom: "1px",
            }}
          />
          {showTagline && (
            <span className={compactMobile ? "z-logo-text-sub" : undefined} style={{ fontSize: "0.72em", fontWeight: 700, opacity: 0.9 }}>
              للأثاث
            </span>
          )}
        </span>
        {showTagline && (
          <span
            className={compactMobile ? "z-logo-eng" : undefined}
            style={{
              fontSize: "9.5px",
              fontWeight: 700,
              color: subColor,
              letterSpacing: "0.14em",
              marginTop: "2px",
              textTransform: "uppercase",
            }}
          >
            {englishName}
          </span>
        )}
      </span>
    </span>
  );
};
