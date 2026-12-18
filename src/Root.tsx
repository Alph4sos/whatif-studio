import React from "react";
import { Composition } from "remotion";
import { ClassroomWhatIfDemo } from "./scenes/ClassroomWhatIfDemo";
import { Ep1BillionaireShort } from "./scenes/Ep1BillionaireShort";
import { Ep1Cinema20s } from "./scenes/Ep1Cinema20s";
import { Ep1Cinema20to40s } from "./scenes/Ep1Cinema20to40s";
import { Ep1Cinema40to75s } from "./scenes/Ep1Cinema40to75s";
import { Ep2NoInternetAct } from "./scenes/Ep2NoInternetAct";
import { EP2_ACT_SPLITS, EP2_TOTAL_FRAMES } from "./projects/ep2-no-internet/ep2DirectorTimeline";

const FPS = 30;
const act1Frames = Math.ceil((EP2_ACT_SPLITS.act1End - EP2_ACT_SPLITS.act1Start) * FPS);
const act2aFrames = Math.ceil((EP2_ACT_SPLITS.act2aEnd - EP2_ACT_SPLITS.act2aStart) * FPS);
const act2bFrames = Math.ceil((EP2_ACT_SPLITS.act2bEnd - EP2_ACT_SPLITS.act2bStart) * FPS);
const act34Frames = Math.ceil((EP2_ACT_SPLITS.act34End - EP2_ACT_SPLITS.act34Start) * FPS);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ================================================================
          EPISODE 2 (16:9 LONG-FORM 8-MIN FILM): "What If the Internet Permanently Shut Down Tomorrow?"
          Render in 4 clean Acts (or Ep2FullFilm) at 1280x720 @ 30fps!
         ================================================================ */}
      <Composition
        id="Ep2FullFilm"
        component={Ep2NoInternetAct as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={EP2_TOTAL_FRAMES}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ startSec: 0 }}
      />
      <Composition
        id="Ep2Act1"
        component={Ep2NoInternetAct as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={act1Frames}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ startSec: EP2_ACT_SPLITS.act1Start }}
      />
      <Composition
        id="Ep2Act2A"
        component={Ep2NoInternetAct as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={act2aFrames}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ startSec: EP2_ACT_SPLITS.act2aStart }}
      />
      <Composition
        id="Ep2Act2B"
        component={Ep2NoInternetAct as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={act2bFrames}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ startSec: EP2_ACT_SPLITS.act2bStart }}
      />
      <Composition
        id="Ep2Act3And4"
        component={Ep2NoInternetAct as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={act34Frames}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ startSec: EP2_ACT_SPLITS.act34Start }}
      />

      {/* Episode 1 & Demos */}
      <Composition
        id="WhatIfClassroomDemo"
        component={ClassroomWhatIfDemo}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="Ep1BillionaireShort"
        component={Ep1BillionaireShort}
        durationInFrames={2250}
        fps={30}
        width={720}
        height={1280}
      />
      <Composition
        id="Ep1Cinema20s"
        component={Ep1Cinema20s}
        durationInFrames={600}
        fps={30}
        width={720}
        height={1280}
      />
      <Composition
        id="Ep1Cinema20to40s"
        component={Ep1Cinema20to40s}
        durationInFrames={600}
        fps={30}
        width={720}
        height={1280}
      />
      <Composition
        id="Ep1Cinema40to75s"
        component={Ep1Cinema40to75s}
        durationInFrames={1050}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};
