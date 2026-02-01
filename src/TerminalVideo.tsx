import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type TerminalVideoProps = {
  userPrompt: string;
  processingText: string;
  systemResponse: string;
};

// Timing configuration (in seconds)
const WINDOW_ENTRANCE_DURATION = 0.5;
const TYPING_CHAR_FRAMES = 2;
const TYPING_START_DELAY = 0.6;
const PROGRESS_START_DELAY = 0.3;
const PROGRESS_DURATION = 1.5;
const RESPONSE_START_DELAY = 0.3;
const CURSOR_BLINK_FRAMES = 16;

// Helper function to get typed text based on frame
const getTypedText = ({
  frame,
  text,
  charFrames,
}: {
  frame: number;
  text: string;
  charFrames: number;
}): string => {
  const typedChars = Math.min(text.length, Math.floor(frame / charFrames));
  return text.slice(0, typedChars);
};

// Blinking cursor component
const Cursor: React.FC<{
  frame: number;
  blinkFrames: number;
  visible: boolean;
}> = ({ frame, blinkFrames, visible }) => {
  if (!visible) return null;

  const opacity = interpolate(
    frame % blinkFrames,
    [0, blinkFrames / 2, blinkFrames],
    [1, 0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <span style={{ opacity }} className="text-orange-400">
      |
    </span>
  );
};

// Traffic light window controls
const TrafficLights: React.FC = () => {
  return (
    <div className="flex gap-2">
      <div className="w-3 h-3 rounded-full bg-red-500" />
      <div className="w-3 h-3 rounded-full bg-yellow-500" />
      <div className="w-3 h-3 rounded-full bg-green-500" />
    </div>
  );
};

// Progress bar component
const ProgressBar: React.FC<{
  progress: number;
  label: string;
  visible: boolean;
}> = ({ progress, label, visible }) => {
  if (!visible) return null;

  const clampedProgress = Math.min(1, Math.max(0, progress));

  return (
    <div className="mt-4">
      <div className="text-orange-400 text-sm mb-2 font-mono">{label}</div>
      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-orange-500 rounded-full"
          style={{ width: `${clampedProgress * 100}%` }}
        />
      </div>
    </div>
  );
};

export const TerminalVideo: React.FC<TerminalVideoProps> = ({
  userPrompt,
  processingText,
  systemResponse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate timing in frames
  const windowEntranceDuration = Math.round(WINDOW_ENTRANCE_DURATION * fps);
  const typingStartFrame = Math.round(TYPING_START_DELAY * fps);
  const userPromptDuration = userPrompt.length * TYPING_CHAR_FRAMES;
  const progressStartFrame =
    typingStartFrame +
    userPromptDuration +
    Math.round(PROGRESS_START_DELAY * fps);
  const progressDurationFrames = Math.round(PROGRESS_DURATION * fps);
  const responseStartFrame =
    progressStartFrame +
    progressDurationFrames +
    Math.round(RESPONSE_START_DELAY * fps);

  // Window entrance spring animation
  const windowScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
    durationInFrames: windowEntranceDuration,
  });

  // User prompt typing
  const userTypingFrame = Math.max(0, frame - typingStartFrame);
  const typedUserPrompt = getTypedText({
    frame: userTypingFrame,
    text: userPrompt,
    charFrames: TYPING_CHAR_FRAMES,
  });
  const isUserTyping =
    frame >= typingStartFrame && typedUserPrompt.length < userPrompt.length;
  const userTypingComplete = typedUserPrompt.length === userPrompt.length;

  // Progress bar
  const isProgressVisible = frame >= progressStartFrame;
  const progressFrame = Math.max(0, frame - progressStartFrame);
  const progress = interpolate(
    progressFrame,
    [0, progressDurationFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const progressComplete = progress >= 1;

  // System response typing
  const responseTypingFrame = Math.max(0, frame - responseStartFrame);
  const typedSystemResponse = getTypedText({
    frame: responseTypingFrame,
    text: systemResponse,
    charFrames: TYPING_CHAR_FRAMES,
  });
  const isResponseTyping =
    frame >= responseStartFrame &&
    typedSystemResponse.length < systemResponse.length;
  const showResponse = frame >= responseStartFrame;

  // Determine cursor visibility
  const showCursorOnPrompt =
    frame >= typingStartFrame && !progressComplete && !showResponse;
  const showCursorOnResponse = showResponse;

  return (
    <AbsoluteFill className="bg-white flex items-center justify-center">
      <div
        style={{
          transform: `scale(${windowScale})`,
        }}
        className="w-[800px] rounded-xl overflow-hidden shadow-2xl"
      >
        {/* Terminal header */}
        <div className="bg-gray-800 px-4 py-3 flex items-center">
          <TrafficLights />
          <div className="flex-1 text-center text-gray-400 text-sm font-mono">
            Terminal
          </div>
          <div className="w-14" /> {/* Spacer for centering */}
        </div>

        {/* Terminal body */}
        <div className="bg-gray-900 p-6 min-h-[300px] font-mono text-base">
          {/* User prompt line */}
          <div className="flex items-start">
            <span className="text-orange-500 mr-2">&gt;</span>
            <span className="text-gray-100">
              {typedUserPrompt}
              <Cursor
                frame={frame}
                blinkFrames={CURSOR_BLINK_FRAMES}
                visible={showCursorOnPrompt && isUserTyping}
              />
              {userTypingComplete && !showResponse && (
                <Cursor
                  frame={frame}
                  blinkFrames={CURSOR_BLINK_FRAMES}
                  visible={showCursorOnPrompt && !isUserTyping}
                />
              )}
            </span>
          </div>

          {/* Progress bar */}
          <ProgressBar
            progress={progress}
            label={processingText}
            visible={isProgressVisible && !showResponse}
          />

          {/* System response */}
          {showResponse && (
            <div className="mt-4">
              <div className="text-gray-400 text-sm mb-2">Output:</div>
              <div className="text-green-400 whitespace-pre-wrap">
                {typedSystemResponse}
                <Cursor
                  frame={frame}
                  blinkFrames={CURSOR_BLINK_FRAMES}
                  visible={showCursorOnResponse && isResponseTyping}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
