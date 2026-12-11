import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { INTRO_CUT_FRAMES, WysebeeIntro } from "./WysebeeIntro";
import { Step1, STEP1_FRAMES } from "./Step1";
import { Step2, STEP2_FRAMES } from "./Step2";
import { Step3, STEP3_FRAMES } from "./Step3";
import { Step4, STEP4_FRAMES } from "./Step4";
import { NARRATION } from "./narration";
import VO_DURATIONS from "./vo-durations.json";

const FPS = 30;

export const Intro: React.FC = () => (
  <WysebeeIntro
    label="QUICK START · INSTALL GUIDE"
    tagline={[{ text: "Install" }, { text: "Wysebee", accent: true }, { text: "for" }, { text: "Chrome" }, { text: "+" }, { text: "VS" }, { text: "Code" }]}
  />
);
export const Outro: React.FC = () => (
  <WysebeeIntro label="WYSEBEE.COM" tagline={[{ text: "You're" }, { text: "all" }, { text: "set.", accent: true }]} />
);
export const OUTRO_FRAMES = 165;

export const SCENES: { id: string; component: React.FC; frames: number }[] = [
  { id: "Intro", component: Intro, frames: INTRO_CUT_FRAMES },
  { id: "Step1", component: Step1, frames: STEP1_FRAMES },
  { id: "Step2", component: Step2, frames: STEP2_FRAMES },
  { id: "Step3", component: Step3, frames: STEP3_FRAMES },
  { id: "Step4", component: Step4, frames: STEP4_FRAMES },
  { id: "Outro", component: Outro, frames: OUTRO_FRAMES },
];
const CROSSFADE = 15;

export const FULL_VIDEO_FRAMES = SCENES.reduce((sum, s) => sum + s.frames, 0) - CROSSFADE * (SCENES.length - 1);

const SCENE_START: Record<string, number> = {};
SCENES.reduce((start, s) => {
  SCENE_START[s.id] = start;
  return start + s.frames - CROSSFADE;
}, 0);

const VO = Object.entries(NARRATION).flatMap(([scene, lines]) =>
  lines.map((l) => ({
    id: l.id,
    from: SCENE_START[scene] + l.at,
    frames: Math.ceil((VO_DURATIONS as Record<string, number>)[l.id] * FPS),
  })),
);

// Music: the MeetWysebee bed (public/music.wav, 66 s), ducked under the narration and faded out at the end.
const MUSIC_BED = 0.36;
const MUSIC_UNDER_VOICE = 0.16;
const DUCK_RAMP = 8;
const MASTER = 1.38;

const musicVolume = (f: number) => {
  const duck = Math.max(
    0,
    ...VO.map(({ from, frames }) =>
      interpolate(f, [from - DUCK_RAMP, from, from + frames, from + frames + DUCK_RAMP], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  const out = interpolate(f, [FULL_VIDEO_FRAMES - 60, FULL_VIDEO_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (MUSIC_BED + (MUSIC_UNDER_VOICE - MUSIC_BED) * duck) * MASTER * out;
};

export const FullVideo: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("music.wav")} volume={musicVolume} />
    {VO.map(({ id, from, frames }) => (
      <Sequence key={id} from={from} durationInFrames={frames + 2} layout="none">
        <Audio src={staticFile(`vo/${id}.wav`)} volume={MASTER} />
      </Sequence>
    ))}
    <TransitionSeries>
      {SCENES.flatMap(({ component: C, frames }, i) => {
        const items = [
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={frames}>
            <C />
          </TransitionSeries.Sequence>,
        ];
        if (i < SCENES.length - 1) {
          items.push(<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: CROSSFADE })} />);
        }
        return items;
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
