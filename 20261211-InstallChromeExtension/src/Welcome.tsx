// The extension's welcome page, rebuilt from the real page (it is a chrome-extension:// page,
// which no extension may capture). Used by steps 2, 3 and 4.
import React from "react";
import { BeeIcon, ChromeWindow, WB } from "./ui";

export const STEPS = ["Sign in", "Connect your AI app", "Try it", "All set"];

const Check: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16">
    <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Stepper: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ display: "flex", gap: 10, margin: "18px 0 22px" }}>
    {STEPS.map((s, i) => {
      const n = i + 1;
      const done = n < active;
      const on = n === active;
      return (
        <div key={s} style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              flexShrink: 0,
              background: done || on ? WB.purple : "#E6E4EA",
              color: done || on ? "#fff" : "#6B6878",
              fontSize: 14,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {done ? <Check /> : n}
          </div>
          <div style={{ fontSize: 15, fontWeight: on ? 700 : 500, color: on ? WB.ink : WB.sub, lineHeight: 1.2 }}>{s}</div>
        </div>
      );
    })}
  </div>
);

export const SignedInBanner: React.FC<{ name: string; opacity?: number }> = ({ name, opacity = 1 }) => (
  <div style={{ opacity }}>
    <div style={{ background: WB.banner, borderRadius: 10, padding: "12px 16px", fontSize: 16, color: WB.ink }}>
      Signed in: this browser is paired as “{name}”.
    </div>
    <div style={{ fontSize: 14, color: WB.sub, margin: "12px 0 0" }}>Signed in as you@example.com</div>
  </div>
);

export const WelcomePage: React.FC<{
  scroll?: number;
  children: React.ReactNode;
  overlay?: React.ReactNode;
}> = ({ scroll = 0, children, overlay }) => (
  <ChromeWindow url="Wysebee Agent" secure={false} tabTitle="Welcome to Wysebee Agent" tabIcon={<BeeIcon size={16} />}>
    <div style={{ position: "absolute", inset: 0, background: WB.page }}>
      <div style={{ transform: `translateY(${-scroll}px)` }}>
        <div style={{ textAlign: "center", paddingTop: 34 }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: WB.ink }}>Welcome to Wysebee Agent</div>
          <div style={{ fontSize: 18, color: WB.sub, width: 780, margin: "14px auto 0", lineHeight: 1.5 }}>
            Your browser, as an agent of its own. Sign in to Wysebee and this browser pairs by itself; then ask Claude, ChatGPT or any AI
            app that speaks MCP to work in your tabs, only where and when you allow it.
          </div>
        </div>
        <div
          style={{
            width: 820,
            margin: "26px auto 40px",
            background: WB.card,
            border: `1px solid ${WB.border}`,
            borderRadius: 14,
            padding: "22px 26px",
            color: WB.ink,
          }}
        >
          {children}
        </div>
      </div>
      {overlay}
    </div>
  </ChromeWindow>
);

// Card-relative geometry helpers: the card is centred in the 1520-wide content area.
export const CARD_LEFT = (1520 - 820) / 2; // 350
export const CARD_PAD = 26;
