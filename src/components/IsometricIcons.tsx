import React from "react";
import type { Category } from "../types";

export const IsometricCategoryIcon: React.FC<{
  type: Category["iconKey"];
  className?: string;
}> = ({ type, className = "z-iso-icon" }) => {
  switch (type) {
    case "homes":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          <polygon points="40,14 68,30 56,37 40,28 24,37 12,30" fill="#FEF5EC" />
          <polygon points="12,30 24,37 24,52 12,45" fill="#E0A496" />
          <polygon points="68,30 56,37 56,52 68,45" fill="#D28E80" />
          <polygon points="40,28 56,37 56,48 40,39" fill="#EF9C1F" />
          <polygon points="40,28 24,37 24,48 40,39" fill="#E0A496" />
          <polygon points="40,39 56,48 40,57 24,48" fill="#FFFFFF" />
        </svg>
      );
    case "offices":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          <polygon points="14,34 52,14 66,22 28,42" fill="#FEF5EC" />
          <polygon points="14,34 28,42 28,56 14,48" fill="#E0A496" />
          <polygon points="52,14 66,22 66,46 52,38" fill="#D28E80" />
          <polygon points="40,12 52,18 52,30 40,24" fill="#E0A496" />
          <polygon points="42,39 54,46 54,58 42,51" fill="#EF9C1F" />
          <polygon points="54,32 62,37 62,50 54,45" fill="#F8BC52" />
        </svg>
      );
    case "cafes":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          <polygon points="40,18 58,28 40,38 22,28" fill="#FEF5EC" />
          <polygon points="38,37 42,37 42,52 38,52" fill="#E0A496" />
          <polygon points="16,38 28,44 28,56 16,50" fill="#EF9C1F" />
          <polygon points="16,38 24,33 32,38 24,43" fill="#F8BC52" />
          <polygon points="52,44 64,38 64,50 52,56" fill="#EF9C1F" />
          <polygon points="48,38 56,33 64,38 56,43" fill="#F8BC52" />
        </svg>
      );
    case "bars":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          {/* High bar counter */}
          <polygon points="16,24 56,10 68,17 28,31" fill="#FEF5EC" />
          <polygon points="16,24 28,31 28,50 16,43" fill="#E0A496" />
          <polygon points="28,31 68,17 68,36 28,50" fill="#C97F72" />
          {/* Two tall bar stools */}
          <polygon points="26,42 35,38 44,42 35,46" fill="#EF9C1F" />
          <rect x="33.5" y="46" width="3" height="14" fill="#F8BC52" />
          <polygon points="48,35 57,31 66,35 57,39" fill="#EF9C1F" />
          <rect x="55.5" y="39" width="3" height="14" fill="#F8BC52" />
        </svg>
      );
    case "schools":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          <polygon points="22,30 48,18 64,27 38,39" fill="#FEF5EC" />
          <polygon points="22,30 38,39 38,56 22,47" fill="#E0A496" />
          <polygon points="38,39 64,27 64,44 38,56" fill="#D28E80" />
          <polygon points="14,36 26,42 26,56 14,50" fill="#EF9C1F" />
          <polygon points="14,22 22,18 22,38 14,42" fill="#F8BC52" />
        </svg>
      );
    case "outdoor":
      return (
        <svg viewBox="0 0 80 68" className={className} aria-hidden="true">
          <polygon points="40,6 70,24 40,34 10,24" fill="#EF9C1F" />
          <polygon points="40,6 70,24 40,28" fill="#F8BC52" />
          <rect x="38.5" y="28" width="3" height="22" fill="#E0A496" />
          <polygon points="40,38 56,46 40,54 24,46" fill="#FEF5EC" />
          <polygon points="16,44 26,49 26,60 16,55" fill="#EF9C1F" />
          <polygon points="54,49 64,44 64,55 54,60" fill="#EF9C1F" />
        </svg>
      );
  }
};
