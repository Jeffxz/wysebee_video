import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { Background } from "./WysebeeIntro";
import { Word } from "./Scene1";

const { fontFamily: nunito } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

// Narration: "Meet Wysebee. A secure platform that connects the AI assistants
//             you already use to the devices you choose."
// Beat A (0–70): "Meet" + the WyseBee logo, big and centred.
// Beat B (60–300): the logo shrinks into a secure hub; AI assistants on the left,
//                  the devices you switch on at the right, live links through the hub.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#3DDC97";
const PANEL_BG = "linear-gradient(180deg, rgba(44,36,96,0.92) 0%, rgba(26,21,60,0.92) 100%)";
const PANEL_BORDER = "1.5px solid rgba(160,150,255,0.28)";

const LOGO_MOVE = [58, 84] as const;
const TEXT_B = 74;

// ---------- Layout ----------
const HUB = { x: 960, y: 640, w: 430, h: 290 };
const LEFT_X = 330; // assistant pills centre
const RIGHT_X = 1575; // device rows centre
const PILL_W = 320;
const ROW_W = 390;

const ASSISTANTS = [
  { name: "Claude", color: "#D97757", y: 520, at: 104 },
  { name: "ChatGPT", color: "#10A37F", y: 640, at: 110 },
  { name: "Copilot", color: "#4EA8FF", y: 760, at: 116 },
];
const LEFT_LINES_AT = 126;

export type DevIcon = "browser" | "computer" | "phone" | "device";
const DEVICES: { name: string; icon: DevIcon; y: number; at: number; on: number | null }[] = [
  { name: "Browser", icon: "browser", y: 470, at: 134, on: 160 },
  { name: "Computer", icon: "computer", y: 585, at: 140, on: null }, // left off: you choose
  { name: "Mobile", icon: "phone", y: 700, at: 146, on: 172 },
  { name: "Physical device", icon: "device", y: 815, at: 152, on: 184 },
];

// Logo (full lockup with bee): viewBox 565.6 x 318.6, artwork centre ≈ (284, 144).
const LOGO_VB = { w: 565.6, h: 318.6, cx: 284, cy: 144 };

// ---------- Geometry helpers ----------
type Pt = [number, number];
const cubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt) => {
  const at = (t: number): Pt => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) as Pt;
  };
  return { d: `M${p0[0]} ${p0[1]} C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`, at };
};
const leftLink = (y: number) => {
  const a: Pt = [LEFT_X + PILL_W / 2, y];
  const b: Pt = [HUB.x - HUB.w / 2, HUB.y];
  return cubic(a, [a[0] + 140, y], [b[0] - 140, b[1]], b);
};
const rightLink = (y: number) => {
  const a: Pt = [HUB.x + HUB.w / 2, HUB.y];
  const b: Pt = [RIGHT_X - ROW_W / 2, y];
  return cubic(a, [a[0] + 140, a[1]], [b[0] - 140, y], b);
};

// ---------- Small pieces ----------
export const DeviceGlyph: React.FC<{ kind: DevIcon; color: string }> = ({ kind, color }) => (
  <svg width="44" height="44" viewBox="0 0 44 44" style={{ flexShrink: 0 }} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {kind === "browser" && (
      <>
        <rect x="4" y="8" width="36" height="28" rx="4" />
        <path d="M4 16 H40" />
        <circle cx="9" cy="12" r="0.8" fill={color} />
        <circle cx="13" cy="12" r="0.8" fill={color} />
      </>
    )}
    {kind === "computer" && (
      <>
        <rect x="5" y="7" width="34" height="23" rx="3" />
        <path d="M18 30 L16 37 H28 L26 30" />
      </>
    )}
    {kind === "phone" && (
      <>
        <rect x="12" y="4" width="20" height="36" rx="5" />
        <path d="M19 35 H25" />
      </>
    )}
    {kind === "device" && (
      <>
        <circle cx="22" cy="22" r="16" />
        <path d="M12 30 A12 12 0 1 1 32 30" stroke={color} />
        <circle cx="22" cy="22" r="3" fill={color} />
      </>
    )}
  </svg>
);

