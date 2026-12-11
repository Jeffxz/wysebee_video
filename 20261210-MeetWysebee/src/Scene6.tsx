import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { Background } from "./WysebeeIntro";
import { Word } from "./Scene1";

const { fontFamily: nunito } = loadNunito("normal", { weights: ["800", "900"], subsets: ["latin"] });

// Scene 6 — Brand reveal (75–90s, 15s).
// Narration: "More possibilities. Less risk. Meet Wysebee."
// Then the WyseBee logo (bee flies in, wordmark wipes on) + www.wysebee.com, held to the end.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#3DDC97";
const RED = "#FF5470";
const ORANGE = "#F5A623";

// Timeline
const T_MORE = 6;
const T_LESS = 56;
const T_SHIELD = 80;
const T_LINES_OUT = 128;
const T_MEET = 146;
const FLIGHT = [150, 186] as const;
const WIPE = [180, 202] as const;
const T_URL = 214;
const T_END_FADE = 426;

// ---- Logo geometry (wordmark SVG has the same 565.6 x 318.6 viewBox as the full logo) ----
const S = 1.9;
const LOCKUP_CX = 284; // centre of wordmark + bee in logo units
const LOCKUP_CY = 144;
const CENTER = { x: 960, y: 470 };
const LOGO_LEFT = CENTER.x - LOCKUP_CX * S;
const LOGO_TOP = CENTER.y - LOCKUP_CY * S;
const BEE_X = LOGO_LEFT + 514 * S; // bee body centre in the logo
const BEE_Y = LOGO_TOP + 113 * S;
const BEE_BODY = 74 * S;
const WORD_LEFT = LOGO_LEFT + 16 * S; // letters span x≈16→487
const WORD_RIGHT = LOGO_LEFT + 490 * S;

// Bee flight: in from the top-left this time, looping down onto the logo.
type Pt = [number, number];
const P0: Pt = [-80, 120];
const P1: Pt = [700, -60];
const P2: Pt = [1640, 80];
const P3: Pt = [BEE_X, BEE_Y];
const bez = (t: number): Pt => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k]) as Pt;
};

const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  angle: random(`a${i}`) * Math.PI * 2,
  dist: 220 + random(`d${i}`) * 420,
  size: 14 + random(`s${i}`) * 22,
  color: random(`c${i}`) > 0.45 ? "#FFC24A" : "#B4A8FF",
}));

const Sparkle: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
    <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill={color} />
  </svg>
);

