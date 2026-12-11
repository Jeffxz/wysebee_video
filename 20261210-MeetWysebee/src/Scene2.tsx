import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { Background } from "./WysebeeIntro";
import { Word } from "./Scene1";

const { fontFamily: nunito } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

// Narration: "Your browsers, computers, mobile phones and physical devices hold endless possibilities.
//             But connecting AI to them safely isn't always easy."
// Beat A (0–150): devices pop in as they're named, then sparkle with possibility.
// Beat B (150–300): an AI node tries to reach each device; every link breaks on a security problem.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RED = "#FF5470";
const CARD_BG = "linear-gradient(180deg, rgba(44,36,96,0.95) 0%, rgba(26,21,60,0.95) 100%)";
const CARD_BORDER = "1.5px solid rgba(160,150,255,0.3)";

// Timed to the narration: the first line runs ~5.5s, so beat B starts at ~6s.
const BEAT_A_OUT = 172;
const BEAT_B_IN = 182;
const AI_IN = 192;
const LINK_START = 208;
const LINK_STAGGER = 9;
const LINK_DRAW = 22;

const ROW_BOTTOM = 690; // all devices sit on this line
const LINK_END_Y = 752; // under the device labels
const ORB = { x: 960, y: 968, r: 58 };

type DeviceKey = "browser" | "computer" | "phone" | "device";
const DEVICES: { key: DeviceKey; x: number; label: string; popAt: number; problem: "lock" | "warn" | "x" }[] = [
  { key: "browser", x: 370, label: "BROWSERS", popAt: 14, problem: "lock" },
  { key: "computer", x: 850, label: "COMPUTERS", popAt: 32, problem: "warn" },
  { key: "phone", x: 1235, label: "MOBILE", popAt: 52, problem: "x" },
  { key: "device", x: 1590, label: "PHYSICAL DEVICES", popAt: 86, problem: "lock" },
];

// ---------- Device artwork ----------
const Browser: React.FC<{ t: number }> = ({ t }) => {
  const item = (i: number) => interpolate(t, [8 + i * 4, 16 + i * 4], [0, 1], clamp);
  return (
    <div style={{ width: 440, height: 300, borderRadius: 18, background: CARD_BG, border: CARD_BORDER, overflow: "hidden" }}>
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", background: "rgba(255,255,255,0.05)" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
        <div
          style={{
            marginLeft: 14,
            flex: 1,
            height: 24,
            borderRadius: 12,
            background: "rgba(255,255,255,0.08)",
            fontFamily: nunito,
            fontWeight: 700,
            fontSize: 14,
            color: "#A9A3E0",
            display: "flex",
            alignItems: "center",
            paddingLeft: 12,
          }}
        >
          your-app.com
        </div>
      </div>
      <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            height: 92,
            borderRadius: 12,
            background: "linear-gradient(90deg, #7C6BF7 0%, #A08FFF 100%)",
            opacity: item(0),
            transform: `translateY(${(1 - item(0)) * 12}px)`,
          }}
        />
        <div style={{ display: "flex", gap: 12 }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 96,
                borderRadius: 12,
                background: "rgba(255,255,255,0.08)",
                opacity: item(i),
                transform: `translateY(${(1 - item(i)) * 12}px)`,
                padding: 10,
              }}
            >
              <div style={{ width: 28, height: 28, borderRadius: 8, background: ["#F5A623", "#4EA8FF", "#3DDC97"][i - 1] }} />
              <div style={{ marginTop: 10, height: 8, width: "80%", borderRadius: 4, background: "rgba(255,255,255,0.15)" }} />
              <div style={{ marginTop: 8, height: 8, width: "55%", borderRadius: 4, background: "rgba(255,255,255,0.1)" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Computer: React.FC<{ t: number }> = ({ t }) => {
  const w1 = interpolate(t, [8, 18], [0, 1], clamp);
  const w2 = interpolate(t, [14, 24], [0, 1], clamp);
  const cx = interpolate(t, [20, 60], [250, 120], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(t, [20, 60], [190, 80], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: 390,
          height: 246,
          borderRadius: 16,
          background: "#0B0920",
          border: "8px solid #2E2770",
          position: "relative",
          overflow: "hidden",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 20%, rgba(124,107,247,0.35), transparent 60%)" }} />
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 20,
            width: 200,
            height: 130,
            borderRadius: 10,
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.15)",
            opacity: w1,
            transform: `scale(${0.85 + 0.15 * w1})`,
          }}
        >
          <div style={{ height: 20, borderBottom: "1px solid rgba(255,255,255,0.1)" }} />
          <div style={{ margin: 12, height: 8, width: "70%", borderRadius: 4, background: "rgba(255,255,255,0.2)" }} />
          <div style={{ margin: 12, height: 8, width: "50%", borderRadius: 4, background: "rgba(255,255,255,0.14)" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 70,
            width: 200,
            height: 120,
            borderRadius: 10,
            background: "rgba(245,166,35,0.18)",
            border: "1px solid rgba(255,180,60,0.45)",
            opacity: w2,
            transform: `scale(${0.85 + 0.15 * w2})`,
          }}
        />
        {/* Dock */}
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 8,
            padding: 6,
            borderRadius: 10,
            background: "rgba(255,255,255,0.08)",
          }}
        >
          {["#7C6BF7", "#4EA8FF", "#F5A623", "#3DDC97", "#FF7A9A"].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 5, background: c }} />
          ))}
        </div>
        {/* Cursor */}
        <svg width="22" height="28" viewBox="0 0 22 28" style={{ position: "absolute", left: cx, top: cy, opacity: w2 }}>
          <path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill="#fff" stroke="#120F2A" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ width: 46, height: 34, background: "linear-gradient(180deg, #2E2770, #231E58)" }} />
      <div style={{ width: 170, height: 12, borderRadius: 6, background: "#2E2770" }} />
    </div>
  );
};

