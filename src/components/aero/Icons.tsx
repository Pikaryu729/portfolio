// Original artwork from the Frutiger Aero mockup. Define the shared gradients once.
export function IconDefinitions() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: "absolute", width: 0, height: 0 }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sea" cx=".44" cy=".28" r=".74">
          <stop stopColor="#aaffff" />
          <stop offset=".36" stopColor="#08d2ff" />
          <stop offset=".72" stopColor="#0071cf" />
          <stop offset=".9" stopColor="#004cbb" />
          <stop offset="1" stopColor="#7cf5ff" />
        </radialGradient>
        <linearGradient id="land" x2=".4" y2="1">
          <stop stopColor="#f5ff7c" />
          <stop offset=".45" stopColor="#9ee408" />
          <stop offset="1" stopColor="#259103" />
        </linearGradient>
        <linearGradient id="shine" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".98" />
          <stop offset="1" stopColor="white" stopOpacity=".08" />
        </linearGradient>
        <symbol id="leaf" viewBox="0 0 100 100">
          <path
            fill="url(#land)"
            stroke="#568f13"
            d="M9 89Q-8 28 91 6Q97 94 9 89Z"
          />
          <path fill="#338c0a" d="M9 89Q53 62 85 17Q35 60 9 89" />
          <path fill="#fff9" d="M14 68Q19 32 78 14Q36 37 14 68" />
        </symbol>
        <symbol id="globe" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="91"
            fill="url(#sea)"
            stroke="#ecffff"
            strokeWidth="2"
          />
          <g
            fill="url(#land)"
            stroke="#66ad1b"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <path d="M23 59L40 36 64 21 92 14 115 16 107 25 86 26 79 33 88 40 74 44 62 40 55 47 66 56 76 51 89 54 90 65 77 73 72 81 59 86 59 94 50 91 48 98 61 108 52 107 38 94 33 73 26 70Z" />
            <path d="M60 109L73 107 84 113 91 123 107 128 103 140 92 145 89 155 77 165 74 177 68 173 70 148 60 138 55 122Z" />
            <path d="M111 23L133 20 145 27 133 40 119 44 115 34Z" />
            <path d="M175 55L162 49 150 57 154 66 145 70 137 80 147 79 151 73 161 81 166 77 174 86 152 84 140 94 137 106 149 119 161 120 172 144 183 128 188 95Z" />
          </g>
          <ellipse cx="99" cy="63" rx="72" ry="48" fill="url(#shine)" />
          <path
            d="M34 145Q103 214 169 141Q103 229 34 145"
            fill="#d7ffff"
            opacity=".7"
          />
        </symbol>
        <symbol id="hero" viewBox="0 0 230 206">
          <use href="#leaf" x="134" y="5" width="92" height="92" />
          <use href="#globe" x="11" y="4" width="190" height="190" />
          <use
            href="#leaf"
            x="129"
            y="107"
            width="95"
            height="95"
            transform="rotate(15 176 155)"
          />
          <use
            href="#leaf"
            x="78"
            y="130"
            width="65"
            height="65"
            transform="translate(223 0) scale(-1 1)"
          />
          <g fill="url(#shine)" stroke="white">
            <circle cx="25" cy="45" r="14" />
            <circle cx="47" cy="19" r="7" />
            <circle cx="205" cy="107" r="9" />
          </g>
          <path
            fill="white"
            d="M52 29L55 47 76 51 55 54 52 77 49 54 30 51 49 47Z"
          />
        </symbol>
        <symbol id="folder" viewBox="0 0 48 48">
          <path
            fill="#f6aa17"
            stroke="#be7802"
            d="M3 41V8Q3 6 6 6H21L26 11H43V41Z"
          />
          <path fill="white" d="M6 14H41V35H6Z" />
          <path fill="#ffd236" stroke="#d08a11" d="M3 41L7 18H47L43 41Z" />
          <path fill="url(#shine)" d="M8 19H46L44 31H6Z" />
        </symbol>
        <symbol id="mail" viewBox="0 0 48 48">
          <rect
            x="2"
            y="8"
            width="44"
            height="32"
            rx="4"
            fill="#dff7ff"
            stroke="#207abb"
            strokeWidth="2"
          />
          <path
            d="M3 38L24 19 45 38M3 10L24 28 45 10"
            fill="white"
            stroke="#2982c0"
            strokeWidth="2"
          />
        </symbol>
        <symbol id="paper" viewBox="0 0 48 48">
          <path
            fill="white"
            stroke="#6798b0"
            strokeWidth="2"
            d="M9 3H30L40 14V45H9Z"
          />
          <path
            d="M29 3V15H40M15 22H34M15 28H34M15 34H29"
            fill="none"
            stroke="#278dd3"
            strokeWidth="3"
          />
        </symbol>
      </defs>
    </svg>
  );
}

type IconName = "leaf" | "globe" | "hero" | "folder" | "mail" | "paper";

export function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={name === "hero" ? "0 0 230 206" : undefined}
    >
      <use href={`#${name}`} />
    </svg>
  );
}

export function Orb({ color, mark }: { color: string; mark: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48">
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={color}
        stroke="#0003"
        strokeWidth="2"
      />
      <ellipse cx="24" cy="15" rx="18" ry="12" fill="url(#shine)" />
      <text
        x="24"
        y="32"
        textAnchor="middle"
        fill="white"
        style={{ font: "bold 22px Arial" }}
      >
        {mark}
      </text>
    </svg>
  );
}
