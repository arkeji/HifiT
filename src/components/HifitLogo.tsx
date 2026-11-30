import React from "react";
import Image from "next/image";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/constants";

interface HifitLogoProps {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Logotipo oficial HIFIT sin fondo, utilizando el arte original oficial.
 */
export function HifitLogo({
  size = "md",
  className = "",
}: HifitLogoProps) {
  const dimensions = {
    sm: { width: 102, height: 58, imgClass: "h-11 w-auto" },
    md: { width: 132, height: 75, imgClass: "h-14 w-auto" },
    lg: { width: 175, height: 100, imgClass: "h-20 w-auto" },
  }[size];

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <Image
        src="/images/hifit-logo.png"
        alt={`${BRAND_NAME} — ${BRAND_TAGLINE}`}
        width={dimensions.width}
        height={dimensions.height}
        priority
        className={`${dimensions.imgClass} object-contain`}
      />
    </div>
  );
}
