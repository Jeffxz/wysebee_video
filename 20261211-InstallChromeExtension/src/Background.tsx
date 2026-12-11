// Wysebee dark background: indigo canvas, drifting purple + amber glows, faint honeycomb, vignette.
// Used behind the intro and every scene of the MeetWysebee video. 1920x1080.
import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "./brand";
import { SquareMode } from "./layout";

export const Background: React.FC<{ frame: number }> = ({ frame }) => {
  const square = React.useContext(SquareMode);
  const drift = Math.sin(frame / 40) * 30;
  if (square) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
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
