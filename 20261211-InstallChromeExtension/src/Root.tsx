import React from "react";
import { Composition, Still } from "remotion";
import { Thumbnail } from "./Thumbnail";
import { FULL_VIDEO_FRAMES, FullVideo, SCENES } from "./FullVideo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="InstallGuide" component={FullVideo} durationInFrames={FULL_VIDEO_FRAMES} fps={30} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} width={1920} height={1080} />
    {SCENES.map((s) => (
      <Composition key={s.id} id={s.id} component={s.component} durationInFrames={s.frames} fps={30} width={1920} height={1080} />
    ))}
  </>
);
