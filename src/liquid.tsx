import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/* Glassri UI 0.4.0 Wave A foundation.
   Rim refraction kernel, rendering tiers, adaptive tint and ink.
   Matte Liquid Glass. Reading first, glass second. No glare, no
   reflection streaks. Zero runtime dependencies, React only.
   Pair with liquid.css, which the coordinator appends after glassri.css. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/* Layout effect on the client, plain effect during server rendering, so
   filter maps are ready before first paint without a server warning. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ------------------------------------------------------------------ */
/* Shared types                                                        */
/* ------------------------------------------------------------------ */

/* refract: SVG displacement bends the backdrop at the rim, Chromium tier.
   frost: plain backdrop blur, the safe tier everywhere else.
   solid: no backdrop filtering at all, opaque surfaces. */
export type TierName = "refract" | "frost" | "solid";

export type RefractionSizeClass = "pill" | "sm" | "md" | "lg";

export type MaterialName = "regular" | "clear";

export type LookName = "clear-crystal" | "frost-veil" | "prism-warp" | "deep-dome";

export type ElevationLevel = 1 | 2 | 3 | 4 | 5;

export type BlurBudget = "sm" | "md" | "lg";

export type InkTone = "light" | "dark";

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/* ------------------------------------------------------------------ */
/* Adaptive tint and ink, pure helpers                                 */
/* ------------------------------------------------------------------ */

const INK_LIGHT: RgbColor = { r: 246, g: 241, b: 231 };
const INK_DARK: RgbColor = { r: 23, g: 26, b: 33 };
const TINT_DARK: RgbColor = { r: 11, g: 14, b: 19 };
const TINT_LIGHT: RgbColor = { r: 246, g: 241, b: 231 };

