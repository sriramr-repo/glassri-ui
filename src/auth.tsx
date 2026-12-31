import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { GlassButton, GlassInput } from "./components";
import { GlassOtpField } from "./depth";

/* Glassri UI 0.6.0 auth set.
   Login pages built the real way: a gradient wave header over a
   curved glass sheet, underline fields, social provider tiles, and
   a delegate object that owns every auth call so the interface
   stays presentational. Modes morph in place: login, signup,
   forgot, verify, success. Original implementation, zero runtime
   dependencies, matte Liquid Glass, champagne accents, reading
   first. Styles live in glassri.css under the auth section. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* Delegate contract                                                   */
/* ------------------------------------------------------------------ */

export type GlassAuthMode = "login" | "signup" | "forgot" | "verify" | "success";

export type GlassSocialProvider = "google" | "apple" | "facebook" | "discord" | "tiktok" | "github" | "x";

export interface GlassAuthDelegate {
  /** Resolve null on success, or an error message to show inline. */
  logIn: (input: { email: string; password: string }) => Promise<string | null>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<string | null>;
  continueWithSocialProvider: (provider: GlassSocialProvider) => Promise<string | null>;
  sendResetCode: (input: { email: string }) => Promise<string | null>;
  verifyResetCode: (input: { email: string; code: string }) => Promise<string | null>;
}

export interface GlassDemoAuthOptions {
  /** Simulated network latency in milliseconds. */
  latency?: number;
  /** The reset code the demo accepts. Shown in demo hints. */
  code?: string;
}

/* A working in memory delegate for demos and prototypes. Swap in
   real network calls behind the same five methods for production. */
export function createGlassDemoAuthDelegate(options: GlassDemoAuthOptions = {}): GlassAuthDelegate {
  const latency = options.latency ?? 700;
  const code = options.code ?? "123456";
  const wait = () => new Promise<void>((resolve) => window.setTimeout(resolve, latency));
  return {
    async logIn({ password }) {
      await wait();
      return password.length >= 8 ? null : "That password looks short. Eight characters or more.";
    },
    async signUp() {
      await wait();
      return null;
    },
    async continueWithSocialProvider() {
      await wait();
      return null;
    },
    async sendResetCode() {
      await wait();
      return null;
    },
    async verifyResetCode({ code: entered }) {
      await wait();
      return entered === code ? null : "That code does not match. Check the digits and try again.";
    },
  };
}

/* ------------------------------------------------------------------ */
/* GlassAuthWave                                                       */
/* ------------------------------------------------------------------ */

export interface GlassAuthWaveProps {
  /** Brand mark and name, top left of the wave. */
  brand?: ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
  style?: CSSProperties;
}

/* Layered gradient waves, the header treatment that makes a login
   page feel expensive. Three translucent bands drift at different
   speeds over a deep sapphire to amethyst field, matte finish, and
   the sheet below overlaps with a curved top edge. */