const Phone: React.FC<{ t: number }> = ({ t }) => {
  const colors = ["#7C6BF7", "#F5A623", "#4EA8FF", "#3DDC97", "#FF7A9A", "#A08FFF"];
  return (
    <div
      style={{
        width: 172,
        height: 330,
        borderRadius: 32,
        background: "#0B0920",
        border: "7px solid #2E2770",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", width: 54, height: 16, borderRadius: 8, background: "#2E2770" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 90%, rgba(245,166,35,0.25), transparent 60%)" }} />
      <div style={{ position: "absolute", top: 48, left: 18, right: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {colors.map((c, i) => {
          const p = interpolate(t, [8 + i * 3, 16 + i * 3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
          return <div key={c} style={{ height: 58, borderRadius: 16, background: c, transform: `scale(${p})`, opacity: Math.min(1, p) }} />;
        })}
      </div>
      <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", width: 60, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.4)" }} />
    </div>
  );
};

// A smart thermostat stands in for "physical devices".
const Thermostat: React.FC<{ t: number }> = ({ t }) => {
  const arc = interpolate(t, [8, 50], [0, 0.62], { ...clamp, easing: Easing.out(Easing.cubic) });
  const temp = Math.round(interpolate(arc, [0, 0.62], [64, 72]));
  const R = 92;
  const C = 2 * Math.PI * R;
  const sweep = 0.75; // 270° dial
  return (
    <div style={{ width: 240, height: 240, position: "relative" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 120,
          background: "radial-gradient(circle at 35% 30%, #3A3280 0%, #1A1540 70%)",
          border: "6px solid #2E2770",
          boxShadow: "0 0 40px rgba(245,166,35,0.15)",
        }}
      />
      <svg width="240" height="240" viewBox="0 0 240 240" style={{ position: "absolute", inset: 0, transform: "rotate(135deg)" }}>
        <circle cx="120" cy="120" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" strokeDasharray={`${C * sweep} ${C}`} strokeLinecap="round" />
        <circle
          cx="120"
          cy="120"
          r={R}
          fill="none"
          stroke="#FFA531"
          strokeWidth="12"
          strokeDasharray={`${C * sweep * arc} ${C}`}
          strokeLinecap="round"
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: nunito, fontWeight: 900, fontSize: 64, color: "#fff", lineHeight: 1 }}>{temp}°</div>
        <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 15, letterSpacing: "0.25em", color: "#FFB45A", marginTop: 6 }}>HEATING</div>
      </div>
    </div>
  );
};

const DEVICE_ART: Record<DeviceKey, React.FC<{ t: number }>> = {
  browser: Browser,
  computer: Computer,
  phone: Phone,
  device: Thermostat,
};

// ---------- Problem badges ----------
const Badge: React.FC<{ kind: "lock" | "warn" | "x"; p: number; frame: number }> = ({ kind, p, frame }) => {
  const shake = p >= 1 ? Math.sin(frame * 1.3) * 2 * Math.max(0, 1 - (frame % 45) / 12) : 0;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" style={{ overflow: "visible", transform: `scale(${p}) translateX(${shake}px)` }}>
      <circle cx="32" cy="32" r="30" fill={RED} />
      <circle cx="32" cy="32" r="30" fill="none" stroke="#fff" strokeWidth="4" />
      {kind === "lock" && (
        <g fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="20" y="29" width="24" height="18" rx="4" fill="#fff" />
          <path d="M24 29 V23 a8 8 0 0 1 16 0 V29" />
        </g>
      )}
      {kind === "warn" && (
        <g>
          <path d="M32 16 L48 45 H16 Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="3" />
          <rect x="30" y="25" width="4" height="11" rx="2" fill={RED} />
          <circle cx="32" cy="40.5" r="2.4" fill={RED} />
        </g>
      )}
      {kind === "x" && (
        <path d="M22 22 L42 42 M42 22 L22 42" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      )}
    </svg>
  );
};

