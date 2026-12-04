import { useId } from "react";

/**
 * Static message-in-a-bottle (pure SVG, no animation, no filters).
 * Gradients give the glass its thickness; the scroll stays warm because the
 * tint over it is kept very light; the cork continues down inside the neck.
 */
export default function Bottle({
  scroll = "#e6d9b5",
  ribbon = "#E7A0BC",
}: {
  scroll?: string;
  ribbon?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const id = (n: string) => `${n}-${uid}`;
  const url = (n: string) => `url(#${id(n)})`;

  const body =
    "M40 34 L40.5 66 C41 82 16 91 16 118 L15.5 190 C15.5 205 26 212 40 212.5 L60 212 C74 212 84.5 205 84 190 L84.5 118 C84 91 59 82 59.5 66 L60 34 Z";

  return (
    <svg viewBox="0 0 100 220" width="100%" className="block overflow-visible" aria-hidden focusable="false">
      <defs>
        {/* glass thickness: dense at the sides, nearly clear in the middle */}
        <linearGradient id={id("glass")} gradientUnits="userSpaceOnUse" x1="15" x2="85" y1="0" y2="0">
          <stop offset="0" stopColor="#3f8f74" stopOpacity="0.55" />
          <stop offset="0.1" stopColor="#6fc4a6" stopOpacity="0.28" />
          <stop offset="0.24" stopColor="#a5e3cc" stopOpacity="0.06" />
          <stop offset="0.7" stopColor="#a5e3cc" stopOpacity="0.05" />
          <stop offset="0.9" stopColor="#6fc4a6" stopOpacity="0.26" />
          <stop offset="1" stopColor="#3f8f74" stopOpacity="0.58" />
        </linearGradient>
        {/* extra weight at the bottom (thick glass base) */}
        <linearGradient id={id("base")} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="185" y2="213">
          <stop offset="0" stopColor="#4f9f84" stopOpacity="0" />
          <stop offset="1" stopColor="#3f8f74" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={id("cork")} gradientUnits="userSpaceOnUse" x1="41" x2="59" y1="0" y2="0">
          <stop offset="0" stopColor="#6b4f30" />
          <stop offset="0.3" stopColor="#b48d62" />
          <stop offset="0.65" stopColor="#97724c" />
          <stop offset="1" stopColor="#5a4029" />
        </linearGradient>
        <linearGradient id={id("roll")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5b4a22" stopOpacity="0.25" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#5b4a22" stopOpacity="0.3" />
        </linearGradient>
        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id("clip")}>
          <path d={body} />
        </clipPath>
      </defs>

      <ellipse cx="50" cy="213.5" rx="38" ry="4.5" fill={url("shadow")} />

      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* scroll, clipped to the inside of the glass */}
        <g clipPath={url("clip")}>
          <g transform="rotate(-12 50 156)">
            <ellipse cx="50" cy="116" rx="15" ry="4" fill="#b9a878" stroke="#8a7a55" strokeWidth="0.8" />
            <path d="M35 116 V196 C35 199.5 65 199.5 65 196 V116 C65 119.5 35 119.5 35 116 Z" fill={scroll} stroke="#8f7f58" strokeWidth="0.9" />
            <path d="M35 116 V196 C35 199.5 65 199.5 65 196 V116 C65 119.5 35 119.5 35 116 Z" fill={url("roll")} stroke="none" />
            {/* open end: paper edge + spiral */}
            <ellipse cx="50" cy="116" rx="15" ry="4" fill="#efe4c3" stroke="#8f7f58" strokeWidth="0.9" />
            <ellipse cx="50" cy="116" rx="10.5" ry="2.7" stroke="#a8976b" strokeWidth="0.7" />
            <ellipse cx="50" cy="116" rx="6" ry="1.5" stroke="#a8976b" strokeWidth="0.7" />
            <ellipse cx="50" cy="116" rx="2.2" ry="0.6" fill="#5e5035" stroke="none" />
            {/* handwriting */}
            <path
              d="M39 128 C43 127 47 129 51 128 C54 127.5 57 128.5 61 128 M39 135 C42 134.5 46 135.5 50 135 C52 134.8 54 135 56 135 M39 165 C43 164 48 166 52 165 C55 164.5 58 165.5 61 165 M39 172 C42 171.5 46 172.5 49 172 C51 171.8 52 172 54 172 M39 179 C44 178 48 180 52 179 C54 178.6 56 179.2 58 179"
              stroke="#5f4f2e"
              strokeWidth="0.9"
              opacity="0.6"
            />
            {/* ribbon + bow */}
            <path d="M35 149 C42 151.5 58 151.5 65 149 V154.5 C58 157 42 157 35 154.5 Z" fill={ribbon} stroke="#b0627f" strokeWidth="0.8" />
            <path d="M35 149 C42 151.5 58 151.5 65 149 V154.5 C58 157 42 157 35 154.5 Z" fill={url("roll")} stroke="none" opacity="0.7" />
            <path d="M50 153.5 C45 147.5 40 149 41.5 153.5 C43 157 48 156 50 153.5 Z" fill={ribbon} stroke="#b0627f" strokeWidth="0.7" />
            <path d="M50 153.5 C55 147.5 60 149 58.5 153.5 C57 157 52 156 50 153.5 Z" fill={ribbon} stroke="#b0627f" strokeWidth="0.7" />
            <path d="M49.5 154 C47 160 45 164 43.5 167 M50.5 154 C53 160 55 164 56.5 166" stroke="#b0627f" strokeWidth="1.5" />
            <circle cx="50" cy="153.5" r="1.8" fill="#d77e9f" stroke="#a65877" strokeWidth="0.6" />
          </g>
        </g>

        {/* cork: sits down inside the neck, so the lower part is seen through glass */}
        <path d="M41 9.5 C41 6.5 45 4.5 50 4.5 C55 4.5 59 6.5 59 9.5 L58.5 40 C57 43 43 43 41.5 40 Z" fill={url("cork")} stroke="#4a3520" strokeWidth="1" />
        <ellipse cx="50" cy="8.5" rx="8.6" ry="2.4" fill="#c29f73" stroke="#4a3520" strokeWidth="0.8" />
        <g fill="#4a3520" opacity="0.45" stroke="none">
          <circle cx="45.5" cy="15" r="0.9" />
          <circle cx="53.5" cy="19" r="0.8" />
          <circle cx="49" cy="25" r="0.7" />
          <circle cx="55" cy="13" r="0.6" />
          <circle cx="46.5" cy="21" r="0.5" />
          <circle cx="52.5" cy="31" r="0.7" />
          <circle cx="47" cy="36" r="0.6" />
        </g>
        <path d="M44.5 12 C44.5 20 44.5 30 45 38" stroke="#f3dcb8" strokeWidth="1" opacity="0.35" />

        {/* glass tint */}
        <path d={body} fill={url("glass")} stroke="none" />
        <path d={body} fill={url("base")} stroke="none" />

        {/* lip / finish */}
        <path d="M36 26.5 H64 C65.5 26.5 66 28 66 29.5 V33 C66 35 65 36.5 63 36.5 H37 C35 36.5 34 35 34 33 V29.5 C34 28 34.5 26.5 36 26.5 Z" fill="#8fd3b8" fillOpacity="0.22" stroke="#4f9f84" strokeWidth="1.1" />
        <path d="M36.5 30 H63.5" stroke="#e6faf1" strokeOpacity="0.45" strokeWidth="0.8" />
        <path d="M37 39.5 C43 41.2 57 41.2 63 39.5" stroke="#4f9f84" strokeOpacity="0.5" strokeWidth="0.8" />

        {/* outline: thin dark edge + lighter inner edge reads as glass thickness */}
        <path d={body} stroke="#4a9a80" strokeOpacity="0.9" strokeWidth="1.2" />
        <path
          d="M42.3 37 L42.7 66.5 C43.1 83 19 92 18.4 118.5 L18 189.5 C18 202 27 209 40 209.6 L60 209.2 C72 209.2 81.8 202 81.6 189.5 L82 118.5 C81.4 92 56.9 83 57.3 66.5 L57.7 37"
          stroke="#d5f5e6"
          strokeOpacity="0.32"
          strokeWidth="0.7"
        />
        {/* thick glass base */}
        <path d="M22 203 C30 208 70 208 78 203" stroke="#d5f5e6" strokeOpacity="0.28" strokeWidth="0.8" />
        <path d="M33 207.4 C42 204.4 58 204.4 67 207.4" stroke="#2f7a61" strokeOpacity="0.35" strokeWidth="0.8" />

        {/* tiny air bubbles in the glass */}
        <g stroke="#e6faf1" strokeOpacity="0.5" strokeWidth="0.5" fill="#e6faf1" fillOpacity="0.12">
          <circle cx="19.2" cy="168" r="0.9" />
          <circle cx="80.6" cy="146" r="0.7" />
          <circle cx="45.2" cy="55" r="0.6" />
        </g>

        {/* highlights */}
        <path d="M24.5 124 C23 146 23 168 25.5 188" stroke="#fff" strokeOpacity="0.28" strokeWidth="3.4" />
        <path d="M24.5 124 C23 146 23 168 25.5 188" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.1" />
        <path d="M28 101 C32 94 36 91 41 88" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.7" />
        <path d="M43.6 44 L43.9 64" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.1" />
        <path d="M73 191 C71 198 66 203 60 205" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M78.5 132 C79.3 150 79.3 168 77.5 184" stroke="#fff" strokeOpacity="0.14" strokeWidth="2.4" />
      </g>
    </svg>
  );
}