export const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div
    style={{
      width: 66,
      height: 38,
      borderRadius: 19,
      background: on > 0.5 ? GREEN : "rgba(255,255,255,0.14)",
      boxShadow: on > 0.5 ? `0 0 16px ${GREEN}88` : "none",
      position: "relative",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 4,
        left: 4 + on * 28,
        width: 30,
        height: 30,
        borderRadius: 15,
        background: "#fff",
        boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
      }}
    />
  </div>
);

const ColumnHeader: React.FC<{ x: number; y: number; text: string; p: number }> = ({ x, y, text, p }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, ${(1 - p) * 10}px)`,
      opacity: p,
      fontFamily: montserrat,
      fontWeight: 700,
      fontSize: 20,
      letterSpacing: "0.3em",
      color: "#F5A623",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

const Pulses: React.FC<{ curve: ReturnType<typeof cubic>; frame: number; start: number; color: string; speed?: number }> = ({
  curve,
  frame,
  start,
  color,
  speed = 42,
}) => {
  if (frame < start) return null;
  return (
    <>
      {[0, 0.5].map((off) => {
        const t = (((frame - start) / speed + off) % 1 + 1) % 1;
        const [x, y] = curve.at(t);
        const o = Math.sin(t * Math.PI);
        return (
          <g key={off} opacity={o}>
            <circle cx={x} cy={y} r={14} fill={color} opacity={0.25} />
            <circle cx={x} cy={y} r={6.5} fill="#fff" />
          </g>
        );
      })}
    </>
  );
};

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const camera = interpolate(frame, [0, 300], [1, 1.03]);

  // ---- Logo: pops in big, then glides into the hub ----
  const logoPop = spring({ frame: frame - 8, fps, config: { damping: 12, stiffness: 110 } });
  const move = interpolate(frame, LOGO_MOVE, [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const logoW = interpolate(move, [0, 1], [980, 340]);
  const logoCx = 960;
  const logoCy = interpolate(move, [0, 1], [600, HUB.y - 32]);
  const logoH = (logoW * LOGO_VB.h) / LOGO_VB.w;
  const logoLeft = logoCx - (LOGO_VB.cx / LOGO_VB.w) * logoW;
  const logoTop = logoCy - (LOGO_VB.cy / LOGO_VB.h) * logoH;
  const logoGlow = frame < LOGO_MOVE[0] ? 0.6 + 0.4 * Math.sin(frame / 8) : 0.35;

  const meetOut = interpolate(frame, [LOGO_MOVE[0] - 4, LOGO_MOVE[0] + 8], [0, 1], clamp);

  // ---- Hub card ----
  const hubIn = spring({ frame: frame - (LOGO_MOVE[1] - 10), fps, config: { damping: 16, stiffness: 120 } });
  const secureIn = spring({ frame: frame - 96, fps, config: { damping: 11, stiffness: 160 } });
  const ring = (frame % 50) / 50;

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 700} />

        {/* Links */}
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            {/* userSpaceOnUse: a perfectly horizontal link has a zero-height box, which breaks bounding-box gradients */}
            <linearGradient id="leftGrad" gradientUnits="userSpaceOnUse" x1={LEFT_X + PILL_W / 2} y1="0" x2={HUB.x - HUB.w / 2} y2="0">
              <stop offset="0%" stopColor="#8E80FF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8E80FF" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="rightGrad" gradientUnits="userSpaceOnUse" x1={HUB.x + HUB.w / 2} y1="0" x2={RIGHT_X - ROW_W / 2} y2="0">
              <stop offset="0%" stopColor="#FFB02E" stopOpacity="1" />
              <stop offset="100%" stopColor={GREEN} stopOpacity="0.9" />
            </linearGradient>
          </defs>
          {ASSISTANTS.map((a, i) => {
            const c = leftLink(a.y);
            const draw = interpolate(frame, [LEFT_LINES_AT + i * 4, LEFT_LINES_AT + i * 4 + 16], [0, 1], {
              ...clamp,
              easing: Easing.out(Easing.cubic),
            });
            return (
              <g key={a.name}>
                <path d={c.d} fill="none" stroke="url(#leftGrad)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
                <Pulses curve={c} frame={frame} start={LEFT_LINES_AT + i * 4 + 16 + i * 7} color="#A99CFF" />
              </g>
            );
          })}
          {DEVICES.map((d) => {
            const c = rightLink(d.y);
            if (d.on === null) {
              const o = interpolate(frame, [d.at + 6, d.at + 16], [0, 0.35], clamp);
              return <path key={d.name} d={c.d} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeDasharray="3 12" strokeLinecap="round" opacity={o} />;
            }
            const draw = interpolate(frame, [d.on + 4, d.on + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            return (
              <g key={d.name}>
                <path d={c.d} fill="none" stroke="url(#rightGrad)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
                <Pulses curve={c} frame={frame} start={d.on + 20} color="#FFB02E" />
              </g>
            );
          })}
        </svg>

        {/* Hub card */}
        <div
          style={{
            position: "absolute",
            left: HUB.x - HUB.w / 2,
            top: HUB.y - HUB.h / 2,
            width: HUB.w,
            height: HUB.h,
            borderRadius: 44,
            background: PANEL_BG,
            border: "2px solid rgba(180,168,255,0.45)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(124,107,247,0.35)",
            opacity: hubIn,
            transform: `scale(${0.85 + 0.15 * hubIn})`,
          }}
        >
          {/* Expanding pulse ring */}
          <div
            style={{
              position: "absolute",
              inset: -ring * 40,
              borderRadius: 44 + ring * 40,
              border: `2px solid rgba(160,150,255,${0.5 * (1 - ring) * hubIn})`,
            }}
          />
          {/* Secure chip */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 30,
              transform: `translateX(-50%) scale(${secureIn})`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 20px",
              borderRadius: 999,
              background: "rgba(61,220,151,0.14)",
              border: `1.5px solid ${GREEN}`,
              boxShadow: `0 0 20px ${GREEN}55`,
              whiteSpace: "nowrap",
            }}
          >
            <svg width="24" height="26" viewBox="0 0 24 26">
              <path d="M12 1 L22 5 V12 C22 19 17 23 12 25 C7 23 2 19 2 12 V5 Z" fill={GREEN} />
              <path d="M7 13 L11 17 L17 9" fill="none" stroke="#0E2A1E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 18, letterSpacing: "0.22em", color: GREEN }}>
              SECURE PLATFORM
            </span>
          </div>
        </div>

        {/* Logo (moves from hero position into the hub) */}
        <div
          style={{
            position: "absolute",
            left: logoLeft,
            top: logoTop,
            width: logoW,
            height: logoH,
            opacity: Math.min(1, logoPop * 1.3),
            transform: `scale(${0.7 + 0.3 * logoPop})`,
            filter: `drop-shadow(0 ${logoW / 60}px ${logoW / 40}px rgba(0,0,0,0.55)) drop-shadow(0 0 ${logoW / 18}px rgba(124,107,247,${logoGlow * 0.6}))`,
          }}
        >
          <Img src={staticFile("wysebee-logo.svg")} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* "Meet" */}
        {frame < LOGO_MOVE[0] + 10 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 250,
              display: "flex",
              justifyContent: "center",
              fontFamily: nunito,
              fontWeight: 900,
              fontSize: 96,
              color: "#fff",
              textShadow: "0 6px 24px rgba(0,0,0,0.4)",
              opacity: 1 - meetOut,
              transform: `translateY(${-30 * meetOut}px)`,
            }}
          >
            <Word frame={frame} fps={fps} at={2}>Meet</Word>
          </div>
        )}

        {/* Column headers */}
        <ColumnHeader x={LEFT_X} y={400} text="YOUR AI ASSISTANTS" p={interpolate(frame, [98, 110], [0, 1], clamp)} />
        <ColumnHeader x={RIGHT_X} y={378} text="DEVICES YOU CHOOSE" p={interpolate(frame, [128, 140], [0, 1], clamp)} />

        {/* Assistant pills */}
        {ASSISTANTS.map((a) => {
          const p = spring({ frame: frame - a.at, fps, config: { damping: 13, stiffness: 150 } });
          return (
            <div
              key={a.name}
              style={{
                position: "absolute",
                left: LEFT_X - PILL_W / 2,
                top: a.y - 42,
                width: PILL_W,
                height: 84,
                borderRadius: 42,
                background: PANEL_BG,
                border: PANEL_BORDER,
                boxShadow: "0 14px 34px rgba(0,0,0,0.4)",
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "0 28px",
                opacity: Math.min(1, p * 1.4),
                transform: `translateX(${(1 - p) * -60}px) scale(${0.85 + 0.15 * p})`,
                fontFamily: nunito,
                fontWeight: 800,
                fontSize: 34,
                color: "#fff",
              }}
            >
              <div style={{ width: 22, height: 22, borderRadius: 11, background: a.color, boxShadow: `0 0 14px ${a.color}` }} />
              {a.name}
            </div>
          );
        })}

        {/* Device rows with toggles */}
        {DEVICES.map((d) => {
          const p = spring({ frame: frame - d.at, fps, config: { damping: 13, stiffness: 150 } });
          const on = d.on === null ? 0 : interpolate(frame, [d.on, d.on + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          return (
            <div
              key={d.name}
              style={{
                position: "absolute",
                left: RIGHT_X - ROW_W / 2,
                top: d.y - 44,
                width: ROW_W,
                height: 88,
                borderRadius: 24,
                background: PANEL_BG,
                border: on > 0.5 ? `1.5px solid ${GREEN}99` : PANEL_BORDER,
                boxShadow: `0 14px 34px rgba(0,0,0,0.4)${on > 0.5 ? `, 0 0 24px ${GREEN}33` : ""}`,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "0 20px",
                opacity: Math.min(1, p * 1.4) * (d.on === null && frame > 170 ? 0.6 : 1),
                transform: `translateX(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})`,
                fontFamily: nunito,
                fontWeight: 800,
                fontSize: 28,
                color: "#fff",
              }}
            >
              <DeviceGlyph kind={d.icon} color={on > 0.5 ? "#FFC24A" : "#A39CE0"} />
              <span style={{ flex: 1, whiteSpace: "nowrap" }}>{d.name}</span>
              <Toggle on={on} />
            </div>
          );
        })}

        {/* ---- Beat B text ---- */}
        {frame >= TEXT_B && (
          <AbsoluteFill>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 60,
                display: "flex",
                justifyContent: "center",
                gap: "0 20px",
                fontFamily: nunito,
                fontWeight: 900,
                fontSize: 72,
                color: "#fff",
                textShadow: "0 6px 24px rgba(0,0,0,0.4)",
                whiteSpace: "nowrap",
              }}
            >
              <Word frame={frame} fps={fps} at={TEXT_B}>A</Word>
              <Word frame={frame} fps={fps} at={TEXT_B + 4} accent>secure</Word>
              <Word frame={frame} fps={fps} at={TEXT_B + 9}>platform</Word>
              <Word frame={frame} fps={fps} at={TEXT_B + 13}>that</Word>
              <Word frame={frame} fps={fps} at={TEXT_B + 17}>connects</Word>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 158,
                display: "flex",
                justifyContent: "center",
                gap: "0 16px",
                fontFamily: nunito,
                fontWeight: 800,
                fontSize: 50,
                color: "#E6E3FF",
                textShadow: "0 6px 24px rgba(0,0,0,0.4)",
                whiteSpace: "nowrap",
              }}
            >
              {["the", "AI assistants", "you", "already", "use", "to", "the", "devices", "you", "choose."].map((w, i) => (
                <Word
                  key={i}
                  frame={frame}
                  fps={fps}
                  at={96 + i * 4}
                  accent={i >= 7}
                  style={i === 1 ? { color: "#B4A8FF" } : undefined}
                >
                  {w}
                </Word>
              ))}
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