export function GlassAuthWave({ brand, title, subtitle, className, style }: GlassAuthWaveProps) {
  return (
    <div className={cx("glassri-auth-wave", className)} style={style}>
      <svg className="glassri-auth-wave__svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="glassri-wave-field" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#101d5c" />
            <stop offset="55%" stopColor="#2b2a8f" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
          <linearGradient id="glassri-wave-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="glassri-wave-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="glassri-wave-c" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f0abfc" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill="url(#glassri-wave-field)" />
        <path className="glassri-auth-wave__band glassri-auth-wave__band--a" fill="url(#glassri-wave-a)" d="M-40 70 C 60 20, 140 120, 240 78 C 320 45, 380 70, 440 40 L440 130 C 360 165, 280 110, 180 140 C 90 166, 20 140, -40 160 Z" />
        <path className="glassri-auth-wave__band glassri-auth-wave__band--b" fill="url(#glassri-wave-b)" d="M-40 105 C 70 60, 150 150, 250 108 C 330 76, 390 100, 440 74 L440 160 C 350 192, 270 140, 170 168 C 84 192, 16 168, -40 186 Z" />
        <path className="glassri-auth-wave__band glassri-auth-wave__band--c" fill="url(#glassri-wave-c)" d="M-40 138 C 80 100, 160 178, 260 140 C 340 110, 396 130, 440 108 L440 220 L-40 220 Z" />
      </svg>
      <div className="glassri-auth-wave__copy">
        {brand ? <div className="glassri-auth-wave__brand">{brand}</div> : null}
        {title ? <h2 className="glassri-auth-wave__title">{title}</h2> : null}
        {subtitle ? <p className="glassri-auth-wave__subtitle">{subtitle}</p> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GlassAuthShell                                                      */
/* ------------------------------------------------------------------ */

export type GlassAuthShellVariant = "wave" | "split" | "centered";

export interface GlassAuthShellProps {
  variant?: GlassAuthShellVariant;
  brand?: ReactNode;
  title?: string;
  subtitle?: string;
  /** Split variant side panel content, testimonial or product story. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/* Page frame for auth. Wave stacks the gradient header over a
   curved glass sheet, the mobile pattern. Split puts the story
   panel beside the form on desktop and stacks on mobile. Centered
   floats the card over the ambient backdrop. */
export function GlassAuthShell({
  variant = "wave",
  brand,
  title,
  subtitle,
  aside,
  children,
  className,
  style,
}: GlassAuthShellProps) {
  if (variant === "split") {
    return (
      <div className={cx("glassri-auth-shell", "glassri-auth-shell--split", className)} style={style}>
        <div className="glassri-auth-shell__aside">
          <GlassAuthWave brand={brand} title={title} subtitle={subtitle} />
          {aside ? <div className="glassri-auth-shell__aside-body">{aside}</div> : null}
        </div>
        <div className="glassri-auth-shell__sheet">{children}</div>
      </div>
    );
  }
  if (variant === "centered") {
    return (
      <div className={cx("glassri-auth-shell", "glassri-auth-shell--centered", className)} style={style}>
        <div className="glassri-auth-shell__sheet glassri-auth-shell__sheet--card">
          {brand ? <div className="glassri-auth-shell__brand">{brand}</div> : null}
          {title ? <h2 className="glassri-auth-shell__title">{title}</h2> : null}
          {subtitle ? <p className="glassri-auth-shell__subtitle">{subtitle}</p> : null}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cx("glassri-auth-shell", "glassri-auth-shell--wave", className)} style={style}>
      <GlassAuthWave brand={brand} title={title} subtitle={subtitle} />
      <div className="glassri-auth-shell__sheet glassri-auth-shell__sheet--curved">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GlassSocialButton                                                   */
/* ------------------------------------------------------------------ */

const PROVIDER_LABELS: Record<GlassSocialProvider, string> = {
  google: "Google",
  apple: "Apple",
  facebook: "Facebook",
  discord: "Discord",
  tiktok: "TikTok",
  github: "GitHub",
  x: "X",
};

function ProviderGlyph({ provider }: { provider: GlassSocialProvider }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    focusable: false as const,
  };
  switch (provider) {
    case "google":
      return (
        <svg {...common}>
          <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.8 3-4.4 3-7.5Z" />
          <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6A10 10 0 0 0 12 22Z" />
          <path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8l3.3-2.6Z" />
          <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.6l3.3 2.6C7.2 7.8 9.4 6 12 6Z" />
        </svg>
      );
    case "apple":
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.95 3.6 2.89 1.45-.06 2-.93 3.74-.93s2.25.93 3.77.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.61 1.56-3.17 1.58-3.25-.03-.01-3.04-1.17-3.07-4.61ZM14.15 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.64Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} fill="#1877F2">
          <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z" />
        </svg>
      );
    case "discord":
      return (
        <svg {...common} fill="#5865F2">
          <path d="M18.6 5.3A16.4 16.4 0 0 0 14.6 4l-.2.4a13.3 13.3 0 0 1 3.6 1.8 12.9 12.9 0 0 0-11.9 0A13.3 13.3 0 0 1 9.7 4.4L9.5 4a16.3 16.3 0 0 0-4 1.3C2.9 9.1 2.2 12.8 2.5 16.4A16.5 16.5 0 0 0 7.4 19l.4-.6a10.7 10.7 0 0 1-1.7-.8l.4-.3a11.8 11.8 0 0 0 10.9 0l.4.3c-.5.3-1.1.6-1.7.8l.4.6a16.4 16.4 0 0 0 4.9-2.6c.4-4.2-.6-7.8-2.8-11.1ZM8.7 14.2c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common} fill="currentColor">
          <path d="M16.6 3c.4 2.2 1.8 3.6 4.1 3.8v3c-1.6 0-3-.5-4.1-1.3v6.3a6.1 6.1 0 1 1-6.1-6.1c.3 0 .7 0 1 .1v3.2a2.9 2.9 0 1 0 2 2.8V3h3.1Z" />
        </svg>
      );
    case "github":
      return (
        <svg {...common} fill="currentColor">
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.7-4.6 4.9.4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.7 3H21l-7.3 8.3L22.2 21h-6.7l-5.2-6.3L4.4 21H1l7.8-8.9L1.8 3h6.9l4.7 5.7L17.7 3Zm-1.2 16h1.9L7.1 4.9H5.1L16.5 19Z" />
        </svg>
      );
  }
}

export interface GlassSocialButtonProps {
  provider: GlassSocialProvider;
  /** Tile shows the glyph only, wide shows glyph plus label. */
  layout?: "tile" | "wide";
  loading?: boolean;
  disabled?: boolean;
  onClick?: (provider: GlassSocialProvider) => void;
  className?: string;
}

export function GlassSocialButton({
  provider,
  layout = "tile",
  loading,
  disabled,
  onClick,
  className,
}: GlassSocialButtonProps) {
  const label = PROVIDER_LABELS[provider];
  return (
    <button
      type="button"
      className={cx("glassri-social-btn", `glassri-social-btn--${layout}`, className)}
      aria-label={`Continue with ${label}`}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onClick={() => onClick?.(provider)}
    >
      {loading ? <span className="glassri-btn__spinner" aria-hidden="true" /> : <ProviderGlyph provider={provider} />}
      {layout === "wide" ? <span>Continue with {label}</span> : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* GlassPasswordField                                                  */
/* ------------------------------------------------------------------ */

export function glassPasswordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["Too short", "Weak", "Fair", "Strong", "Excellent"];
  return { score: score as 0 | 1 | 2 | 3 | 4, label: labels[score] };
}

export interface GlassPasswordFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  /** Show the strength meter under the field. */
  strength?: boolean;
  autoComplete?: string;
  disabled?: boolean;
  className?: string;
}

export function GlassPasswordField({
  label = "Password",
  value,
  onChange,
  placeholder = "Your password",
  error,
  hint,
  strength,
  autoComplete = "current-password",
  disabled,
  className,
}: GlassPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = `${autoId}-password`;
  const meter = glassPasswordStrength(value);
  return (
    <div className={cx("glassri-field", "glassri-password", className)}>
      <label className="glassri-field__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="glassri-input-wrap">
        <span className="glassri-input-wrap__icon" aria-hidden="true">
          ⚿
        </span>
        <input
          id={inputId}
          className="glassri-input glassri-input--icon glassri-password__input"
          type={visible ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="glassri-password__toggle"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? "◉" : "◎"}
        </button>
      </div>
      {strength && value.length > 0 ? (
        <div className="glassri-password__strength" aria-live="polite">
          <div className="glassri-password__bars" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={cx("glassri-password__bar", index < meter.score && `glassri-password__bar--on-${meter.score}`)}
              />
            ))}
          </div>
          <span className="glassri-password__strength-label">{meter.label}</span>
        </div>
      ) : null}
      {error ? (
        <p className="glassri-field__error" id={`${inputId}-error`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="glassri-field__hint" id={`${inputId}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GlassAuthTabs and GlassAuthDivider                                  */
/* ------------------------------------------------------------------ */

export interface GlassAuthTabsProps {
  value: "login" | "signup";
  onChange: (mode: "login" | "signup") => void;
  loginLabel?: string;
  signupLabel?: string;
  className?: string;
}

/* Segmented mode switch with a sliding glass indicator, the same
   motion language as the demo tabs. */
export function GlassAuthTabs({
  value,
  onChange,
  loginLabel = "Log in",
  signupLabel = "Sign up",
  className,
}: GlassAuthTabsProps) {
  return (
    <div className={cx("glassri-auth-tabs", className)} role="tablist" aria-label="Authentication mode">
      <span className={cx("glassri-auth-tabs__indicator", value === "signup" && "glassri-auth-tabs__indicator--right")} aria-hidden="true" />
      <button
        type="button"
        role="tab"
        aria-selected={value === "login"}
        className={cx("glassri-auth-tabs__tab", value === "login" && "glassri-auth-tabs__tab--active")}
        onClick={() => onChange("login")}
      >
        {loginLabel}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "signup"}
        className={cx("glassri-auth-tabs__tab", value === "signup" && "glassri-auth-tabs__tab--active")}
        onClick={() => onChange("signup")}
      >
        {signupLabel}
      </button>
    </div>
  );
}

export interface GlassAuthDividerProps {
  label?: string;
  className?: string;
}

export function GlassAuthDivider({ label = "or continue with", className }: GlassAuthDividerProps) {
  return (
    <div className={cx("glassri-auth-divider", className)} role="separator" aria-label={label}>
      <span className="glassri-auth-divider__line" aria-hidden="true" />
      <span className="glassri-auth-divider__label">{label}</span>
      <span className="glassri-auth-divider__line" aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GlassAuthSuccess                                                    */
/* ------------------------------------------------------------------ */

export interface GlassAuthSuccessProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function GlassAuthSuccess({
  title = "You are in",
  message = "Welcome to the glass side. Your workspace is ready.",
  actionLabel = "Continue",
  onAction,
  className,
}: GlassAuthSuccessProps) {
  return (
    <div className={cx("glassri-auth-success", className)} role="status">
      <span className="glassri-auth-success__ring" aria-hidden="true">
        <svg viewBox="0 0 52 52" className="glassri-auth-success__svg">
          <circle className="glassri-auth-success__circle" cx="26" cy="26" r="23" />
          <path className="glassri-auth-success__check" d="M15 27l7.5 7.5L37 19" />
        </svg>
      </span>
      <h3 className="glassri-auth-success__title">{title}</h3>
      <p className="glassri-auth-success__message">{message}</p>
      {onAction ? (
        <GlassButton variant="gold" size="lg" onClick={onAction}>
          {actionLabel}
        </GlassButton>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GlassLoginCard                                                      */
/* ------------------------------------------------------------------ */

export interface GlassLoginCardProps {
  delegate: GlassAuthDelegate;
  brand?: ReactNode;
  /** Shell treatment. Wave is the reel pattern. */
  variant?: GlassAuthShellVariant;
  providers?: GlassSocialProvider[];
  initialMode?: "login" | "signup";
  /** Copy overrides per mode. */
  copy?: Partial<Record<GlassAuthMode, { title: string; subtitle: string }>>;
  onAuthenticated?: (mode: "login" | "signup" | "social" | "reset") => void;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_COPY: Record<GlassAuthMode, { title: string; subtitle: string }> = {
  login: { title: "Welcome Back", subtitle: "Pick up right where you left off." },
  signup: { title: "Create Something New", subtitle: "One account for every glass surface." },
  forgot: { title: "Reset Password", subtitle: "We will send a six digit code to your email." },
  verify: { title: "Check Your Inbox", subtitle: "Enter the six digit code we sent you." },
  success: { title: "You are in", subtitle: "Welcome to the glass side." },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* The complete login page flow in one card. Validation inline,
   error shake, loading submit, social tiles, forgot to verify to
   success, height morphing between modes so the sheet glides
   instead of jumping. The delegate owns every network call. */
export function GlassLoginCard({
  delegate,
  brand = "◆ Glassri",
  variant = "wave",
  providers = ["google", "facebook", "apple", "discord", "tiktok"],
  initialMode = "login",
  copy,
  onAuthenticated,
  className,
  style,
}: GlassLoginCardProps) {
  const [mode, setMode] = useState<GlassAuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<GlassSocialProvider | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [bodyHeight, setBodyHeight] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const node = bodyRef.current;
    if (!node) return;
    setBodyHeight(node.scrollHeight);
  }, [mode, formError, errors]);

  const headings = { ...DEFAULT_COPY, ...copy }[mode];

  const switchMode = (next: GlassAuthMode) => {
    setErrors({});
    setFormError("");
    setMode(next);
  };

  const fail = (message: string) => {
    setFormError(message);
    if (!reduced) setShakeKey((key) => key + 1);
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (mode === "signup" && name.trim().length < 2) next.name = "Tell us your name.";
    if (mode !== "verify" && !EMAIL_PATTERN.test(email.trim())) next.email = "That email needs a second look.";
    if ((mode === "login" || mode === "signup") && password.length < 8)
      next.password = "Eight characters or more keeps the vault shut.";
    if (mode === "signup" && confirm !== password) next.confirm = "Passwords do not match yet.";
    if (mode === "verify" && code.length < 6) next.code = "Enter all six digits.";
    setErrors(next);
    if (Object.keys(next).length > 0 && !reduced) setShakeKey((key) => key + 1);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !validate()) return;
    setBusy(true);
    setFormError("");
    try {
      let error: string | null = null;
      if (mode === "login") error = await delegate.logIn({ email: email.trim(), password });
      else if (mode === "signup") error = await delegate.signUp({ name: name.trim(), email: email.trim(), password });
      else if (mode === "forgot") error = await delegate.sendResetCode({ email: email.trim() });
      else if (mode === "verify") error = await delegate.verifyResetCode({ email: email.trim(), code });
      if (error) {
        fail(error);
        return;
      }
      if (mode === "forgot") {
        setCode("");
        switchMode("verify");
      } else {
        onAuthenticated?.(mode === "verify" ? "reset" : mode === "signup" ? "signup" : "login");
        switchMode("success");
      }
    } catch {
      fail("Something stalled on our side. Try once more.");
    } finally {
      setBusy(false);
    }
  };

  const social = async (provider: GlassSocialProvider) => {
    if (socialBusy || busy) return;
    setSocialBusy(provider);
    setFormError("");
    try {
      const error = await delegate.continueWithSocialProvider(provider);
      if (error) fail(error);
      else {
        onAuthenticated?.("social");
        switchMode("success");
      }
    } catch {
      fail("That provider stalled. Try once more.");
    } finally {
      setSocialBusy(null);
    }
  };

  const submitLabel =
    mode === "login" ? "Log in" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset code" : "Verify code";

  return (
    <GlassAuthShell
      variant={variant}
      brand={brand}
      title={variant === "centered" ? headings.title : headings.title}
      subtitle={headings.subtitle}
      className={cx("glassri-login-card", className)}
      style={style}
    >
      <div
        className="glassri-login-card__morph"
        style={bodyHeight ? { height: bodyHeight } : undefined}
      >
        <div key={`${mode}-${shakeKey}`} className={cx("glassri-login-card__body", shakeKey > 0 && "glassri-login-card__body--shake")} ref={bodyRef}>
          {mode === "success" ? (
            <GlassAuthSuccess
              title={headings.title}
              message={headings.subtitle}
              actionLabel="Back to log in"
              onAction={() => switchMode("login")}
            />
          ) : (
            <form className="glassri-login-card__form" onSubmit={submit} noValidate>
              {mode === "login" || mode === "signup" ? (
                <GlassAuthTabs value={mode} onChange={switchMode} />
              ) : null}

              {mode === "signup" ? (
                <GlassInput
                  label="Full name"
                  icon="◆"
                  placeholder="Sri Ramanan"
                  autoComplete="name"
                  value={name}
                  error={errors.name}
                  onChange={(event) => setName(event.target.value)}
                />
              ) : null}

              {mode !== "verify" ? (
                <GlassInput
                  label="Email"
                  icon="✉"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  error={errors.email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              ) : (
                <p className="glassri-login-card__sent">
                  Code sent to <strong>{email || "your email"}</strong>. Demo code 123456.
                </p>
              )}

              {mode === "login" || mode === "signup" ? (
                <GlassPasswordField
                  value={password}
                  onChange={setPassword}
                  error={errors.password}
                  strength={mode === "signup"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                />
              ) : null}

              {mode === "signup" ? (
                <GlassPasswordField
                  label="Confirm password"
                  value={confirm}
                  onChange={setConfirm}
                  placeholder="Same password, once more"
                  error={errors.confirm}
                  autoComplete="new-password"
                />
              ) : null}

              {mode === "verify" ? (
                <GlassOtpField
                  label="Verification code"
                  value={code}
                  onChange={setCode}
                  error={errors.code}
                  autoFocus
                />
              ) : null}

              {mode === "login" ? (
                <div className="glassri-login-card__forgot-row">
                  <button type="button" className="glassri-login-card__link" onClick={() => switchMode("forgot")}>
                    Forgot password?
                  </button>
                </div>
              ) : null}

              {formError ? (
                <p className="glassri-login-card__error" role="alert">
                  {formError}
                </p>
              ) : null}

              <GlassButton type="submit" variant="gold" size="lg" loading={busy} className="glassri-login-card__submit">
                {busy ? "One moment" : submitLabel}
              </GlassButton>

              {mode === "login" || mode === "signup" ? (
                <>
                  <GlassAuthDivider />
                  <div className="glassri-login-card__social">
                    {providers.map((provider) => (
                      <GlassSocialButton
                        key={provider}
                        provider={provider}
                        loading={socialBusy === provider}
                        disabled={busy}
                        onClick={social}
                      />
                    ))}
                  </div>
                  <p className="glassri-login-card__switch">
                    {mode === "login" ? "New here? " : "Already have an account? "}
                    <button
                      type="button"
                      className="glassri-login-card__link"
                      onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                    >
                      {mode === "login" ? "Sign up" : "Log in"}
                    </button>
                  </p>
                </>
              ) : (
                <p className="glassri-login-card__switch">
                  Remembered it?{" "}
                  <button type="button" className="glassri-login-card__link" onClick={() => switchMode("login")}>
                    Back to log in
                  </button>
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </GlassAuthShell>
  );
}
