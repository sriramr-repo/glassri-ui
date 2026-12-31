import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/* Glassri UI 0.5.0 Wave D families.
   Voice, gamification, map chrome, and Gantt. Original implementation.
   Matte Liquid Glass, champagne accents, reading first, snap fit.
   Zero runtime dependencies, React 18 plus. Pair with families.css,
   which the coordinator appends after glassri.css. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/* True while the element intersects the viewport. Animation loops gate
   on this so off-screen voice and waveform surfaces cost nothing. */
function useInView<T extends HTMLElement>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: "80px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, inView];
}

/* ------------------------------------------------------------------ */
/* Voice                                                               */
/* ------------------------------------------------------------------ */

export type GlassVoiceState = "idle" | "listening" | "thinking" | "talking";
export type GlassVoiceButtonState = GlassVoiceState | "muted";

const VOICE_LABELS: Record<GlassVoiceButtonState, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  talking: "Speaking",
  muted: "Muted",
};

export interface UseGlassAnalyserOptions {
  /** Live microphone or call stream. Takes priority over audioElement. */
  stream?: MediaStream | null;
  /** Media element to tap. It keeps playing through the analyser. */
  audioElement?: HTMLMediaElement | null;
  /** Pause analysis without tearing the graph down. Default true. */
  active?: boolean;
  fftSize?: number;
  /** Number of level buckets readLevels returns by default. Default 32. */
  buckets?: number;
}

export interface UseGlassAnalyserResult {
  /** True when a real audio source is connected. False means simulate. */
  isLive: boolean;
  /** Smoothed overall level, 0 to 1, refreshed about 15 times a second. */
  level: number;
  /** Latest bucket levels, 0 to 1, refreshed with level. */
  levels: number[];
  /** Read fresh bucket levels on demand, for canvas and bar loops. */
  readLevels: (count?: number) => number[];
  analyserRef: RefObject<AnalyserNode | null>;
}

/* A media element can be tapped by createMediaElementSource only once
   per page, so sources are cached and reused across hook mounts. */
const elementSources = new WeakMap<
  HTMLMediaElement,
  { context: AudioContext; source: MediaElementAudioSourceNode }
>();

export function useGlassAnalyser(options: UseGlassAnalyserOptions = {}): UseGlassAnalyserResult {
  const { stream, audioElement, active = true, fftSize = 512, buckets = 32 } = options;
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [level, setLevel] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => new Array(buckets).fill(0));

  const readLevels = useCallback(
    (count?: number): number[] => {
      const total = Math.max(1, Math.round(count ?? buckets));
      const analyser = analyserRef.current;
      const data = dataRef.current;
      if (!analyser || !data) return new Array(total).fill(0);
      analyser.getByteFrequencyData(data as Uint8Array<ArrayBuffer>);
      const usable = Math.floor(data.length * 0.72);
      const out: number[] = [];
      for (let i = 0; i < total; i += 1) {
        const from = Math.floor((i / total) * usable);
        const to = Math.max(from + 1, Math.floor(((i + 1) / total) * usable));
        let peak = 0;
        for (let j = from; j < to; j += 1) peak = Math.max(peak, data[j] ?? 0);
        out.push(clamp(peak / 255, 0, 1));
      }
      return out;
    },
    [buckets],
  );

  useEffect(() => {
    if (!stream && !audioElement) {
      setIsLive(false);
      return;
    }
    if (typeof window === "undefined") return;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    let context: AudioContext | null = null;
    let source: AudioNode | null = null;
    let analyser: AnalyserNode | null = null;
    try {
      const cached = audioElement ? elementSources.get(audioElement) : undefined;
      context = cached?.context ?? new AudioCtor();
      analyser = context.createAnalyser();
      analyser.fftSize = fftSize;
      analyser.smoothingTimeConstant = 0.78;
      if (stream) {
        source = context.createMediaStreamSource(stream);
        source.connect(analyser);
      } else if (audioElement) {
        let tapped = cached?.source;
        if (!tapped) {
          tapped = context.createMediaElementSource(audioElement);
          elementSources.set(audioElement, { context, source: tapped });
        }
        source = tapped;
        source.connect(analyser);
        analyser.connect(context.destination);
      }
      analyserRef.current = analyser;
      dataRef.current = new Uint8Array(analyser.frequencyBinCount);
      void context.resume().catch(() => undefined);
      setIsLive(true);
    } catch {
      setIsLive(false);
    }
    return () => {
      analyserRef.current = null;
      dataRef.current = null;
      setIsLive(false);
      try {
        source?.disconnect();
        analyser?.disconnect();
      } catch {
        /* Graph already gone. Nothing to clean. */
      }
      if (context && stream) void context.close().catch(() => undefined);
    };
  }, [stream, audioElement, fftSize]);

  useEffect(() => {
    if (!isLive || !active) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      if (now - last < 66) return;
      last = now;
      const next = readLevels();
      setLevels(next);
      setLevel(next.reduce((sum, value) => sum + value, 0) / Math.max(1, next.length));
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isLive, active, readLevels]);

  return { isLive, level, levels, readLevels, analyserRef };
}

export interface GlassVoiceOrbProps {
  state?: GlassVoiceState;
  /** Diameter in pixels. Default 168. */
  size?: number;
  /** Live input level, 0 to 1. Swells the inner field. */
  level?: number;
  /** Status text announced politely. Defaults from state. */
  label?: string;
  /** Hide the visible status line under the orb. */
  hideLabel?: boolean;
  className?: string;
  style?: CSSProperties;
}

const ORB_PALETTES: Record<GlassVoiceState, [string, string, string]> = {
  idle: ["rgba(201, 168, 106, 0.55)", "rgba(110, 168, 255, 0.34)", "rgba(177, 140, 255, 0.3)"],
  listening: ["rgba(47, 191, 155, 0.62)", "rgba(201, 168, 106, 0.5)", "rgba(110, 168, 255, 0.4)"],
  thinking: ["rgba(177, 140, 255, 0.6)", "rgba(110, 168, 255, 0.45)", "rgba(201, 168, 106, 0.38)"],
  talking: ["rgba(230, 201, 140, 0.68)", "rgba(255, 143, 171, 0.42)", "rgba(47, 191, 155, 0.4)"],
};