// Cubic from the AI orb up to a point under a device.
const linkCurve = (x: number) => {
  const p0 = [ORB.x, ORB.y - ORB.r - 6];
  const p1 = [ORB.x + (x - ORB.x) * 0.25, ORB.y - 170];
  const p2 = [x, LINK_END_Y + 60];
  const p3 = [x, LINK_END_Y];
  const at = (t: number) => {
    const u = 1 - t;
    return [0, 1].map(
      (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k],
    ) as [number, number];
  };
  return { d: `M${p0[0]} ${p0[1]} C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`, at };
};
const BREAK_AT = 0.8; // links never make it the whole way

// ---------- Sparkles for "endless possibilities" ----------
const SPARKLES = Array.from({ length: 34 }, (_, i) => ({
  x: 110 + random(`sx${i}`) * 1700,
  y: 340 + random(`sy${i}`) * 520,
  size: 18 + random(`ss${i}`) * 26,
  delay: random(`sd${i}`) * 40,
  color: random(`sc${i}`) > 0.5 ? "#FFC24A" : "#B4A8FF",
}));

const Sparkle: React.FC<{ size: number; color: string; o: number }> = ({ size, color, o }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{ opacity: o, filter: `drop-shadow(0 0 6px ${color})` }}>
    <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill={color} />
  </svg>
);

