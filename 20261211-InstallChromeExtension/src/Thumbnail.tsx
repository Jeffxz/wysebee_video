// YouTube thumbnail. Designed at 1920x1080; render with --scale to get 1280x720:
//   npx remotion still src/index.ts Thumbnail out/Wysebee_Install_Thumbnail.png --scale=0.6667
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "./Background";
import { COLORS, accentText, headline, montserrat, nunito } from "./brand";
import { BeeIcon, MONO, PuzzleIcon, SYS } from "./ui";

const LOGO_W = 900; // full logo (bee included), viewBox 565.6 x 318.6
const LS = LOGO_W / 565.6;

const ChromeCard: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 1040,
      top: 230,
      width: 760,
      height: 430,
      borderRadius: 22,
      background: "#fff",
      overflow: "hidden",
      boxShadow: "0 40px 90px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.15)",
      transform: "rotate(-4deg)",
      fontFamily: SYS,
    }}
  >
    <div style={{ height: 56, background: "#DEE1E6", display: "flex", alignItems: "center", padding: "0 22px", gap: 10 }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
      ))}
      <div style={{ flex: 1 }} />
      <PuzzleIcon />
    </div>
    <div style={{ padding: "44px 44px", display: "flex", gap: 30, alignItems: "center" }}>
      <div style={{ width: 150, height: 150, borderRadius: 30, background: "#FFF6E0", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <BeeIcon size={118} />
      </div>
      <div>
        <div style={{ fontSize: 50, fontWeight: 600, color: "#202124" }}>Wysebee Agent</div>
        <div style={{ fontSize: 24, color: "#0B57D0", marginTop: 8 }}>Chrome extension</div>
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        right: 44,
        bottom: 44,
        height: 78,
        width: 330,
        borderRadius: 39,
        background: "#0B57D0",
        color: "#fff",
        fontSize: 32,
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 0 0 10px rgba(11,87,208,0.22)",
      }}
    >
      Add to Chrome
    </div>
    {/* cursor */}
    <svg width="58" height="75" viewBox="0 0 17 22" style={{ position: "absolute", right: 110, bottom: 6, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))" }}>
      <path d="M1.5 1.5 L1.5 17.5 L5.6 13.6 L8.4 20 L11.2 18.8 L8.5 12.6 L14.2 12.6 Z" fill="#111" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  </div>
);

const ChatCard: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 1130,
      top: 660,
      width: 700,
      borderRadius: 20,
      background: "#1F1F1F",
      boxShadow: "0 40px 90px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.12)",
      transform: "rotate(3deg)",
      fontFamily: SYS,
      padding: "26px 30px 30px",
      color: "#CCCCCC",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, letterSpacing: "0.08em", color: "#9D9D9D" }}>
      <div style={{ width: 16, height: 16, borderRadius: 4, background: "#0078D4" }} /> VS CODE · COPILOT CHAT
    </div>
    <div style={{ marginTop: 20, background: "#2B2D3A", border: "1px solid #3A3D4D", borderRadius: 14, padding: "16px 20px", fontSize: 28, color: "#fff" }}>
      List my Wysebee agents.
    </div>
    <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14, background: "#2A2A2A", borderRadius: 14, padding: "14px 20px", fontSize: 28 }}>
      <BeeIcon size={36} />
      <span style={{ color: COLORS.green }}>✓</span>
      <span style={{ fontFamily: MONO, color: "#FFCF4A", fontWeight: 700 }}>@jeff-chrome</span>
    </div>
  </div>
);

export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <Background frame={60} />
    <ChromeCard />
    <ChatCard />

    {/* left column */}
    <div style={{ position: "absolute", left: 110, top: 175 }}>
      <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 40, letterSpacing: "0.22em", color: COLORS.orange }}>HOW TO INSTALL</div>
      <Img
        src={staticFile("wysebee-logo.svg")}
        style={{ width: LOGO_W, display: "block", marginLeft: -16 * LS, marginTop: -78 * LS, marginBottom: -70 * LS }}
      />
      <div style={{ ...headline, fontSize: 112, lineHeight: 1.05 }}>
        for <span style={accentText}>Chrome</span>
      </div>
      <div style={{ ...headline, fontSize: 112, lineHeight: 1.05 }}>
        + <span style={{ color: "#A99CFF" }}>VS Code</span>
      </div>
      <div
        style={{
          marginTop: 44,
          display: "inline-flex",
          alignItems: "center",
          gap: 18,
          padding: "16px 34px",
          borderRadius: 999,
          background: "rgba(46,39,112,0.85)",
          border: `3px solid ${COLORS.orange}`,
          fontFamily: nunito,
          fontWeight: 900,
          fontSize: 48,
          color: "#fff",
        }}
      >
        4 easy steps <span style={{ color: COLORS.orange }}>·</span> 1 minute
      </div>
    </div>
  </AbsoluteFill>
);
