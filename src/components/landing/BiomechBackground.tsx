import React from "react";

/**
 * Textura vectorial biomecánica sutil: ejes anatómicos, planos y vectores de fuerza F.
 */
export function BiomechBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-biomech-grid opacity-80" />
      <svg
        className="absolute right-0 top-0 h-full w-full max-w-4xl opacity-25"
        viewBox="0 0 800 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ejes cartesianos anatómicos */}
        <line x1="480" y1="40" x2="480" y2="560" stroke="#0284C7" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="180" y1="300" x2="760" y2="300" stroke="#0284C7" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="280" y1="490" x2="680" y2="110" stroke="#1D4ED8" strokeWidth="1" strokeDasharray="4 4" />

        {/* Círculos concéntricos articulares */}
        <circle cx="480" cy="300" r="110" stroke="#0044CC" strokeWidth="1" strokeOpacity="0.6" />
        <circle cx="480" cy="300" r="190" stroke="#0284C7" strokeWidth="0.75" strokeOpacity="0.4" />

        {/* Vector de fuerza resultante F */}
        <line x1="480" y1="300" x2="625" y2="155" stroke="#DC2626" strokeWidth="2" />
        <polygon points="628,152 614,157 623,166" fill="#DC2626" />
        <text
          x="636"
          y="152"
          fill="#FFFFFF"
          fontSize="16"
          fontFamily="monospace"
          fontWeight="bold"
        >
          F⃗
        </text>

        {/* Etiquetas técnicas de planos */}
        <text x="490" y="64" fill="#0284C7" fontSize="11" fontFamily="monospace">
          EJE VERTICAL / LONGITUDINAL
        </text>
        <text x="610" y="292" fill="#0284C7" fontSize="11" fontFamily="monospace">
          PLANO TRANSVERSAL
        </text>
      </svg>
    </div>
  );
}
