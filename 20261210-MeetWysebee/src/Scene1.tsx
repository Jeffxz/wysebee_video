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

const { fontFamily: nunito } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

// Narration: "AI is getting smarter every day.
//             But what if it could do more than just answer questions?"
// Beat A (0–110): chat answers questions + "AI is getting smarter every day."
// Beat B (110–270): "But what if it could do more…" + AI starts taking actions.

const PURPLE = "#7C6BF7";
export const ORANGE_GRAD = "linear-gradient(180deg, #FFCF4A 0%, #FF8A1F 100%)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const BEAT_A_OUT = 100;
const BEAT_B_IN = 112;

// ---------- Chat card ----------
const CARD = { left: 150, top: 200, width: 660, height: 580 };

type Msg = { start: number; role: "user" | "ai"; text: string; typing?: number; accent?: boolean };
const MESSAGES: Msg[] = [
  { start: 8, role: "user", text: "What's the capital of France?" },
  { start: 18, role: "ai", text: "Paris is the capital of France.", typing: 12 },
  { start: 46, role: "user", text: "Summarize this email for me." },
  { start: 56, role: "ai", text: "Sure — here are the 3 key points…", typing: 12 },
  { start: 122, role: "user", text: "Can you test my app's checkout flow?" },
  { start: 134, role: "ai", text: "On it — running it on your real app.", typing: 26, accent: true },
];

const TypingDots: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", gap: 8, padding: "6px 2px" }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 12,
          height: 12,
          borderRadius: 6,
          background: "#CFC8FF",
          opacity: 0.5 + 0.5 * Math.max(0, Math.sin(frame / 3 - i * 0.9)),
          transform: `translateY(${-5 * Math.max(0, Math.sin(frame / 3 - i * 0.9))}px)`,
        }}
      />
    ))}
  </div>
);

