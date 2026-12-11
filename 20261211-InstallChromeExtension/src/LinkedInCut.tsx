// ~30 s highlight cut for LinkedIn: the key moment of each step, music only (LinkedIn autoplays muted,
// and the step headers carry the story), ending on a "full guide on YouTube" card.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { WysebeeIntro } from "./WysebeeIntro";
import { Step1 } from "./Step1";
import { Step2 } from "./Step2";
import { Step3 } from "./Step3";
import { Step4 } from "./Step4";

// Plays frames [start, start + frames) of a full scene.
export const clip = (C: React.FC, start: number): React.FC =>
  function Clip() {
    return (
      <Sequence from={-start} layout="none">
        <C />
      </Sequence>
    );
  };

export const Intro: React.FC = () => (
  <WysebeeIntro
    label="QUICK START · 4 STEPS"
    tagline={[{ text: "Wysebee", accent: true }, { text: "for" }, { text: "Chrome" }, { text: "+" }, { text: "VS" }, { text: "Code" }]}
  />
);
export const EndCard: React.FC = () => (
  <WysebeeIntro
    label="WATCH THE FULL GUIDE ON YOUTUBE"
    tagline={[{ text: "Link" }, { text: "in" }, { text: "the" }, { text: "post", accent: true }, { text: "↓" }]}
  />
);

export const PARTS: { component: React.FC; frames: number }[] = [
  { component: Intro, frames: 108 },
  { component: clip(Step1, 112), frames: 140 }, // search result → Add to Chrome → Add extension
  { component: clip(Step2, 48), frames: 140 }, // type the agent name → "@jeff-chrome" callout
  { component: clip(Step3, 40), frames: 205 }, // Add to VS Code → open VS Code → Install → Allow
  { component: clip(Step4, 246), frames: 215 }, // prompt → allow example.com → answer → closing callout
  { component: EndCard, frames: 165 },
];
export const CROSSFADE = 12;

export const LINKEDIN_FRAMES = PARTS.reduce((s, p) => s + p.frames, 0) - CROSSFADE * (PARTS.length - 1);

export const musicVolume = (f: number) =>
  0.4 *
  1.38 *
  interpolate(f, [0, 10, LINKEDIN_FRAMES - 45, LINKEDIN_FRAMES], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const LinkedInCut: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("music.wav")} volume={musicVolume} />
    <TransitionSeries>
      {PARTS.flatMap(({ component: C, frames }, i) => {
        const items = [
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={frames}>
            <C />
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
