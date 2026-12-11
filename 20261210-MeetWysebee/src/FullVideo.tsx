import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { WysebeeIntro } from "./WysebeeIntro";
import { Scene1 } from "./Scene1";
import { Scene2 } from "./Scene2";
import { Scene3 } from "./Scene3";
import { Scene4 } from "./Scene4";
import { Scene5 } from "./Scene5";
import { Scene6 } from "./Scene6";
import { NARRATION } from "./narration";
import VO_DURATIONS from "./vo-durations.json";

const FPS = 30;

// The intro is cut before its blur-to-light exit (which was made for cutting to camera
// footage), so it crossfades straight into Scene 1 on the same dark background.
const SCENES: { id: string; component: React.FC; frames: number }[] = [
  { id: "Intro", component: WysebeeIntro, frames: 122 },
  { id: "Scene1", component: Scene1, frames: 270 },
  { id: "Scene2", component: Scene2, frames: 300 },
  { id: "Scene3", component: Scene3, frames: 300 },
  { id: "Scene4", component: Scene4, frames: 330 },
  { id: "Scene5", component: Scene5, frames: 300 },
  { id: "Scene6", component: Scene6, frames: 450 },
];
const CROSSFADE = 15;

export const FULL_VIDEO_FRAMES =
  SCENES.reduce((sum, s) => sum + s.frames, 0) - CROSSFADE * (SCENES.length - 1);

// Where each scene starts in the full video (crossfades overlap neighbouring scenes).
const SCENE_START: Record<string, number> = {};
SCENES.reduce((start, s) => {
  SCENE_START[s.id] = start;
  return start + s.frames - CROSSFADE;
}, 0);

// Every narration clip, placed on the full-video timeline.
const VO = Object.entries(NARRATION).flatMap(([scene, lines]) =>
  lines.map((l) => {
    const from = SCENE_START[scene] + l.at;
    const frames = Math.ceil((VO_DURATIONS as Record<string, number>)[l.id] * FPS);
    return { id: l.id, from, frames };
  }),
);

// Music: "Gentle Demo Drift" (public/music.wav), 66 s, the length of the video.
// Kept low overall and ducked further while the narrator speaks. It is about 2.3 dB
// quieter than the earlier generated track, so these levels are raised to match.
const MUSIC_BED = 0.39;
const MUSIC_UNDER_VOICE = 0.18;
const DUCK_RAMP = 8; // frames
const VOICE_VOLUME = 1;
// Master gain on everything (≈ +2.8 dB): brings the mix to about -16 LUFS, a common
// level for online video, while keeping peaks under 0 dBFS.
const MASTER = 1.38;

const musicVolume = (f: number) => {
  // 1 = fully ducked; ramps in/out around each clip.
  const duck = Math.max(
    0,
    ...VO.map(({ from, frames }) =>
      interpolate(f, [from - DUCK_RAMP, from, from + frames, from + frames + DUCK_RAMP], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  return (MUSIC_BED + (MUSIC_UNDER_VOICE - MUSIC_BED) * duck) * MASTER;
};

export const FullVideo: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("music.wav")} volume={musicVolume} />
    {VO.map(({ id, from, frames }) => (
      <Sequence key={id} from={from} durationInFrames={frames + 2} layout="none">
        <Audio src={staticFile(`vo/${id}.wav`)} volume={VOICE_VOLUME * MASTER} />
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
          items.push(
            <TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: CROSSFADE })} />,
          );
        }
        return items;
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
