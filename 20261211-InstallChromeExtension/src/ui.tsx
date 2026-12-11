// Shared pieces for the install video: step header, mock Chrome / VS Code windows, cursor, typing.
import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { COLORS, accentText, headline, montserrat } from "./brand";
import { SquareMode } from "./layout";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SYS = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
export const MONO = `"SF Mono", Menlo, Monaco, Consolas, monospace`;

// Wysebee welcome-page palette (from the real page).
export const WB = {
  page: "#F7F6F3",
  card: "#FFFFFF",
  border: "#E6E3EE",
  ink: "#1F1D2B",
  sub: "#5F5B70",
  purple: "#6B4FBB",
  purpleSoft: "#ECE8F6",
  banner: "#EAE6F5",
};

// Window placement in the 1920x1080 frame (below the step header).
export const WIN = { x: 200, y: 222, w: 1520, h: 812 };
export const CHROME_BAR = 86; // tab strip + omnibox
export const VSCODE_BAR = 34;

// ---------- Step header ----------
export const StepHeader: React.FC<{
  frame: number;
  step: number;
  words: { text: string; accent?: boolean }[];
}> = ({ frame, step, words }) => {
  const { fps } = useVideoConfig();
  const square = React.useContext(SquareMode);
  const lab = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  if (square) return null;
  return (
    <div style={{ position: "absolute", left: WIN.x, top: 58, right: 0 }}>
      <div
        style={{
          fontFamily: montserrat,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: "0.28em",
          color: COLORS.orange,
          opacity: lab,
          transform: `translateY(${(1 - lab) * 14}px)`,
        }}
      >
        STEP {step} OF 4
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 10 }}>
        {words.map((w, i) => {
          const s = spring({ frame: frame - 8 - i * 3, fps, config: { damping: 16, stiffness: 140 } });
          return (
            <span
              key={i}
              style={{
                ...headline,
                fontSize: 66,
                lineHeight: 1.05,
                opacity: s,
                transform: `translateY(${(1 - s) * 30}px)`,
                display: "inline-block",
                ...(w.accent ? accentText : {}),
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Window entrance ----------
export const useWindowIn = (frame: number, start = 6) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 18, stiffness: 110 } });
  return { opacity: interpolate(s, [0, 0.4], [0, 1], clamp), transform: `translateY(${(1 - s) * 60}px) scale(${0.96 + 0.04 * s})` };
};

// ---------- Mock Chrome window ----------
export const ChromeWindow: React.FC<{
  url: string;
  tabTitle: string;
  tabIcon?: React.ReactNode;
  secure?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
  toolbarExtra?: React.ReactNode;
}> = ({ url, tabTitle, tabIcon, secure = true, style, children, toolbarExtra }) => (
  <div
    style={{
      position: "absolute",
      left: WIN.x,
      top: WIN.y,
      width: WIN.w,
      height: WIN.h,
      borderRadius: 14,
      overflow: "hidden",
      background: "#fff",
      boxShadow: "0 40px 100px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.12)",
      fontFamily: SYS,
      ...style,
    }}
  >
    {/* tab strip */}
    <div style={{ height: 40, background: "#DEE1E6", display: "flex", alignItems: "flex-end", paddingLeft: 16, gap: 8 }}>
      <div style={{ display: "flex", gap: 8, alignSelf: "center", marginRight: 14 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div
        style={{
          height: 32,
          width: 260,
          background: "#fff",
          borderRadius: "10px 10px 0 0",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          fontSize: 14,
          color: "#202124",
        }}
      >
        {tabIcon ?? <div style={{ width: 16, height: 16, borderRadius: 8, background: "#9AA0A6" }} />}
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tabTitle}</span>
      </div>
    </div>
    {/* omnibox row */}
    <div
      style={{
        height: 46,
        background: "#fff",
        borderBottom: "1px solid #E3E3E3",
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        gap: 14,
      }}
    >
      {["‹", "›", "↻"].map((c) => (
        <span key={c} style={{ color: "#5F6368", fontSize: 22, width: 18, textAlign: "center" }}>
          {c}
        </span>
      ))}
      <div
        style={{
          flex: 1,
          height: 32,
          borderRadius: 16,
          background: "#F1F3F4",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 10,
          fontSize: 15,
          color: "#202124",
        }}
      >
        <span style={{ fontSize: 13, color: "#5F6368" }}>{secure ? "🔒" : "ⓘ"}</span>
        {url}
      </div>
      {toolbarExtra}
      <PuzzleIcon />
    </div>
    <div style={{ position: "absolute", top: CHROME_BAR, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>{children}</div>
  </div>
);

export const PuzzleIcon: React.FC<{ color?: string }> = ({ color = "#5F6368" }) => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path
      fill={color}
      d="M20.5 11H19V7a2 2 0 0 0-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4a2 2 0 0 0-2 2v3.8h1.5a2.7 2.7 0 0 1 0 5.4H2V20a2 2 0 0 0 2 2h3.8v-1.5a2.7 2.7 0 0 1 5.4 0V22H17a2 2 0 0 0 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z"
    />
  </svg>
);

export const BeeIcon: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("wysebee-icon.svg")} style={{ width: size, height: size, objectFit: "contain", ...style }} />
);

// ---------- Mock VS Code window ----------
export const VSCodeWindow: React.FC<{ title: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  title,
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: WIN.x,
      top: WIN.y,
      width: WIN.w,
      height: WIN.h,
      borderRadius: 12,
      overflow: "hidden",
      background: "#1F1F1F",
      boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.1)",
      fontFamily: SYS,
      color: "#CCCCCC",
      ...style,
    }}
  >
    <div
      style={{
        height: VSCODE_BAR,
        background: "#181818",
        borderBottom: "1px solid #2B2B2B",
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", gap: 8 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          width: 520,
          height: 22,
          borderRadius: 6,
          background: "#2A2A2A",
          border: "1px solid #3A3A3A",
          fontSize: 13,
          color: "#9D9D9D",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {title}
      </div>
    </div>
    <div style={{ position: "absolute", top: VSCODE_BAR, left: 0, right: 0, bottom: 0, display: "flex" }}>
      {/* activity bar */}
      <div style={{ width: 50, background: "#181818", borderRight: "1px solid #2B2B2B", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, paddingTop: 16 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 22, height: 22, borderRadius: 5, border: `2px solid ${i === 0 ? "#CCCCCC" : "#6E6E6E"}` }} />
        ))}
      </div>
      <div style={{ flex: 1, position: "relative" }}>{children}</div>
    </div>
  </div>
);

