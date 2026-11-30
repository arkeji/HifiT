import React from "react";
import { BookOpen, Dumbbell, Shirt, FlaskConical } from "lucide-react";
import type { ProductCategory } from "@/types/database";
import { BRAND_NAME } from "@/lib/constants";

interface ProductVisualFallbackProps {
  category: ProductCategory;
  name: string;
  isPreorder?: boolean;
}

export function ProductVisualFallback({
  category,
  name,
  isPreorder = false,
}: ProductVisualFallbackProps) {
  const Icon =
    category === "book"
      ? BookOpen
      : category === "accessory"
      ? Dumbbell
      : category === "apparel"
      ? Shirt
      : FlaskConical;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-carbon via-obsidian to-hifit-blue/20 p-6 text-center">
      <div className="absolute inset-0 bg-biomech-grid opacity-50" />
      <div
        className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border ${
          isPreorder
            ? "border-hifit-crimson/50 bg-hifit-crimson/15 text-hifit-rose"
            : "border-hifit-royal/40 bg-hifit-blue/20 text-hifit-cyan"
        }`}
      >
        <Icon className="h-7 w-7" />
      </div>
      <span className="relative z-10 mt-3 font-mono text-[10px] uppercase tracking-widest text-silver">
        {BRAND_NAME} OFFICIAL GEAR
      </span>
      <span className="relative z-10 mt-1 line-clamp-2 max-w-[85%] font-display text-sm font-bold italic uppercase text-white/85">
        {name}
      </span>
    </div>
  );
}
