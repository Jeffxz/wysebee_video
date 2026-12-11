import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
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
const MONO = "Menlo, 'SF Mono', Consolas, monospace";

// Narration: "Automate web testing. Operate remote computers.
//             Interact with mobile applications. Even control embedded devices."
// Four cards; each lights up and plays a short demo as its line is spoken.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#3DDC97";
const BEAT = 70;
const FIRST = 14;

type CapKey = "web" | "remote" | "mobile" | "embedded";
const CAPS: { key: CapKey; title: string; color: string; words: string[]; accentFrom: number; done: string }[] = [
  { key: "web", title: "Web testing", color: "#8E80FF", words: ["Automate", "web", "testing."], accentFrom: 1, done: "Test passed" },
  { key: "remote", title: "Remote computers", color: "#4EA8FF", words: ["Operate", "remote", "computers."], accentFrom: 1, done: "Update installed" },
  { key: "mobile", title: "Mobile apps", color: "#F5A623", words: ["Interact", "with", "mobile", "applications."], accentFrom: 2, done: "Order placed" },
  { key: "embedded", title: "Embedded devices", color: GREEN, words: ["Even", "control", "embedded", "devices."], accentFrom: 2, done: "Device responding" },
];
const beatStart = (i: number) => FIRST + i * BEAT;

const CARD_W = 400;
const CARD_H = 600;
const GAP = 30;
const CARDS_LEFT = (1920 - (4 * CARD_W + 3 * GAP)) / 2;
const CARDS_TOP = 330;
const DEMO_W = CARD_W - 32;
const DEMO_H = 430;

// ---------- Shared bits ----------
const Cursor: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width="26" height="32" viewBox="0 0 22 28" style={{ position: "absolute", left: x, top: y, opacity: o, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.5))" }}>
    <path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill="#fff" stroke="#120F2A" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const Ripple: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = "#fff" }) => {
  if (t < 0 || t > 14) return null;
  const r = interpolate(t, [0, 14], [6, 34]);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `3px solid ${color}`,
        opacity: 1 - t / 14,
      }}
    />
  );
};

const typed = (text: string, t: number, start: number, perChar = 1) =>
  text.slice(0, Math.max(0, Math.min(text.length, Math.floor((t - start) / perChar))));