const ChatMessage: React.FC<{ m: Msg; frame: number; fps: number }> = ({ m, frame, fps }) => {
  const p = spring({ frame: frame - m.start, fps, config: { damping: 200 }, durationInFrames: 12 });
  if (frame < m.start) return null;
  const isUser = m.role === "user";
  const typing = !isUser && frame < m.start + (m.typing ?? 0);
  const textIn = spring({ frame: frame - m.start - (m.typing ?? 0), fps, config: { damping: 200 }, durationInFrames: 10 });
  const glow = m.accent && !typing ? 0.5 + 0.5 * Math.sin((frame - m.start) / 6) : 0;

  return (
    <div
      style={{
        maxHeight: p * 140,
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`,
        transformOrigin: isUser ? "right bottom" : "left bottom",
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginTop: 18 * p,
        overflow: "visible",
      }}
    >
      <div
        style={{
          maxWidth: 470,
          padding: "16px 24px",
          borderRadius: 24,
          borderBottomRightRadius: isUser ? 6 : 24,
          borderBottomLeftRadius: isUser ? 24 : 6,
          fontFamily: nunito,
          fontWeight: 700,
          fontSize: 28,
          lineHeight: 1.3,
          color: isUser ? "#fff" : "#ECEAFF",
          background: isUser
            ? "linear-gradient(180deg, #8E80FF 0%, #6B57E8 100%)"
            : m.accent
              ? "rgba(245,166,35,0.14)"
              : "rgba(255,255,255,0.08)",
          border: isUser
            ? "none"
            : m.accent
              ? "1.5px solid rgba(255,170,50,0.7)"
              : "1.5px solid rgba(255,255,255,0.12)",
          boxShadow: m.accent ? `0 0 ${20 + glow * 25}px rgba(255,160,40,${0.25 + glow * 0.25})` : "0 8px 20px rgba(0,0,0,0.25)",
        }}
      >
        {typing ? <TypingDots frame={frame} /> : <span style={{ opacity: isUser ? 1 : textIn }}>{m.text}</span>}
      </div>
    </div>
  );
};

const ChatCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });
  return (
    <div
      style={{
        position: "absolute",
        ...CARD,
        borderRadius: 36,
        background: "linear-gradient(180deg, rgba(40,32,90,0.75) 0%, rgba(22,18,52,0.85) 100%)",
        border: "1.5px solid rgba(160,150,255,0.25)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
        opacity: enter,
        transform: `translateY(${(1 - enter) * 60}px) scale(${0.92 + 0.08 * enter})`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "22px 28px",
          borderBottom: "1.5px solid rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            background: "rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img src={staticFile("wysebee-icon.svg")} style={{ width: 44, height: 46 }} />
        </div>
        <div style={{ fontFamily: nunito, fontWeight: 800, fontSize: 28, color: "#fff" }}>AI Assistant</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: "#3DDC97", boxShadow: "0 0 10px #3DDC97" }} />
          <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 18, letterSpacing: "0.15em", color: "#9C95D6" }}>
            ONLINE
          </div>
        </div>
      </div>
      {/* Messages, stacking from the bottom */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "0 28px 28px",
          overflow: "hidden",
          maskImage: "linear-gradient(180deg, transparent 0px, black 60px)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0px, black 60px)",
        }}
      >
        {MESSAGES.map((m, i) => (
          <ChatMessage key={i} m={m} frame={frame} fps={fps} />
        ))}
      </div>
    </div>
  );
};

// ---------- Action chips: the AI "doing more" ----------
const ACTIONS = [
  { label: "Open browser", color: "#7C6BF7" },
  { label: "Click Checkout", color: "#4EA8FF" },
  { label: "Fill the form", color: "#F5A623" },
  { label: "Verify order", color: "#3DDC97" },
];
const ACTIONS_START = 168;
const ACTION_STAGGER = 9;

const Check: React.FC<{ p: number }> = ({ p }) => (
  <svg width="30" height="30" viewBox="0 0 30 30">
    <circle cx="15" cy="15" r="14" fill="#3DDC97" opacity={p} />
    <path
      d="M8 15.5 L13 20 L22 10"
      fill="none"
      stroke="#0E2A1E"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  </svg>
);

const ActionChips: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => (
  <div
    style={{
      position: "absolute",
      left: CARD.left,
      top: CARD.top + CARD.height + 28,
      width: CARD.width,
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 18,
    }}
  >
    {ACTIONS.map((a, i) => {
      const start = ACTIONS_START + i * ACTION_STAGGER;
      const p = spring({ frame: frame - start, fps, config: { damping: 13, stiffness: 170 } });
      const done = interpolate(frame, [start + 16, start + 26], [0, 1], clamp);
      return (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 20px",
            borderRadius: 18,
            background: "rgba(30,25,70,0.85)",
            border: `1.5px solid ${a.color}66`,
            boxShadow: `0 10px 30px rgba(0,0,0,0.35), 0 0 ${18 * done}px ${a.color}55`,
            opacity: Math.min(1, p * 1.5),
            transform: `translateY(${(1 - p) * -50}px) scale(${0.7 + 0.3 * p})`,
            fontFamily: nunito,
            fontWeight: 800,
            fontSize: 24,
            color: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              background: a.color,
              color: "#120F2A",
              fontSize: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i + 1}
          </div>
          <span style={{ flex: 1 }}>{a.label}</span>
          <Check p={done} />
        </div>
      );
    })}
  </div>
);

// ---------- Headline typography ----------
export const Word: React.FC<{
  frame: number;
  fps: number;
  at: number;
  children: React.ReactNode;
  accent?: boolean;
  style?: React.CSSProperties;
}> = ({ frame, fps, at, children, accent, style }) => {
  const p = spring({ frame: frame - at, fps, config: { damping: 18, stiffness: 140 } });
  return (
    <span
      style={{
        display: "inline-block",
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${(1 - p) * 30}px)`,
        filter: `blur(${(1 - Math.min(1, p)) * 8}px)${accent ? " drop-shadow(0 6px 18px rgba(0,0,0,0.45))" : ""}`,
        ...(accent
          ? {
              background: ORANGE_GRAD,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              // A text-shadow would show through the transparent fill and muddy the gradient.
              textShadow: "none",
            }
          : {}),
        ...style,
      }}
    >
      {children}
    </span>
  );
};

const TEXT_LEFT = 930;
const lineStyle: React.CSSProperties = {
  position: "absolute",
  left: TEXT_LEFT,
  display: "flex",
  gap: "0 22px",
  flexWrap: "wrap",
  fontFamily: nunito,
  fontWeight: 900,
  color: "#fff",
  textShadow: "0 6px 24px rgba(0,0,0,0.4)",
  whiteSpace: "nowrap",
};

// Rising "capability" line under beat A.
const SPARK_POINTS: [number, number][] = Array.from({ length: 41 }, (_, i) => {
  const t = i / 40;
  return [i * 17, 150 - Math.pow(t, 1.7) * 128 + Math.sin(i * 1.4) * 6 * (1 - t)];
});

