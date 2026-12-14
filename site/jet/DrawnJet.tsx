/*
 * The jet, drawn: seen from behind on the runway. White fuselage, a taxiway blue fin,
 * gear that folds away after liftoff. The 3D version (phase 6) replaces this on capable
 * devices; this stays as the fallback for low power and reduced motion.
 */

export function DrawnJet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="jet-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F7FB" />
          <stop offset="0.62" stopColor="#E2E8F0" />
          <stop offset="1" stopColor="#9AA6B8" />
        </linearGradient>
        <linearGradient id="jet-wing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F7FB" />
          <stop offset="1" stopColor="#7F8BA0" />
        </linearGradient>
      </defs>

      {/* Main gear: folds up into the wing roots after liftoff */}
      <g className="jet-gear">
        <rect x="101" y="70" width="3" height="16" rx="1" fill="#3A4558" />
        <rect x="136" y="70" width="3" height="16" rx="1" fill="#3A4558" />
        <rect x="96" y="84" width="13" height="10" rx="3" fill="#0B0F19" />
        <rect x="131" y="84" width="13" height="10" rx="3" fill="#0B0F19" />
      </g>

      {/* Wings, with a little dihedral */}
      <path d="M120 60 L6 47 Q3 46.6 4 49 L8 51.5 L120 68 L232 51.5 L236 49 Q237 46.6 234 47 Z" fill="url(#jet-wing)" />
      {/* Winglets */}
      <path d="M5 49 L2 36 L6 37 L9 50 Z M235 49 L238 36 L234 37 L231 50 Z" fill="#E2E8F0" />

      {/* Engines */}
      <g>
        <circle cx="72" cy="69" r="11" fill="#E2E8F0" />
        <circle cx="72" cy="69" r="7.5" fill="#0B0F19" />
        <circle cx="72" cy="69" r="2.4" fill="#3A4558" />
        <circle cx="168" cy="69" r="11" fill="#E2E8F0" />
        <circle cx="168" cy="69" r="7.5" fill="#0B0F19" />
        <circle cx="168" cy="69" r="2.4" fill="#3A4558" />
      </g>

      {/* Tailplane */}
      <path d="M120 36 L84 31.5 Q82 31.3 83 33 L120 40 L157 33 Q158 31.3 156 31.5 Z" fill="url(#jet-wing)" />

      {/* Fin, in taxiway blue */}
      <path d="M117.6 37 L118.8 4 Q120 1.5 121.2 4 L122.4 37 Z" fill="#2F5BFF" />
      <path d="M118.6 10 L119.2 4 Q120 2.6 120.8 4 L121.4 10 Z" fill="#F4F7FB" />

      {/* Fuselage, seen from behind */}
      <ellipse cx="120" cy="56" rx="16.5" ry="17.5" fill="url(#jet-body)" />
      <ellipse cx="120" cy="56" rx="6" ry="6.5" fill="#C9D2DE" />

      {/* Tail light: the bright tip the contrail grows from */}
      <circle className="jet-light" cx="120" cy="3.2" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}