// ---------- Demo 1: web testing ----------
const WebDemo: React.FC<{ t: number }> = ({ t }) => {
  const email = typed("jane@acme.com", t, 6, 1);
  const dots = Math.max(0, Math.min(8, Math.floor((t - 22) / 1.2)));
  const cx = interpolate(t, [28, 42], [300, 196], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(t, [28, 42], [400, 318], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const press = t >= 44 && t < 48 ? 0.95 : 1;
  const toast = spring({ frame: t - 50, fps: 30, config: { damping: 14, stiffness: 160 } });
  const field = (label: string, value: string, active: boolean) => (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 15, color: "#9C95D6", fontWeight: 700, marginBottom: 6 }}>{label}</div>
      <div
        style={{
          height: 46,
          borderRadius: 10,
          background: "rgba(255,255,255,0.06)",
          border: `1.5px solid ${active ? "#8E80FF" : "rgba(255,255,255,0.12)"}`,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          fontSize: 19,
          color: "#fff",
          fontWeight: 700,
        }}
      >
        {value}
        {active && Math.floor(t / 8) % 2 === 0 && <span style={{ width: 2, height: 22, background: "#fff", marginLeft: 2 }} />}
      </div>
    </div>
  );
  return (
    <div style={{ width: DEMO_W, height: DEMO_H, borderRadius: 16, background: "#141033", border: "1.5px solid rgba(255,255,255,0.1)", overflow: "hidden", position: "relative", fontFamily: nunito }}>
      <div style={{ height: 38, display: "flex", alignItems: "center", gap: 7, padding: "0 14px", background: "rgba(255,255,255,0.05)" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
        ))}
        <div style={{ marginLeft: 10, flex: 1, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.08)", fontSize: 13, color: "#A9A3E0", display: "flex", alignItems: "center", paddingLeft: 10, fontWeight: 700 }}>
          your-app.com/login
        </div>
      </div>
      <div style={{ padding: "18px 26px" }}>
        <div style={{ fontSize: 28, fontWeight: 900, color: "#fff" }}>Sign in</div>
        {field("Email", email, t >= 6 && t < 22)}
        {field("Password", "•".repeat(dots), t >= 22 && t < 34)}
        <div
          style={{
            marginTop: 22,
            height: 50,
            borderRadius: 12,
            background: "linear-gradient(180deg, #8E80FF, #6B57E8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: 900,
            color: "#fff",
            transform: `scale(${press})`,
          }}
        >
          Log in
        </div>
      </div>
      <Ripple x={204} y={322} t={t - 44} />
      {t >= 26 && t < 70 && <Cursor x={cx} y={cy} o={interpolate(t, [26, 30, 60, 66], [0, 1, 1, 0], clamp)} />}
      <div
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 18,
          height: 48,
          borderRadius: 12,
          background: "rgba(61,220,151,0.15)",
          border: `1.5px solid ${GREEN}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontSize: 18,
          fontWeight: 800,
          color: GREEN,
          opacity: toast,
          transform: `translateY(${(1 - toast) * 30}px)`,
        }}
      >
        ✓ Login flow verified
      </div>
    </div>
  );
};

// ---------- Demo 2: remote computer ----------
const TERMINAL: { text: string; at: number; color?: string; prompt?: boolean }[] = [
  { text: "wysebee connect office-pc-02", at: 2, prompt: true },
  { text: "✓ Secure session started", at: 16, color: GREEN },
  { text: "open Settings › Updates", at: 22, prompt: true },
  { text: "install update 2.4.1", at: 32, prompt: true },
];
const RemoteDemo: React.FC<{ t: number }> = ({ t }) => {
  const progress = interpolate(t, [44, 60], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const doneLine = spring({ frame: t - 61, fps: 30, config: { damping: 200 }, durationInFrames: 8 });
  const bars = 4;
  return (
    <div style={{ width: DEMO_W, height: DEMO_H, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: DEMO_W, height: 340, borderRadius: 14, background: "#07061A", border: "7px solid #2E2770", overflow: "hidden", position: "relative" }}>
        <div style={{ height: 34, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", background: "rgba(78,168,255,0.12)", fontFamily: montserrat, fontWeight: 700, fontSize: 12, letterSpacing: "0.12em", color: "#9CCBFF" }}>
          <svg width="18" height="14" viewBox="0 0 18 14">
            {Array.from({ length: bars }, (_, i) => (
              <rect key={i} x={i * 4.5} y={12 - (i + 1) * 3} width="3" height={(i + 1) * 3} rx="1" fill={t > 16 ? GREEN : "rgba(255,255,255,0.3)"} />
            ))}
          </svg>
          OFFICE-PC-02 · REMOTE
        </div>
        <div style={{ padding: "12px 14px", fontFamily: MONO, fontSize: 15.5, lineHeight: 1.75, color: "#E6E3FF" }}>
          {TERMINAL.map((l, i) =>
            t >= l.at ? (
              <div key={i} style={{ color: l.color ?? "#E6E3FF", whiteSpace: "nowrap" }}>
                {l.prompt && <span style={{ color: "#4EA8FF" }}>$ </span>}
                {l.prompt ? typed(l.text, t, l.at, 0.45) : l.text}
              </div>
            ) : null,
          )}
          {t >= 44 && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
              <div style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                <div style={{ width: `${progress * 100}%`, height: "100%", background: "linear-gradient(90deg, #4EA8FF, #8E80FF)" }} />
              </div>
              <span style={{ width: 48, textAlign: "right" }}>{Math.round(progress * 100)}%</span>
            </div>
          )}
          {t >= 61 && <div style={{ color: GREEN, opacity: doneLine }}>✓ Update installed</div>}
        </div>
      </div>
      <div style={{ width: 46, height: 30, background: "linear-gradient(180deg, #2E2770, #231E58)" }} />
      <div style={{ width: 170, height: 12, borderRadius: 6, background: "#2E2770" }} />
    </div>
  );
};

// ---------- Demo 3: mobile app ----------
const MobileDemo: React.FC<{ t: number }> = ({ t }) => {
  const toCart = interpolate(t, [24, 32], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const toDone = interpolate(t, [46, 54], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const shift = (toCart + toDone) * -100;
  const doneP = spring({ frame: t - 54, fps: 30, config: { damping: 10, stiffness: 160 } });
  const fingerX = t < 36 ? 105 : interpolate(t, [36, 42], [105, 105], clamp);
  const fingerY = t < 36 ? interpolate(t, [10, 18], [380, 300], { ...clamp, easing: Easing.out(Easing.cubic) }) : interpolate(t, [34, 42], [380, 316], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fingerO = interpolate(t, [8, 12, 22, 26, 34, 38, 44, 48], [0, 1, 1, 0, 0, 1, 1, 0], clamp);
  const screen: React.CSSProperties = { position: "absolute", top: 0, width: "100%", height: "100%", padding: "34px 14px 14px", boxSizing: "border-box", fontFamily: nunito, color: "#fff" };
  const btn = (label: string, press: boolean): React.CSSProperties => ({
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 26,
    height: 46,
    borderRadius: 14,
    background: "linear-gradient(180deg, #FFC24A, #FF9A1F)",
    color: "#2A1600",
    fontWeight: 900,
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transform: `scale(${press ? 0.95 : 1})`,
  });
  return (
    <div style={{ width: DEMO_W, height: DEMO_H, display: "flex", justifyContent: "center" }}>
      <div style={{ width: 212, height: 420, borderRadius: 34, background: "#0B0920", border: "7px solid #2E2770", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", width: 60, height: 16, borderRadius: 8, background: "#2E2770", zIndex: 2 }} />
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${shift}%)` }}>
          {/* Product */}
          <div style={{ ...screen, left: 0 }}>
            <div style={{ fontWeight: 900, fontSize: 20 }}>Shop</div>
            <div style={{ marginTop: 10, height: 150, borderRadius: 16, background: "linear-gradient(135deg, #8E80FF, #F5A623)" }} />
            <div style={{ marginTop: 12, fontWeight: 800, fontSize: 18 }}>Honey Jar</div>
            <div style={{ fontWeight: 900, fontSize: 22, color: "#FFC24A" }}>$12.00</div>
            <div style={btn("Add to cart", t >= 18 && t < 22)}>Add to cart</div>
          </div>
          {/* Cart */}
          <div style={{ ...screen, left: "100%" }}>
            <div style={{ fontWeight: 900, fontSize: 20 }}>Cart (1)</div>
            <div style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 14, background: "rgba(255,255,255,0.07)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: "linear-gradient(135deg, #8E80FF, #F5A623)" }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>Honey Jar</div>
                <div style={{ fontWeight: 900, fontSize: 16, color: "#FFC24A" }}>$12.00</div>
              </div>
            </div>
            <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 16, color: "#B9B2FF" }}>
              <span>Total</span>
              <span style={{ color: "#fff" }}>$12.00</span>
            </div>
            <div style={btn("Checkout", t >= 42 && t < 46)}>Checkout</div>
          </div>
          {/* Done */}
          <div style={{ ...screen, left: "200%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: `scale(${doneP})` }}>
              <circle cx="48" cy="48" r="44" fill={GREEN} />
              <path d="M28 49 L42 62 L68 34" fill="none" stroke="#0E2A1E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ fontWeight: 900, fontSize: 22 }}>Order placed</div>
          </div>
        </div>
        {/* Finger */}
        <div
          style={{
            position: "absolute",
            left: fingerX - 20,
            top: fingerY - 20,
            width: 40,
            height: 40,
            borderRadius: 20,
            background: "rgba(255,255,255,0.35)",
            border: "2px solid rgba(255,255,255,0.8)",
            opacity: fingerO,
            zIndex: 3,
          }}
        />
        <Ripple x={105} y={366} t={t - 18} />
        <Ripple x={105} y={366} t={t - 42} />
      </div>
    </div>
  );
};