const Sparkline: React.FC<{ frame: number }> = ({ frame }) => {
  const prog = interpolate(frame, [36, 92], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const n = prog * (SPARK_POINTS.length - 1);
  const whole = Math.floor(n);
  const pts = SPARK_POINTS.slice(0, whole + 1);
  if (whole < SPARK_POINTS.length - 1) {
    const [x0, y0] = SPARK_POINTS[whole];
    const [x1, y1] = SPARK_POINTS[whole + 1];
    const f = n - whole;
    pts.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]);
  }
  const head = pts[pts.length - 1];
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const area = `0,170 ${line} ${head[0]},170`;
  return (
    <svg width="720" height="180" viewBox="-10 -10 720 180" style={{ position: "absolute", left: TEXT_LEFT, top: 700, overflow: "visible" }}>
      <defs>
        <linearGradient id="sparkStroke" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={PURPLE} />
          <stop offset="100%" stopColor="#FFB02E" />
        </linearGradient>
        <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8E80FF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#8E80FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="0" y1="170" x2="690" y2="170" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      <polygon points={area} fill="url(#sparkFill)" />
      <polyline points={line} fill="none" stroke="url(#sparkStroke)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {prog > 0 && (
        <>
          <circle cx={head[0]} cy={head[1]} r={18 + Math.sin(frame / 4) * 3} fill="#FFB02E" opacity={0.25} />
          <circle cx={head[0]} cy={head[1]} r={9} fill="#FFD36A" />
        </>
      )}
    </svg>
  );
};

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const camera = interpolate(frame, [0, 270], [1, 1.035]);

  // Beat A exits up and out.
  const aOut = interpolate(frame, [BEAT_A_OUT, BEAT_A_OUT + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const beatAStyle: React.CSSProperties = {
    opacity: 1 - aOut,
    transform: `translateY(${-50 * aOut}px)`,
    filter: `blur(${aOut * 10}px)`,
  };

  // "smarter" underline swoosh.
  const underline = interpolate(frame, [30, 46], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  // "answer questions" gets dimmed + struck once the actions start.
  const strike = interpolate(frame, [ACTIONS_START - 6, ACTIONS_START + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const morePulse = frame > 150 ? 1 + 0.03 * Math.sin((frame - 150) / 7) : 1;

  const b = BEAT_B_IN;
  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 140} />

        <ChatCard frame={frame} fps={fps} />
        <ActionChips frame={frame} fps={fps} />

        {/* ---- Beat A: "AI is getting smarter every day." ---- */}
        {frame < BEAT_A_OUT + 14 && (
          <AbsoluteFill style={beatAStyle}>
            <div style={{ ...lineStyle, top: 250, fontSize: 88 }}>
              <Word frame={frame} fps={fps} at={6}>AI</Word>
              <Word frame={frame} fps={fps} at={10}>is</Word>
              <Word frame={frame} fps={fps} at={14}>getting</Word>
            </div>
            <div style={{ ...lineStyle, top: 352, fontSize: 168, lineHeight: 1.05 }}>
              <span style={{ position: "relative", display: "inline-block" }}>
                <Word frame={frame} fps={fps} at={20} accent>
                  smarter
                </Word>
                <svg
                  width="600"
                  height="40"
                  viewBox="0 0 600 40"
                  style={{ position: "absolute", left: 4, bottom: -16, overflow: "visible" }}
                >
                  <path
                    d="M6 26 C 150 6, 330 4, 590 18"
                    fill="none"
                    stroke="#FFB02E"
                    strokeWidth="10"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - underline}
                  />
                </svg>
              </span>
            </div>
            <div style={{ ...lineStyle, top: 565, fontSize: 88 }}>
              <Word frame={frame} fps={fps} at={30}>every</Word>
              <Word frame={frame} fps={fps} at={34}>day.</Word>
            </div>
            <Sparkline frame={frame} />
          </AbsoluteFill>
        )}

        {/* ---- Beat B: "But what if it could do more than just answer questions?" ---- */}
        {frame >= b && (
          <AbsoluteFill>
            <div style={{ ...lineStyle, top: 270, fontSize: 76 }}>
              {["But", "what", "if", "it", "could"].map((w, i) => (
                <Word key={i} frame={frame} fps={fps} at={b + 2 + i * 3}>
                  {w}
                </Word>
              ))}
            </div>
            <div style={{ ...lineStyle, top: 362, fontSize: 168, lineHeight: 1.05, alignItems: "baseline" }}>
              <Word frame={frame} fps={fps} at={b + 20}>do</Word>
              <Word
                frame={frame}
                fps={fps}
                at={b + 26}
                accent
                style={{ transform: `scale(${morePulse})`, transformOrigin: "left center" }}
              >
                more
              </Word>
            </div>
            <div style={{ ...lineStyle, top: 585, fontSize: 76 }}>
              <Word frame={frame} fps={fps} at={b + 36}>than</Word>
              <Word frame={frame} fps={fps} at={b + 39}>just</Word>
            </div>
            <div style={{ ...lineStyle, top: 680, fontSize: 76 }}>
              <span style={{ position: "relative", display: "inline-flex", gap: 22, opacity: 1 - 0.5 * strike }}>
                <Word frame={frame} fps={fps} at={b + 42}>answer</Word>
                <Word frame={frame} fps={fps} at={b + 45}>questions?</Word>
                <div
                  style={{
                    position: "absolute",
                    left: -6,
                    top: "54%",
                    height: 8,
                    borderRadius: 4,
                    width: `calc(${strike * 100}% + 12px)`,
                    background: "#FFB02E",
                    opacity: strike > 0 ? 1 : 0,
                  }}
                />
              </span>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
