// 1080x1080 version of the LinkedIn cut: same parts and timing, reframed for the square feed.
// Each 16:9 scene is rendered without its own background and header (SquareMode), cropped to the
// mock window and scaled up; the step header is drawn larger above it.
import React from "react";
import { AbsoluteFill, Audio, staticFile, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Background } from "./Background";
import { COLORS, accentText, headline, montserrat, nunito } from "./brand";
import { WysebeeIntro } from "./WysebeeIntro";
import { SquareMode } from "./layout";
import { CROSSFADE, EndCard, Intro, LINKEDIN_FRAMES, PARTS, musicVolume } from "./LinkedInCut";

export const SQUARE_FRAMES = LINKEDIN_FRAMES;

// Crop of the 1920x1080 scene around the mock window (window is 200..1720 x 222..1034).
const CROP = { x: 180, y: 200, w: 1560, h: 860 };
const SCALE = 1040 / CROP.w;
const BOX_TOP = 318;

const STEP_WORDS: { text: string; accent?: boolean }[][] = [
  [{ text: "Add" }, { text: "Wysebee Agent", accent: true }, { text: "to Chrome" }],
  [{ text: "Name" }, { text: "your" }, { text: "agent", accent: true }, { text: "and sign in" }],
  [{ text: "Click" }, { text: "Add to VS Code", accent: true }],
  [{ text: "Try it in" }, { text: "Copilot Chat", accent: true }],
];

const SquareBg: React.FC = () => {
  const frame = useCurrentFrame();
  return <Background frame={frame} />;
};

const Header: React.FC<{ step: number }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lab = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 70 }}>
      <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 30, letterSpacing: "0.28em", color: COLORS.orange, opacity: lab }}>
        STEP {step} OF 4
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: 20, marginTop: 10 }}>
        {STEP_WORDS[step - 1].map((w, i) => {
          const s = spring({ frame: frame - 6 - i * 3, fps, config: { damping: 16, stiffness: 140 } });
          return (
            <span
              key={i}
              style={{ ...headline, fontSize: 76, lineHeight: 1.08, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, display: "inline-block", ...(w.accent ? accentText : {}) }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Footer: React.FC<{ step: number }> = ({ step }) => (
  <div style={{ position: "absolute", left: 60, right: 60, bottom: 46, display: "flex", alignItems: "center", gap: 14 }}>
    {[1, 2, 3, 4].map((n) => (
      <div key={n} style={{ height: 8, flex: 1, borderRadius: 4, background: n <= step ? COLORS.orange : "rgba(169,156,255,0.25)" }} />
    ))}
    <div style={{ fontFamily: nunito, fontWeight: 800, fontSize: 26, color: "#C9C2FF", marginLeft: 12 }}>wysebee.com</div>
  </div>
);

const SquareStep: React.FC<{ C: React.FC; step: number }> = ({ C, step }) => (
  <AbsoluteFill>
    <SquareBg />
    <Header step={step} />
    <div
      style={{
        position: "absolute",
        left: (1080 - CROP.w * SCALE) / 2,
        top: STEP_WORDS[step - 1].length > 2 ? BOX_TOP + 26 : BOX_TOP,
        width: CROP.w * SCALE,
        height: CROP.h * SCALE,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: -CROP.x * SCALE, top: -CROP.y * SCALE, width: 1920, height: 1080, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>
        <SquareMode.Provider value>
          <C />
        </SquareMode.Provider>
      </div>
    </div>
    <Footer step={step} />
  </AbsoluteFill>
);

// The 16:9 intro tagline is too wide for the square: a shorter one, with the rest in the label.
const SquareIntro: React.FC = () => (
  <WysebeeIntro
    label="QUICK START · CHROME + VS CODE"
    tagline={[{ text: "Set" }, { text: "up" }, { text: "Wysebee", accent: true }, { text: "in" }, { text: "4" }, { text: "steps" }]}
  />
);

// Intro and end card: the 16:9 logo layout, slightly scaled and centred.
const CARD_SCALE = 0.92;
const SquareCard: React.FC<{ C: React.FC }> = ({ C }) => (
  <AbsoluteFill>
    <SquareBg />
    <div
      style={{
        position: "absolute",
        left: 540 - 960 * CARD_SCALE,
        top: 540 - 540 * CARD_SCALE,
        width: 1920,
        height: 1080,
        transform: `scale(${CARD_SCALE})`,
        transformOrigin: "0 0",
      }}
    >
      <SquareMode.Provider value>
        <C />
      </SquareMode.Provider>
    </div>
  </AbsoluteFill>
);

export const LinkedInSquare: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("music.wav")} volume={musicVolume} />
    <TransitionSeries>
      {PARTS.flatMap(({ component, frames }, i) => {
        const body =
          component === Intro ? <SquareCard C={SquareIntro} /> : component === EndCard ? <SquareCard C={component} /> : <SquareStep C={component} step={i} />;
        const items = [
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={frames}>
            {body}
          </TransitionSeries.Sequence>,
        ];
        if (i < PARTS.length - 1) {
          items.push(<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: CROSSFADE })} />);
        }
        return items;
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