// ---------- Demo 4: embedded board ----------
const LEDS = [
  { color: "#FF5470", at: 10 },
  { color: "#FFC24A", at: 18 },
  { color: GREEN, at: 26 },
  { color: "#4EA8FF", at: 34 },
];
const TRACES = [
  "M150 150 H110 V70 H40",
  "M150 180 H70 V230 H30",
  "M230 140 H260 V70 H300",
  "M230 190 H300 V250",
];
const EmbeddedDemo: React.FC<{ t: number }> = ({ t }) => {
  const live = t >= 4;
  const wave = Array.from({ length: 60 }, (_, i) => {
    const x = i * (DEMO_W - 40) / 59;
    const amp = live ? 16 : 1;
    const y = 30 + Math.sin(i / 3.2 - t / 3) * amp * Math.min(1, Math.max(0, (t - 40) / 10) + 0.15);
    return `${x},${y}`;
  }).join(" ");
  return (
    <div style={{ width: DEMO_W, height: DEMO_H, position: "relative" }}>
      <div style={{ width: DEMO_W, height: 300, borderRadius: 18, background: "linear-gradient(160deg, #0F4A38 0%, #0A2E24 100%)", border: "2px solid #1E7A5C", position: "relative", overflow: "hidden" }}>
        {/* Mounting holes */}
        {[
          [14, 14],
          [DEMO_W - 30, 14],
          [14, 270],
          [DEMO_W - 30, 270],
        ].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 16, height: 16, borderRadius: 8, border: "3px solid #C9A84C", background: "#071C16" }} />
        ))}
        <svg width={DEMO_W} height="300" style={{ position: "absolute", inset: 0 }}>
          {TRACES.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke="#2FA37A" strokeWidth="4" strokeLinecap="round" opacity={0.6} />
              {live && (
                <path
                  d={d}
                  fill="none"
                  stroke="#B8FFE0"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="0.12 0.88"
                  strokeDashoffset={-((t / 20 + i * 0.25) % 1)}
                />
              )}
            </g>
          ))}
        </svg>
        {/* MCU */}
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 120,
            width: 80,
            height: 90,
            borderRadius: 8,
            background: "#15151C",
            border: "2px solid #33333F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 16,
            color: "#9AA0B4",
            boxShadow: live ? `0 0 20px ${GREEN}55` : "none",
          }}
        >
          MCU
        </div>
        {/* LEDs */}
        <div style={{ position: "absolute", right: 24, top: 120, display: "flex", flexDirection: "column", gap: 14 }}>
          {LEDS.map((l, i) => {
            const on = t >= l.at ? 0.75 + 0.25 * Math.sin((t - l.at) / 3 + i) : 0;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    background: on > 0 ? l.color : "#22332C",
                    boxShadow: on > 0 ? `0 0 ${14 * on}px ${l.color}, 0 0 ${28 * on}px ${l.color}88` : "none",
                    border: "2px solid rgba(0,0,0,0.4)",
                  }}
                />
                <span style={{ fontFamily: MONO, fontSize: 12, color: "#7FCFAE" }}>D{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* Serial monitor */}
      <div style={{ marginTop: 14, height: 116, borderRadius: 14, background: "#07061A", border: "1.5px solid rgba(61,220,151,0.35)", padding: "10px 20px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontSize: 14, color: "#7FCFAE", display: "flex", justifyContent: "space-between" }}>
          <span>serial › sensor</span>
          <span style={{ color: live ? GREEN : "#555" }}>{live ? "● LIVE" : "○ idle"}</span>
        </div>
        <svg width={DEMO_W - 40} height="60" style={{ marginTop: 4 }}>
          <polyline points={wave} fill="none" stroke={GREEN} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

const DEMOS: Record<CapKey, React.FC<{ t: number }>> = {
  web: WebDemo,
  remote: RemoteDemo,
  mobile: MobileDemo,
  embedded: EmbeddedDemo,
};

const TitleIcon: React.FC<{ kind: CapKey; color: string }> = ({ kind, color }) => (
  <svg width="34" height="34" viewBox="0 0 44 44" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    {kind === "web" && (
      <>
        <rect x="4" y="8" width="36" height="28" rx="4" />
        <path d="M4 16 H40" />
      </>
    )}
    {kind === "remote" && (
      <>
        <rect x="5" y="7" width="34" height="23" rx="3" />
        <path d="M18 30 L16 37 H28 L26 30" />
      </>
    )}
    {kind === "mobile" && (
      <>
        <rect x="12" y="4" width="20" height="36" rx="5" />
        <path d="M19 35 H25" />
      </>
    )}
    {kind === "embedded" && (
      <>
        <rect x="12" y="12" width="20" height="20" rx="3" />
        <path d="M17 12 V5 M22 12 V5 M27 12 V5 M17 32 V39 M22 32 V39 M27 32 V39 M12 17 H5 M12 22 H5 M12 27 H5 M32 17 H39 M32 22 H39 M32 27 H39" />
      </>
    )}
  </svg>
);

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const camera = interpolate(frame, [0, 330], [1, 1.03]);
  const current = Math.max(0, Math.min(3, Math.floor((frame - FIRST) / BEAT)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 1000} />

        {/* Headline: one line per capability */}
        {CAPS.map((c, i) => {
          const start = beatStart(i);
          const next = i < 3 ? beatStart(i + 1) : 100000; // last line never leaves
          if (frame < start - 2 || frame > next + 10) return null;
          const out = interpolate(frame, [next - 4, next + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
          return (
            <div
              key={c.key}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 130,
                display: "flex",
                justifyContent: "center",
                gap: "0 24px",
                fontFamily: nunito,
                fontWeight: 900,
                fontSize: 88,
                color: "#fff",
                textShadow: "0 6px 24px rgba(0,0,0,0.4)",
                whiteSpace: "nowrap",
                opacity: 1 - out,
                transform: `translateY(${-40 * out}px)`,
                filter: `blur(${out * 8}px)`,
              }}
            >
              {c.words.map((w, k) => (
                <Word
                  key={k}
                  frame={frame}
                  fps={fps}
                  at={start + k * 4}
                  style={k >= c.accentFrom ? { color: c.color } : undefined}
                >
                  {w}
                </Word>
              ))}
            </div>
          );
        })}

        {/* Cards */}
        {CAPS.map((c, i) => {
          const start = beatStart(i);
          const enter = spring({ frame: frame - (2 + i * 4), fps, config: { damping: 16, stiffness: 120 } });
          const active = interpolate(frame, [start, start + 8], [0, 1], clamp) * (i === current ? 1 : 0);
          const activated = frame >= start;
          const isDone = frame >= start + 62;
          const Demo = DEMOS[c.key];
          const doneP = spring({ frame: frame - (start + 62), fps, config: { damping: 11, stiffness: 180 } });
          const status = !activated ? "WAITING" : isDone ? c.done.toUpperCase() : "RUNNING";
          return (
            <div
              key={c.key}
              style={{
                position: "absolute",
                left: CARDS_LEFT + i * (CARD_W + GAP),
                top: CARDS_TOP,
                width: CARD_W,
                height: CARD_H,
                borderRadius: 30,
                background: "linear-gradient(180deg, rgba(44,36,96,0.92) 0%, rgba(24,20,56,0.94) 100%)",
                border: `2px solid ${activated ? c.color + (active > 0.5 ? "" : "88") : "rgba(160,150,255,0.2)"}`,
                boxShadow: `0 30px 70px rgba(0,0,0,0.5)${active > 0 ? `, 0 0 ${50 * active}px ${c.color}66` : ""}`,
                opacity: Math.min(1, enter * 1.4) * (activated ? 1 : 0.5),
                transform: `translateY(${(1 - enter) * 60 - active * 14}px) scale(${(0.9 + 0.1 * enter) * (1 + active * 0.035)})`,
                padding: 16,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 6px 16px" }}>
                <TitleIcon kind={c.key} color={c.color} />
                <span style={{ fontFamily: nunito, fontWeight: 900, fontSize: 28, color: "#fff", whiteSpace: "nowrap" }}>{c.title}</span>
              </div>
              <div style={{ filter: activated ? "none" : "grayscale(0.7)" }}>
                <Demo t={frame - start} />
              </div>
              <div
                style={{
                  marginTop: "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "0 6px 4px",
                  fontFamily: montserrat,
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: "0.18em",
                  color: isDone ? GREEN : activated ? c.color : "#7D76B5",
                  whiteSpace: "nowrap",
                }}
              >
                {isDone ? (
                  <svg width="22" height="22" viewBox="0 0 22 22" style={{ transform: `scale(${doneP})` }}>
                    <circle cx="11" cy="11" r="10" fill={GREEN} />
                    <path d="M6 11.5 L9.5 15 L16 8" fill="none" stroke="#0E2A1E" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 6,
                      margin: 5,
                      background: activated ? c.color : "#7D76B5",
                      opacity: activated ? 0.5 + 0.5 * Math.sin(frame / 3) : 0.6,
                    }}
                  />
                )}
                {status}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