const Shield: React.FC<{ p: number }> = ({ p }) => (
  <svg width="104" height="116" viewBox="0 0 26 29" style={{ transform: `scale(${p}) rotate(${(1 - p) * -25}deg)`, filter: `drop-shadow(0 0 18px ${GREEN}88)` }}>
    <path d="M13 1 L24 5.5 V13 C24 20.5 19 25.5 13 28 C7 25.5 2 20.5 2 13 V5.5 Z" fill={GREEN} />
    <path d="M7.5 14.5 L11.5 18.5 L18.5 10" fill="none" stroke="#0E2A1E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const endFade = interpolate(frame, [T_END_FADE, 450], [0, 1], clamp);
  const camera = interpolate(frame, [0, 450], [1, 1.04]);

  // ---- Taglines ----
  const linesOut = interpolate(frame, [T_LINES_OUT, T_LINES_OUT + 14], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const grow = spring({ frame: frame - (T_MORE + 16), fps, config: { damping: 14, stiffness: 90 } });
  const shrink = interpolate(frame, [T_SHIELD - 6, T_SHIELD + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const shieldP = spring({ frame: frame - T_SHIELD, fps, config: { damping: 10, stiffness: 160 } });
  const burst = interpolate(frame, [T_MORE + 16, T_MORE + 50], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  // ---- Logo ----
  const flight = interpolate(frame, FLIGHT, [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.25, 1) });
  const [bx, by] = bez(flight);
  const landed = spring({ frame: frame - FLIGHT[1], fps, config: { damping: 9, stiffness: 160 } });
  const hover = frame > FLIGHT[1] ? Math.sin((frame - FLIGHT[1]) / 8) * 5 * landed : 0;
  const beeTilt = frame < FLIGHT[1] ? Math.sin(frame / 3) * 10 + 8 : Math.sin(frame / 10) * 4;
  const beeScale = interpolate(flight, [0, 1], [0.7, 1]);
  const BEE_W = (302.8 * BEE_BODY) / 170;
  const BEE_H = (BEE_W * 318.6) / 302.8;
  const BEE_CX = (175 / 302.8) * BEE_W;
  const BEE_CY = (175 / 318.6) * BEE_H;

  const trailOpacity = interpolate(frame, [WIPE[0] + 4, WIPE[1] + 14], [1, 0], clamp);
  const dots: Pt[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    if (t <= flight - 0.03) dots.push(bez(t));
  }

  const wipe = interpolate(frame, WIPE, [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const wordOpacity = interpolate(frame, [WIPE[0], WIPE[1] - 4], [0.35, 1], clamp);
  const logoFloat = frame > WIPE[1] ? Math.sin((frame - WIPE[1]) / 20) * 3 : 0;
  const glow = interpolate(frame, [WIPE[0], WIPE[1] + 20], [0, 1], clamp) * (0.8 + 0.2 * Math.sin(frame / 14));

  const meetIn = spring({ frame: frame - T_MEET, fps, config: { damping: 200 } });
  const urlIn = spring({ frame: frame - T_URL, fps, config: { damping: 16, stiffness: 120 } });
  const shine = interpolate((frame - T_URL - 20) % 120, [0, 40], [-0.3, 1.3], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 1600} />

        {/* Soft glow behind the logo */}
        <div
          style={{
            position: "absolute",
            left: CENTER.x - 700,
            top: CENTER.y - 380,
            width: 1400,
            height: 760,
            background: "radial-gradient(ellipse at center, rgba(124,107,247,0.35) 0%, rgba(245,166,35,0.10) 40%, transparent 70%)",
            opacity: glow,
          }}
        />

        {/* ---- Taglines ---- */}
        {frame < T_LINES_OUT + 16 && (
          <AbsoluteFill style={{ opacity: 1 - linesOut, transform: `translateY(${-50 * linesOut}px)`, filter: `blur(${linesOut * 12}px)` }}>
            {/* Sparkle burst for "possibilities" */}
            {SPARKS.map((s, i) => {
              const d = s.dist * burst;
              const o = burst > 0 ? (1 - burst * 0.6) * (0.6 + 0.4 * Math.sin(frame / 4 + i)) : 0;
              return (
                <div key={i} style={{ position: "absolute", left: 1090 + Math.cos(s.angle) * d * 1.4, top: 390 + Math.sin(s.angle) * d * 0.7, opacity: o }}>
                  <Sparkle size={s.size} color={s.color} />
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 300,
                display: "flex",
                justifyContent: "center",
                gap: 30,
                fontFamily: nunito,
                fontWeight: 900,
                fontSize: 140,
                color: "#fff",
                textShadow: "0 8px 30px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              <Word frame={frame} fps={fps} at={T_MORE}>More</Word>
              <Word frame={frame} fps={fps} at={T_MORE + 6} accent style={{ transform: `scale(${1 + 0.08 * grow})`, transformOrigin: "left center" }}>
                possibilities.
              </Word>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 500,
                height: 170,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 30,
                fontFamily: nunito,
                fontWeight: 900,
                fontSize: 140,
                color: "#fff",
                textShadow: "0 8px 30px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              <Word frame={frame} fps={fps} at={T_LESS}>Less</Word>
              {/* "risk." literally gets smaller, then a shield lands beside it */}
              {/* Shrink/dim on a wrapper so it doesn't override Word's own fade-in opacity. */}
              <span style={{ fontSize: 140 * (1 - 0.4 * shrink), opacity: 1 - 0.35 * shrink }}>
                <Word frame={frame} fps={fps} at={T_LESS + 6} style={{ color: shrink > 0.5 ? "#C9C4EE" : RED }}>
                  risk.
                </Word>
              </span>
              <div style={{ width: 104 * shieldP, display: "flex", justifyContent: "center" }}>
                {frame >= T_SHIELD && <Shield p={shieldP} />}
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ---- "Meet" ---- */}
        {frame >= T_MEET && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 150,
              textAlign: "center",
              fontFamily: nunito,
              fontWeight: 900,
              fontSize: 76,
              color: "#fff",
              textShadow: "0 6px 24px rgba(0,0,0,0.4)",
              opacity: meetIn,
              transform: `translateY(${(1 - meetIn) * 20}px)`,
            }}
          >
            Meet
          </div>
        )}

        {/* ---- Bee trail ---- */}
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: trailOpacity }}>
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.2} fill={ORANGE} opacity={0.85} />
          ))}
        </svg>

        {/* ---- Wordmark ---- */}
        <AbsoluteFill
          style={{
            clipPath: `inset(0 ${1920 - (WORD_LEFT - 20 + wipe * (WORD_RIGHT - WORD_LEFT + 40))}px 0 0)`,
            opacity: wordOpacity,
            transform: `translateY(${logoFloat}px)`,
          }}
        >
          <Img
            src={staticFile("wysebee-wordmark.svg")}
            style={{
              position: "absolute",
              left: LOGO_LEFT,
              top: LOGO_TOP,
              width: 565.6 * S,
              height: 318.6 * S,
              filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.55))",
            }}
          />
        </AbsoluteFill>

        {/* ---- Bee ---- */}
        {frame >= FLIGHT[0] && (
          <div
            style={{
              position: "absolute",
              left: bx - BEE_CX,
              top: by - BEE_CY + hover + logoFloat,
              width: BEE_W,
              height: BEE_H,
              transformOrigin: `${BEE_CX}px ${BEE_CY}px`,
              transform: `rotate(${beeTilt}deg) scale(${beeScale})`,
              filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.45))",
            }}
          >
            <Img src={staticFile("wysebee-icon.svg")} style={{ width: BEE_W, height: BEE_H }} />
          </div>
        )}

        {/* ---- URL ---- */}
        {frame >= T_URL && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 760,
              transform: `translateX(-50%) translateY(${(1 - urlIn) * 30}px) scale(${0.9 + 0.1 * urlIn})`,
              opacity: urlIn,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "20px 40px",
              borderRadius: 999,
              background: "linear-gradient(180deg, rgba(44,36,96,0.9), rgba(26,21,60,0.9))",
              border: "2px solid rgba(180,168,255,0.4)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.45), 0 0 40px rgba(124,107,247,0.3)",
              overflow: "hidden",
              fontFamily: nunito,
              fontWeight: 800,
              fontSize: 54,
              color: "#fff",
              whiteSpace: "nowrap",
            }}
          >
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12 H22 M12 2 C15 5 15 19 12 22 M12 2 C9 5 9 19 12 22" />
            </svg>
            <span>
              www.<span style={{ color: "#B4A8FF" }}>wyse</span>
              <span style={{ color: ORANGE }}>bee</span>.com
            </span>
            {/* Light sweep */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${shine * 100}%`,
                width: 120,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
                transform: "skewX(-20deg)",
              }}
            />
          </div>
        )}
      </AbsoluteFill>

      {/* Fade to black at the very end */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: endFade }} />
    </AbsoluteFill>
  );
};
