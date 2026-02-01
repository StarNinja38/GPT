import { Composition } from "remotion";
import { TerminalVideo, TerminalVideoProps } from "./TerminalVideo";
import { StarNinjaLogo } from "./StarNinjaLogo";

// Video configuration
const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TerminalVideo"
        component={TerminalVideo}
        durationInFrames={8 * FPS}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={
          {
            userPrompt: "npm run build",
            processingText: "Building project...",
            systemResponse:
              "Build completed successfully!\n\n✓ Compiled 42 files\n✓ Generated types\n✓ Bundle size: 128kb",
          } satisfies TerminalVideoProps
        }
      />
      <Composition
        id="StarNinjaLogo"
        component={StarNinjaLogo}
        durationInFrames={4 * FPS}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
