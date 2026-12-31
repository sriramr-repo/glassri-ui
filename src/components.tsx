import {
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* Keeps an overlay mounted briefly after close so it can animate out. */
function usePresence(open: boolean, exitMs = 260): { mounted: boolean; closing: boolean } {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, exitMs);
    return () => window.clearTimeout(timer);
    // mounted intentionally read once per open change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, exitMs]);
  return { mounted, closing };
}

/* Card */

export interface GlassCardProps {
  children: ReactNode;
  variant?: "default" | "strong" | "soft";
  flush?: boolean;
  hover?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function GlassCard({ children, variant = "default", flush, hover, className, style }: GlassCardProps) {
  return (
    <div
      className={cx(
        "glassri-surface",
        variant !== "default" && `glassri-surface--${variant}`,
        flush ? "glassri-card--flush" : "glassri-card",
        hover && "glassri-card--hover",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}

/* Buttons */

export interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "gold" | "emerald" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  { variant = "default", size = "md", loading, disabled, children, className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("glassri-btn", variant !== "default" && `glassri-btn--${variant}`, size !== "md" && `glassri-btn--${size}`, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="glassri-btn__spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

export interface GlassIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export const GlassIconButton = forwardRef<HTMLButtonElement, GlassIconButtonProps>(function GlassIconButton(
  { label, children, className, type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} aria-label={label} title={label} className={cx("glassri-icon-btn", className)} {...rest}>
      {children}
    </button>
  );
});

/* Badge and avatar */

export interface GlassBadgeProps {
  children: ReactNode;
  tone?: "champagne" | "emerald" | "sapphire" | "amethyst" | "rose";
  dot?: boolean;
  className?: string;
}

export function GlassBadge({ children, tone = "champagne", dot = true, className }: GlassBadgeProps) {
  return (
    <span className={cx("glassri-badge", tone !== "champagne" && `glassri-badge--${tone}`, className)}>
      {dot ? <span className="glassri-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export interface GlassAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "away" | "none";
  className?: string;
}

export function GlassAvatar({ name, src, size = "md", status = "none", className }: GlassAvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span className={cx("glassri-avatar", size !== "md" && `glassri-avatar--${size}`, className)} role="img" aria-label={name}>
      {src ? <img src={src} alt="" /> : initials}
      {status !== "none" ? (
        <span
          className="glassri-avatar__status"
          style={status === "away" ? { background: "var(--glassri-champagne)" } : undefined}
          aria-hidden="true"
        />
      ) : null}
    </span>
  );
}

/* Fields */

export interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  { label, hint, error, icon, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="glassri-field">
      {label ? (
        <label className="glassri-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <div className="glassri-input-wrap">
        {icon ? (
          <span className="glassri-input-wrap__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cx("glassri-input", icon ? "glassri-input--icon" : undefined, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </div>
      {error ? (
        <span className="glassri-field__error" id={`${inputId}-error`} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="glassri-field__hint" id={`${inputId}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
});

export interface GlassSearchProps extends Omit<GlassInputProps, "icon" | "type"> {}

export const GlassSearch = forwardRef<HTMLInputElement, GlassSearchProps>(function GlassSearch(props, ref) {
  return <GlassInput ref={ref} type="search" icon="⌕" placeholder={props.placeholder ?? "Search"} {...props} />;
});

export interface GlassTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, GlassTextareaProps>(function GlassTextarea(
  { label, hint, error, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="glassri-field">
      {label ? (
        <label className="glassri-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={inputId}
        className={cx("glassri-textarea", className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...rest}
      />
      {error ? (
        <span className="glassri-field__error" id={`${inputId}-error`} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="glassri-field__hint" id={`${inputId}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
});

export interface GlassSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
}

export const GlassSelect = forwardRef<HTMLSelectElement, GlassSelectProps>(function GlassSelect(
  { label, hint, id, className, children, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="glassri-field">
      {label ? (
        <label className="glassri-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <select ref={ref} id={inputId} className={cx("glassri-select", className)} {...rest}>
        {children}
      </select>
      {hint ? <span className="glassri-field__hint">{hint}</span> : null}
    </div>
  );
});

/* Switch, checkbox, slider */

export interface GlassSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function GlassSwitch({ checked, onChange, title, description, disabled, className }: GlassSwitchProps) {
  return (
    <div className={cx("glassri-switch-row", className)}>
      <span className="glassri-switch-row__text">
        <span className="glassri-switch-row__title">{title}</span>
        {description ? <span className="glassri-switch-row__desc">{description}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        className="glassri-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="glassri-switch__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

export interface GlassCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  title: string;
  description?: string;
}

export function GlassCheckbox({ title, description, className, ...rest }: GlassCheckboxProps) {
  return (
    <label className={cx("glassri-check-row", className)}>
      <span className="glassri-check-row__text">
        <span className="glassri-check-row__title">{title}</span>
        {description ? <span className="glassri-check-row__desc">{description}</span> : null}
      </span>
      <span className="glassri-check">
        <input type="checkbox" {...rest} />
        <span className="glassri-check__box" aria-hidden="true">
          <span>✓</span>
        </span>
      </span>
    </label>
  );
}

export interface GlassSliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  formatValue?: (value: number) => string;
}

export function GlassSlider({ label, formatValue, value, defaultValue, min = 0, max = 100, onChange, className, ...rest }: GlassSliderProps) {
  const [inner, setInner] = useState(Number(defaultValue ?? min));
  const current = value !== undefined ? Number(value) : inner;
  const fill = ((current - Number(min)) / (Number(max) - Number(min))) * 100;
  const handle = (event: ChangeEvent<HTMLInputElement>) => {
    setInner(Number(event.target.value));
    onChange?.(event);
  };
  return (
    <div className={cx("glassri-slider", className)}>
      <div className="glassri-slider__head">
        <span className="glassri-field__label">{label}</span>
        <span className="glassri-slider__value">{formatValue ? formatValue(current) : current}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        value={current}
        onChange={handle}
        style={{ "--glassri-fill": `${fill}%` } as CSSProperties}
        {...rest}
      />
    </div>
  );
}

/* Tabs with sliding indicator */

export interface GlassTabItem {
  value: string;
  label: ReactNode;
  accent?: string;
}

export interface GlassTabsProps {
  items: GlassTabItem[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export function GlassTabs({ items, value, onChange, label = "Tabs", className }: GlassTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ x: number; width: number }>({ x: 0, width: 0 });
  const activeIndex = Math.max(0, items.findIndex((item) => item.value === value));

  useLayoutEffect(() => {
    const measure = () => {
      const button = buttonRefs.current[activeIndex];
      if (button) setIndicator({ x: button.offsetLeft, width: button.offsetWidth });
    };
    measure();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    buttonRefs.current[activeIndex]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "nearest", block: "nearest" });
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeIndex, items]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next =
      event.key === "ArrowRight"
        ? (activeIndex + 1) % items.length
        : (activeIndex - 1 + items.length) % items.length;
    onChange(items[next].value);
    buttonRefs.current[next]?.focus();
  };

  const accent = items[activeIndex]?.accent;

  return (
    <div ref={listRef} role="tablist" aria-label={label} className={cx("glassri-tabs", className)} onKeyDown={onKeyDown}>
      <span
        className="glassri-tabs__indicator"
        aria-hidden="true"
        style={
          {
            transform: `translateX(${indicator.x - 5}px)`,
            width: indicator.width,
            ...(accent ? { "--glassri-tab-accent": accent } : {}),
          } as CSSProperties
        }
      />
      {items.map((item, index) => (
        <button
          key={item.value}
          ref={(node) => {
            buttonRefs.current[index] = node;
          }}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          tabIndex={item.value === value ? 0 : -1}
          className="glassri-tab"
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* Navbar, sidebar, breadcrumb, pagination */

export interface GlassNavLink {
  label: string;
  href: string;
  current?: boolean;
}

export interface GlassNavbarProps {
  brand: string;
  mark?: string;
  links: GlassNavLink[];
  actions?: ReactNode;
  className?: string;
}

export function GlassNavbar({ brand, mark, links, actions, className }: GlassNavbarProps) {
  return (
    <nav className={cx("glassri-navbar", className)} aria-label="Primary">
      <span className="glassri-navbar__brand">
        <span className="glassri-navbar__mark" aria-hidden="true">
          {mark ?? brand[0]?.toUpperCase()}
        </span>
        {brand}
      </span>
      <span className="glassri-navbar__links">
        {links.map((link) => (
          <a key={link.href + link.label} className="glassri-navbar__link" href={link.href} aria-current={link.current ? "page" : undefined}>
            {link.label}
          </a>
        ))}
      </span>
      {actions ? <span className="glassri-navbar__actions">{actions}</span> : null}
    </nav>
  );
}

export interface GlassSidebarItem {
  value: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export interface GlassSidebarProps {
  heading?: string;
  items: GlassSidebarItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function GlassSidebar({ heading, items, value, onChange, className }: GlassSidebarProps) {
  return (
    <nav className={cx("glassri-surface", "glassri-sidebar", className)} aria-label={heading ?? "Sidebar"}>
      {heading ? <span className="glassri-sidebar__heading">{heading}</span> : null}
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="glassri-sidebar__item"
          aria-current={item.value === value ? "page" : undefined}
          onClick={() => onChange(item.value)}
        >
          {item.icon ? (
            <span className="glassri-sidebar__icon" aria-hidden="true">
              {item.icon}
            </span>
          ) : null}
          {item.label}
          {item.count !== undefined ? <span className="glassri-sidebar__count">{item.count}</span> : null}
        </button>
      ))}
    </nav>
  );
}

export interface GlassBreadcrumbProps {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}

export function GlassBreadcrumb({ items, className }: GlassBreadcrumbProps) {
  return (
    <nav className={cx("glassri-breadcrumb", className)} aria-label="Breadcrumb">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={item.label + index} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {index > 0 ? (
              <span className="glassri-breadcrumb__sep" aria-hidden="true">
                ›
              </span>
            ) : null}
            {item.href && !last ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <span aria-current={last ? "page" : undefined}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export interface GlassPaginationProps {
  page: number;
  total: number;
  onChange: (page: number) => void;
  className?: string;
}

export function GlassPagination({ page, total, onChange, className }: GlassPaginationProps) {
  const pages = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - page) <= 1,
  );
  const withGaps: Array<number | "gap"> = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) withGaps.push("gap");
    withGaps.push(p);
  });
  return (
    <nav className={cx("glassri-surface", "glassri-pagination", className)} aria-label="Pagination">
      <button type="button" className="glassri-pagination__btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ‹
      </button>
      {withGaps.map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="glassri-pagination__btn" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className="glassri-pagination__btn"
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className="glassri-pagination__btn" aria-label="Next page" disabled={page >= total} onClick={() => onChange(page + 1)}>
        ›
      </button>
    </nav>
  );
}

/* Modal, toast, tooltip */

export interface GlassModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  actions?: ReactNode;
}

export function GlassModal({ open, title, children, onClose, actions }: GlassModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { mounted, closing } = usePresence(open);

  useEffect(() => {
    if (!open) return;
    if (mounted) closeRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, mounted]);

  if (!mounted) return null;
  return (
    <div className={cx("glassri", "glassri-modal-backdrop", closing && "glassri-closing")} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="glassri-surface glassri-surface--strong glassri-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <h2 className="glassri-modal__title" id={titleId}>
            {title}
          </h2>
          <GlassIconButton ref={closeRef} label="Close dialog" onClick={onClose}>
            ✕
          </GlassIconButton>
        </div>
        <div className="glassri-modal__body">{children}</div>
        {actions ? <div className="glassri-modal__actions">{actions}</div> : null}
      </div>
    </div>
  );
}

export interface GlassToastProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  onClose?: () => void;
}

export function GlassToast({ title, description, icon = "✦", onClose }: GlassToastProps) {
  const [leaving, setLeaving] = useState(false);
  const dismiss = () => {
    setLeaving(true);
    window.setTimeout(() => onClose?.(), 280);
  };
  return (
    <div className={cx("glassri-surface", "glassri-surface--strong", "glassri-toast", leaving && "glassri-toast--leaving")} role="status">
      <span className="glassri-toast__icon" aria-hidden="true">
        {icon}
      </span>
      <span>
        <span className="glassri-toast__title">{title}</span>
        {description ? <span className="glassri-toast__desc" style={{ display: "block" }}>{description}</span> : null}
      </span>
      {onClose ? (
        <span className="glassri-toast__close">
          <GlassIconButton label="Dismiss notification" onClick={dismiss}>
            ✕
          </GlassIconButton>
        </span>
      ) : null}
    </div>
  );
}

export interface GlassTooltipProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function GlassTooltip({ label, children, className }: GlassTooltipProps) {
  return (
    <span className={cx("glassri-tooltip", className)}>
      {children}
      <span className="glassri-tooltip__bubble" role="tooltip">
        {label}
      </span>
    </span>
  );
}

/* Data display */

export interface GlassStatCardProps {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
  sparkline?: number[];
  className?: string;
}

export function GlassStatCard({ label, value, delta, trend = "up", sparkline, className }: GlassStatCardProps) {
  let points = "";
  if (sparkline && sparkline.length > 1) {
    const max = Math.max(...sparkline);
    const min = Math.min(...sparkline);
    const range = max - min || 1;
    points = sparkline
      .map((point, i) => `${(i / (sparkline.length - 1)) * 100},${36 - ((point - min) / range) * 30}`)
      .join(" ");
  }
  return (
    <div className={cx("glassri-surface", "glassri-stat", className)}>
      <span className="glassri-stat__label">{label}</span>
      <span className="glassri-stat__value">{value}</span>
      {delta ? <span className={`glassri-stat__delta glassri-stat__delta--${trend}`}>{delta}</span> : null}
      {points ? (
        <svg className="glassri-stat__spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points} pathLength={100} fill="none" stroke="var(--glassri-champagne)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
}

export interface GlassProgressProps {
  label: string;
  value: number;
  max?: number;
  showValue?: boolean;
  className?: string;
}

export function GlassProgress({ label, value, max = 100, showValue = true, className }: GlassProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={cx("glassri-progress", className)}>
      <div className="glassri-progress__head">
        <span>{label}</span>
        {showValue ? <span>{Math.round(percent)}%</span> : null}
      </div>
      <div className="glassri-progress__track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className="glassri-progress__bar" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
    </div>
  );
}

export interface GlassTableProps {
  columns: string[];
  rows: ReactNode[][];
  caption?: string;
  className?: string;
}

export function GlassTable({ columns, rows, caption, className }: GlassTableProps) {
  return (
    <div className={cx("glassri-surface", "glassri-card--flush", "glassri-table-wrap", className)}>
      <table className="glassri-table">
        {caption ? <caption style={{ textAlign: "left", padding: "18px 18px 0", fontWeight: 700 }}>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface GlassAccordionItem {
  title: string;
  content: ReactNode;
}

export interface GlassAccordionProps {
  items: GlassAccordionItem[];
  defaultOpen?: number;
  className?: string;
}

export function GlassAccordion({ items, defaultOpen = 0, className }: GlassAccordionProps) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const baseId = useId();
  return (
    <div className={cx("glassri-surface", "glassri-card--flush", "glassri-accordion", className)}>
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.title} className="glassri-accordion__item">
            <button
              type="button"
              className="glassri-accordion__trigger"
              aria-expanded={expanded}
              aria-controls={`${baseId}-panel-${index}`}
              id={`${baseId}-trigger-${index}`}
              onClick={() => setOpen(expanded ? null : index)}
            >
              {item.title}
              <span className="glassri-accordion__chevron" aria-hidden="true">
                ⌄
              </span>
            </button>
            <div
              className="glassri-accordion__panel-wrap"
              data-open={expanded || undefined}
              id={`${baseId}-panel-${index}`}
              role="region"
              aria-labelledby={`${baseId}-trigger-${index}`}
              aria-hidden={!expanded}
            >
              <div className="glassri-accordion__panel">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* OTP, skeleton, divider, empty state */

export interface GlassOTPProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export function GlassOTP({ length = 4, value, onChange, label = "Verification code", className }: GlassOTPProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const setDigit = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, length));
  };

  const handleChange = (index: number) => (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value.replace(/\D/g, "");
    if (raw.length > 1) {
      onChange(raw.slice(0, length));
      refs.current[Math.min(raw.length, length - 1)]?.focus();
      return;
    }
    setDigit(index, raw);
    if (raw && index < length - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < length - 1) refs.current[index + 1]?.focus();
  };

  return (
    <div className={cx("glassri-otp", className)} role="group" aria-label={label}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          className="glassri-otp__box"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1} of ${length}`}
          value={digit}
          onChange={handleChange(index)}
          onKeyDown={handleKeyDown(index)}
          onFocus={(event) => event.target.select()}
        />
      ))}
    </div>
  );
}

export interface GlassSkeletonProps {
  width?: number | string;
  height?: number | string;
  circle?: boolean;
  className?: string;
}

export function GlassSkeleton({ width = "100%", height = 18, circle, className }: GlassSkeletonProps) {
  return (
    <div
      className={cx("glassri-skeleton", className)}
      style={{ width, height, borderRadius: circle ? "50%" : undefined }}
      aria-hidden="true"
    />
  );
}

export function GlassDivider({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cx("glassri-divider", className)} role="separator" aria-label={label}>
      {label}
    </div>
  );
}

export interface GlassEmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function GlassEmptyState({ icon = "✦", title, description, action, className }: GlassEmptyStateProps) {
  return (
    <div className={cx("glassri-surface", "glassri-surface--soft", "glassri-empty", className)}>
      <span className="glassri-empty__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="glassri-empty__title">{title}</span>
      {description ? <span className="glassri-empty__desc">{description}</span> : null}
      {action}
    </div>
  );
}

/* Wave 2: overlays and menus */

export interface GlassCommandItem {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  group?: string;
}

export interface GlassCommandPaletteProps {
  open: boolean;
  items: GlassCommandItem[];
  onClose: () => void;
  onSelect: (item: GlassCommandItem) => void;
  placeholder?: string;
}

export function GlassCommandPalette({ open, items, onClose, onSelect, placeholder = "Type a command or search" }: GlassCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const { mounted, closing } = usePresence(open);
  const filtered = items.filter((item) =>
    `${item.label} ${item.hint ?? ""} ${item.group ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    if (open && mounted) {
      setQuery("");
      setActive(0);
      inputRef.current?.focus();
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  const choose = (item: GlassCommandItem) => {
    onSelect(item);
    onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") onClose();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    }
    if (event.key === "Enter" && filtered[active]) choose(filtered[active]);
  };

  return (
    <div className={cx("glassri", "glassri-modal-backdrop", "glassri-command-backdrop", closing && "glassri-closing")} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="glassri-surface glassri-surface--strong glassri-command" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="glassri-command__search">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={filtered[active] ? `${listId}-${filtered[active].id}` : undefined}
            aria-label="Search commands"
          />
          <kbd>esc</kbd>
        </div>
        <div className="glassri-command__list" role="listbox" id={listId} aria-label="Commands">
          {filtered.length === 0 ? <p className="glassri-command__empty">Nothing matches that yet.</p> : null}
          {filtered.map((item, index) => (
            <button
              key={item.id}
              id={`${listId}-${item.id}`}
              type="button"
              role="option"
              aria-selected={index === active}
              className="glassri-command__item"
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(item)}
            >
              <span className="glassri-command__icon" aria-hidden="true">{item.icon ?? "✦"}</span>
              <span className="glassri-command__text">
                <span>{item.label}</span>
                {item.hint ? <small>{item.hint}</small> : null}
              </span>
              {item.group ? <span className="glassri-command__group">{item.group}</span> : null}
            </button>
          ))}
        </div>
        <div className="glassri-command__foot" aria-hidden="true">
          <span>↑↓ move</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}

export interface GlassMenuItem {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassDropdownMenuProps {
  label: ReactNode;
  items: GlassMenuItem[];
  align?: "start" | "end";
  className?: string;
}

export function GlassDropdownMenu({ label, items, align = "start", className }: GlassDropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const close = () => {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 190);
  };
  const rootRef = useRef<HTMLSpanElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
    // close is stable enough for this listener pair
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  return (
    <span ref={rootRef} className={cx("glassri-menu-wrap", className)}>
      <button type="button" className="glassri-btn" aria-haspopup="menu" aria-expanded={open && !closing} aria-controls={menuId} onClick={() => (open ? close() : setOpen(true))}>
        {label}
        <span aria-hidden="true">⌄</span>
      </button>
      {open ? (
        <span className={cx("glassri-surface", "glassri-surface--strong", "glassri-menu", align === "end" && "glassri-menu--end", closing && "glassri-menu--closing")} role="menu" id={menuId}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={cx("glassri-menu__item", item.danger && "glassri-menu__item--danger")}
              onClick={() => {
                item.onSelect?.();
                close();
              }}
            >
              {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.shortcut ? <kbd>{item.shortcut}</kbd> : null}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}

export interface GlassDrawerProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  side?: "right" | "left";
  actions?: ReactNode;
}

export function GlassDrawer({ open, title, children, onClose, side = "right", actions }: GlassDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { mounted, closing } = usePresence(open, 320);

  useEffect(() => {
    if (!open) return;
    if (mounted) closeRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, mounted]);

  if (!mounted) return null;
  return (
    <div className={cx("glassri", "glassri-drawer-backdrop", closing && "glassri-closing")} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside
        className={cx("glassri-surface", "glassri-surface--strong", "glassri-drawer", side === "left" && "glassri-drawer--left")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="glassri-drawer__head">
          <h2 id={titleId}>{title}</h2>
          <GlassIconButton ref={closeRef} label="Close panel" onClick={onClose}>✕</GlassIconButton>
        </div>
        <div className="glassri-drawer__body">{children}</div>
        {actions ? <div className="glassri-drawer__actions">{actions}</div> : null}
      </aside>
    </div>
  );
}

export interface GlassPopoverProps {
  trigger: ReactNode;
  title?: string;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}

export function GlassPopover({ trigger, title, children, align = "start", className }: GlassPopoverProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const close = () => {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 190);
  };
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  return (
    <span ref={rootRef} className={cx("glassri-menu-wrap", className)}>
      <button type="button" className="glassri-btn glassri-btn--ghost" aria-haspopup="dialog" aria-expanded={open && !closing} aria-controls={panelId} onClick={() => (open ? close() : setOpen(true))}>
        {trigger}
      </button>
      {open ? (
        <span className={cx("glassri-surface", "glassri-surface--strong", "glassri-popover", align === "end" && "glassri-menu--end", closing && "glassri-menu--closing")} role="dialog" id={panelId} aria-label={title ?? "Details"}>
          {title ? <span className="glassri-popover__title">{title}</span> : null}
          <span className="glassri-popover__body">{children}</span>
        </span>
      ) : null}
    </span>
  );
}

/* Wave 2: choices */

export interface GlassSegmentedOption {
  value: string;
  label: ReactNode;
}

export interface GlassSegmentedControlProps {
  options: GlassSegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export function GlassSegmentedControl({ options, value, onChange, label = "View", className }: GlassSegmentedControlProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));

  useLayoutEffect(() => {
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
    const next = event.key === "ArrowRight" ? (activeIndex + 1) % options.length : (activeIndex - 1 + options.length) % options.length;
    onChange(options[next].value);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className={cx("glassri-segmented", className)} onKeyDown={onKeyDown}>
      <span className="glassri-segmented__indicator" aria-hidden="true" style={{ transform: `translateX(${indicator.x - 4}px)`, width: indicator.width }} />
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
          className="glassri-segmented__option"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface GlassRadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface GlassRadioGroupProps {
  label: string;
  options: GlassRadioOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function GlassRadioGroup({ label, options, value, onChange, className }: GlassRadioGroupProps) {
  const name = useId();
  return (
    <fieldset className={cx("glassri-radio-group", className)}>
      <legend className="glassri-field__label">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="glassri-radio">
          <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span className="glassri-radio__dot" aria-hidden="true" />
          <span className="glassri-radio__text">
            <span>{option.label}</span>
            {option.description ? <small>{option.description}</small> : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export interface GlassComboboxProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function GlassCombobox({ label, options, value, onChange, placeholder = "Start typing", className }: GlassComboboxProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeList = () => {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 180);
  };
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listId = useId();
  const filtered = options.filter((option) => option.toLowerCase().includes(value.trim().toLowerCase()));

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeList();
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  const choose = (option: string) => {
    onChange(option);
    closeList();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => Math.min(current + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    }
    if (event.key === "Enter" && open && filtered[active]) {
      event.preventDefault();
      choose(filtered[active]);
    }
    if (event.key === "Escape") closeList();
  };

  return (
    <div ref={rootRef} className={cx("glassri-field", "glassri-combobox", className)}>
      <label className="glassri-field__label" htmlFor={inputId}>{label}</label>
      <div className="glassri-input-wrap">
        <span className="glassri-input-wrap__icon" aria-hidden="true">⌕</span>
        <input
          id={inputId}
          className="glassri-input glassri-input--icon"
          value={value}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[active] ? `${listId}-${active}` : undefined}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </div>
      {open && filtered.length > 0 ? (
        <div className={cx("glassri-surface", "glassri-surface--strong", "glassri-combobox__list", closing && "glassri-menu--closing")} role="listbox" id={listId} aria-label={label}>
          {filtered.map((option, index) => (
            <button
              key={option}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              aria-selected={option === value}
              className="glassri-combobox__option"
              data-active={index === active || undefined}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(option)}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* Wave 2: feedback and progress */

export interface GlassAlertProps {
  title: string;
  description?: string;
  tone?: "info" | "success" | "warning" | "danger";
  onClose?: () => void;
  className?: string;
}

export function GlassAlert({ title, description, tone = "info", onClose, className }: GlassAlertProps) {
  const icons = { info: "✦", success: "✓", warning: "!", danger: "✕" } as const;
  const [leaving, setLeaving] = useState(false);
  const dismiss = () => {
    setLeaving(true);
    window.setTimeout(() => onClose?.(), 280);
  };
  return (
    <div className={cx("glassri-surface", "glassri-alert", `glassri-alert--${tone}`, leaving && "glassri-alert--leaving", className)} role={tone === "danger" ? "alert" : "status"}>
      <span className="glassri-alert__icon" aria-hidden="true">{icons[tone]}</span>
      <span className="glassri-alert__text">
        <span>{title}</span>
        {description ? <small>{description}</small> : null}
      </span>
      {onClose ? (
        <span className="glassri-toast__close">
          <GlassIconButton label="Dismiss alert" onClick={dismiss}>✕</GlassIconButton>
        </span>
      ) : null}
    </div>
  );
}

export interface GlassSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

export function GlassSpinner({ size = "md", label = "Loading", className }: GlassSpinnerProps) {
  return (
    <span className={cx("glassri-spinner-wrap", className)} role="status" aria-label={label}>
      <span className={cx("glassri-spinner", size !== "md" && `glassri-spinner--${size}`)} aria-hidden="true" />
    </span>
  );
}

export interface GlassStepperProps {
  steps: string[];
  current: number;
  onChange?: (step: number) => void;
  className?: string;
}

export function GlassStepper({ steps, current, onChange, className }: GlassStepperProps) {
  return (
    <ol className={cx("glassri-stepper", className)} aria-label="Progress">
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li key={step} className="glassri-stepper__step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
            <button type="button" disabled={!onChange} onClick={() => onChange?.(index)} aria-label={`${step}, step ${index + 1} of ${steps.length}`}>
              <span className="glassri-stepper__dot" aria-hidden="true">{state === "done" ? "✓" : index + 1}</span>
              <span className="glassri-stepper__label">{step}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export interface GlassTimelineItem {
  title: string;
  description?: string;
  time?: string;
  tone?: "champagne" | "emerald" | "sapphire" | "amethyst" | "rose";
}

export interface GlassTimelineProps {
  items: GlassTimelineItem[];
  className?: string;
}

export function GlassTimeline({ items, className }: GlassTimelineProps) {
  return (
    <ol className={cx("glassri-timeline", className)}>
      {items.map((item) => (
        <li key={item.title} className="glassri-timeline__item">
          <span className={cx("glassri-timeline__dot", item.tone && `glassri-timeline__dot--${item.tone}`)} aria-hidden="true" />
          <span className="glassri-timeline__text">
            <span className="glassri-timeline__head">
              <span>{item.title}</span>
              {item.time ? <time>{item.time}</time> : null}
            </span>
            {item.description ? <small>{item.description}</small> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* Wave 2: pricing and calendar */

export interface GlassPricingCardProps {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  ctaLabel?: string;
  featured?: boolean;
  badge?: string;
  onSelect?: () => void;
  className?: string;
}

export function GlassPricingCard({ name, price, period = "per month", description, features, ctaLabel = "Choose plan", featured, badge, onSelect, className }: GlassPricingCardProps) {
  return (
    <article className={cx("glassri-surface", featured && "glassri-surface--strong", "glassri-pricing", featured && "glassri-pricing--featured", className)}>
      <div className="glassri-pricing__head">
        <span className="glassri-pricing__name">{name}</span>
        {badge ? <GlassBadge>{badge}</GlassBadge> : null}
      </div>
      <p className="glassri-pricing__price">
        {price}
        <small> {period}</small>
      </p>
      {description ? <p className="glassri-pricing__desc">{description}</p> : null}
      <ul className="glassri-pricing__features">
        {features.map((feature) => (
          <li key={feature}>
            <span aria-hidden="true">✓</span>
            {feature}
          </li>
        ))}
      </ul>
      <GlassButton variant={featured ? "gold" : "default"} onClick={onSelect}>
        {ctaLabel}
      </GlassButton>
    </article>
  );
}

export interface GlassDatePickerProps {
  label?: string;
  value?: Date | null;
  onChange?: (date: Date) => void;
  className?: string;
}

export function GlassDatePicker({ label = "Pick a date", value, onChange, className }: GlassDatePickerProps) {
  const today = new Date();
  const [cursor, setCursor] = useState(() => {
    const base = value ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  return (
    <div className={cx("glassri-surface", "glassri-datepicker", className)} role="group" aria-label={label}>
      <div className="glassri-datepicker__head">
        <span>{monthName}</span>
        <span className="glassri-datepicker__nav">
          <GlassIconButton label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}>‹</GlassIconButton>
          <GlassIconButton label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}>›</GlassIconButton>
        </span>
      </div>
      <div className="glassri-datepicker__weekdays" aria-hidden="true">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="glassri-datepicker__grid">
        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} aria-hidden="true" />;
          const date = new Date(year, month, day);
          const selected = value ? sameDay(date, value) : false;
          return (
            <button
              key={day}
              type="button"
              className="glassri-datepicker__day"
              aria-pressed={selected}
              aria-current={sameDay(date, today) ? "date" : undefined}
              aria-label={date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              onClick={() => onChange?.(date)}
            >
              {day}
            </button>
          );
        })}
      </div>
      {value ? (
        <p className="glassri-datepicker__value" role="status">
          Selected: {value.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </p>
      ) : null}
    </div>
  );
}

/* AI interface set */

export interface GlassPromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  models?: string[];
  model?: string;
  onModelChange?: (model: string) => void;
  modelSlot?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function GlassPromptInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Ask anything",
  models,
  model,
  onModelChange,
  modelSlot,
  disabled,
  className,
}: GlassPromptInputProps) {
  const submit = () => {
    if (!disabled && value.trim()) onSubmit();
  };
  return (
    <form
      className={cx("glassri-surface", "glassri-surface--strong", "glassri-prompt", className)}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label className="glassri-visually-hidden" htmlFor="glassri-prompt-input">Prompt</label>
      <textarea
        id="glassri-prompt-input"
        className="glassri-prompt__input"
        value={value}
        rows={2}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <div className="glassri-prompt__bar">
        {modelSlot ??
          (models && models.length > 0 ? (
            <label className="glassri-prompt__model">
              <span className="glassri-visually-hidden">Model</span>
              <select value={model ?? models[0]} onChange={(event) => onModelChange?.(event.target.value)} aria-label="Model">
                {models.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          ) : (
            <span className="glassri-prompt__hint">Enter to send, Shift Enter for a new line</span>
          ))}
        <button type="submit" className="glassri-prompt__send" aria-label="Send prompt" disabled={disabled || !value.trim()}>
          ↑
        </button>
      </div>
    </form>
  );
}

export interface GlassChatBubbleProps {
  role: "user" | "assistant";
  name?: string;
  time?: string;
  children: ReactNode;
  className?: string;
}

export function GlassChatBubble({ role, name, time, children, className }: GlassChatBubbleProps) {
  return (
    <article className={cx("glassri-chat", `glassri-chat--${role}`, className)} aria-label={`${name ?? (role === "user" ? "You" : "Assistant")} message`}>
      <span className="glassri-chat__avatar" aria-hidden="true">{role === "user" ? "SR" : "✦"}</span>
      <span className="glassri-chat__main">
        <span className="glassri-chat__meta">
          <span>{name ?? (role === "user" ? "You" : "Assistant")}</span>
          {time ? <time>{time}</time> : null}
        </span>
        <span className="glassri-chat__bubble">{children}</span>
      </span>
    </article>
  );
}

export interface GlassTypingIndicatorProps {
  label?: string;
  className?: string;
}

export function GlassTypingIndicator({ label = "Assistant is typing", className }: GlassTypingIndicatorProps) {
  return (
    <span className={cx("glassri-typing", className)} role="status" aria-label={label}>
      <span aria-hidden="true" />
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </span>
  );
}

export interface GlassAgentStatusProps {
  name: string;
  status: "idle" | "thinking" | "working" | "done" | "error";
  detail?: string;
  progress?: number;
  className?: string;
}

export function GlassAgentStatus({ name, status, detail, progress, className }: GlassAgentStatusProps) {
  const labels = { idle: "Idle", thinking: "Thinking", working: "Working", done: "Done", error: "Needs attention" } as const;
  return (
    <div className={cx("glassri-surface", "glassri-agent", className)} role="status" aria-label={`${name}: ${labels[status]}`}>
      <span className={cx("glassri-agent__pulse", `glassri-agent__pulse--${status}`)} aria-hidden="true" />
      <span className="glassri-agent__text">
        <span>{name}</span>
        {detail ? <small>{detail}</small> : null}
      </span>
      <span className="glassri-agent__state">{labels[status]}</span>
      {progress !== undefined ? (
        <span className="glassri-agent__progress" role="progressbar" aria-label={`${name} progress`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ transform: `scaleX(${Math.min(100, Math.max(0, progress)) / 100})` }} />
        </span>
      ) : null}
    </div>
  );
}

export interface GlassToolCallCardProps {
  name: string;
  status: "running" | "done" | "error";
  input?: string;
  output?: string;
  duration?: string;
  className?: string;
}

export function GlassToolCallCard({ name, status, input, output, duration, className }: GlassToolCallCardProps) {
  const labels = { running: "Running", done: "Done", error: "Failed" } as const;
  return (
    <article className={cx("glassri-surface", "glassri-surface--soft", "glassri-toolcall", className)} aria-label={`Tool call ${name}: ${labels[status]}`}>
      <div className="glassri-toolcall__head">
        <span className="glassri-toolcall__icon" aria-hidden="true">⚙</span>
        <code>{name}</code>
        {duration ? <span className="glassri-toolcall__duration">{duration}</span> : null}
        <span className={cx("glassri-toolcall__status", `glassri-toolcall__status--${status}`)}>
          {status === "running" ? <GlassSpinner size="sm" label={`${name} running`} /> : labels[status]}
        </span>
      </div>
      {input ? (
        <p className="glassri-toolcall__row">
          <span>Input</span>
          <code>{input}</code>
        </p>
      ) : null}
      {output ? (
        <p className="glassri-toolcall__row">
          <span>Output</span>
          <code>{output}</code>
        </p>
      ) : null}
    </article>
  );
}

export interface GlassCitationChipProps {
  index: number;
  label: string;
  href?: string;
  className?: string;
}

export function GlassCitationChip({ index, label, href, className }: GlassCitationChipProps) {
  const content = (
    <>
      <span className="glassri-citation__index" aria-hidden="true">{index}</span>
      {label}
    </>
  );
  if (href) {
    return (
      <a className={cx("glassri-citation", className)} href={href} aria-label={`Source ${index}: ${label}`}>
        {content}
      </a>
    );
  }
  return (
    <span className={cx("glassri-citation", className)} aria-label={`Source ${index}: ${label}`}>
      {content}
    </span>
  );
}

export interface GlassStreamingTextProps {
  text: string;
  speed?: number;
  streaming?: boolean;
  className?: string;
}

export function GlassStreamingText({ text, speed = 18, streaming = true, className }: GlassStreamingTextProps) {
  const [count, setCount] = useState(streaming ? 0 : text.length);

  useEffect(() => {
    if (!streaming) {
      setCount(text.length);
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((current) => {
        if (current >= text.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 2;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [text, speed, streaming]);

  const shown = text.slice(0, count);
  const done = count >= text.length;
  return (
    <span className={cx("glassri-streaming", className)} aria-live="polite" aria-label={text}>
      <span aria-hidden="true">{shown}</span>
      {!done ? <span className="glassri-streaming__caret" aria-hidden="true" /> : null}
    </span>
  );
}

/* CRM set: original sales workspace components. Matte glass, champagne first. */

export type GlassTone = "champagne" | "emerald" | "sapphire" | "amethyst" | "rose";

const TONE_HEX: Record<GlassTone, string> = {
  champagne: "#c9a86a",
  emerald: "#2fbf9b",
  sapphire: "#6ea8ff",
  amethyst: "#b18cff",
  rose: "#ff8fab",
};

function money(value: number): string {
  if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (Math.abs(value) >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${value.toLocaleString("en-US")}`;
}

function moneyFull(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

export interface GlassDeal {
  id: string;
  company: string;
  title?: string;
  value: number;
  stage: string;
  probability?: number;
  owner?: string;
  closeDate?: string;
  hot?: boolean;
}

export interface GlassDealCardProps {
  deal: GlassDeal;
  stageLabel?: string;
  draggable?: boolean;
  dragging?: boolean;
  onDragStart?: (deal: GlassDeal) => void;
  onDragEnd?: () => void;
  className?: string;
}

export function GlassDealCard({ deal, stageLabel, draggable, dragging, onDragStart, onDragEnd, className }: GlassDealCardProps) {
  return (
    <article
      className={cx("glassri-surface", "glassri-surface--soft", "glassri-deal", dragging && "glassri-deal--dragging", className)}
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", deal.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.(deal);
      }}
      onDragEnd={onDragEnd}
      aria-label={`${deal.company} deal, ${moneyFull(deal.value)}${stageLabel ? `, ${stageLabel}` : ""}${deal.hot ? ", hot" : ""}`}
    >
      <div className="glassri-deal__head">
        <span className="glassri-deal__company">{deal.company}</span>
        {deal.hot ? <span className="glassri-deal__hot" aria-hidden="true">Hot</span> : null}
      </div>
      {deal.title ? <p className="glassri-deal__title">{deal.title}</p> : null}
      <div className="glassri-deal__value">{moneyFull(deal.value)}</div>
      {deal.probability !== undefined ? (
        <div className="glassri-deal__prob" aria-label={`${deal.probability} percent probability`}>
          <span className="glassri-deal__prob-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.min(100, Math.max(0, deal.probability)) / 100})` }} />
          </span>
          <span>{deal.probability}%</span>
        </div>
      ) : null}
      <div className="glassri-deal__foot">
        {deal.owner ? (
          <span className="glassri-deal__owner">
            <GlassAvatar name={deal.owner} size="sm" /> {deal.owner}
          </span>
        ) : <span />}
        {deal.closeDate ? <span className="glassri-deal__close">Closes {deal.closeDate}</span> : null}
      </div>
    </article>
  );
}

export interface GlassPipelineStage {
  id: string;
  label: string;
  tone?: GlassTone;
}

export interface GlassPipelineBoardProps {
  stages: GlassPipelineStage[];
  deals: GlassDeal[];
  onMove?: (dealId: string, stageId: string) => void;
  label?: string;
  className?: string;
}

export function GlassPipelineBoard({ stages, deals, onMove, label = "Sales pipeline", className }: GlassPipelineBoardProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const move = (deal: GlassDeal, stageId: string) => {
    if (deal.stage === stageId) return;
    onMove?.(deal.id, stageId);
    const stage = stages.find((item) => item.id === stageId);
    setAnnouncement(`${deal.company} moved to ${stage?.label ?? stageId}.`);
  };

  return (
    <div className={cx("glassri-pipeline", className)} role="region" aria-label={label}>
      <span className="glassri-visually-hidden" role="status" aria-live="polite">{announcement}</span>
      {stages.map((stage, stageIndex) => {
        const stageDeals = deals.filter((deal) => deal.stage === stage.id);
        const total = stageDeals.reduce((sum, deal) => sum + deal.value, 0);
        return (
          <section
            key={stage.id}
            className={cx("glassri-pipeline__col", overStage === stage.id && "glassri-pipeline__col--over")}
            aria-label={`${stage.label}, ${stageDeals.length} deals, ${moneyFull(total)}`}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setOverStage(stage.id);
            }}
            onDragLeave={() => setOverStage((current) => (current === stage.id ? null : current))}
            onDrop={(event) => {
              event.preventDefault();
              const id = event.dataTransfer.getData("text/plain") || dragId;
              const deal = deals.find((item) => item.id === id);
              if (deal) move(deal, stage.id);
              setDragId(null);
              setOverStage(null);
            }}
          >
            <header className="glassri-pipeline__head">
              <span className="glassri-pipeline__dot" style={{ background: TONE_HEX[stage.tone ?? "champagne"] }} aria-hidden="true" />
              <h3>{stage.label}</h3>
              <span className="glassri-pipeline__count">{stageDeals.length}</span>
              <span className="glassri-pipeline__total">{money(total)}</span>
            </header>
            <div className="glassri-pipeline__cards">
              {stageDeals.map((deal) => (
                <div key={deal.id} className="glassri-pipeline__card-wrap">
                  <GlassDealCard
                    deal={deal}
                    stageLabel={stage.label}
                    draggable
                    dragging={dragId === deal.id}
                    onDragStart={(item) => setDragId(item.id)}
                    onDragEnd={() => { setDragId(null); setOverStage(null); }}
                  />
                  <div className="glassri-pipeline__moves">
                    <button
                      type="button"
                      className="glassri-pipeline__move"
                      disabled={stageIndex === 0}
                      aria-label={`Move ${deal.company} back to ${stages[stageIndex - 1]?.label ?? "previous stage"}`}
                      onClick={() => move(deal, stages[stageIndex - 1].id)}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="glassri-pipeline__move"
                      disabled={stageIndex === stages.length - 1}
                      aria-label={`Move ${deal.company} forward to ${stages[stageIndex + 1]?.label ?? "next stage"}`}
                      onClick={() => move(deal, stages[stageIndex + 1].id)}
                    >
                      Advance →
                    </button>
                  </div>
                </div>
              ))}
              {stageDeals.length === 0 ? <p className="glassri-pipeline__empty">No deals here yet. Drag one in.</p> : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export interface GlassCustomerCardProps {
  name: string;
  company: string;
  stage?: string;
  stageTone?: GlassTone;
  lifetimeValue?: number;
  lastActivity?: string;
  health?: number;
  className?: string;
}

export function GlassCustomerCard({ name, company, stage, stageTone = "sapphire", lifetimeValue, lastActivity, health, className }: GlassCustomerCardProps) {
  const healthLabel = health === undefined ? undefined : health >= 75 ? "Thriving" : health >= 45 ? "Steady" : "Needs care";
  return (
    <article className={cx("glassri-surface", "glassri-surface--soft", "glassri-customer", className)} aria-label={`${name} at ${company}`}>
      <div className="glassri-customer__head">
        <GlassAvatar name={name} />
        <span className="glassri-customer__who">
          <span className="glassri-customer__name">{name}</span>
          <span className="glassri-customer__company">{company}</span>
        </span>
        {stage ? <GlassBadge tone={stageTone}>{stage}</GlassBadge> : null}
      </div>
      <dl className="glassri-customer__stats">
        {lifetimeValue !== undefined ? (
          <span><dt>Lifetime value</dt><dd>{moneyFull(lifetimeValue)}</dd></span>
        ) : null}
        {lastActivity ? (
          <span><dt>Last activity</dt><dd>{lastActivity}</dd></span>
        ) : null}
        {health !== undefined ? (
          <span><dt>Health</dt><dd>{health} · {healthLabel}</dd></span>
        ) : null}
      </dl>
      {health !== undefined ? (
        <span className="glassri-customer__health" role="progressbar" aria-label={`${name} health`} aria-valuenow={health} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ transform: `scaleX(${Math.min(100, Math.max(0, health)) / 100})` }} />
        </span>
      ) : null}
    </article>
  );
}

export interface GlassQuotaRingProps {
  percent: number;
  label?: string;
  detail?: string;
  size?: number;
  className?: string;
}

export function GlassQuotaRing({ percent, label = "Team quota", detail, size = 148, className }: GlassQuotaRingProps) {
  const [shown, setShown] = useState(0);
  const clamped = Math.min(100, Math.max(0, percent));
  useEffect(() => {
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(clamped); return; }
    const frame = window.requestAnimationFrame(() => setShown(clamped));
    return () => window.cancelAnimationFrame(frame);
  }, [clamped]);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  return (
    <figure className={cx("glassri-quota", className)} role="img" aria-label={`${label}: ${clamped} percent of quota${detail ? `, ${detail}` : ""}`}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="glassri-quota__track" />
        <circle
          cx="50" cy="50" r={radius}
          className="glassri-quota__arc"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
        />
      </svg>
      <figcaption className="glassri-quota__center">
        <span className="glassri-quota__percent">{clamped}%</span>
        <span className="glassri-quota__label">{label}</span>
        {detail ? <span className="glassri-quota__detail">{detail}</span> : null}
      </figcaption>
    </figure>
  );
}

export interface GlassChartPoint {
  label: string;
  value: number;
}

export interface GlassRevenueChartProps {
  data: GlassChartPoint[];
  label?: string;
  ranges?: number[];
  defaultRange?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

export function GlassRevenueChart({ data, label = "Revenue", ranges = [6, 12], defaultRange = 12, formatValue = money, className }: GlassRevenueChartProps) {
  const [range, setRange] = useState(defaultRange);
  const [hover, setHover] = useState<number | null>(null);
  const points = data.slice(-range);
  const width = 640;
  const height = 240;
  const pad = { top: 26, right: 18, bottom: 34, left: 18 };
  const max = Math.max(...points.map((point) => point.value), 1) * 1.12;
  const average = points.reduce((sum, point) => sum + point.value, 0) / Math.max(points.length, 1);
  const x = (index: number) => pad.left + (index * (width - pad.left - pad.right)) / Math.max(points.length - 1, 1);
  const y = (value: number) => pad.top + (1 - value / max) * (height - pad.top - pad.bottom);
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${height - pad.bottom} L${x(0).toFixed(1)},${height - pad.bottom} Z`;
  const hoverPoint = hover !== null ? points[hover] : undefined;
  return (
    <figure className={cx("glassri-chart", className)} aria-label={`${label}, last ${range} months, monthly average ${formatValue(average)}`}>
      <div className="glassri-chart__head">
        <span className="glassri-chart__average">Monthly average <strong>{formatValue(average)}</strong></span>
        <span className="glassri-chart__ranges" role="group" aria-label="Revenue range">
          {ranges.map((option) => (
            <button key={option} type="button" aria-pressed={range === option} onClick={() => { setRange(option); setHover(null); }}>
              {option}M
            </button>
          ))}
        </span>
      </div>
      <div className="glassri-chart__plot">
        <svg viewBox={`0 0 ${width} ${height}`} className="glassri-revenue__svg" aria-hidden="true">
          <defs>
            <linearGradient id="glassri-revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(201,168,106,0.42)" />
              <stop offset="100%" stopColor="rgba(201,168,106,0.02)" />
            </linearGradient>
          </defs>
          <path key={`area-${range}`} d={area} className="glassri-revenue__area" fill="url(#glassri-revenue-fill)" />
          <line x1={pad.left} x2={width - pad.right} y1={y(average)} y2={y(average)} className="glassri-revenue__average" />
          <path key={`line-${range}`} d={line} className="glassri-revenue__line" pathLength={100} />
          {points.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle cx={x(index)} cy={y(point.value)} r={hover === index ? 6 : 3.5} className="glassri-revenue__dot" />
              <text x={x(index)} y={height - 10} textAnchor="middle" className="glassri-chart__axis">{point.label}</text>
              <rect
                x={x(index) - (width / points.length) / 2} y={0}
                width={width / points.length} height={height}
                fill="transparent"
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          ))}
        </svg>
        {hoverPoint && hover !== null ? (
          <span
            className="glassri-chart__tooltip"
            style={{ left: `${(x(hover) / width) * 100}%`, top: `${(y(hoverPoint.value) / height) * 100}%` }}
            role="status"
          >
            {hoverPoint.label} · {formatValue(hoverPoint.value)}
          </span>
        ) : null}
      </div>
      <span className="glassri-visually-hidden">
        {points.map((point) => `${point.label} ${formatValue(point.value)}`).join(", ")}
      </span>
    </figure>
  );
}

export interface GlassBarChartProps {
  data: Array<GlassChartPoint & { tone?: GlassTone }>;
  label?: string;
  formatValue?: (value: number) => string;
  className?: string;
}

export function GlassBarChart({ data, label = "Segment revenue", formatValue = money, className }: GlassBarChartProps) {
  const max = Math.max(...data.map((point) => point.value), 1);
  return (
    <figure className={cx("glassri-chart", "glassri-bars", className)} aria-label={label}>
      <div className="glassri-bars__plot" aria-hidden="true">
        {data.map((point, index) => (
          <span key={point.label} className="glassri-bars__col">
            <span className="glassri-bars__value">{formatValue(point.value)}</span>
            <span className="glassri-bars__track">
              <span
                className="glassri-bars__bar"
                style={{
                  transform: `scaleY(${point.value / max})`,
                  background: `linear-gradient(180deg, ${TONE_HEX[point.tone ?? "champagne"]}, rgba(255,255,255,0.12))`,
                  transitionDelay: `${index * 70}ms`,
                  animationDelay: `${index * 70}ms`,
                }}
              />
            </span>
            <span className="glassri-bars__label">{point.label}</span>
          </span>
        ))}
      </div>
      <span className="glassri-visually-hidden">{data.map((point) => `${point.label} ${formatValue(point.value)}`).join(", ")}</span>
    </figure>
  );
}

export interface GlassDonutChartProps {
  data: Array<GlassChartPoint & { tone?: GlassTone }>;
  label?: string;
  centerLabel?: string;
  formatValue?: (value: number) => string;
  className?: string;
}

export function GlassDonutChart({ data, label = "Stage mix", centerLabel, formatValue = money, className }: GlassDonutChartProps) {
  const total = data.reduce((sum, point) => sum + point.value, 0) || 1;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = data.map((point) => {
    const fraction = point.value / total;
    const segment = { ...point, fraction, dash: fraction * circumference, start: offset };
    offset += fraction * circumference;
    return segment;
  });
  return (
    <figure className={cx("glassri-chart", "glassri-donut", className)} aria-label={`${label}: ${data.map((point) => `${point.label} ${Math.round((point.value / total) * 100)} percent`).join(", ")}`}>
      <span className="glassri-donut__ring" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} className="glassri-quota__track" />
          {segments.map((segment) => (
            <circle
              key={segment.label}
              cx="50" cy="50" r={radius}
              className="glassri-donut__arc"
              stroke={TONE_HEX[segment.tone ?? "champagne"]}
              strokeDasharray={`${Math.max(segment.dash - 2.5, 0)} ${circumference}`}
              strokeDashoffset={-segment.start}
            />
          ))}
        </svg>
        <span className="glassri-donut__center">
          <strong>{formatValue(total)}</strong>
          <small>{centerLabel ?? label}</small>
        </span>
      </span>
      <ul className="glassri-donut__legend">
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className="glassri-pipeline__dot" style={{ background: TONE_HEX[segment.tone ?? "champagne"] }} aria-hidden="true" />
            <span>{segment.label}</span>
            <strong>{Math.round(segment.fraction * 100)}%</strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export interface GlassFunnelChartProps {
  data: Array<GlassChartPoint & { tone?: GlassTone }>;
  label?: string;
  formatValue?: (value: number) => string;
  className?: string;
}

export function GlassFunnelChart({ data, label = "Pipeline funnel", formatValue = money, className }: GlassFunnelChartProps) {
  const max = Math.max(...data.map((point) => point.value), 1);
  return (
    <figure className={cx("glassri-chart", "glassri-funnel", className)} aria-label={label}>
      <ol className="glassri-funnel__list">
        {data.map((point, index) => {
          const previous = data[index - 1];
          const conversion = previous && previous.value > 0 ? Math.round((point.value / previous.value) * 100) : null;
          return (
            <li key={point.label} className="glassri-funnel__row">
              <span className="glassri-funnel__meta">
                <span>{point.label}</span>
                <strong>{formatValue(point.value)}</strong>
                {conversion !== null ? <small>{conversion}% of prior stage</small> : <small>Top of funnel</small>}
              </span>
              <span className="glassri-funnel__track" aria-hidden="true">
                <span
                  className="glassri-funnel__bar"
                  style={{
                    transform: `scaleX(${point.value / max})`,
                    background: `linear-gradient(90deg, ${TONE_HEX[point.tone ?? "champagne"]}, rgba(255,255,255,0.14))`,
                    animationDelay: `${index * 90}ms`,
                  }}
                />
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

export interface GlassActivityItem {
  id: string;
  kind: "call" | "email" | "meeting" | "note" | "deal";
  title: string;
  detail?: string;
  time: string;
  actor?: string;
}

export interface GlassActivityFeedProps {
  items: GlassActivityItem[];
  label?: string;
  className?: string;
}

const ACTIVITY_ICON: Record<GlassActivityItem["kind"], string> = {
  call: "☎",
  email: "✉",
  meeting: "◷",
  note: "✎",
  deal: "◆",
};

export function GlassActivityFeed({ items, label = "Recent activity", className }: GlassActivityFeedProps) {
  return (
    <ol className={cx("glassri-activity", className)} aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="glassri-activity__item">
          <span className={`glassri-activity__icon glassri-activity__icon--${item.kind}`} aria-hidden="true">{ACTIVITY_ICON[item.kind]}</span>
          <span className="glassri-activity__text">
            <span className="glassri-activity__head">
              <strong>{item.title}</strong>
              <time>{item.time}</time>
            </span>
            {item.detail ? <small>{item.detail}</small> : null}
            {item.actor ? <small className="glassri-activity__actor">{item.actor}</small> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface GlassTask {
  id: string;
  title: string;
  due?: string;
  priority?: "high" | "medium" | "low";
  assignee?: string;
  done?: boolean;
}

export interface GlassTaskListProps {
  tasks: GlassTask[];
  onToggle?: (taskId: string, done: boolean) => void;
  label?: string;
  className?: string;
}

export function GlassTaskList({ tasks, onToggle, label = "Tasks", className }: GlassTaskListProps) {
  const [localDone, setLocalDone] = useState<Record<string, boolean>>({});
  const isDone = (task: GlassTask) => localDone[task.id] ?? task.done ?? false;
  const doneCount = tasks.filter(isDone).length;
  return (
    <div className={cx("glassri-tasks", className)}>
      <p className="glassri-tasks__summary" role="status">{doneCount} of {tasks.length} done</p>
      <ul className="glassri-tasks__list" aria-label={label}>
        {tasks.map((task) => {
          const done = isDone(task);
          return (
            <li key={task.id} className={cx("glassri-task", done && "glassri-task--done")}>
              <label className="glassri-task__main">
                <span className="glassri-check">
                  <input
                    type="checkbox"
                    checked={done}
                    aria-label={`Mark ${task.title} ${done ? "not done" : "done"}`}
                    onChange={(event) => {
                      setLocalDone((current) => ({ ...current, [task.id]: event.target.checked }));
                      onToggle?.(task.id, event.target.checked);
                    }}
                  />
                  <span className="glassri-check__box" aria-hidden="true"><span>✓</span></span>
                </span>
                <span className="glassri-task__text">
                  <span className="glassri-task__title">{task.title}</span>
                  <small>
                    {task.due ? `Due ${task.due}` : "No due date"}
                    {task.assignee ? ` · ${task.assignee}` : ""}
                  </small>
                </span>
              </label>
              {task.priority ? (
                <span className={`glassri-task__priority glassri-task__priority--${task.priority}`}>{task.priority}</span>
              ) : null}
              {task.assignee ? <GlassAvatar name={task.assignee} size="sm" /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface GlassCalendarProps {
  value?: Date | null;
  onChange?: (date: Date) => void;
  events?: Record<string, number>;
  initialMonth?: Date;
  label?: string;
  className?: string;
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function GlassCalendar({ value, onChange, events = {}, initialMonth, label = "Calendar", className }: GlassCalendarProps) {
  const [view, setView] = useState(() => {
    const base = initialMonth ?? value ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const cells: Array<Date | null> = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1)),
  ];
  const monthName = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const moveDay = (from: Date, delta: number) => {
    const next = new Date(from.getFullYear(), from.getMonth(), from.getDate() + delta);
    setView(new Date(next.getFullYear(), next.getMonth(), 1));
    onChange?.(next);
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(`[data-glassri-day="${dateKey(next)}"]`)?.focus();
    });
  };
  return (
    <div className={cx("glassri-surface", "glassri-surface--soft", "glassri-calendar", className)} role="group" aria-label={label}>
      <div className="glassri-calendar__head">
        <span>{monthName}</span>
        <span className="glassri-calendar__nav">
          <GlassIconButton label="Previous month" onClick={() => setView(new Date(year, month - 1, 1))}>‹</GlassIconButton>
          <GlassIconButton label="Next month" onClick={() => setView(new Date(year, month + 1, 1))}>›</GlassIconButton>
        </span>
      </div>
      <div className="glassri-calendar__weekdays" aria-hidden="true">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="glassri-calendar__grid" role="grid" aria-label={monthName}>
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} aria-hidden="true" />;
          const key = dateKey(date);
          const count = events[key] ?? 0;
          const selected = value ? dateKey(value) === key : false;
          const isToday = dateKey(today) === key;
          return (
            <button
              key={key}
              type="button"
              data-glassri-day={key}
              className={cx("glassri-calendar__day", selected && "glassri-calendar__day--selected", isToday && "glassri-calendar__day--today")}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${count ? `, ${count} events` : ""}`}
              onClick={() => onChange?.(date)}
              onKeyDown={(event) => {
                const deltas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
                if (event.key in deltas) {
                  event.preventDefault();
                  moveDay(date, deltas[event.key]);
                }
              }}
            >
              <span>{date.getDate()}</span>
              {count > 0 ? (
                <span className="glassri-calendar__dots" aria-hidden="true">
                  {Array.from({ length: Math.min(count, 3) }, (_, dot) => <span key={dot} />)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {value ? (
        <p className="glassri-calendar__value" role="status">
          Selected: {value.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      ) : null}
    </div>
  );
}

export interface GlassAgendaItem {
  id: string;
  time: string;
  title: string;
  detail?: string;
  kind?: "meeting" | "call" | "task" | "focus";
  duration?: string;
}

export interface GlassAgendaListProps {
  items: GlassAgendaItem[];
  label?: string;
  className?: string;
}

export function GlassAgendaList({ items, label = "Day agenda", className }: GlassAgendaListProps) {
  return (
    <ol className={cx("glassri-agenda", className)} aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="glassri-agenda__item">
          <span className="glassri-agenda__time">
            {item.time}
            {item.duration ? <small>{item.duration}</small> : null}
          </span>
          <span className={`glassri-agenda__rail glassri-agenda__rail--${item.kind ?? "meeting"}`} aria-hidden="true" />
          <span className="glassri-agenda__text">
            <strong>{item.title}</strong>
            {item.detail ? <small>{item.detail}</small> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface GlassInvoiceCardProps {
  number: string;
  client: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  dueDate?: string;
  issuedDate?: string;
  className?: string;
}

export function GlassInvoiceCard({ number, client, amount, status, dueDate, issuedDate, className }: GlassInvoiceCardProps) {
  const tones: Record<GlassInvoiceCardProps["status"], GlassTone> = { paid: "emerald", pending: "champagne", overdue: "rose" };
  return (
    <article className={cx("glassri-surface", "glassri-surface--soft", "glassri-invoice", `glassri-invoice--${status}`, className)} aria-label={`Invoice ${number} for ${client}, ${moneyFull(amount)}, ${status}`}>
      <div className="glassri-invoice__head">
        <span className="glassri-invoice__number">{number}</span>
        <GlassBadge tone={tones[status]}>{status}</GlassBadge>
      </div>
      <div className="glassri-invoice__client">{client}</div>
      <div className="glassri-invoice__amount">{moneyFull(amount)}</div>
      <div className="glassri-invoice__meta">
        {issuedDate ? <span>Issued {issuedDate}</span> : null}
        {dueDate ? <span>{status === "paid" ? "Paid" : "Due"} {dueDate}</span> : null}
      </div>
    </article>
  );
}

export interface GlassFilterBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  stages?: string[];
  stage?: string;
  onStageChange?: (stage: string) => void;
  owners?: string[];
  owner?: string;
  onOwnerChange?: (owner: string) => void;
  sort?: string;
  sortOptions?: Array<{ value: string; label: string }>;
  onSortChange?: (sort: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
}

export function GlassFilterBar({
  query, onQueryChange, stages = [], stage = "All", onStageChange,
  owners = [], owner = "All owners", onOwnerChange,
  sort, sortOptions = [], onSortChange, onClear,
  placeholder = "Search deals or customers", className,
}: GlassFilterBarProps) {
  return (
    <div className={cx("glassri-surface", "glassri-surface--soft", "glassri-filterbar", className)} role="search" aria-label="Filter records">
      <span className="glassri-filterbar__search">
        <GlassSearch label="Search records" placeholder={placeholder} value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </span>
      {stages.length > 0 ? (
        <span className="glassri-filterbar__chips" role="group" aria-label="Stage filter">
          {["All", ...stages].map((option) => (
            <button
              key={option}
              type="button"
              className={cx("glassri-filterbar__chip", stage === option && "glassri-filterbar__chip--active")}
              aria-pressed={stage === option}
              onClick={() => onStageChange?.(option)}
            >
              {option}
            </button>
          ))}
        </span>
      ) : null}
      {owners.length > 0 ? (
        <label className="glassri-filterbar__select">
          <span className="glassri-visually-hidden">Owner</span>
          <select value={owner} onChange={(event) => onOwnerChange?.(event.target.value)} aria-label="Filter by owner">
            {["All owners", ...owners].map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      ) : null}
      {sortOptions.length > 0 ? (
        <label className="glassri-filterbar__select">
          <span className="glassri-visually-hidden">Sort</span>
          <select value={sort ?? sortOptions[0].value} onChange={(event) => onSortChange?.(event.target.value)} aria-label="Sort records">
            {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      ) : null}
      {onClear ? (
        <GlassButton variant="ghost" size="sm" onClick={onClear}>Clear</GlassButton>
      ) : null}
    </div>
  );
}

export interface GlassQuickAction {
  id: string;
  label: string;
  icon?: string;
  primary?: boolean;
  onClick?: () => void;
}

export interface GlassQuickActionsProps {
  actions: GlassQuickAction[];
  label?: string;
  className?: string;
}

export function GlassQuickActions({ actions, label = "Quick actions", className }: GlassQuickActionsProps) {
  return (
    <div className={cx("glassri-quickactions", className)} role="toolbar" aria-label={label}>
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className={cx("glassri-quickactions__btn", action.primary && "glassri-quickactions__btn--primary")}
          onClick={action.onClick}
        >
          {action.icon ? <span aria-hidden="true">{action.icon}</span> : null}
          {action.label}
        </button>
      ))}
    </div>
  );
}

export interface GlassAppearance {
  look: string;
  palette: string;
  frost: number;
  roundness: number;
  material?: "regular" | "clear";
  solid?: boolean;
}

export interface GlassAppearanceSwitcherProps {
  looks?: string[];
  palettes?: Array<{ id: string; label: string; colors: string[] }>;
  value?: GlassAppearance;
  onChange?: (appearance: GlassAppearance) => void;
  className?: string;
}

export function GlassAppearanceSwitcher({
  looks = ["Matte", "Frosted", "Clear", "Smoked", "Clear Crystal", "Frost Veil", "Prism Warp", "Deep Dome"],
  palettes = [
    { id: "champagne", label: "Champagne", colors: ["#e6c98c", "#c9a86a", "#8c6c3a"] },
    { id: "emerald", label: "Emerald", colors: ["#7ce8c8", "#2fbf9b", "#177a62"] },
    { id: "sapphire", label: "Sapphire", colors: ["#a9c8ff", "#6ea8ff", "#3e66be"] },
    { id: "amethyst", label: "Amethyst", colors: ["#d3b8ff", "#b18cff", "#704ebe"] },
  ],
  value,
  onChange,
  className,
}: GlassAppearanceSwitcherProps) {
  const [local, setLocal] = useState<GlassAppearance>({ look: looks[0], palette: palettes[0].id, frost: 62, roundness: 22 });
  const appearance = value ?? local;
  const update = (patch: Partial<GlassAppearance>) => {
    const next = { ...appearance, ...patch };
    if (!value) setLocal(next);
    onChange?.(next);
  };
  const palette = palettes.find((item) => item.id === appearance.palette) ?? palettes[0];
  return (
    <div className={cx("glassri-appearance", className)} aria-label="Appearance">
      <div className="glassri-appearance__group">
        <span className="glassri-field__label" id="glassri-look-label">Glass look</span>
        <span className="glassri-appearance__looks" role="radiogroup" aria-labelledby="glassri-look-label">
          {looks.map((look) => (
            <button
              key={look}
              type="button"
              role="radio"
              aria-checked={appearance.look === look}
              className={cx("glassri-appearance__look", appearance.look === look && "glassri-appearance__look--active")}
              onClick={() => update({ look })}
            >
              <span className={`glassri-appearance__swatch glassri-appearance__swatch--${look.toLowerCase().replace(/\s+/g, "-")}`} aria-hidden="true" />
              {look}
            </button>
          ))}
        </span>
      </div>
      <div className="glassri-appearance__group">
        <span className="glassri-field__label" id="glassri-palette-label">Palette</span>
        <span className="glassri-appearance__palettes" role="radiogroup" aria-labelledby="glassri-palette-label">
          {palettes.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={appearance.palette === item.id}
              aria-label={`${item.label} palette`}
              title={item.label}
              className={cx("glassri-appearance__palette", appearance.palette === item.id && "glassri-appearance__palette--active")}
              style={{ background: `linear-gradient(140deg, ${item.colors.join(", ")})` }}
              onClick={() => update({ palette: item.id })}
            />
          ))}
        </span>
      </div>
      <div className="glassri-appearance__group">
        <span className="glassri-field__label" id="glassri-material-label">Material</span>
        <span className="glassri-appearance__looks" role="radiogroup" aria-labelledby="glassri-material-label">
          {(["regular", "clear"] as const).map((material) => (
            <button
              key={material}
              type="button"
              role="radio"
              aria-checked={(appearance.material ?? "regular") === material}
              className={cx("glassri-appearance__look", (appearance.material ?? "regular") === material && "glassri-appearance__look--active")}
              onClick={() => update({ material })}
            >
              {material === "regular" ? "Regular" : "Clear"}
            </button>
          ))}
        </span>
      </div>
      <GlassSwitch
        title="Solid surfaces"
        description="Opaque tier for maximum legibility. Refraction and blur switch off."
        checked={appearance.solid ?? false}
        onChange={(solid) => update({ solid })}
      />
      <GlassSlider
        label="Frost"
        min={0}
        max={100}
        step={5}
        value={appearance.frost}
        formatValue={(next) => `${next}%`}
        onChange={(event) => update({ frost: Number(event.target.value) })}
      />
      <GlassSlider
        label="Roundness"
        min={4}
        max={36}
        step={2}
        value={appearance.roundness}
        formatValue={(next) => `${next}px`}
        onChange={(event) => update({ roundness: Number(event.target.value) })}
      />
      <div
        className="glassri-appearance__preview"
        style={{
          borderRadius: appearance.roundness,
          ...(appearance.solid ? { background: "rgba(24, 28, 38, 0.96)", backdropFilter: "none" } : {}),
          background: `linear-gradient(150deg, ${palette.colors[0]}${Math.round(appearance.frost * 0.9).toString(16).padStart(2, "0")}, rgba(255,255,255,${0.05 + appearance.frost / 400}))`,
          backdropFilter: `blur(${4 + appearance.frost / 4}px) saturate(145%)`,
        }}
        role="status"
        aria-label={`Preview: ${appearance.look} glass, ${palette.label} palette, frost ${appearance.frost} percent, roundness ${appearance.roundness} pixels`}
      >
        <span className="glassri-appearance__preview-dot" style={{ background: palette.colors[1] }} aria-hidden="true" />
        <span>
          <strong>{appearance.look} · {palette.label}</strong>
          <small>{appearance.solid ? "Solid" : appearance.material === "clear" ? "Clear material" : "Regular material"} · Frost {appearance.frost}% · Corners {appearance.roundness}px</small>
        </span>
      </div>
    </div>
  );
}
