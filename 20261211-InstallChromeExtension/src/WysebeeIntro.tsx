// Wysebee logo opener (from the MeetWysebee video). 1920x1080 @ 30fps.
// The bee flies in on a dotted orange trail and lands on the wordmark as it wipes in, then an
// uppercase label and a word-by-word tagline rise in underneath.
//
// Props:
//   label   - eyebrow line above the tagline (Montserrat, orange, tracked)
//   tagline - words of the tagline; mark one or two with accent: true for the gold gradient
//   exit    - "none": hold the frame (cut it at INTRO_CUT_FRAMES and crossfade to the next scene)
//             "light": blur + wash to light at the end (for cutting to bright camera footage)
//
// Needs in public/: wysebee-icon.svg, wysebee-wordmark.svg. Needs ./brand and ./Background.
import React from "react";
import { AbsoluteFill, Easing, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./Background";
import { COLORS, accentText, montserrat, nunito } from "./brand";

export type TaglineWord = { text: string; accent?: boolean };
export type WysebeeIntroProps = {
  label?: string;
  tagline?: TaglineWord[];
  exit?: "none" | "light";
};

// Lengths: with exit "none", use INTRO_CUT_FRAMES (122) and crossfade ~15 frames into scene 1.
// With exit "light", use INTRO_FULL_FRAMES (150).
export const INTRO_CUT_FRAMES = 122;
export const INTRO_FULL_FRAMES = 150;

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
  return [a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0], a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1]];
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

const DEFAULT_TAGLINE: TaglineWord[] = [
  { text: "Let" },
  { text: "your" },
  { text: "AI", accent: true },
  { text: "test" },
  { text: "your" },
  { text: "real" },
  { text: "app" },
];

export const WysebeeIntro: React.FC<WysebeeIntroProps> = ({
  label = "PRODUCT DEMO · CLAUDE × WYSEBEE",
  tagline = DEFAULT_TAGLINE,
  exit: exitMode = "none",
}) => {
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
  // Icon: viewBox 302.8 x 318.6, body centre at roughly (175, 175).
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

  const labelIn = spring({ frame: frame - LABEL_START, fps, config: { damping: 200 } });

  // ---- Optional exit: blur + wash to light ----
  const exit =
    exitMode === "light"
      ? interpolate(frame, [EXIT_START, EXIT_END], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${exit * 24}px)`, transform: `scale(${1 + exit * 0.05})` }}>
        <Background frame={frame} />

        <svg width="1920" height="1080" style={{ position: "absolute", opacity: trailOpacity }}>
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3} fill={COLORS.orange} opacity={0.85} />
          ))}
        </svg>

        <Logo frame={frame} />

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

        <div
          style={{
            position: "absolute",
            top: 638,
            width: "100%",
            textAlign: "center",
            fontFamily: montserrat,
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: "0.32em",
            color: COLORS.orange,
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * 14}px)`,
          }}
        >
          {label}
        </div>

        <div
          style={{
            position: "absolute",
            top: 690,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 20,
            fontFamily: nunito,
            fontWeight: 900,
            fontSize: 74,
            color: COLORS.white,
            textShadow: "0 6px 20px rgba(0,0,0,0.45)",
          }}
        >
          {tagline.map((w, i) => {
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
                  ...(w.accent ? accentText : {}),
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#ECEBF2", opacity: exit * 0.85 }} />
    </AbsoluteFill>
  );
};