export function GlassVoiceOrb({
  state = "idle",
  size = 168,
  level = 0,
  label,
  hideLabel = false,
  className,
  style,
}: GlassVoiceOrbProps) {
  const [wrapRef, inView] = useInView<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const stateRef = useRef(state);
  const levelRef = useRef(level);
  stateRef.current = state;
  levelRef.current = clamp(level, 0, 1);
  const status = label ?? VOICE_LABELS[state];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    let frame = 0;
    const draw = (now: number) => {
      const t = reduced ? 1400 : now;
      const current = stateRef.current;
      const energy = current === "idle" ? 0.16 : 0.42 + levelRef.current * 0.58;
      const speed = current === "thinking" ? 0.0016 : current === "talking" ? 0.0013 : 0.0008;
      const palette = ORB_PALETTES[current];
      const side = size * dpr;
      const center = side / 2;
      ctx.clearRect(0, 0, side, side);
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, center * 0.985, 0, Math.PI * 2);
      ctx.clip();
      const base = ctx.createRadialGradient(center, center * 0.82, side * 0.05, center, center, side * 0.62);
      base.addColorStop(0, "rgba(246, 241, 231, 0.2)");
      base.addColorStop(0.55, "rgba(18, 22, 31, 0.34)");
      base.addColorStop(1, "rgba(11, 14, 19, 0.52)");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, side, side);
      palette.forEach((color, index) => {
        const angle = t * speed * (index % 2 === 0 ? 1 : -1.25) + index * 2.1;
        const orbit = side * (0.13 + index * 0.045) * (0.7 + energy * 0.6);
        const x = center + Math.cos(angle) * orbit;
        const y = center + Math.sin(angle * 1.18) * orbit * 0.82;
        const radius = side * (0.3 + index * 0.05) * (0.82 + energy * 0.34 + Math.sin(t * 0.0016 + index) * 0.05);
        const blob = ctx.createRadialGradient(x, y, 0, x, y, radius);
        blob.addColorStop(0, color);
        blob.addColorStop(1, "rgba(11, 14, 19, 0)");
        ctx.fillStyle = blob;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
      const core = ctx.createRadialGradient(center, center, 0, center, center, side * 0.2 * (0.8 + energy * 0.5));
      core.addColorStop(0, "rgba(246, 241, 231, 0.5)");
      core.addColorStop(1, "rgba(246, 241, 231, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(center, center, side * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (!reduced && inView) frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [size, reduced, inView, state]);

  return (
    <div
      ref={wrapRef}
      className={cx("glassri", "glassri-voice-orb", `glassri-voice-orb--${state}`, className)}
      style={style}
    >
      <span
        className="glassri-voice-orb__shell glassri-material-clear"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="glassri-voice-orb__canvas" style={{ width: size, height: size }} />
        <span className="glassri-voice-orb__rim" />
        <span className="glassri-voice-orb__pulse" />
      </span>
      {hideLabel ? null : (
        <span className="glassri-voice-orb__label" role="status" aria-live="polite">
          <span className="glassri-voice-orb__dot" aria-hidden="true" />
          {status}
        </span>
      )}
      {hideLabel ? (
        <span className="glassri-visually-hidden" role="status" aria-live="polite">
          {status}
        </span>
      ) : null}
    </div>
  );
}

export interface GlassWaveformProps {
  state?: GlassVoiceButtonState;
  /** Animate. Defaults to true unless idle or muted. */
  active?: boolean;
  bars?: number;
  height?: number;
  stream?: MediaStream | null;
  audioElement?: HTMLMediaElement | null;
  /** External levels, 0 to 1. Wins over stream and simulation. */
  levels?: number[];
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function GlassWaveform({
  state = "listening",
  active,
  bars = 28,
  height = 44,
  stream,
  audioElement,
  levels,
  label,
  className,
  style,
}: GlassWaveformProps) {
  const [wrapRef, inView] = useInView<HTMLDivElement>();
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const reduced = useReducedMotion();
  const isActive = active ?? (state !== "idle" && state !== "muted");
  const analyser = useGlassAnalyser({ stream, audioElement, active: isActive && inView, buckets: bars });
  const readRef = useRef(analyser.readLevels);
  readRef.current = analyser.readLevels;
  const liveRef = useRef(analyser.isLive);
  liveRef.current = analyser.isLive;
  const levelsRef = useRef(levels);
  levelsRef.current = levels;

  useEffect(() => {
    let frame = 0;
    const paint = (values: number[]) => {
      barRefs.current.forEach((bar, index) => {
        if (!bar) return;
        const value = clamp(values[index] ?? 0, 0, 1);
        bar.style.transform = `scaleY(${0.12 + value * 0.88})`;
        bar.style.opacity = String(0.45 + value * 0.55);
      });
    };
    if (reduced || !isActive || !inView) {
      paint(
        levelsRef.current ??
          Array.from({ length: bars }, (_, index) =>
            isActive ? 0.3 + 0.28 * Math.abs(Math.sin(index * 0.72)) : 0.1,
          ),
      );
      return;
    }
    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      if (levelsRef.current) {
        paint(levelsRef.current);
      } else if (liveRef.current) {
        paint(readRef.current(bars));
      } else {
        const pace = state === "thinking" ? 0.0022 : 0.0034;
        paint(
          Array.from({ length: bars }, (_, index) => {
            const wave = Math.sin(now * pace + index * 0.62) * 0.5 + 0.5;
            const swell = Math.sin(now * 0.0011 + index * 0.16) * 0.5 + 0.5;
            return clamp(0.14 + wave * swell * 0.78, 0, 1);
          }),
        );
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [bars, isActive, inView, reduced, state, levels]);

  return (
    <div
      ref={wrapRef}
      className={cx("glassri", "glassri-waveform", `glassri-waveform--${state}`, className)}
      style={{ height, ...style }}
      role="img"
      aria-label={label ?? `Voice waveform, ${VOICE_LABELS[state].toLowerCase()}`}
    >
      {Array.from({ length: bars }, (_, index) => (
        <span
          key={index}
          ref={(node) => {
            barRefs.current[index] = node;
          }}
          className="glassri-waveform__bar"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function MicIcon({ muted }: { muted?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3" />
      {muted ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}

export interface GlassVoiceButtonProps {
  state?: GlassVoiceButtonState;
  /** toggle flips on click. press holds while pressed. Default toggle. */
  mode?: "toggle" | "press";
  onToggle?: (next: GlassVoiceButtonState) => void;
  onPressStart?: () => void;
  onPressEnd?: () => void;
  label?: string;
  showLabel?: boolean;
  size?: number;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function GlassVoiceButton({
  state = "idle",
  mode = "toggle",
  onToggle,
  onPressStart,
  onPressEnd,
  label,
  showLabel = false,
  size = 64,
  disabled = false,
  className,
  style,
}: GlassVoiceButtonProps) {
  const [pressed, setPressed] = useState(false);
  const engaged = state === "listening" || state === "talking" || pressed;
  const name =
    label ??
    (state === "muted"
      ? "Unmute microphone"
      : mode === "press"
        ? "Hold to talk"
        : engaged
          ? "Stop voice"
          : "Start voice");

  const startPress = () => {
    if (disabled || pressed) return;
    setPressed(true);
    onPressStart?.();
  };
  const endPress = () => {
    if (!pressed) return;
    setPressed(false);
    onPressEnd?.();
  };

  return (
    <span className={cx("glassri", "glassri-voice-button-wrap", className)} style={style}>
      <button
        type="button"
        className={cx(
          "glassri-voice-button",
          `glassri-voice-button--${state}`,
          pressed && "glassri-voice-button--pressed",
        )}
        style={{ width: size, height: size }}
        disabled={disabled}
        aria-label={name}
        aria-pressed={mode === "toggle" ? engaged : undefined}
        onClick={() => {
          if (mode !== "toggle") return;
          onToggle?.(state === "muted" ? "idle" : engaged ? "idle" : "listening");
        }}
        onPointerDown={(event) => {
          if (mode === "press" && event.button === 0) startPress();
        }}
        onPointerUp={() => mode === "press" && endPress()}
        onPointerLeave={() => mode === "press" && endPress()}
        onPointerCancel={() => mode === "press" && endPress()}
        onKeyDown={(event) => {
          if (mode === "press" && (event.key === " " || event.key === "Enter") && !event.repeat) {
            event.preventDefault();
            startPress();
          }
        }}
        onKeyUp={(event) => {
          if (mode === "press" && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            endPress();
          }
        }}
        onBlur={() => mode === "press" && endPress()}
      >
        <span className="glassri-voice-button__ring" aria-hidden="true" />
        {state === "thinking" ? (
          <span className="glassri-voice-button__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : (
          <MicIcon muted={state === "muted"} />
        )}
      </button>
      {showLabel ? (
        <span className="glassri-voice-button__label" role="status" aria-live="polite">
          {VOICE_LABELS[state]}
        </span>
      ) : null}
    </span>
  );
}

export interface GlassConversationBarProps {
  state?: GlassVoiceState;
  statusText?: string;
  muted?: boolean;
  onMuteToggle?: (muted: boolean) => void;
  onEnd?: () => void;
  onOrbPress?: () => void;
  stream?: MediaStream | null;
  audioElement?: HTMLMediaElement | null;
  level?: number;
  endLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export function GlassConversationBar({
  state = "listening",
  statusText,
  muted = false,
  onMuteToggle,
  onEnd,
  onOrbPress,
  stream,
  audioElement,
  level,
  endLabel = "End conversation",
  className,
  style,
}: GlassConversationBarProps) {
  const status = statusText ?? (muted ? "Muted" : VOICE_LABELS[state]);
  return (
    <div
      className={cx("glassri", "glassri-conversation-bar", "glassri-material-regular", className)}
      style={style}
      role="region"
      aria-label="Voice conversation"
    >
      {onOrbPress ? (
        <button type="button" className="glassri-conversation-bar__orb-btn" onClick={onOrbPress} aria-label="Voice status">
          <GlassVoiceOrb state={muted ? "idle" : state} size={52} level={level} hideLabel />
        </button>
      ) : (
        <GlassVoiceOrb state={muted ? "idle" : state} size={52} level={level} hideLabel />
      )}
      <div className="glassri-conversation-bar__main">
        <span className="glassri-conversation-bar__status" role="status" aria-live="polite">
          {status}
        </span>
        <GlassWaveform
          state={muted ? "muted" : state}
          bars={24}
          height={26}
          stream={stream}
          audioElement={audioElement}
        />
      </div>
      <div className="glassri-conversation-bar__actions">
        <button
          type="button"
          className={cx("glassri-conversation-bar__action", muted && "glassri-conversation-bar__action--on")}
          aria-pressed={muted}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          onClick={() => onMuteToggle?.(!muted)}
        >
          <MicIcon muted={muted} />
        </button>
        <button
          type="button"
          className="glassri-conversation-bar__action glassri-conversation-bar__action--end"
          aria-label={endLabel}
          onClick={onEnd}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gamification                                                        */
/* ------------------------------------------------------------------ */

export interface GlassStreakDay {
  label: string;
  done?: boolean;
  today?: boolean;
}

export interface GlassStreakCardProps {
  streak: number;
  title?: string;
  unit?: string;
  /** Weekday row, usually seven entries. */
  week?: GlassStreakDay[];
  /** Mini calendar grid cells, usually 28 to 35 entries. */
  calendar?: GlassStreakDay[];
  /** Next milestone target, in the same unit as streak. */
  nextMilestone?: number;
  milestoneLabel?: string;
  footer?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

function DiamondMark({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="glassri-streak__mark">
      <path
        d="M12 2.5 20 12 12 21.5 4 12Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M4 12h16M12 2.5 8.5 12 12 21.5 15.5 12Z" fill="none" stroke="rgba(11, 14, 19, 0.35)" strokeWidth="1" />
    </svg>
  );
}

export function GlassStreakCard({
  streak,
  title = "Current streak",
  unit = "days",
  week,
  calendar,
  nextMilestone,
  milestoneLabel,
  footer,
  className,
  style,
}: GlassStreakCardProps) {
  const progress =
    nextMilestone && nextMilestone > 0 ? clamp(streak / nextMilestone, 0, 1) : null;
  const remaining = nextMilestone ? Math.max(0, nextMilestone - streak) : null;
  return (
    <section
      className={cx("glassri", "glassri-streak", "glassri-material-regular", className)}
      style={style}
      aria-label={`${title}: ${streak} ${unit}`}
    >
      <header className="glassri-streak__head">
        <span className="glassri-streak__gem" aria-hidden="true">
          <DiamondMark filled />
        </span>
        <div>
          <p className="glassri-fam-eyebrow">{title}</p>
          <p className="glassri-streak__count">
            {streak}
            <span> {unit}</span>
          </p>
        </div>
        {nextMilestone ? (
          <span className="glassri-streak__next">
            Next
            <strong>{nextMilestone}</strong>
          </span>
        ) : null}
      </header>

      {week && week.length > 0 ? (
        <ol className="glassri-streak__week" aria-label="This week">
          {week.map((day, index) => (
            <li
              key={`${day.label}-${index}`}
              className={cx(
                "glassri-streak__day",
                day.done && "glassri-streak__day--done",
                day.today && "glassri-streak__day--today",
              )}
              aria-label={`${day.label}${day.done ? ", complete" : ""}${day.today ? ", today" : ""}`}
            >
              <span className="glassri-streak__day-label" aria-hidden="true">{day.label}</span>
              <span className="glassri-streak__check" aria-hidden="true">
                {day.done ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
                  </svg>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      {calendar && calendar.length > 0 ? (
        <ol className="glassri-streak__calendar" aria-label="Recent activity">
          {calendar.map((day, index) => (
            <li
              key={`${day.label}-${index}`}
              className={cx(
                "glassri-streak__cell",
                day.done && "glassri-streak__cell--done",
                day.today && "glassri-streak__cell--today",
              )}
              title={day.label}
              aria-label={`${day.label}${day.done ? ", complete" : ""}`}
            >
              <span aria-hidden="true">{day.label}</span>
            </li>
          ))}
        </ol>
      ) : null}

      {progress !== null ? (
        <div className="glassri-streak__milestone">
          <div className="glassri-streak__milestone-head">
            <span>{milestoneLabel ?? `Milestone at ${nextMilestone} ${unit}`}</span>
            <span>{remaining === 0 ? "Reached" : `${remaining} to go`}</span>
          </div>
          <div
            className="glassri-fam-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={nextMilestone}
            aria-valuenow={Math.min(streak, nextMilestone ?? streak)}
            aria-label={milestoneLabel ?? "Progress to next milestone"}
          >
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      ) : null}
      {footer ? <div className="glassri-streak__footer">{footer}</div> : null}
    </section>
  );
}

export type GlassMilestoneRarity = "bronze" | "silver" | "gold" | "champagne";

export interface GlassMilestoneBadgeProps {
  title: string;
  description?: string;
  rarity?: GlassMilestoneRarity;
  unlocked?: boolean;
  icon?: ReactNode;
  /** Progress toward unlocking, 0 to 1. Shown while locked. */
  progress?: number;
  earnedLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export function GlassMilestoneBadge({
  title,
  description,
  rarity = "gold",
  unlocked = true,
  icon,
  progress,
  earnedLabel,
  className,
  style,
}: GlassMilestoneBadgeProps) {
  const pct = progress !== undefined ? Math.round(clamp(progress, 0, 1) * 100) : null;
  return (
    <article
      className={cx(
        "glassri",
        "glassri-milestone",
        `glassri-milestone--${rarity}`,
        unlocked ? "glassri-milestone--unlocked" : "glassri-milestone--locked",
        "glassri-material-regular",
        className,
      )}
      style={style}
      aria-label={`${title}, ${rarity}, ${unlocked ? "unlocked" : "locked"}`}
    >
      <span className="glassri-milestone__medallion" aria-hidden="true">
        <span className="glassri-milestone__inner">
          {unlocked ? (
            icon ?? <DiamondMark filled />
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
              <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
              <circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
            </svg>
          )}
        </span>
      </span>
      <div className="glassri-milestone__body">
        <p className="glassri-fam-eyebrow">{rarity}</p>
        <h3 className="glassri-milestone__title">{title}</h3>
        {description ? <p className="glassri-milestone__desc">{description}</p> : null}
        {unlocked && earnedLabel ? <p className="glassri-milestone__earned">{earnedLabel}</p> : null}
        {!unlocked && pct !== null ? (
          <div
            className="glassri-fam-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={`Progress to ${title}`}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export interface GlassLeaderboardEntry {
  id: string;
  name: string;
  score: number;
  subtitle?: string;
  avatar?: ReactNode;
  /** Rank movement since last period. Positive climbs. */
  delta?: number;
  current?: boolean;
}

export interface GlassLeaderboardProps {
  entries: GlassLeaderboardEntry[];
  title?: string;
  unit?: string;
  /** Rows shown in the list under the podium. Default all remaining. */
  listLimit?: number;
  formatScore?: (score: number) => string;
  className?: string;
  style?: CSSProperties;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function DeltaMark({ delta }: { delta?: number }) {
  if (delta === undefined || delta === 0) {
    return <span className="glassri-leaderboard__delta glassri-leaderboard__delta--flat" aria-label="No rank change">-</span>;
  }
  const up = delta > 0;
  return (
    <span
      className={cx("glassri-leaderboard__delta", up ? "glassri-leaderboard__delta--up" : "glassri-leaderboard__delta--down")}
      aria-label={`${up ? "Up" : "Down"} ${Math.abs(delta)} ${Math.abs(delta) === 1 ? "place" : "places"}`}
    >
      <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true">
        <path d={up ? "M12 5l7 10H5Z" : "M12 19L5 9h14Z"} />
      </svg>
      {Math.abs(delta)}
    </span>
  );
}

export function GlassLeaderboard({
  entries,
  title = "Leaderboard",
  unit = "pts",
  listLimit,
  formatScore,
  className,
  style,
}: GlassLeaderboardProps) {
  const ranked = useMemo(() => [...entries].sort((a, b) => b.score - a.score), [entries]);
  const podium = ranked.slice(0, 3);
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean) as GlassLeaderboardEntry[];
  const rest = ranked.slice(3, listLimit !== undefined ? 3 + listLimit : undefined);
  const format = formatScore ?? ((score: number) => score.toLocaleString());
  const rankOf = (entry: GlassLeaderboardEntry) => ranked.indexOf(entry) + 1;

  return (
    <section
      className={cx("glassri", "glassri-leaderboard", "glassri-material-regular", className)}
      style={style}
      aria-label={title}
    >
      <header className="glassri-leaderboard__head">
        <h3>{title}</h3>
        <span>{unit}</span>
      </header>
      {podiumOrder.length > 0 ? (
        <ol className="glassri-leaderboard__podium" aria-label="Top three">
          {podiumOrder.map((entry) => {
            const rank = rankOf(entry);
            return (
              <li
                key={entry.id}
                className={cx(
                  "glassri-leaderboard__pod",
                  `glassri-leaderboard__pod--${rank}`,
                  entry.current && "glassri-leaderboard__pod--current",
                )}
                aria-label={`Rank ${rank}, ${entry.name}, ${format(entry.score)} ${unit}${entry.current ? ", you" : ""}`}
              >
                <span className="glassri-leaderboard__avatar" aria-hidden="true">
                  {entry.avatar ?? initials(entry.name)}
                </span>
                <span className="glassri-leaderboard__pod-name">{entry.name}</span>
                <span className="glassri-leaderboard__pod-score">{format(entry.score)}</span>
                <span className="glassri-leaderboard__plinth" aria-hidden="true">
                  {rank}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
      {rest.length > 0 ? (
        <ol className="glassri-leaderboard__list" start={4}>
          {rest.map((entry, index) => (
            <li
              key={entry.id}
              className={cx("glassri-leaderboard__row", entry.current && "glassri-leaderboard__row--current")}
              aria-current={entry.current ? "true" : undefined}
            >
              <span className="glassri-leaderboard__rank">{index + 4}</span>
              <span className="glassri-leaderboard__avatar glassri-leaderboard__avatar--sm" aria-hidden="true">
                {entry.avatar ?? initials(entry.name)}
              </span>
              <span className="glassri-leaderboard__who">
                <strong>
                  {entry.name}
                  {entry.current ? <em> You</em> : null}
                </strong>
                {entry.subtitle ? <small>{entry.subtitle}</small> : null}
              </span>
              <DeltaMark delta={entry.delta} />
              <span className="glassri-leaderboard__score">{format(entry.score)}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {ranked.length === 0 ? <p className="glassri-fam-empty">No scores yet.</p> : null}
    </section>
  );
}

export interface GlassPointsEvent {
  id: string;
  label: string;
  points: number;
  at: Date | string | number;
  detail?: string;
  icon?: ReactNode;
}

export interface GlassPointsFeedProps {
  events: GlassPointsEvent[];
  title?: string;
  unit?: string;
  /** Total shown in the header. Defaults to the sum of events. */
  total?: number;
  /** Reference time for relative labels. Defaults to now at render. */
  now?: Date | number;
  className?: string;
  style?: CSSProperties;
}

export function glassRelativeTime(at: Date | string | number, now: Date | number = Date.now()): string {
  const then = at instanceof Date ? at.getTime() : typeof at === "number" ? at : Date.parse(at);
  const reference = now instanceof Date ? now.getTime() : now;
  if (Number.isNaN(then)) return "";
  const seconds = Math.round((reference - then) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(then).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function GlassPointsFeed({
  events,
  title = "Points",
  unit = "pts",
  total,
  now,
  className,
  style,
}: GlassPointsFeedProps) {
  const sum = total ?? events.reduce((acc, event) => acc + event.points, 0);
  return (
    <section
      className={cx("glassri", "glassri-points", "glassri-material-regular", className)}
      style={style}
      aria-label={title}
    >
      <header className="glassri-points__head">
        <h3>{title}</h3>
        <p>
          <strong>{sum.toLocaleString()}</strong> {unit}
        </p>
      </header>
      {events.length > 0 ? (
        <ol className="glassri-points__list">
          {events.map((event) => (
            <li key={event.id} className="glassri-points__row">
              <span className="glassri-points__icon" aria-hidden="true">
                {event.icon ?? <DiamondMark filled={event.points >= 0} />}
              </span>
              <span className="glassri-points__who">
                <strong>{event.label}</strong>
                {event.detail ? <small>{event.detail}</small> : null}
              </span>
              <span className="glassri-points__when">{glassRelativeTime(event.at, now)}</span>
              <span
                className={cx(
                  "glassri-points__value",
                  event.points < 0 && "glassri-points__value--negative",
                )}
              >
                {event.points >= 0 ? "+" : ""}
                {event.points.toLocaleString()}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="glassri-fam-empty">No points events yet.</p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Map chrome                                                          */
/* ------------------------------------------------------------------ */

export interface GlassMapCardProps {
  /** Adapter slot. Any map engine canvas or element goes here. */
  children: ReactNode;
  title?: string;
  subtitle?: string;
  height?: number | string;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onLocate?: () => void;
  onLayers?: () => void;
  layersActive?: boolean;
  /** Attribution slot, bottom corner. Required by most map providers. */
  attribution?: ReactNode;
  /** Extra glass chrome, for example markers or a cluster pill. */
  overlay?: ReactNode;
  footer?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function GlassMapCard({
  children,
  title,
  subtitle,
  height = 380,
  onZoomIn,
  onZoomOut,
  onLocate,
  onLayers,
  layersActive = false,
  attribution,
  overlay,
  footer,
  className,
  style,
}: GlassMapCardProps) {
  const hasControls = Boolean(onZoomIn || onZoomOut || onLocate || onLayers);
  return (
    <section
      className={cx("glassri", "glassri-map", "glassri-material-regular", className)}
      style={style}
      aria-label={title ?? "Map"}
    >
      <div className="glassri-map__viewport" style={{ height }}>
        <div className="glassri-map__canvas">{children}</div>
        {title || subtitle ? (
          <header className="glassri-map__title glassri-material-clear">
            {title ? <h3>{title}</h3> : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </header>
        ) : null}
        {overlay ? <div className="glassri-map__overlay">{overlay}</div> : null}
        {hasControls ? (
          <div className="glassri-map__controls glassri-material-clear" role="group" aria-label="Map controls">
            {onZoomIn ? (
              <button type="button" onClick={onZoomIn} aria-label="Zoom in">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
            ) : null}
            {onZoomOut ? (
              <button type="button" onClick={onZoomOut} aria-label="Zoom out">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
              </button>
            ) : null}
            {onLocate ? (
              <button type="button" onClick={onLocate} aria-label="Center on my location">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3" />
                </svg>
              </button>
            ) : null}
            {onLayers ? (
              <button
                type="button"
                onClick={onLayers}
                aria-label="Toggle map layers"
                aria-pressed={layersActive}
                className={layersActive ? "glassri-map__control--on" : undefined}
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3.5 21 8l-9 4.5L3 8Z" />
                  <path d="M3.8 12.4 12 16.5l8.2-4.1M3.8 16.4 12 20.5l8.2-4.1" />
                </svg>
              </button>
            ) : null}
          </div>
        ) : null}
        {attribution ? <div className="glassri-map__attribution">{attribution}</div> : null}
      </div>
      {footer ? <div className="glassri-map__footer">{footer}</div> : null}
    </section>
  );
}

export interface GlassMapMarkerProps {
  label: string;
  title?: string;
  description?: string;
  /** Popup body. Wins over title and description. */
  children?: ReactNode;
  /** Position inside the map viewport, percent from top left. */
  x?: number;
  y?: number;
  icon?: ReactNode;
  tone?: "champagne" | "emerald" | "sapphire" | "rose";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export function GlassMapMarker({
  label,
  title,
  description,
  children,
  x = 50,
  y = 50,
  icon,
  tone = "champagne",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  style,
}: GlassMapMarkerProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const popupId = useId();
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  return (
    <span
      className={cx("glassri", "glassri-map-marker", `glassri-map-marker--${tone}`, className)}
      style={{ left: `${clamp(x, 0, 100)}%`, top: `${clamp(y, 0, 100)}%`, ...style }}
    >
      {isOpen ? (
        <span
          id={popupId}
          role="dialog"
          aria-label={title ?? label}
          className="glassri-map-marker__popup glassri-material-regular"
        >
          {children ?? (
            <>
              <strong>{title ?? label}</strong>
              {description ? <small>{description}</small> : null}
            </>
          )}
          <button
            type="button"
            className="glassri-map-marker__close"
            aria-label={`Close ${label}`}
            onClick={() => setOpen(false)}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </span>
      ) : null}
      <button
        type="button"
        className="glassri-map-marker__pin"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={popupId}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            setOpen(false);
          }
        }}
      >
        {icon ?? <span className="glassri-map-marker__dot" aria-hidden="true" />}
      </button>
    </span>
  );
}

export interface GlassRouteStop {
  id: string;
  label: string;
  detail?: string;
  done?: boolean;
}

export interface GlassRouteProgressProps {
  /** Completion, 0 to 1. Values above 1 read as percent. */
  progress: number;
  stops?: GlassRouteStop[];
  title?: string;
  distanceLabel?: string;
  etaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export function GlassRouteProgress({
  progress,
  stops,
  title = "Route",
  distanceLabel,
  etaLabel,
  className,
  style,
}: GlassRouteProgressProps) {
  const ratio = clamp(progress > 1 ? progress / 100 : progress, 0, 1);
  return (
    <section
      className={cx("glassri", "glassri-route", "glassri-material-regular", className)}
      style={style}
      aria-label={title}
    >
      <header className="glassri-route__head">
        <h3>{title}</h3>
        <p>
          {distanceLabel ? <span>{distanceLabel}</span> : null}
          {etaLabel ? <strong>{etaLabel}</strong> : null}
        </p>
      </header>
      <div
        className="glassri-route__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-label={`${title} progress`}
      >
        <span className="glassri-route__fill" style={{ width: `${ratio * 100}%` }} />
        <span className="glassri-route__traveler" style={{ left: `${ratio * 100}%` }} aria-hidden="true" />
        {stops?.map((stop, index) => {
          const at = stops.length > 1 ? (index / (stops.length - 1)) * 100 : 50;
          const reached = stop.done ?? ratio * 100 >= at;
          return (
            <span
              key={stop.id}
              className={cx("glassri-route__node", reached && "glassri-route__node--reached")}
              style={{ left: `${at}%` }}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {stops && stops.length > 0 ? (
        <ol className="glassri-route__stops">
          {stops.map((stop, index) => {
            const at = stops.length > 1 ? index / (stops.length - 1) : 0.5;
            const reached = stop.done ?? ratio >= at;
            return (
              <li key={stop.id} className={reached ? "glassri-route__stop--reached" : undefined}>
                <strong>{stop.label}</strong>
                {stop.detail ? <small>{stop.detail}</small> : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}

export interface GlassClusterPillProps {
  count: number;
  label?: string;
  onExpand?: () => void;
  x?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
}

export function GlassClusterPill({
  count,
  label,
  onExpand,
  x,
  y,
  className,
  style,
}: GlassClusterPillProps) {
  const positioned = x !== undefined || y !== undefined;
  return (
    <button
      type="button"
      className={cx(
        "glassri",
        "glassri-cluster-pill",
        "glassri-material-clear",
        positioned && "glassri-cluster-pill--placed",
        className,
      )}
      style={{
        ...(x !== undefined ? { left: `${clamp(x, 0, 100)}%` } : null),
        ...(y !== undefined ? { top: `${clamp(y, 0, 100)}%` } : null),
        ...style,
      }}
      aria-label={label ?? `${count} places grouped here. Activate to expand.`}
      onClick={onExpand}
    >
      <strong>{count}</strong>
      {label ? <span>{label}</span> : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Gantt and view switching                                            */
/* ------------------------------------------------------------------ */

export type GlassGanttZoom = "day" | "month" | "quarter";
export type GlassProjectView = "gantt" | "board" | "calendar" | "table";

export interface GlassViewOption {
  value: GlassProjectView | string;
  label: ReactNode;
}

export interface GlassViewSwitcherProps {
  value: GlassProjectView | string;
  onChange: (value: GlassProjectView | string) => void;
  options?: GlassViewOption[];
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_VIEWS: GlassViewOption[] = [
  { value: "gantt", label: "Gantt" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
  { value: "table", label: "Table" },
];

/* Segmented switcher for project views. Same spring indicator language
   as the house segmented control, sized for view names. */
export function GlassViewSwitcher({
  value,
  onChange,
  options = DEFAULT_VIEWS,
  label = "Project view",
  className,
  style,
}: GlassViewSwitcherProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));

  useEffect(() => {
    const measure = () => {
      const button = buttonRefs.current[activeIndex];
      if (button) setIndicator({ x: button.offsetLeft, width: button.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeIndex, options]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next =
      event.key === "ArrowRight"
        ? (activeIndex + 1) % options.length
        : (activeIndex - 1 + options.length) % options.length;
    const option = options[next];
    if (!option) return;
    onChange(option.value);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("glassri", "glassri-view-switcher", "glassri-material-regular", className)}
      style={style}
      onKeyDown={onKeyDown}
    >
      <span
        className="glassri-view-switcher__indicator"
        aria-hidden="true"
        style={{ transform: `translateX(${indicator.x - 4}px)`, width: indicator.width }}
      />
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(node) => {
            buttonRefs.current[index] = node;
          }}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          className="glassri-view-switcher__option"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface GlassGanttTask {
  id: string;
  title: string;
  start: Date | string;
  end: Date | string;
  /** Completion, 0 to 1. Values above 1 read as percent. */
  progress?: number;
  owner?: string;
  /** Bar tint. Any CSS color. Defaults rotate the house palette. */
  color?: string;
  /** Renders a diamond at start instead of a bar. */
  milestone?: boolean;
}

export interface GlassGanttChange {
  task: GlassGanttTask;
  start: Date;
  end: Date;
}

export interface GlassGanttProps {
  tasks: GlassGanttTask[];
  zoom?: GlassGanttZoom;
  defaultZoom?: GlassGanttZoom;
  onZoomChange?: (zoom: GlassGanttZoom) => void;
  /** Fires once per drag or keyboard move, with day snapped dates. */
  onTaskChange?: (change: GlassGanttChange) => void;
  selectedId?: string;
  onSelect?: (task: GlassGanttTask) => void;
  today?: Date | string;
  rangeStart?: Date | string;
  rangeEnd?: Date | string;
  title?: string;
  readOnly?: boolean;
  showZoom?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DAY_MS = 86400000;
const GANTT_COLORS = [
  "var(--glassri-champagne, #c9a86a)",
  "var(--glassri-sapphire, #6ea8ff)",
  "var(--glassri-emerald, #2fbf9b)",
  "var(--glassri-amethyst, #b18cff)",
  "var(--glassri-rose, #ff8fab)",
];
const PX_PER_DAY: Record<GlassGanttZoom, number> = { day: 46, month: 15, quarter: 5.5 };

function toDay(value: Date | string): number {
  const date = value instanceof Date ? value : new Date(value);
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

function dayToDate(day: number): Date {
  return new Date(day * DAY_MS);
}

function formatDay(day: number, options: Intl.DateTimeFormatOptions): string {
  return dayToDate(day).toLocaleDateString(undefined, { timeZone: "UTC", ...options });
}

interface DragState {
  id: string;
  mode: "move" | "start" | "end";
  originX: number;
  startDay: number;
  endDay: number;
  draftStart: number;
  draftEnd: number;
}

export function GlassGantt({
  tasks,
  zoom,
  defaultZoom = "month",
  onZoomChange,
  onTaskChange,
  selectedId,
  onSelect,
  today,
  rangeStart,
  rangeEnd,
  title = "Timeline",
  readOnly = false,
  showZoom = true,
  className,
  style,
}: GlassGanttProps) {
  const [internalZoom, setInternalZoom] = useState<GlassGanttZoom>(defaultZoom);
  const activeZoom = zoom ?? internalZoom;
  const pxPerDay = PX_PER_DAY[activeZoom];
  const [overrides, setOverrides] = useState<Record<string, { start: number; end: number }>>({});
  const [drag, setDrag] = useState<DragState | null>(null);
  const [internalSelected, setInternalSelected] = useState<string | undefined>(undefined);
  const selected = selectedId ?? internalSelected;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const rows = useMemo(
    () =>
      tasks.map((task, index) => {
        const override = overrides[task.id];
        const dragging = drag && drag.id === task.id ? drag : null;
        const start = dragging ? dragging.draftStart : override?.start ?? toDay(task.start);
        const end = dragging ? dragging.draftEnd : override?.end ?? toDay(task.end);
        return {
          task,
          index,
          start,
          end: Math.max(end, start),
          progress: clamp(
            (task.progress ?? 0) > 1 ? (task.progress ?? 0) / 100 : task.progress ?? 0,
            0,
            1,
          ),
          color: task.color ?? GANTT_COLORS[index % GANTT_COLORS.length],
        };
      }),
    [tasks, overrides, drag],
  );

  const todayDay = today !== undefined ? toDay(today) : toDay(new Date());
  const minDay = rangeStart
    ? toDay(rangeStart)
    : Math.min(todayDay, ...rows.map((row) => row.start)) - 3;
  const maxDay = rangeEnd
    ? toDay(rangeEnd)
    : Math.max(todayDay, ...rows.map((row) => row.end)) + 4;
  const totalDays = Math.max(7, maxDay - minDay + 1);
  const chartWidth = totalDays * pxPerDay;

  const ticks = useMemo(() => {
    const out: Array<{ day: number; label: string; major: boolean }> = [];
    if (activeZoom === "day") {
      for (let day = minDay; day <= maxDay; day += 1) {
        const date = dayToDate(day);
        out.push({
          day,
          label: formatDay(day, { weekday: "narrow" }) + " " + date.getUTCDate(),
          major: date.getUTCDay() === 1,
        });
      }
    } else {
      let cursor = minDay;
      while (cursor <= maxDay) {
        const date = dayToDate(cursor);
        const monthStart = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / DAY_MS);
        const tickDay = Math.max(cursor, monthStart);
        if (tickDay > maxDay) break;
        out.push({
          day: tickDay,
          label: formatDay(tickDay, { month: "short" }) + (date.getUTCMonth() === 0 ? " " + date.getUTCFullYear() : ""),
          major: true,
        });
        if (activeZoom === "quarter") {
          const quarterMonth = Math.floor(date.getUTCMonth() / 3) * 3;
          cursor = Math.floor(Date.UTC(date.getUTCFullYear(), quarterMonth + 3, 1) / DAY_MS);
        } else {
          cursor = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) / DAY_MS);
        }
      }
    }
    return out;
  }, [activeZoom, minDay, maxDay]);

  const commit = useCallback(
    (task: GlassGanttTask, start: number, end: number) => {
      setOverrides((prev) => ({ ...prev, [task.id]: { start, end } }));
      onTaskChange?.({ task, start: dayToDate(start), end: dayToDate(end) });
    },
    [onTaskChange],
  );

  const beginDrag = (
    event: ReactPointerEvent<HTMLElement>,
    row: (typeof rows)[number],
    mode: DragState["mode"],
  ) => {
    if (readOnly || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    setInternalSelected(row.task.id);
    onSelect?.(row.task);
    setDrag({
      id: row.task.id,
      mode,
      originX: event.clientX,
      startDay: row.start,
      endDay: row.end,
      draftStart: row.start,
      draftEnd: row.end,
    });
  };

  const moveDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!drag) return;
    const deltaDays = Math.round((event.clientX - drag.originX) / pxPerDay);
    setDrag((prev) => {
      if (!prev) return prev;
      if (prev.mode === "move") {
        const span = prev.endDay - prev.startDay;
        const start = prev.startDay + deltaDays;
        return { ...prev, draftStart: start, draftEnd: start + span };
      }
      if (prev.mode === "start") {
        return { ...prev, draftStart: Math.min(prev.startDay + deltaDays, prev.endDay) };
      }
      return { ...prev, draftEnd: Math.max(prev.endDay + deltaDays, prev.startDay) };
    });
  };

  const endDrag = () => {
    if (!drag) return;
    const row = rows.find((item) => item.task.id === drag.id);
    if (row && (drag.draftStart !== drag.startDay || drag.draftEnd !== drag.endDay)) {
      commit(row.task, drag.draftStart, drag.draftEnd);
    }
    setDrag(null);
  };

  const onBarKeyDown = (event: KeyboardEvent<HTMLElement>, row: (typeof rows)[number]) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setInternalSelected(row.task.id);
      onSelect?.(row.task);
      return;
    }
    if (readOnly) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = (event.key === "ArrowRight" ? 1 : -1) * (event.metaKey || event.ctrlKey ? 7 : 1);
    if (event.shiftKey) {
      commit(row.task, row.start, Math.max(row.start, row.end + step));
    } else if (event.altKey) {
      commit(row.task, Math.min(row.end, row.start + step), row.end);
    } else {
      commit(row.task, row.start + step, row.end + step);
    }
  };

  const setZoom = (next: GlassGanttZoom) => {
    if (zoom === undefined) setInternalZoom(next);
    onZoomChange?.(next);
  };

  const todayLeft = (todayDay - minDay) * pxPerDay;

  return (
    <section
      className={cx("glassri", "glassri-gantt", "glassri-material-regular", className)}
      style={style}
      aria-label={title}
    >
      <header className="glassri-gantt__head">
        <h3>{title}</h3>
        {showZoom ? (
          <div className="glassri-gantt__zoom" role="radiogroup" aria-label="Timeline zoom">
            {(["day", "month", "quarter"] as GlassGanttZoom[]).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={activeZoom === option}
                className={activeZoom === option ? "glassri-gantt__zoom--on" : undefined}
                onClick={() => setZoom(option)}
              >
                {option[0]?.toUpperCase()}
                {option.slice(1)}
              </button>
            ))}
          </div>
        ) : null}
      </header>

      <div className="glassri-gantt__body">
        <div className="glassri-gantt__labels" aria-hidden="true">
          <span className="glassri-gantt__labels-head">Task</span>
          {rows.map((row) => (
            <span
              key={row.task.id}
              className={cx("glassri-gantt__label", selected === row.task.id && "glassri-gantt__label--selected")}
            >
              <strong>{row.task.title}</strong>
              {row.task.owner ? <small>{row.task.owner}</small> : null}
            </span>
          ))}
        </div>

        <div className="glassri-gantt__scroll" ref={scrollRef}>
          <div className="glassri-gantt__chart" style={{ width: chartWidth }}>
            <div className="glassri-gantt__axis" aria-hidden="true">
              {ticks.map((tick) => (
                <span
                  key={tick.day}
                  className={cx("glassri-gantt__tick", tick.major && "glassri-gantt__tick--major")}
                  style={{ left: (tick.day - minDay) * pxPerDay }}
                >
                  {tick.label}
                </span>
              ))}
            </div>
            <div className="glassri-gantt__grid" aria-hidden="true">
              {ticks.map((tick) => (
                <span
                  key={tick.day}
                  className="glassri-gantt__gridline"
                  style={{ left: (tick.day - minDay) * pxPerDay }}
                />
              ))}
              {todayLeft >= 0 && todayLeft <= chartWidth ? (
                <span className="glassri-gantt__today" style={{ left: todayLeft }}>
                  <em>Today</em>
                </span>
              ) : null}
            </div>
            {rows.map((row) => {
              const left = (row.start - minDay) * pxPerDay;
              const width = Math.max(pxPerDay, (row.end - row.start + 1) * pxPerDay);
              const isDragging = drag?.id === row.task.id;
              const dateText = `${formatDay(row.start, { month: "short", day: "numeric" })} to ${formatDay(row.end, { month: "short", day: "numeric" })}`;
              if (row.task.milestone) {
                return (
                  <div key={row.task.id} className="glassri-gantt__row">
                    <button
                      type="button"
                      className={cx(
                        "glassri-gantt__milestone",
                        selected === row.task.id && "glassri-gantt__milestone--selected",
                        isDragging && "glassri-gantt__bar--dragging",
                      )}
                      style={{ left, ["--glassri-gantt-color" as string]: row.color }}
                      aria-label={`${row.task.title}, milestone, ${dateText}. Arrow keys move by day.`}
                      onClick={() => {
                        setInternalSelected(row.task.id);
                        onSelect?.(row.task);
                      }}
                      onPointerDown={(event) => beginDrag(event, row, "move")}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                      onKeyDown={(event) => onBarKeyDown(event, row)}
                    >
                      <span aria-hidden="true" />
                    </button>
                  </div>
                );
              }
              return (
                <div key={row.task.id} className="glassri-gantt__row">
                  <div
                    role="button"
                    tabIndex={0}
                    className={cx(
                      "glassri-gantt__bar",
                      selected === row.task.id && "glassri-gantt__bar--selected",
                      isDragging && "glassri-gantt__bar--dragging",
                      readOnly && "glassri-gantt__bar--readonly",
                    )}
                    style={{
                      left,
                      width,
                      ["--glassri-gantt-color" as string]: row.color,
                    }}
                    aria-label={`${row.task.title}, ${dateText}, ${Math.round(row.progress * 100)} percent complete${row.task.owner ? `, owner ${row.task.owner}` : ""}. Arrow keys move by day, Shift plus arrows resize the end, Alt plus arrows resize the start.`}
                    onClick={() => {
                      setInternalSelected(row.task.id);
                      onSelect?.(row.task);
                    }}
                    onPointerDown={(event) => beginDrag(event, row, "move")}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    onKeyDown={(event) => onBarKeyDown(event, row)}
                  >
                    <span
                      className="glassri-gantt__fill"
                      style={{ width: `${row.progress * 100}%` }}
                      aria-hidden="true"
                    />
                    {!readOnly ? (
                      <>
                        <span
                          className="glassri-gantt__handle glassri-gantt__handle--start"
                          aria-hidden="true"
                          onPointerDown={(event) => beginDrag(event, row, "start")}
                        />
                        <span
                          className="glassri-gantt__handle glassri-gantt__handle--end"
                          aria-hidden="true"
                          onPointerDown={(event) => beginDrag(event, row, "end")}
                        />
                      </>
                    ) : null}
                    <span className="glassri-gantt__bar-title" aria-hidden="true">
                      {row.task.title}
                    </span>
                  </div>
                </div>
              );
            })}
            {rows.length === 0 ? <p className="glassri-fam-empty">No tasks on this timeline.</p> : null}
          </div>
        </div>
      </div>
      <p className="glassri-gantt__hint">
        Drag a bar to move it, drag an edge to resize. Bars snap to whole days.
      </p>
    </section>
  );
}