function linearChannel(channel255: number): number {
  const c = clamp(channel255, 0, 255) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/* WCAG relative luminance, 0 for black, 1 for white.
   Accepts 0 to 255 channels, or one color object. */
export function relativeLuminance(red: number, green: number, blue: number): number;
export function relativeLuminance(color: RgbColor): number;
export function relativeLuminance(
  redOrColor: number | RgbColor,
  green?: number,
  blue?: number,
): number {
  const color: RgbColor =
    typeof redOrColor === "number"
      ? { r: redOrColor, g: green ?? 0, b: blue ?? 0 }
      : redOrColor;
  return (
    0.2126 * linearChannel(color.r) +
    0.7152 * linearChannel(color.g) +
    0.0722 * linearChannel(color.b)
  );
}

/* WCAG contrast ratio, 1 to 21. Accepts two luminances or two colors. */
export function contrastRatio(first: number, second: number): number;
export function contrastRatio(first: RgbColor, second: RgbColor): number;
export function contrastRatio(first: number | RgbColor, second: number | RgbColor): number {
  const a = typeof first === "number" ? first : relativeLuminance(first);
  const b = typeof second === "number" ? second : relativeLuminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface AdaptiveOptions {
  /* Tone to keep when it stays feasible. The hook feeds the previous tone
     here, which is what makes the boundary hold steady. */
  preferredTone?: InkTone;
  /* Extra tint density the preferred tone may carry before switching,
     in density units. Default 0.08. */
  hysteresis?: number;
  /* Contrast floor to solve for. Default 4.5. */
  targetContrast?: number;
  /* Tint density floor, so the material always reads as glass. Default 0.16. */
  minDensity?: number;
  /* Tint density ceiling. Default 0.74. */
  maxDensity?: number;
}

export interface AdaptiveTokens {
  backdropLuminance: number;
  inkTone: InkTone;
  ink: string;
  tint: string;
  tintDensity: number;
  /* Solved contrast of ink against the tinted backdrop. */
  contrast: number;
  /* Ready to spread into a style prop. Sets the adaptive CSS variables. */
  style: Record<string, string>;
}

interface ToneCandidate {
  tone: InkTone;
  density: number;
  contrast: number;
  feasible: boolean;
}

function solveTone(
  tone: InkTone,
  backdrop: number,
  target: number,
  minDensity: number,
  maxDensity: number,
): ToneCandidate {
  const inkLum = relativeLuminance(tone === "light" ? INK_LIGHT : INK_DARK);
  const tintLum = relativeLuminance(tone === "light" ? TINT_DARK : TINT_LIGHT);
  let needed = minDensity;
  if (tone === "light") {
    /* Light ink needs the tinted backdrop at or under this luminance. */
    const maxEffective = (inkLum + 0.05) / target - 0.05;
    if (backdrop > maxEffective && backdrop > tintLum) {
      needed = (backdrop - maxEffective) / (backdrop - tintLum);
    }
  } else {
    /* Dark ink needs the tinted backdrop at or over this luminance. */
    const minEffective = target * (inkLum + 0.05) - 0.05;
    if (backdrop < minEffective && tintLum > backdrop) {
      needed = (minEffective - backdrop) / (tintLum - backdrop);
    }
  }
  const density = clamp(needed, minDensity, maxDensity);
  /* Alpha compositing approximated in luminance space. The density floor
     and the target margin keep the approximation on the safe side. */
  const effective = (1 - density) * backdrop + density * tintLum;
  const contrast = contrastRatio(inkLum, effective);
  return { tone, density, contrast, feasible: contrast >= target - 1e-9 };
}

/* Solve tint density and ink tone for a backdrop luminance, holding the
   contrast target with the least tint. Pure and stateless. Pass
   preferredTone plus hysteresis to hold a tone across the boundary. */
export function adaptiveTokens(
  backdropLuminance: number,
  options: AdaptiveOptions = {},
): AdaptiveTokens {
  const backdrop = clamp(backdropLuminance, 0, 1);
  const target = options.targetContrast ?? 4.5;
  const minDensity = clamp(options.minDensity ?? 0.16, 0, 1);
  const maxDensity = clamp(options.maxDensity ?? 0.74, minDensity, 1);
  const hysteresis = Math.max(0, options.hysteresis ?? 0.08);

  const light = solveTone("light", backdrop, target, minDensity, maxDensity);
  const dark = solveTone("dark", backdrop, target, minDensity, maxDensity);
  const preferred = options.preferredTone
    ? options.preferredTone === "light"
      ? light
      : dark
    : null;
  const other = preferred === light ? dark : light;

  let chosen: ToneCandidate;
  if (preferred && preferred.feasible && preferred.density <= other.density + hysteresis) {
    chosen = preferred;
  } else if (light.feasible && dark.feasible) {
    /* Near ties keep the house light ink, the dark theme default. */
    chosen = dark.density < light.density - 0.005 ? dark : light;
  } else if (light.feasible || dark.feasible) {
    chosen = light.feasible ? light : dark;
  } else {
    chosen = light.contrast >= dark.contrast ? light : dark;
  }

  const tintColor = chosen.tone === "light" ? TINT_DARK : TINT_LIGHT;
  const density = Math.round(chosen.density * 1000) / 1000;
  const ink = chosen.tone === "light" ? "#f6f1e7" : "#171a21";
  const tint = `rgba(${tintColor.r}, ${tintColor.g}, ${tintColor.b}, ${density})`;
  return {
    backdropLuminance: backdrop,
    inkTone: chosen.tone,
    ink,
    tint,
    tintDensity: density,
    contrast: Math.round(chosen.contrast * 100) / 100,
    style: {
      "--glassri-adaptive-tint": tint,
      "--glassri-adaptive-ink": ink,
      "--glassri-tint-density": String(density),
      color: ink,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Backdrop sampling                                                   */
/* ------------------------------------------------------------------ */

function sampleCanvasLuminance(canvas: HTMLCanvasElement, grid: number): number | null {
  try {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || canvas.width === 0 || canvas.height === 0) return null;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const steps = clamp(Math.round(grid), 1, 32);
    let total = 0;
    let count = 0;
    for (let gy = 0; gy < steps; gy += 1) {
      for (let gx = 0; gx < steps; gx += 1) {
        const x = Math.min(canvas.width - 1, Math.floor(((gx + 0.5) / steps) * canvas.width));
        const y = Math.min(canvas.height - 1, Math.floor(((gy + 0.5) / steps) * canvas.height));
        const i = (y * canvas.width + x) * 4;
        total += relativeLuminance(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0);
        count += 1;
      }
    }
    return count > 0 ? total / count : null;
  } catch {
    /* Tainted canvas or a non 2d context. Caller keeps its fallback. */
    return null;
  }
}

function parseCssColor(value: string): { color: RgbColor; alpha: number } | null {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match || !match[1]) return null;
  const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
  return {
    color: { r: parts[0] ?? 0, g: parts[1] ?? 0, b: parts[2] ?? 0 },
    alpha: parts.length > 3 ? clamp(parts[3] ?? 1, 0, 1) : 1,
  };
}

/* Sample a backdrop. Canvas and image elements are read as pixels on a
   grid. Any other element is read through its computed background color,
   composited up the ancestor chain, which covers solid color fields.
   Zero dependencies means no screenshot of arbitrary page content, so
   pass backdropLuminance directly when the backdrop is known. */
function sampleElementLuminance(element: HTMLElement, grid: number): number | null {
  if (element instanceof HTMLCanvasElement) return sampleCanvasLuminance(element, grid);
  if (element instanceof HTMLImageElement) {
    try {
      const steps = clamp(Math.round(grid), 1, 32);
      const canvas = document.createElement("canvas");
      canvas.width = steps;
      canvas.height = steps;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(element, 0, 0, steps, steps);
      return sampleCanvasLuminance(canvas, steps);
    } catch {
      return null;
    }
  }
  let composited: RgbColor | null = null;
  let covered = 0;
  let node: HTMLElement | null = element;
  while (node && covered < 0.99) {
    const parsed = parseCssColor(window.getComputedStyle(node).backgroundColor);
    if (parsed && parsed.alpha > 0) {
      const weight = parsed.alpha * (1 - covered);
      composited = composited
        ? {
            r: composited.r + parsed.color.r * weight,
            g: composited.g + parsed.color.g * weight,
            b: composited.b + parsed.color.b * weight,
          }
        : {
            r: parsed.color.r * weight,
            g: parsed.color.g * weight,
            b: parsed.color.b * weight,
          };
      covered += weight;
    }
    node = node.parentElement;
  }
  if (!composited || covered === 0) return null;
  /* Remainder reads as the house ink backdrop. */
  const rest = 1 - covered;
  return relativeLuminance(
    composited.r + TINT_DARK.r * rest,
    composited.g + TINT_DARK.g * rest,
    composited.b + TINT_DARK.b * rest,
  );
}

export interface AdaptiveGlassOptions extends AdaptiveOptions {
  /* WCAG relative luminance of the backdrop, 0 to 1. Wins over sampling. */
  backdropLuminance?: number;
  /* Element or canvas standing in for the backdrop, sampled on a grid. */
  backdropRef?: RefObject<HTMLElement | HTMLCanvasElement | null>;
  backdropElement?: HTMLElement | null;
  backdropCanvas?: HTMLCanvasElement | null;
  /* Grid steps per side when sampling pixels. Default 8. */
  sampleGrid?: number;
  /* Resample on this interval in milliseconds. Off by default. */
  sampleIntervalMs?: number;
}

export interface AdaptiveGlassResult {
  tokens: AdaptiveTokens;
  style: Record<string, string>;
  inkTone: InkTone;
  ink: string;
  tint: string;
  tintDensity: number;
  contrast: number;
  backdropLuminance: number;
  resample: () => void;
}

/* Adaptive tint and ink with hysteresis. The previous ink tone is fed back
   as the preference, so a backdrop hovering at the boundary holds one tone
   instead of flickering between light and dark ink. */
export function useAdaptiveGlass(options: AdaptiveGlassOptions = {}): AdaptiveGlassResult {
  const {
    backdropLuminance,
    backdropRef,
    backdropElement,
    backdropCanvas,
    sampleGrid = 8,
    sampleIntervalMs,
    preferredTone,
    hysteresis,
    targetContrast,
    minDensity,
    maxDensity,
  } = options;
  const [sampled, setSampled] = useState<number | null>(null);
  const previousTone = useRef<InkTone | undefined>(preferredTone);

  const resample = useCallback(() => {
    const element = backdropCanvas ?? backdropElement ?? backdropRef?.current ?? null;
    if (!element || typeof window === "undefined") return;
    const value = sampleElementLuminance(element, sampleGrid);
    if (value !== null) setSampled(value);
  }, [backdropCanvas, backdropElement, backdropRef, sampleGrid]);

  useEffect(() => {
    if (backdropLuminance !== undefined) return;
    resample();
    if (!sampleIntervalMs || sampleIntervalMs <= 0) return;
    const timer = window.setInterval(resample, sampleIntervalMs);
    return () => window.clearInterval(timer);
  }, [backdropLuminance, resample, sampleIntervalMs]);

  /* Default backdrop is the house ink field, a dark luminance. */
  const luminance = backdropLuminance ?? sampled ?? 0.02;
  const tokens = useMemo(
    () =>
      adaptiveTokens(luminance, {
        preferredTone: preferredTone ?? previousTone.current,
        hysteresis,
        targetContrast,
        minDensity,
        maxDensity,
      }),
    [luminance, preferredTone, hysteresis, targetContrast, minDensity, maxDensity],
  );

  useEffect(() => {
    previousTone.current = tokens.inkTone;
  }, [tokens.inkTone]);

  return {
    tokens,
    style: tokens.style,
    inkTone: tokens.inkTone,
    ink: tokens.ink,
    tint: tokens.tint,
    tintDensity: tokens.tintDensity,
    contrast: tokens.contrast,
    backdropLuminance: tokens.backdropLuminance,
    resample,
  };
}

/* ------------------------------------------------------------------ */
/* Rendering tier detection                                            */
/* ------------------------------------------------------------------ */

interface NavigatorWithBrands {
  userAgentData?: { brands?: Array<{ brand: string }> };
}

function detectTier(): TierName {
  if (typeof window === "undefined") return "frost";
  if (
    window.matchMedia("(forced-colors: active)").matches ||
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches
  ) {
    return "solid";
  }
  const supportsUrl =
    typeof CSS !== "undefined" &&
    CSS.supports("backdrop-filter", "url(#glassri-refract-md) blur(4px) saturate(150%)");
  if (!supportsUrl) return "frost";
  /* Filter references inside backdrop-filter apply in Chromium today.
     Firefox and Safari parse the value and drop the bend, so the tier
     check pairs the syntax test with a Chromium engine test. */
  const brands = (navigator as NavigatorWithBrands).userAgentData?.brands;
  const chromiumBrand = brands?.some((entry) => /chromium|chrome|edge/i.test(entry.brand));
  const chromiumGlobal = "chrome" in window;
  return chromiumBrand || chromiumGlobal ? "refract" : "frost";
}

/* Current rendering tier. Starts at frost so server and first client paint
   agree, then upgrades after mount. Pass an override to pin a tier for
   testing or for a surface that must stay plain. Media changes for forced
   colors and reduced transparency move the tier to solid live. */
export function useGlassTier(override?: TierName): TierName {
  const [tier, setTier] = useState<TierName>("frost");
  useEffect(() => {
    if (override) return;
    const update = () => setTier(detectTier());
    update();
    const forced = window.matchMedia("(forced-colors: active)");
    const transparency = window.matchMedia("(prefers-reduced-transparency: reduce)");
    forced.addEventListener("change", update);
    transparency.addEventListener("change", update);
    return () => {
      forced.removeEventListener("change", update);
      transparency.removeEventListener("change", update);
    };
  }, [override]);
  return override ?? tier;
}

/* ------------------------------------------------------------------ */
/* Off screen visibility                                               */
/* ------------------------------------------------------------------ */

export interface VisibilityOptions {
  /* Intersection ratio that counts as visible. Default 0.01. */
  threshold?: number;
  /* Margin around the viewport, so glass warms up before it scrolls in.
     Default 80px. */
  rootMargin?: string;
  /* Also pause while the tab is hidden. Default true. */
  pauseWhenHidden?: boolean;
}

export interface VisibilityResult<T extends HTMLElement> {
  ref: RefObject<T | null>;
  visible: boolean;
}

/* Visibility gate for expensive glass. Attach the ref, read visible, and
   drop backdrop filtering while false. Surfaces in this file do that
   through the glassri-paused class. */
export function useGlassVisibility<T extends HTMLElement = HTMLDivElement>(
  options: VisibilityOptions = {},
): VisibilityResult<T> {
  const { threshold = 0.01, rootMargin = "80px", pauseWhenHidden = true } = options;
  const ref = useRef<T | null>(null);
  const intersecting = useRef(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const sync = () => {
      setVisible(intersecting.current && !(pauseWhenHidden && document.hidden));
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) intersecting.current = entry.isIntersecting;
        sync();
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [threshold, rootMargin, pauseWhenHidden]);

  return { ref, visible };
}

/* ------------------------------------------------------------------ */
/* Rim refraction kernel                                               */
/* ------------------------------------------------------------------ */

interface SizeSpec {
  width: number;
  height: number;
  radius: number;
}

/* Shared size classes. The CSS classes glassri-refract--pill, --sm, --md
   and --lg reference the matching filter ids from the defs component.
   A surface of a different size still works, the map stretches to the
   element box, and the rim band stretches with it. */
const SIZE_CLASSES: Record<RefractionSizeClass, SizeSpec> = {
  pill: { width: 180, height: 56, radius: 28 },
  sm: { width: 240, height: 160, radius: 20 },
  md: { width: 420, height: 280, radius: 24 },
  lg: { width: 720, height: 460, radius: 32 },
};

const SIZE_CLASS_NAMES: RefractionSizeClass[] = ["pill", "sm", "md", "lg"];

/* Displacement scale handed to feDisplacementMap. Map channels carry the
   strength, so maximum bend in pixels equals the strength prop. */
const DISPLACEMENT_SCALE = 64;
const MAX_STRENGTH = 32;
const DEFAULT_STRENGTH = 20;

interface MapSpec extends SizeSpec {
  strength: number;
}

/* Displacement maps are cached per width, height, radius and strength,
   so a list of same size surfaces generates one map and shares it. */
const mapCache = new Map<string, string>();

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/* Signed distance to a rounded rectangle, negative inside. The corner
   falloff reads as a convex squircle rim once the profile below shapes it. */
function roundedRectSdf(
  x: number,
  y: number,
  halfWidth: number,
  halfHeight: number,
  radius: number,
): number {
  const qx = Math.abs(x) - (halfWidth - radius);
  const qy = Math.abs(y) - (halfHeight - radius);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - radius;
}

/* Generate one displacement map on canvas and return it as a data URL.
   Red channel bends x, green bends y, 128 is neutral. The center is calm
   neutral, only the rim band bends, strongest just inside the edge and
   easing to zero where the band meets the center, like a convex dome
   rim. Large surfaces generate at reduced resolution, the map is smooth
   by construction and stretches back without visible steps. */
function displacementMapUrl(spec: MapSpec): string | null {
  if (typeof document === "undefined") return null;
  const strength = clamp(spec.strength, 0, MAX_STRENGTH);
  const key = `${spec.width}x${spec.height}r${spec.radius}s${strength}`;
  const cached = mapCache.get(key);
  if (cached) return cached;
  try {
    const scaleFactor = Math.min(1, 360 / Math.max(spec.width, spec.height));
    const width = Math.max(2, Math.round(spec.width * scaleFactor));
    const height = Math.max(2, Math.round(spec.height * scaleFactor));
    const radius = Math.min(spec.radius * scaleFactor, Math.min(width, height) / 2);
    const rim = clamp(radius * 1.15, 6, Math.min(width, height) / 2 - 1);
    const amplitude = strength / MAX_STRENGTH;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const image = ctx.createImageData(width, height);
    const data = image.data;
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const px = x + 0.5 - halfWidth;
        const py = y + 0.5 - halfHeight;
        const i = (y * width + x) * 4;
        const inside = -roundedRectSdf(px, py, halfWidth, halfHeight, radius);
        if (inside <= 0 || inside >= rim) {
          data[i] = 128;
          data[i + 1] = 128;
          data[i + 2] = 128;
          data[i + 3] = 255;
          continue;
        }
        const t = inside / rim;
        /* Convex profile: rises off the very edge, peaks just inside it,
           then settles to zero at the inner rim boundary. Matte, calm. */
        const profile = Math.pow(1 - t, 1.4) * (0.45 + 0.55 * smoothstep(0, 0.22, t));
        const eps = 1;
        const gx =
          roundedRectSdf(px + eps, py, halfWidth, halfHeight, radius) -
          roundedRectSdf(px - eps, py, halfWidth, halfHeight, radius);
        const gy =
          roundedRectSdf(px, py + eps, halfWidth, halfHeight, radius) -
          roundedRectSdf(px, py - eps, halfWidth, halfHeight, radius);
        const length = Math.hypot(gx, gy) || 1;
        /* Bend samples toward the center, compressing the backdrop at
           the rim the way a thick glass edge does. */
        const bendX = (-gx / length) * profile * amplitude;
        const bendY = (-gy / length) * profile * amplitude;
        data[i] = clamp(Math.round(128 + 127 * bendX), 0, 255);
        data[i + 1] = clamp(Math.round(128 + 127 * bendY), 0, 255);
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    const url = canvas.toDataURL("image/png");
    mapCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

function filterIdFor(sizeClass: RefractionSizeClass, dispersion: boolean): string {
  return dispersion ? `glassri-refract-${sizeClass}-dispersion` : `glassri-refract-${sizeClass}`;
}

/* One SVG filter. Normal mode is a single displacement pass. Dispersion
   mode displaces each color channel at a slightly different low strength
   and recombines them, a faint prism split at the rim. Dispersion is off
   by default everywhere and capped near 14px of bend. */
function refractionFilter(
  id: string,
  mapUrl: string | null,
  dispersion: boolean,
  strength: number,
) {
  if (!mapUrl) return null;
  const map = (
    <feImage
      href={mapUrl}
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      result="glassri-map"
    />
  );
  if (!dispersion) {
    return (
      <filter
        key={id}
        id={id}
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        colorInterpolationFilters="sRGB"
      >
        {map}
        <feDisplacementMap
          in="SourceGraphic"
          in2="glassri-map"
          scale={DISPLACEMENT_SCALE}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    );
  }
  const base = DISPLACEMENT_SCALE * Math.min(1, 14 / Math.max(strength, 1));
  return (
    <filter
      key={id}
      id={id}
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      colorInterpolationFilters="sRGB"
    >
      {map}
      <feDisplacementMap
        in="SourceGraphic"
        in2="glassri-map"
        scale={base}
        xChannelSelector="R"
        yChannelSelector="G"
        result="glassri-bend-r"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="glassri-map"
        scale={base * 0.94}
        xChannelSelector="R"
        yChannelSelector="G"
        result="glassri-bend-g"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="glassri-map"
        scale={base * 0.88}
        xChannelSelector="R"
        yChannelSelector="G"
        result="glassri-bend-b"
      />
      <feColorMatrix
        in="glassri-bend-r"
        type="matrix"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="glassri-chan-r"
      />
      <feColorMatrix
        in="glassri-bend-g"
        type="matrix"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="glassri-chan-g"
      />
      <feColorMatrix
        in="glassri-bend-b"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        result="glassri-chan-b"
      />
      <feComposite
        in="glassri-chan-r"
        in2="glassri-chan-g"
        operator="arithmetic"
        k1={0}
        k2={1}
        k3={1}
        k4={0}
        result="glassri-chan-rg"
      />
      <feComposite
        in="glassri-chan-rg"
        in2="glassri-chan-b"
        operator="arithmetic"
        k1={0}
        k2={1}
        k3={1}
        k4={0}
      />
    </filter>
  );
}

export interface RefractionDefsProps {
  /* Maximum rim bend in pixels, 0 to 32. Default 20. */
  strength?: number;
  /* Also render the dispersion filter variants. Default true, they share
     the same maps and cost nothing until a surface opts in. */
  dispersion?: boolean;
  className?: string;
}

/* Hidden SVG filter defs for the CSS refraction classes, one filter per
   size class plus dispersion variants. Mount once near the root. The
   React refract surface renders its own filter and does not need this,
   the defs exist for class only usage in demos and plain markup. */
export function GlassRefractionDefs({
  strength = DEFAULT_STRENGTH,
  dispersion = true,
  className,
}: RefractionDefsProps) {
  const [maps, setMaps] = useState<Partial<Record<RefractionSizeClass, string | null>>>({});
  useIsoLayoutEffect(() => {
    const next: Partial<Record<RefractionSizeClass, string | null>> = {};
    for (const name of SIZE_CLASS_NAMES) {
      next[name] = displacementMapUrl({ ...SIZE_CLASSES[name], strength });
    }
    setMaps(next);
  }, [strength]);
  return (
    <svg
      className={cx("glassri-refraction-defs", className)}
      width={0}
      height={0}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {SIZE_CLASS_NAMES.map((name) =>
          refractionFilter(filterIdFor(name, false), maps[name] ?? null, false, strength),
        )}
        {dispersion
          ? SIZE_CLASS_NAMES.map((name) =>
              refractionFilter(filterIdFor(name, true), maps[name] ?? null, true, strength),
            )
          : null}
      </defs>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

function materialClass(material?: MaterialName): string | undefined {
  return material ? `glassri-material-${material}` : undefined;
}

function lookClass(look?: LookName): string | undefined {
  return look ? `glassri-look-${look}` : undefined;
}

function elevationClass(elevation?: ElevationLevel): string | undefined {
  return elevation ? `glassri-elev-${elevation}` : undefined;
}

const BLUR_RADIUS: Record<BlurBudget, number> = { sm: 8, md: 16, lg: 24 };

function blurForElevation(elevation?: ElevationLevel): BlurBudget {
  if (!elevation || elevation === 3) return "md";
  return elevation < 3 ? "sm" : "lg";
}

export interface RefractSurfaceProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  children?: ReactNode;
  /* Pin a shared size class map. Default measures the element and
     generates a map for its size bucket. */
  sizeClass?: RefractionSizeClass;
  /* Maximum rim bend in pixels, 0 to 32. Default 20. */
  strength?: number;
  /* Corner radius in pixels. Sets the element radius and the map rim. */
  radius?: number;
  material?: MaterialName;
  elevation?: ElevationLevel;
  look?: LookName;
  /* Blur budget step. Default follows elevation, medium without one. */
  blur?: BlurBudget;
  /* Chromatic dispersion at the rim. Off by default, low strength. */
  dispersion?: boolean;
  /* Pin the rendering tier, for testing or plain surfaces. */
  tier?: TierName;
  /* Drop backdrop filtering while off screen or tab hidden. Default true. */
  pauseOffscreen?: boolean;
  /* Adaptive tint inputs. Providing any of these turns the adaptive
     layer on for this surface. */
  backdropLuminance?: number;
  backdropRef?: RefObject<HTMLElement | HTMLCanvasElement | null>;
  backdropElement?: HTMLElement | null;
  backdropCanvas?: HTMLCanvasElement | null;
  sampleGrid?: number;
  preferredTone?: InkTone;
  hysteresis?: number;
  className?: string;
  style?: CSSProperties;
}

/* A glass surface with rim refraction where the engine supports it and a
   frost fallback everywhere else. It renders its own hidden filter, so it
   works without the defs component. Tier, visibility pause and adaptive
   tint are wired in, material, elevation and look compose through the
   Wave A classes. */
export const GlassRefractSurface = forwardRef<HTMLDivElement, RefractSurfaceProps>(
  function GlassRefractSurface(
    {
      children,
      sizeClass,
      strength = DEFAULT_STRENGTH,
      radius,
      material,
      elevation,
      look,
      blur,
      dispersion = false,
      tier: tierOverride,
      pauseOffscreen = true,
      backdropLuminance,
      backdropRef,
      backdropElement,
      backdropCanvas,
      sampleGrid,
      preferredTone,
      hysteresis,
      className,
      style,
      ...rest
    },
    forwardedRef,
  ) {
    const tier = useGlassTier(tierOverride);
    const visibility = useGlassVisibility<HTMLDivElement>();
    const visible = !pauseOffscreen || visibility.visible;
    const adaptiveOn =
      backdropLuminance !== undefined ||
      backdropRef !== undefined ||
      backdropElement !== undefined ||
      backdropCanvas !== undefined;
    const adaptive = useAdaptiveGlass({
      backdropLuminance,
      backdropRef,
      backdropElement,
      backdropCanvas,
      sampleGrid,
      preferredTone,
      hysteresis,
    });

    const autoId = useId().replace(/[^a-zA-Z0-9]/g, "");
    const filterId = `glassri-refract-surface-${autoId}`;

    /* Measured size bucket for the map. Quantized so resize drags reuse
       cached maps instead of regenerating per pixel. */
    const [measured, setMeasured] = useState<SizeSpec>(SIZE_CLASSES.md);
    const elementRef = useRef<HTMLDivElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        elementRef.current = node;
        visibility.ref.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) {
          (forwardedRef as { current: HTMLDivElement | null }).current = node;
        }
      },
      [forwardedRef, visibility.ref],
    );

    useEffect(() => {
      const element = elementRef.current;
      if (!element || sizeClass || typeof ResizeObserver === "undefined") return;
      const quantize = (value: number, step: number, min: number, max: number) =>
        clamp(Math.round(value / step) * step, min, max);
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const width = quantize(entry.contentRect.width, 40, 80, 960);
          const height = quantize(entry.contentRect.height, 32, 40, 720);
          setMeasured((previous) =>
            previous.width === width && previous.height === height
              ? previous
              : { width, height, radius: previous.radius },
          );
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    }, [sizeClass]);

    const spec: MapSpec = sizeClass
      ? { ...SIZE_CLASSES[sizeClass], radius: radius ?? SIZE_CLASSES[sizeClass].radius, strength }
      : { ...measured, radius: radius ?? 24, strength };
    const specKey = `${spec.width}x${spec.height}r${spec.radius}s${spec.strength}`;
    const [mapState, setMapState] = useState<{ key: string; url: string | null }>({
      key: "",
      url: null,
    });
    useIsoLayoutEffect(() => {
      if (tier !== "refract") return;
      const url = displacementMapUrl(spec);
      setMapState((previous) =>
        previous.key === specKey && previous.url === url ? previous : { key: specKey, url },
      );
      // spec fields are captured through specKey
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tier, specKey]);
    const mapUrl = mapState.key === specKey ? mapState.url : null;

    const blurRadius = BLUR_RADIUS[blur ?? blurForElevation(elevation)];
    const refracting = tier === "refract" && visible && mapUrl !== null;
    const mergedStyle: CSSProperties = {
      ...(adaptiveOn ? (adaptive.style as CSSProperties) : null),
      ...(radius !== undefined ? { borderRadius: radius } : null),
      ...(refracting
        ? {
            backdropFilter: `url(#${filterId}) blur(${blurRadius}px) saturate(150%)`,
            WebkitBackdropFilter: `url(#${filterId}) blur(${blurRadius}px) saturate(150%)`,
          }
        : null),
      ...style,
    };

    return (
      <div
        ref={setRefs}
        className={cx(
          "glassri-refract",
          sizeClass ? `glassri-refract--${sizeClass}` : undefined,
          dispersion && "glassri-refract--dispersion",
          materialClass(material),
          elevationClass(elevation),
          lookClass(look),
          adaptiveOn && "glassri-adaptive",
          !visible && "glassri-paused",
          className,
        )}
        style={mergedStyle}
        data-glassri-tier={tier === "refract" && !mapUrl ? "frost" : tier}
        data-glassri-visible={visible ? "true" : "false"}
        data-glassri-dispersion={dispersion ? "on" : "off"}
        data-glassri-ink-tone={adaptiveOn ? adaptive.inkTone : undefined}
        {...rest}
      >
        <svg
          className="glassri-refraction-defs"
          width={0}
          height={0}
          aria-hidden="true"
          focusable="false"
        >
          <defs>{refractionFilter(filterId, mapUrl, dispersion, strength)}</defs>
        </svg>
        {children}
      </div>
    );
  },
);

export interface AdaptiveSurfaceProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  children?: ReactNode;
  /* WCAG relative luminance of the backdrop, 0 to 1. Wins over sampling. */
  backdropLuminance?: number;
  backdropRef?: RefObject<HTMLElement | HTMLCanvasElement | null>;
  backdropElement?: HTMLElement | null;
  backdropCanvas?: HTMLCanvasElement | null;
  sampleGrid?: number;
  sampleIntervalMs?: number;
  preferredTone?: InkTone;
  hysteresis?: number;
  targetContrast?: number;
  material?: MaterialName;
  elevation?: ElevationLevel;
  look?: LookName;
  className?: string;
  style?: CSSProperties;
}

/* A glass surface that solves its own tint and ink against the backdrop,
   holding at least 4.5 to 1 contrast with a hysteresis band at the tone
   boundary. Feed it a luminance, or a backdrop element or canvas to
   sample. Material, elevation and look compose underneath, the adaptive
   tint wins over look tint because contrast outranks decoration. */
export const GlassAdaptiveSurface = forwardRef<HTMLDivElement, AdaptiveSurfaceProps>(
  function GlassAdaptiveSurface(
    {
      children,
      backdropLuminance,
      backdropRef,
      backdropElement,
      backdropCanvas,
      sampleGrid,
      sampleIntervalMs,
      preferredTone,
      hysteresis,
      targetContrast,
      material,
      elevation,
      look,
      className,
      style,
      ...rest
    },
    ref: Ref<HTMLDivElement>,
  ) {
    const adaptive = useAdaptiveGlass({
      backdropLuminance,
      backdropRef,
      backdropElement,
      backdropCanvas,
      sampleGrid,
      sampleIntervalMs,
      preferredTone,
      hysteresis,
      targetContrast,
    });
    return (
      <div
        ref={ref}
        className={cx(
          materialClass(material),
          elevationClass(elevation),
          lookClass(look),
          "glassri-adaptive",
          className,
        )}
        style={{ ...(adaptive.style as CSSProperties), ...style }}
        data-glassri-ink-tone={adaptive.inkTone}
        data-glassri-tint-density={adaptive.tintDensity}
        {...rest}
      >
        {children}
      </div>
    );
  },
);