const centerLine: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  display: "flex",
  justifyContent: "center",
  gap: "0 20px",
  fontFamily: nunito,
  fontWeight: 900,
  color: "#fff",
  textShadow: "0 6px 24px rgba(0,0,0,0.4)",
  whiteSpace: "nowrap",
};

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const camera = interpolate(frame, [0, 300], [1, 1.03]);

  const aOut = interpolate(frame, [BEAT_A_OUT - 8, BEAT_A_OUT + 4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sparkleFade = interpolate(frame, [BEAT_A_OUT - 6, BEAT_A_OUT + 10], [1, 0], clamp);

  const orbIn = spring({ frame: frame - AI_IN, fps, config: { damping: 12, stiffness: 120 } });

  // Highlight each device word as its device pops in.
  const hl = (at: number): React.CSSProperties => {
    const h = interpolate(frame, [at, at + 6], [0, 1], clamp);
    return { color: h > 0.5 ? "#FFC24A" : "#fff" };
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 400} />

        {/* Sparkles */}
        <AbsoluteFill style={{ opacity: sparkleFade }}>
          {SPARKLES.map((s, i) => {
            const local = frame - 124 - s.delay;
            const o = local < 0 ? 0 : 0.35 + 0.65 * Math.abs(Math.sin(local / 9 + i));
            const sc = interpolate(local, [0, 8], [0, 1], clamp);
            return (
              <div key={i} style={{ position: "absolute", left: s.x, top: s.y - local * 0.4, transform: `scale(${sc})` }}>
                <Sparkle size={s.size} color={s.color} o={o} />
              </div>
            );
          })}
        </AbsoluteFill>

        {/* Links from the AI orb (drawn under the devices) */}
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            {DEVICES.map((d, i) => {
              const start = LINK_START + i * LINK_STAGGER;
              const prog = interpolate(frame, [start, start + LINK_DRAW], [0, BREAK_AT], { ...clamp, easing: Easing.out(Easing.quad) });
              return (
                <mask id={`linkMask${i}`} key={i} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
                  <path
                    d={linkCurve(d.x).d}
                    stroke="#fff"
                    strokeWidth="14"
                    fill="none"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - prog}
                  />
                </mask>
              );
            })}
          </defs>
          {DEVICES.map((d, i) => {
            const start = LINK_START + i * LINK_STAGGER;
            const broken = frame >= start + LINK_DRAW;
            const flicker = broken ? 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.9 + i)) : 1;
            return (
              <path
                key={i}
                d={linkCurve(d.x).d}
                fill="none"
                stroke={broken ? RED : "#A99CFF"}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="2 14"
                strokeDashoffset={-frame * 1.5}
                mask={`url(#linkMask${i})`}
                opacity={flicker}
              />
            );
          })}
        </svg>

        {/* Devices */}
        {DEVICES.map((d, i) => {
          const p = spring({ frame: frame - d.popAt, fps, config: { damping: 13, stiffness: 140 } });
          const Art = DEVICE_ART[d.key];
          const brokenAt = LINK_START + i * LINK_STAGGER + LINK_DRAW;
          const dim = interpolate(frame, [brokenAt, brokenAt + 8], [0, 1], clamp);
          const bob = Math.sin((frame + i * 20) / 22) * 5;
          return (
            <div
              key={d.key}
              style={{
                position: "absolute",
                left: d.x,
                top: ROW_BOTTOM,
                transform: `translate(-50%, -100%) translateY(${(1 - p) * 60 + bob}px) scale(${0.6 + 0.4 * p})`,
                transformOrigin: "50% 100%",
                opacity: Math.min(1, p * 1.4),
                filter: `drop-shadow(0 20px 30px rgba(0,0,0,0.45)) drop-shadow(0 0 ${dim * 18}px rgba(255,84,112,${dim * 0.55})) brightness(${1 - dim * 0.3})`,
              }}
            >
              <Art t={frame - d.popAt} />
            </div>
          );
        })}

        {/* Device labels */}
        {DEVICES.map((d) => {
          const p = interpolate(frame, [d.popAt + 6, d.popAt + 16], [0, 1], clamp);
          return (
            <div
              key={d.label}
              style={{
                position: "absolute",
                left: d.x,
                top: ROW_BOTTOM + 22,
                transform: "translateX(-50%)",
                fontFamily: montserrat,
                fontWeight: 700,
                fontSize: 19,
                letterSpacing: "0.28em",
                color: "#A39CE0",
                opacity: p,
                whiteSpace: "nowrap",
              }}
            >
              {d.label}
            </div>
          );
        })}

        {/* Problem badges where each link breaks */}
        {DEVICES.map((d, i) => {
          const at = LINK_START + i * LINK_STAGGER + LINK_DRAW;
          const p = spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 200 } });
          const [bx, by] = linkCurve(d.x).at(BREAK_AT);
          if (frame < at) return null;
          return (
            <div key={i} style={{ position: "absolute", left: bx - 32, top: by - 32 }}>
              <Badge kind={d.problem} p={p} frame={frame} />
            </div>
          );
        })}

        {/* AI orb */}
        {frame >= AI_IN && (
          <div
            style={{
              position: "absolute",
              left: ORB.x - ORB.r,
              top: ORB.y - ORB.r,
              width: ORB.r * 2,
              height: ORB.r * 2,
              transform: `scale(${orbIn})`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -18 - 8 * Math.sin(frame / 6),
                borderRadius: "50%",
                border: "2px solid rgba(160,150,255,0.45)",
              }}
            />
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: "radial-gradient(circle at 35% 30%, #A99CFF 0%, #6B57E8 60%, #4A3BB8 100%)",
                boxShadow: "0 0 50px rgba(124,107,247,0.7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: nunito,
                fontWeight: 900,
                fontSize: 46,
                color: "#fff",
              }}
            >
              AI
            </div>
          </div>
        )}

        {/* ---- Beat A text ---- */}
        {frame < BEAT_A_OUT + 6 && (
          <AbsoluteFill style={{ opacity: 1 - aOut, transform: `translateY(${-40 * aOut}px)`, filter: `blur(${aOut * 10}px)` }}>
            <div style={{ ...centerLine, top: 100, fontSize: 52 }}>
              <Word frame={frame} fps={fps} at={4}>Your</Word>
              <Word frame={frame} fps={fps} at={12} style={hl(DEVICES[0].popAt)}>browsers,</Word>
              <Word frame={frame} fps={fps} at={30} style={hl(DEVICES[1].popAt)}>computers,</Word>
              <Word frame={frame} fps={fps} at={50} style={hl(DEVICES[2].popAt)}>mobile phones</Word>
              <Word frame={frame} fps={fps} at={76}>and</Word>
              <Word frame={frame} fps={fps} at={84} style={hl(DEVICES[3].popAt)}>physical devices</Word>
            </div>
            <div style={{ ...centerLine, top: 172, fontSize: 104 }}>
              <Word frame={frame} fps={fps} at={118}>hold</Word>
              <Word frame={frame} fps={fps} at={126} accent>endless</Word>
              <Word frame={frame} fps={fps} at={140} accent>possibilities.</Word>
            </div>
          </AbsoluteFill>
        )}

        {/* ---- Beat B text ---- */}
        {frame >= BEAT_B_IN && (
          <AbsoluteFill>
            <div style={{ ...centerLine, top: 100, fontSize: 64 }}>
              {["But", "connecting", "AI", "to", "them"].map((w, i) => (
                <Word key={i} frame={frame} fps={fps} at={BEAT_B_IN + i * 3}>
                  {w}
                </Word>
              ))}
            </div>
            <div style={{ ...centerLine, top: 180, fontSize: 104 }}>
              <Word frame={frame} fps={fps} at={BEAT_B_IN + 18} accent>safely</Word>
              <Word frame={frame} fps={fps} at={BEAT_B_IN + 24}>isn't</Word>
              <Word frame={frame} fps={fps} at={BEAT_B_IN + 28}>always</Word>
              <Word frame={frame} fps={fps} at={BEAT_B_IN + 32}>easy.</Word>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
