import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  staticFile,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const { fontFamily: taglineFont } = loadNunito("normal", { weights: ["900"], subsets: ["latin"] });
const { fontFamily: labelFont } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

const ORANGE = "#F5A623";

// ---- Timeline (frames @ 30fps) ----
const FLIGHT_START = 2;
const FLIGHT_END = 38;
const LOGO_START = 34;
const LOGO_END = 54;
const LABEL_START = 52;
const TAGLINE_START = 62;
const WORD_STAGGER = 4;
const EXIT_START = 122;
const EXIT_END = 142;

// ---- Bee flight path (cubic bezier, 1920x1080 space) ----
type Pt = [number, number];
const P0: Pt = [1990, -60];
const P1: Pt = [1120, 20];
const P2: Pt = [1060, 430];
const P3: Pt = [1357, 356]; // resting spot = where the bee sits in the official logo

const bezier = (t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0],
    a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1],
  ];
};

export const Background: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 40) * 30;
  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${18 + drift / 40}% ${26 + drift / 60}%, rgba(96,78,230,0.55) 0%, rgba(70,55,190,0.22) 22%, rgba(17,14,38,0) 45%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${80 - drift / 50}% ${74}%, rgba(190,115,40,0.28) 0%, rgba(150,90,30,0.10) 20%, rgba(17,14,38,0) 38%)`,
        }}
      />
      {/* Faint honeycomb grid */}
      <svg width="1920" height="1080" style={{ position: "absolute", opacity: 0.09 }}>
        <defs>
          <pattern id="hex" width="84" height="145.5" patternUnits="userSpaceOnUse">
            <path
              d="M42 0 L84 24.25 L84 72.75 L42 97 L0 72.75 L0 24.25 Z M42 97 L42 145.5 M0 72.75 L0 0 M84 72.75 L84 0"
              fill="none"
              stroke="#B9B2FF"
              strokeWidth="1.5"
            />
          </pattern>
          <radialGradient id="hexFade" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hexMask">
            <rect width="1920" height="1080" fill="url(#hexFade)" />
          </mask>
        </defs>
        <rect width="1920" height="1080" fill="url(#hex)" mask="url(#hexMask)" />
      </svg>
      {/* Vignette */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(5,4,15,0.6) 100%)" }}
      />
    </AbsoluteFill>
  );
};

// ---- Wordmark from the official logo SVG (bee group removed) ----
// Logo viewBox is 565.6 x 318.6. Letters span x≈16→487, y≈118→238.
const LOGO_SCALE = 1.72;
const LOGO_LEFT = 500 - 16 * LOGO_SCALE;
const LOGO_TOP = 365 - 118 * LOGO_SCALE;
const LOGO_W = 565.6 * LOGO_SCALE;
const LOGO_H = 318.6 * LOGO_SCALE;
// Where the bee sits in the full logo (body centre ≈ (514, 113), body ≈ 74 units wide).
export const LOGO_BEE_X = LOGO_LEFT + 514 * LOGO_SCALE;
export const LOGO_BEE_Y = LOGO_TOP + 113 * LOGO_SCALE;
export const LOGO_BEE_BODY = 74 * LOGO_SCALE;

const Logo: React.FC<{ frame: number }> = ({ frame }) => {
  const reveal = interpolate(frame, [LOGO_START, LOGO_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const opacity = interpolate(frame, [LOGO_START, LOGO_END - 4], [0.35, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const float = frame > LOGO_END ? Math.sin((frame - LOGO_END) / 18) * 2 : 0;

  return (
    <AbsoluteFill
      style={{
        // Wipe across the wordmark only (x≈480 → 1360).
        clipPath: `inset(0 ${1920 - (480 + reveal * 880)}px 0 0)`,
        opacity,
        transform: `translateY(${float}px)`,
      }}
    >
      <Img
        src={staticFile("wysebee-wordmark.svg")}
        style={{
          position: "absolute",
          left: LOGO_LEFT,
          top: LOGO_TOP,
          width: LOGO_W,
          height: LOGO_H,
          filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.55))",
        }}
      />
    </AbsoluteFill>
  );
};

const TAGLINE: { text: string; accent?: boolean }[] = [
  { text: "Let" },
  { text: "your" },
  { text: "AI", accent: true },
  { text: "test" },
  { text: "your" },
  { text: "real" },
  { text: "app" },
];

export const WysebeeIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- Bee flight ----
  const flight = interpolate(frame, [FLIGHT_START, FLIGHT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0.1, 0.25, 1),
  });
  const [bx, by] = bezier(flight);
  const landed = spring({ frame: frame - FLIGHT_END, fps, config: { damping: 9, stiffness: 160 } });
  const hover = frame > FLIGHT_END ? Math.sin((frame - FLIGHT_END) / 7) * 5 * landed : 0;
  const beeScale = interpolate(flight, [0, 1], [0.75, 1]) * (1 + (1 - landed) * 0.08 * (frame > FLIGHT_END ? 1 : 0));
  const beeTilt = frame < FLIGHT_END ? Math.sin(frame / 3) * 10 - 10 : Math.sin(frame / 9) * 4;
  // Provided icon: viewBox 302.8 x 318.6, body centre at roughly (175, 175).
  // Sized so its body matches the bee in the official logo (icon body ≈ 170 units).
  const BEE_W = (302.8 * LOGO_BEE_BODY) / 170;
  const BEE_H = (BEE_W * 318.6) / 302.8;
  const BEE_CX = (175 / 302.8) * BEE_W;
  const BEE_CY = (175 / 318.6) * BEE_H;

  // ---- Dotted trail (drawn behind the bee, fades once the logo lands) ----
  const trailOpacity = interpolate(frame, [LOGO_START + 4, LOGO_END + 10], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const DOTS = 70;
  const dots: Pt[] = [];
  for (let i = 0; i <= DOTS; i++) {
    const t = i / DOTS;
    if (t <= flight - 0.04) dots.push(bezier(t));
  }

  // ---- Label + tagline ----
  const labelIn = spring({ frame: frame - LABEL_START, fps, config: { damping: 200 } });

  // ---- Exit: blur + wash to light, like the cut to camera footage ----
  const exit = interpolate(frame, [EXIT_START, EXIT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          filter: `blur(${exit * 24}px)`,
          transform: `scale(${1 + exit * 0.05})`,
        }}
      >
        <Background frame={frame} />

        {/* Trail */}
        <svg width="1920" height="1080" style={{ position: "absolute", opacity: trailOpacity }}>
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3} fill={ORANGE} opacity={0.85} />
          ))}
        </svg>

        <Logo frame={frame} />

        {/* Bee */}
        <div
          style={{
            position: "absolute",
            left: bx - BEE_CX,
            top: by - BEE_CY + hover,
            width: BEE_W,
            height: BEE_H,
            transformOrigin: `${BEE_CX}px ${BEE_CY}px`,
            transform: `rotate(${beeTilt}deg) scale(${beeScale})`,
            filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.45))",
          }}
        >
          <Img src={staticFile("wysebee-icon.svg")} style={{ width: BEE_W, height: BEE_H }} />
        </div>

        {/* Label */}
        <div
          style={{
            position: "absolute",
            top: 638,
            width: "100%",
            textAlign: "center",
            fontFamily: labelFont,
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: "0.32em",
            color: ORANGE,
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * 14}px)`,
          }}
        >
          PRODUCT DEMO · CLAUDE × WYSEBEE
        </div>

        {/* Tagline: word by word */}
        <div
          style={{
            position: "absolute",
            top: 690,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 20,
            fontFamily: taglineFont,
            fontWeight: 900,
            fontSize: 74,
            color: "#fff",
            textShadow: "0 6px 20px rgba(0,0,0,0.45)",
          }}
        >
          {TAGLINE.map((w, i) => {
            const p = spring({
              frame: frame - (TAGLINE_START + i * WORD_STAGGER),
              fps,
              config: { damping: 18, stiffness: 140 },
            });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: Math.min(1, p * 1.4),
                  transform: `translateY(${(1 - p) * 24}px)`,
                  filter: `blur(${(1 - Math.min(1, p)) * 8}px)`,
                  ...(w.accent
                    ? {
                        background: "linear-gradient(180deg, #FFCF4A 0%, #FFA41F 100%)",
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        color: "transparent",
                      }
                    : {}),
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Light wash */}
      <AbsoluteFill style={{ backgroundColor: "#ECEBF2", opacity: exit * 0.85 }} />
    </AbsoluteFill>
  );
};