// ---------- Cursor ----------
export type CursorKey = { f: number; x: number; y: number };

// Moves through keyframes (absolute 1920x1080 coordinates) with eased motion; `clicks` are frames.
export const Cursor: React.FC<{ frame: number; keys: CursorKey[]; clicks?: number[]; visibleFrom?: number; visibleTo?: number }> = ({
  frame,
  keys,
  clicks = [],
  visibleFrom = 0,
  visibleTo = 99999,
}) => {
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
    }
  }
  const opacity =
    interpolate(frame, [visibleFrom, visibleFrom + 6], [0, 1], clamp) * interpolate(frame, [visibleTo - 6, visibleTo], [1, 0], clamp);
  let press = 0;
  let ring = -1;
  for (const c of clicks) {
    press = Math.max(press, interpolate(frame, [c - 3, c, c + 5], [0, 1, 0], clamp));
    if (frame >= c && frame < c + 18) ring = (frame - c) / 18;
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none", opacity }}>
      {ring >= 0 && (
        <div
          style={{
            position: "absolute",
            left: x - 30,
            top: y - 30,
            width: 60,
            height: 60,
            borderRadius: 30,
            border: `4px solid ${COLORS.orange}`,
            transform: `scale(${0.3 + ring * 1.1})`,
            opacity: 1 - ring,
          }}
        />
      )}
      <svg
        width="34"
        height="44"
        viewBox="0 0 17 22"
        style={{ position: "absolute", left: x - 3, top: y - 2, transform: `scale(${1 - press * 0.18})`, transformOrigin: "3px 2px", filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.45))" }}
      >
        <path d="M1.5 1.5 L1.5 17.5 L5.6 13.6 L8.4 20 L11.2 18.8 L8.5 12.6 L14.2 12.6 Z" fill="#111" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- Typing ----------
export const typed = (text: string, frame: number, start: number, cps = 18) => {
  const n = Math.floor(Math.max(0, frame - start) * (cps / 30));
  return text.slice(0, Math.min(n, text.length));
};
export const Caret: React.FC<{ frame: number; color?: string }> = ({ frame, color = "#202124" }) => (
  <span style={{ display: "inline-block", width: 2, height: "1.1em", background: color, marginLeft: 1, verticalAlign: "text-bottom", opacity: Math.floor(frame / 15) % 2 ? 0 : 1 }} />
);

// Fades a child in/out over a frame range.
export const fadeRange = (frame: number, a: number, b: number, d = 8) =>
  interpolate(frame, [a, a + d], [0, 1], clamp) * (b >= 99999 ? 1 : interpolate(frame, [b - d, b], [1, 0], clamp));

// Pops a child in with a spring.
export const usePop = (frame: number, at: number) => {
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
};

// Callout chip that floats over the video (outside the mock windows).
export const Callout: React.FC<{ frame: number; at: number; until?: number; x: number; y: number; children: React.ReactNode }> = ({
  frame,
  at,
  until = 99999,
  x,
  y,
  children,
}) => {
  const s = usePop(frame, at);
  const out = until >= 99999 ? 1 : interpolate(frame, [until - 8, until], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: Math.min(1, s * 1.5) * out,
        transform: `scale(${0.7 + 0.3 * s})`,
        transformOrigin: "left center",
        background: "linear-gradient(180deg, #2E2770, #231E58)",
        border: `2px solid ${COLORS.orange}`,
        borderRadius: 18,
        padding: "16px 24px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
        fontFamily: SYS,
        fontWeight: 700,
        fontSize: 28,
        color: "#fff",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};
