import { Composition } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { TutorialVideo, getTotalCompositionFrames } from "./tutorial/TutorialVideo";
import type { TutorialConfig } from "./types";

import generatedConfig from "./tutorial/config.generated.json";

loadInter();

const config = generatedConfig as TutorialConfig;
const FPS = config.fps || 30;

// Compute duration — if no segments, show a short placeholder
const duration =
  config.segments.length > 0
    ? getTotalCompositionFrames(config)
    : 90; // 3s placeholder

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Tutorial"
        component={TutorialVideo}
        durationInFrames={duration}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ config }}
      />
    </>
  );
};
