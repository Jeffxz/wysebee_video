import React from "react";
import { Composition, Still } from "remotion";
import { Thumbnail } from "./Thumbnail";
import { LINKEDIN_FRAMES, LinkedInCut } from "./LinkedInCut";
import { LinkedInSquare, SQUARE_FRAMES } from "./LinkedInSquare";
import { FULL_VIDEO_FRAMES, FullVideo, SCENES } from "./FullVideo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="InstallGuide" component={FullVideo} durationInFrames={FULL_VIDEO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="LinkedInCut" component={LinkedInCut} durationInFrames={LINKEDIN_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="LinkedInSquare" component={LinkedInSquare} durationInFrames={SQUARE_FRAMES} fps={30} width={1080} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} width={1920} height={1080} />
    {SCENES.map((s) => (
      <Composition key={s.id} id={s.id} component={s.component} durationInFrames={s.frames} fps={30} width={1920} height={1080} />
    ))}
  </>
);
