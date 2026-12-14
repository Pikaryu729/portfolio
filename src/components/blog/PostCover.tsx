import { cn } from "@/lib/utils";

// Generated cover art: a dark, lit stage with one abstract motif and the
// post title set in the display serif. The slug picks the motif and lighting,
// so every post gets a stable cover without uploading an image.

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  // Final mix so similar slugs still spread across motifs.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

type Motif = (id: string) => React.ReactNode;

const stroke = {
  fill: "none",
  stroke: "white",
  vectorEffect: "non-scaling-stroke",
} as const;

const motifs: Motif[] = [
  // Globe: meridians of a large sphere rising from below.
  () => (
    <g {...stroke} strokeOpacity={0.26} strokeWidth={1}>
      <circle cx="600" cy="640" r="460" />
      {[90, 190, 290, 380].map((rx) => (
        <ellipse key={rx} cx="600" cy="640" rx={rx} ry="460" />
      ))}
      {[150, 300, 420].map((ry) => (
        <ellipse key={ry} cx="600" cy="640" rx="460" ry={ry} />
      ))}
    </g>
  ),
  // Ripples: concentric rings from an off-center point.
  () => (
    <g {...stroke} strokeWidth={1}>
      {Array.from({ length: 9 }, (_, i) => (
        <circle
          key={i}
          cx="930"
          cy="520"
          r={60 + i * 70}
          strokeOpacity={0.32 - i * 0.03}
        />
      ))}
    </g>
  ),
  // Horizon: a perspective floor grid vanishing into the light.
  () => (
    <g {...stroke} strokeOpacity={0.22} strokeWidth={1}>
      {Array.from({ length: 17 }, (_, i) => (
        <line key={`v${i}`} x1={600} y1={330} x2={-600 + i * 150} y2={630} />
      ))}
      {[345, 365, 395, 440, 505, 600].map((y) => (
        <line key={`h${y}`} x1={0} y1={y} x2={1200} y2={y} />
      ))}
    </g>
  ),
  // Lens: overlapping discs with soft rims.
  (id) => (
    <g>
      <defs>
        <radialGradient id={`${id}-disc`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="white" stopOpacity="0.22" />
          <stop offset="60%" stopColor="white" stopOpacity="0.04" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[
        [250, 470, 230],
        [980, 160, 190],
        [1060, 560, 150],
      ].map(([cx, cy, r]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-disc)`} />
          <circle cx={cx} cy={cy} r={r} {...stroke} strokeOpacity={0.18} />
        </g>
      ))}
    </g>
  ),
];

export function PostCover({
  slug,
  title,
  size = "md",
  className,
}: {
  slug: string;
  title: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const h = hash(slug);
  const id = `cv${h.toString(36)}`;
  const motif = motifs[h % motifs.length];
  const flip = (h >>> 2) & 1 ? "translate(1200 0) scale(-1 1)" : "";
  const shift = (((h >>> 3) % 5) - 2) * 30; // -60..60 px vertical offset
  const scale = 0.9 + ((h >>> 6) % 4) * 0.08;
  const lightX = 25 + ((h >>> 9) % 50); // spotlight between 25% and 75%

  return (
    <div
      className={cn(
        "relative isolate aspect-[1200/630] overflow-hidden rounded-xl border border-white/10 bg-black [container-type:inline-size]",
        className,
      )}
    >
      <svg
        viewBox="0 0 1200 630"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id={`${id}-light`} cx={`${lightX}%`} cy="0%" r="85%">
            <stop offset="0%" stopColor="white" stopOpacity="0.2" />
            <stop offset="55%" stopColor="white" stopOpacity="0.03" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}-grain`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0" />
          </filter>
          <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="55%" stopColor="black" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <rect width="1200" height="630" fill={`url(#${id}-light)`} />
        <g
          transform={`${flip} translate(600 ${315 + shift}) scale(${scale}) translate(-600 -315)`}
        >
          {motif(id)}
        </g>
        <rect width="1200" height="630" fill={`url(#${id}-fade)`} />
        <rect width="1200" height="630" filter={`url(#${id}-grain)`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center p-[8cqw]">
        <p
          className={cn(
            "font-display text-center leading-[1.02] text-balance text-fade [--foreground:white]",
            size === "lg" ? "text-[8.5cqw]" : "text-[9cqw]",
          )}
        >
          {title}
        </p>
      </div>
    </div>
  );
}
