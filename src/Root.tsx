import { Composition } from "remotion";
import { TerminalVideo, TerminalVideoProps } from "./TerminalVideo";

// Video configuration
const FPS = 30;
const DURATION_IN_SECONDS = 8;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TerminalVideo"
      component={TerminalVideo}
      durationInFrames={DURATION_IN_SECONDS * FPS}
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
  );
};
