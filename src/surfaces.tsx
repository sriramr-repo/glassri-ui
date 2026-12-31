import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/* Glassri UI 0.4.0 Wave C surfaces.
   Original implementation. Matte Liquid Glass, champagne accents, reading first.
   Motion uses transform and opacity where possible and honors reduced motion in CSS. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/* Pick 10: scroll edge fade and navbar shrink */

export interface GlassScrollEdgeProps {
  children: ReactNode;
  /** Accessible name. When set, the scroller becomes a focusable region. */
  label?: string;
  /** Height of the progressive fade at each edge, in pixels. */
  fadeSize?: number;
  height?: number | string;
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

export function GlassScrollEdge({
  children,
  label,
  fadeSize = 56,
  height,
  maxHeight,
  className,
  style,
}: GlassScrollEdgeProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: 0, bottom: 0 });

  const measure = useCallback(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const remaining = node.scrollHeight - node.clientHeight - node.scrollTop;
    setEdges((prev) => {
      const top = clamp(node.scrollTop / fadeSize, 0, 1);
      const bottom = clamp(remaining / fadeSize, 0, 1);
      return Math.abs(prev.top - top) < 0.01 && Math.abs(prev.bottom - bottom) < 0.01
        ? prev
        : { top, bottom };
    });
  }, [fadeSize]);

  useEffect(() => {
    measure();
    const node = scrollerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [measure, children]);

  return (
    <div
      className={cx("glassri-scroll-edge", className)}
      style={
        {
          height,
          maxHeight,
          "--glassri-edge-size": `${fadeSize}px`,
          "--glassri-edge-top": `${Math.round(edges.top * fadeSize)}px`,
          "--glassri-edge-bottom": `${Math.round(edges.bottom * fadeSize)}px`,
          "--glassri-edge-top-strength": edges.top,
          "--glassri-edge-bottom-strength": edges.bottom,
          ...style,
        } as CSSProperties
      }
    >
      <div
        ref={scrollerRef}
        className="glassri-scroll-edge__scroller"
        onScroll={measure}
        role={label ? "region" : undefined}
        aria-label={label}
        tabIndex={label ? 0 : undefined}
      >
        {children}
      </div>
      <span className="glassri-scroll-edge__blur glassri-scroll-edge__blur--top" aria-hidden="true" />
      <span className="glassri-scroll-edge__blur glassri-scroll-edge__blur--bottom" aria-hidden="true" />
    </div>
  );
}

export interface UseScrollShrinkOptions {
  /** Scroll distance in pixels before shrinking can engage. */
  threshold?: number;
  /** Travel in pixels, against the current state, required to flip it. */
  hysteresis?: number;
  /** Scrollable element to watch. Defaults to the window. */
  target?: RefObject<HTMLElement | null> | null;
  disabled?: boolean;
}

export interface UseScrollShrinkResult {
  minimized: boolean;
  direction: "up" | "down" | "none";
  scrollY: number;
  /** Attach to the bar so focus inside it forces the expanded state. */
  ref: RefObject<HTMLElement | null>;
}

export function useScrollShrink(options: UseScrollShrinkOptions = {}): UseScrollShrinkResult {
  const { threshold = 72, hysteresis = 24, target, disabled = false } = options;
  const barRef = useRef<HTMLElement | null>(null);
  const [shrunk, setShrunk] = useState(false);
  const [direction, setDirection] = useState<"up" | "down" | "none">("none");
  const [scrollY, setScrollY] = useState(0);
  const [focusWithin, setFocusWithin] = useState(false);
  const stateRef = useRef({ lastY: 0, travel: 0, shrunk: false });

  useEffect(() => {
    if (disabled) {
      setShrunk(false);
      stateRef.current.shrunk = false;
      return;
    }
    const node: HTMLElement | Window = target?.current ?? window;
    const readY = () => (node === window ? window.scrollY : (node as HTMLElement).scrollTop);
    stateRef.current.lastY = readY();
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, readY());
      const state = stateRef.current;
      const delta = y - state.lastY;
      state.lastY = y;
      setScrollY(y);
      if (delta !== 0) setDirection(delta > 0 ? "down" : "up");
      /* Accumulate travel in one direction only, so jitter near a
         boundary never flips the bar back and forth. */
      if ((delta > 0 && state.travel < 0) || (delta < 0 && state.travel > 0)) state.travel = 0;
      state.travel += delta;
      if (!state.shrunk && y > threshold && state.travel > hysteresis) {
        state.shrunk = true;
        state.travel = 0;
        setShrunk(true);
      } else if (state.shrunk && (y <= threshold / 2 || state.travel < -hysteresis)) {
        state.shrunk = false;
        state.travel = 0;
        setShrunk(false);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      node.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold, hysteresis, target, disabled]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const onFocusIn = () => setFocusWithin(true);
    const onFocusOut = (event: FocusEvent) => {
      if (!bar.contains(event.relatedTarget as Node | null)) setFocusWithin(false);
    };
    bar.addEventListener("focusin", onFocusIn);
    bar.addEventListener("focusout", onFocusOut);
    return () => {
      bar.removeEventListener("focusin", onFocusIn);
      bar.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return { minimized: shrunk && !focusWithin, direction, scrollY, ref: barRef };
}

export interface GlassShrinkNavLink {
  label: string;
  href: string;
  current?: boolean;
}

export interface GlassShrinkNavbarProps {
  brand: string;
  mark?: string;
  links: GlassShrinkNavLink[];
  actions?: ReactNode;
  label?: string;
  /** Stick to the top of the viewport or scroll container. */
  sticky?: boolean;
  threshold?: number;
  hysteresis?: number;
  /** Watch this scroller instead of the window. */
  scrollTarget?: RefObject<HTMLElement | null> | null;
  className?: string;
}

export function GlassShrinkNavbar({
  brand,
  mark,
  links,
  actions,
  label = "Primary",
  sticky = true,
  threshold,
  hysteresis,
  scrollTarget,
  className,
}: GlassShrinkNavbarProps) {
  const { minimized, ref } = useScrollShrink({ threshold, hysteresis, target: scrollTarget });
  return (
    <nav
      ref={ref as RefObject<HTMLElement>}
      className={cx(
        "glassri-navbar",
        "glassri-navbar--shrinkable",
        sticky && "glassri-navbar--sticky",
        minimized && "glassri-navbar--shrunk",
        className,
      )}
      aria-label={label}
      data-minimized={minimized || undefined}
    >
      <span className="glassri-navbar__brand">
        <span className="glassri-navbar__mark" aria-hidden="true">
          {mark ?? brand[0]?.toUpperCase()}
        </span>
        <span className="glassri-navbar__brand-text">{brand}</span>
      </span>
      <span className="glassri-navbar__links">
        {links.map((link) => (
          <a
            key={link.href + link.label}
            className="glassri-navbar__link"
            href={link.href}
            aria-current={link.current ? "page" : undefined}
          >
            {link.label}
          </a>
        ))}
      </span>
      {actions ? <span className="glassri-navbar__actions">{actions}</span> : null}
    </nav>
  );
}

/* Pick 11: liquid tab bar */

export interface GlassTabBarItem {
  value: string;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
}

export interface GlassTabBarProps {
  items: GlassTabBarItem[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  /** Pin to the bottom of the viewport, clear of the safe area. */
  fixed?: boolean;
  className?: string;
}

export function GlassTabBar({ items, value, onChange, label = "Primary tabs", fixed, className }: GlassTabBarProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = useState({ x: 0, width: 0 });
  const [pressed, setPressed] = useState<{ index: number; origin: number } | null>(null);
  const activeIndex = Math.max(0, items.findIndex((item) => item.value === value));
  const prevIndexRef = useRef(activeIndex);
  const settleTimer = useRef(0);

  const measure = useCallback((index: number) => {
    const button = buttonRefs.current[index];
    if (!button) return null;
    return { x: button.offsetLeft, width: button.offsetWidth };
  }, []);

  useLayoutEffect(() => {
    const target = measure(activeIndex);
    if (!target) return;
    const previous = prevIndexRef.current;
    window.clearTimeout(settleTimer.current);
    if (previous !== activeIndex) {
      const from = measure(previous);
      if (from) {
        /* Stretch across the whole journey first, then snap home.
           Equal flex slots keep offsets stable while labels expand. */
        const left = Math.min(from.x, target.x);
        const right = Math.max(from.x + from.width, target.x + target.width);
        setPill({ x: left, width: right - left });
        settleTimer.current = window.setTimeout(() => {
          const settled = measure(activeIndex);
          if (settled) setPill(settled);
        }, 190);
      } else {
        setPill(target);
      }
    } else {
      setPill(target);
    }
    prevIndexRef.current = activeIndex;
    const onResize = () => {
      const next = measure(activeIndex);
      if (next) setPill(next);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(settleTimer.current);
    };
  }, [activeIndex, items, measure]);

  const select = (index: number, focus = false) => {
    const item = items[clamp(index, 0, items.length - 1)];
    if (!item) return;
    onChange(item.value);
    if (focus) buttonRefs.current[items.indexOf(item)]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select((activeIndex + 1) % items.length, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      select((activeIndex - 1 + items.length) % items.length, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      select(items.length - 1, true);
    }
  };

  const onPointerDown = (index: number) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = rect.width ? clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100) : 50;
    setPressed({ index, origin });
  };
  const clearPress = () => setPressed(null);

  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      className={cx("glassri-squircle", "glassri-tabbar", fixed && "glassri-tabbar--fixed", className)}
      onKeyDown={onKeyDown}
    >
      <span
        className="glassri-tabbar__pill"
        aria-hidden="true"
        style={{ transform: `translateX(${pill.x}px)`, width: pill.width }}
      />
      {items.map((item, index) => {
        const active = index === activeIndex;
        const isPressed = pressed?.index === index;
        return (
          <button
            key={item.value}
            ref={(node) => {
              buttonRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={item.badge !== undefined ? `${item.label}, ${item.badge} updates` : item.label}
            tabIndex={active ? 0 : -1}
            className={cx("glassri-tabbar__item", active && "glassri-tabbar__item--active", isPressed && "glassri-tabbar__item--pressed")}
            style={
              isPressed
                ? ({ "--glassri-press-origin": `${pressed.origin}%` } as CSSProperties)
                : undefined
            }
            onClick={() => select(index)}
            onPointerDown={onPointerDown(index)}
            onPointerUp={clearPress}
            onPointerLeave={clearPress}
            onPointerCancel={clearPress}
          >
            <span className="glassri-tabbar__content">
              <span className="glassri-tabbar__icon" aria-hidden="true">
                {item.icon ?? "✦"}
                {item.badge !== undefined ? (
                  <span className="glassri-tabbar__badge" aria-hidden="true">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className="glassri-tabbar__label" aria-hidden="true">
                {item.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* Pick 12: adaptive sidebar and gemstone themes */

export interface GlassGemTheme {
  name: string;
  className: string;
  swatch: string;
}

/** Apply className to any ancestor. Accent tokens recolor live underneath it. */
export const GLASSRI_GEM_THEMES: GlassGemTheme[] = [
  { name: "Emerald", className: "glassri-gem-emerald", swatch: "linear-gradient(140deg, #7ce8c8, #2fbf9b 55%, #177a62)" },
  { name: "Sapphire", className: "glassri-gem-sapphire", swatch: "linear-gradient(140deg, #a9c8ff, #6ea8ff 55%, #3e66be)" },
  { name: "Amethyst", className: "glassri-gem-amethyst", swatch: "linear-gradient(140deg, #d3b8ff, #b18cff 55%, #704ebe)" },
  { name: "Ruby", className: "glassri-gem-ruby", swatch: "linear-gradient(140deg, #ff9db4, #e5486c 55%, #a11c3f)" },
  { name: "Topaz", className: "glassri-gem-topaz", swatch: "linear-gradient(140deg, #f4c96b, #d99a2b 55%, #96650f)" },
];

export interface GlassAdaptiveSidebarItem {
  value: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export interface GlassAdaptiveSidebarProps {
  items: GlassAdaptiveSidebarItem[];
  value: string;
  onChange: (value: string) => void;
  heading?: string;
  brand?: ReactNode;
  footer?: ReactNode;
  label?: string;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
}

export function GlassAdaptiveSidebar({
  items,
  value,
  onChange,
  heading,
  brand,
  footer,
  label,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
}: GlassAdaptiveSidebarProps) {
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const isCollapsed = collapsed ?? innerCollapsed;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listId = useId();

  const toggle = () => {
    const next = !isCollapsed;
    if (collapsed === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = buttonRefs.current.findIndex((node) => node === document.activeElement);
    if (current < 0) return;
    let next: number | null = null;
    if (event.key === "ArrowDown") next = (current + 1) % items.length;
    if (event.key === "ArrowUp") next = (current - 1 + items.length) % items.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    if (next !== null) {
      event.preventDefault();
      buttonRefs.current[next]?.focus();
    }
  };

  return (
    <nav
      className={cx(
        "glassri-surface",
        "glassri-squircle",
        "glassri-adaptive-sidebar",
        isCollapsed && "glassri-adaptive-sidebar--collapsed",
        className,
      )}
      aria-label={label ?? heading ?? "Sidebar"}
      data-collapsed={isCollapsed || undefined}
    >
      <div className="glassri-adaptive-sidebar__head">
        {brand ? <span className="glassri-adaptive-sidebar__brand">{brand}</span> : null}
        <button
          type="button"
          className="glassri-adaptive-sidebar__toggle"
          aria-expanded={!isCollapsed}
          aria-controls={listId}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggle}
        >
          <span aria-hidden="true">{isCollapsed ? "›" : "‹"}</span>
        </button>
      </div>
      {heading ? (
        <span className="glassri-adaptive-sidebar__heading" aria-hidden={isCollapsed || undefined}>
          {heading}
        </span>
      ) : null}
      <div className="glassri-adaptive-sidebar__list" id={listId} onKeyDown={onKeyDown}>
        {items.map((item, index) => {
          const current = item.value === value;
          const name = item.count !== undefined ? `${item.label}, ${item.count} updates` : item.label;
          return (
            <button
              key={item.value}
              ref={(node) => {
                buttonRefs.current[index] = node;
              }}
              type="button"
              className="glassri-adaptive-sidebar__item"
              aria-current={current ? "page" : undefined}
              aria-label={name}
              title={isCollapsed ? name : undefined}
              onClick={() => onChange(item.value)}
            >
              <span className="glassri-adaptive-sidebar__icon" aria-hidden="true">
                {item.icon ?? "✦"}
              </span>
              <span className="glassri-adaptive-sidebar__label" aria-hidden="true">
                {item.label}
              </span>
              {item.count !== undefined ? (
                <span className="glassri-adaptive-sidebar__count" aria-hidden="true">
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {footer ? <div className="glassri-adaptive-sidebar__footer">{footer}</div> : null}
    </nav>
  );
}

/* Pick 13: sheet with detents */

export interface GlassSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Snap heights as viewport percentages, ascending. */
  detents?: number[];
  /** Starting detent, matched to the nearest entry in detents. */
  initialDetent?: number;
  onDetentChange?: (detent: number) => void;
  footer?: ReactNode;
  closeLabel?: string;
  className?: string;
}

export function GlassSheet({
  open,
  onClose,
  title,
  children,
  detents = [40, 70, 100],
  initialDetent = 70,
  onDetentChange,
  footer,
  closeLabel = "Close sheet",
  className,
}: GlassSheetProps) {
  const sorted = [...detents].sort((a, b) => a - b);
  const nearest = useCallback(
    (percent: number) =>
      sorted.reduce((best, detent) => (Math.abs(detent - percent) < Math.abs(best - percent) ? detent : best), sorted[0] ?? 70),
    // sorted is rebuilt each render from a small prop array
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [detents.join(",")],
  );
  const [detent, setDetent] = useState(() => nearest(initialDetent));
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);
  const dragRef = useRef<{ startY: number; samples: Array<{ y: number; t: number }> } | null>(null);
  const closeTimer = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();
  const wasOpenRef = useRef(false);

  const dismiss = useCallback(() => {
    setClosing(true);
    setDragging(false);
    setDragOffset(0);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setClosing(false);
      onCloseRef.current();
      const restore = restoreFocusRef.current;
      if (restore instanceof HTMLElement) restore.focus();
    }, 280);
  }, []);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      restoreFocusRef.current = document.activeElement;
      setDetent(nearest(initialDetent));
      setClosing(false);
      setDragOffset(0);
      window.requestAnimationFrame(() => closeRef.current?.focus());
    }
    wasOpenRef.current = open;
  }, [open, initialDetent, nearest]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(closeTimer.current);
    };
  }, [open, dismiss]);

  if (!open && !closing) return null;

  const settle = (next: number) => {
    setDetent(next);
    onDetentChange?.(next);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea, [role='switch']")) return;
    const inBody = (event.target as HTMLElement).closest(".glassri-sheet__body");
    if (inBody && detent >= 100) return;
    dragRef.current = { startY: event.clientY, samples: [{ y: event.clientY, t: performance.now() }] };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const raw = event.clientY - drag.startY;
    /* Rubber band past the top detent, free travel downward. */
    setDragOffset(raw < 0 ? raw * 0.35 : raw);
    drag.samples.push({ y: event.clientY, t: performance.now() });
    if (drag.samples.length > 6) drag.samples.shift();
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (!drag) return;
    const samples = drag.samples;
    const first = samples[0];
    const last = samples[samples.length - 1];
    const velocity = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
    const offset = event.clientY - drag.startY;
    const viewport = window.innerHeight || 1;
    const projected = detent - ((offset + velocity * 150) / viewport) * 100;
    setDragOffset(0);
    const lowest = sorted[0] ?? 40;
    if ((velocity > 0.55 && offset > 32) || projected < lowest - 16) {
      dismiss();
      return;
    }
    settle(nearest(clamp(projected, lowest, sorted[sorted.length - 1] ?? 100)));
  };

  const onSheetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    const focusable = Array.from(
      sheet.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
    ).filter((node) => node.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const fullHeight = detent >= 100;
  const backdropOpacity = closing ? 0 : clamp(1 - Math.max(0, dragOffset) / 420, 0.25, 1);

  return (
    <div className="glassri glassri-sheet-backdrop" style={{ opacity: backdropOpacity }}>
      <button type="button" className="glassri-sheet-backdrop__hit" aria-label={closeLabel} tabIndex={-1} onClick={dismiss} />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          "glassri-surface",
          "glassri-surface--strong",
          "glassri-sheet",
          fullHeight && "glassri-sheet--full",
          dragging && "glassri-sheet--dragging",
          closing && "glassri-sheet--closing",
          className,
        )}
        style={{
          height: `${detent}dvh`,
          transform: closing ? "translateY(105%)" : `translateY(${dragOffset}px)`,
        }}
        onKeyDown={onSheetKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="glassri-sheet__grab">
          <span className="glassri-sheet__handle" aria-hidden="true" />
          <div className="glassri-sheet__head">
            <h2 className="glassri-sheet__title" id={titleId}>
              {title}
            </h2>
            <span className="glassri-sheet__detents" role="group" aria-label="Sheet height">
              {sorted.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={cx("glassri-sheet__detent", entry === detent && "glassri-sheet__detent--active")}
                  aria-pressed={entry === detent}
                  aria-label={`Sheet height ${entry} percent`}
                  onClick={() => settle(entry)}
                />
              ))}
            </span>
            <button ref={closeRef} type="button" className="glassri-icon-btn" aria-label={closeLabel} title={closeLabel} onClick={dismiss}>
              ✕
            </button>
          </div>
        </div>
        <div
          className="glassri-sheet__body"
          style={{ overflowY: fullHeight && !dragging ? "auto" : "hidden" }}
          data-scrollable={fullHeight || undefined}
        >
          {children}
        </div>
        {footer ? <div className="glassri-sheet__footer">{footer}</div> : null}
      </div>
    </div>
  );
}

/* Pick 14: search morph */

export interface GlassSearchMorphProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  label?: string;
  cancelLabel?: string;
  defaultOpen?: boolean;
  className?: string;
}

export function GlassSearchMorph({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  placeholder = "Search",
  label = "Search",
  cancelLabel = "Cancel",
  defaultOpen = false,
  className,
}: GlassSearchMorphProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [openState, setOpenState] = useState(defaultOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputId = useId();
  const current = value ?? innerValue;
  /* Text holds the field open through blur and scroll. Only an
     explicit cancel or Escape clears and folds it. */
  const open = openState || current.length > 0;

  const setValue = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    if (openState) inputRef.current?.focus();
  }, [openState]);

  const cancel = () => {
    setValue("");
    setOpenState(false);
    buttonRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(current);
  };

  return (
    <div
      className={cx("glassri-search-morph", open && "glassri-search-morph--open", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && current.length === 0) {
          setOpenState(false);
        }
      }}
    >
      <form
        className="glassri-search-morph__field"
        role="search"
        aria-label={label}
        onSubmit={handleSubmit}
      >
        <button
          ref={buttonRef}
          type={open ? "submit" : "button"}
          className="glassri-search-morph__button"
          aria-label={open ? `Submit ${label.toLowerCase()}` : `Open ${label.toLowerCase()}`}
          aria-expanded={open}
          aria-controls={inputId}
          onClick={() => {
            if (!open) setOpenState(true);
          }}
        >
          <span aria-hidden="true">⌕</span>
        </button>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className="glassri-search-morph__input"
          value={current}
          placeholder={placeholder}
          aria-label={label}
          tabIndex={open ? 0 : -1}
          aria-hidden={!open || undefined}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          }}
        />
      </form>
      <button
        type="button"
        className="glassri-search-morph__cancel"
        tabIndex={open ? 0 : -1}
        aria-hidden={!open || undefined}
        onClick={cancel}
      >
        {cancelLabel}
      </button>
    </div>
  );
}

/* Pick 15: folding agent panel */

export type GlassAgentPanelStatus = "idle" | "thinking" | "working" | "done" | "error";

export interface GlassAgentPanelAgent {
  id: string;
  name: string;
  status: GlassAgentPanelStatus;
  detail?: string;
  icon?: ReactNode;
}

export interface GlassAgentPanelAutomation {
  id: string;
  name: string;
  detail?: string;
  enabled?: boolean;
}

export interface GlassAgentPanelCall {
  name: string;
  detail?: string;
  durationLabel?: string;
  onEndCall: () => void;
}

export interface GlassAgentPanelProps {
  agents: GlassAgentPanelAgent[];
  automations?: GlassAgentPanelAutomation[];
  call?: GlassAgentPanelCall | null;
  title?: string;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  selectedAgentId?: string;
  onAgentSelect?: (agent: GlassAgentPanelAgent) => void;
  onAutomationToggle?: (automation: GlassAgentPanelAutomation, enabled: boolean) => void;
  className?: string;
}

const AGENT_STATUS_LABELS: Record<GlassAgentPanelStatus, string> = {
  idle: "Idle",
  thinking: "Thinking",
  working: "Working",
  done: "Done",
  error: "Needs attention",
};

export function GlassAgentPanel({
  agents,
  automations = [],
  call,
  title = "Agents",
  expanded,
  defaultExpanded = true,
  onExpandedChange,
  selectedAgentId,
  onAgentSelect,
  onAutomationToggle,
  className,
}: GlassAgentPanelProps) {
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const isExpanded = expanded ?? innerExpanded;
  const [localEnabled, setLocalEnabled] = useState<Record<string, boolean>>({});
  const panelId = useId();

  const toggleExpanded = () => {
    const next = !isExpanded;
    if (expanded === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  const automationEnabled = (automation: GlassAgentPanelAutomation) =>
    automation.enabled ?? localEnabled[automation.id] ?? false;

  return (
    <aside
      className={cx(
        "glassri-surface",
        "glassri-squircle",
        "glassri-agent-panel",
        isExpanded ? "glassri-agent-panel--expanded" : "glassri-agent-panel--rail",
        className,
      )}
      aria-label={title}
      data-expanded={isExpanded || undefined}
    >
      <div className="glassri-agent-panel__head">
        {isExpanded ? <span className="glassri-agent-panel__title">{title}</span> : null}
        <button
          type="button"
          className="glassri-agent-panel__toggle"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          aria-label={isExpanded ? `Fold ${title.toLowerCase()} panel` : `Expand ${title.toLowerCase()} panel`}
          title={isExpanded ? "Fold panel" : "Expand panel"}
          onClick={toggleExpanded}
        >
          <span aria-hidden="true">{isExpanded ? "›" : "‹"}</span>
        </button>
      </div>

      {!isExpanded ? (
        <div className="glassri-agent-panel__rail" id={panelId}>
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              className={cx("glassri-agent-panel__rail-btn", agent.id === selectedAgentId && "glassri-agent-panel__rail-btn--active")}
              aria-label={`${agent.name}: ${AGENT_STATUS_LABELS[agent.status]}`}
              title={`${agent.name}: ${AGENT_STATUS_LABELS[agent.status]}`}
              aria-pressed={selectedAgentId !== undefined ? agent.id === selectedAgentId : undefined}
              onClick={() => onAgentSelect?.(agent)}
            >
              <span aria-hidden="true">{agent.icon ?? agent.name[0]?.toUpperCase()}</span>
              <span className={cx("glassri-agent-panel__dot", `glassri-agent-panel__dot--${agent.status}`)} aria-hidden="true" />
            </button>
          ))}
          {call ? (
            <span className="glassri-agent-panel__rail-call" role="status" aria-label={`Live voice call with ${call.name}`}>
              <span className="glassri-agent-panel__call-pulse" aria-hidden="true" />
            </span>
          ) : null}
        </div>
      ) : (
        <div className="glassri-agent-panel__body" id={panelId}>
          <ul className="glassri-agent-panel__agents">
            {agents.map((agent) => (
              <li key={agent.id}>
                <button
                  type="button"
                  className={cx("glassri-agent-panel__agent", agent.id === selectedAgentId && "glassri-agent-panel__agent--active")}
                  aria-pressed={selectedAgentId !== undefined ? agent.id === selectedAgentId : undefined}
                  aria-label={`${agent.name}: ${AGENT_STATUS_LABELS[agent.status]}${agent.detail ? `. ${agent.detail}` : ""}`}
                  onClick={() => onAgentSelect?.(agent)}
                >
                  <span className="glassri-agent-panel__avatar" aria-hidden="true">
                    {agent.icon ?? agent.name[0]?.toUpperCase()}
                    <span className={cx("glassri-agent-panel__dot", `glassri-agent-panel__dot--${agent.status}`)} aria-hidden="true" />
                  </span>
                  <span className="glassri-agent-panel__agent-text" aria-hidden="true">
                    <span>{agent.name}</span>
                    {agent.detail ? <small>{agent.detail}</small> : null}
                  </span>
                  <span className="glassri-agent-panel__state" aria-hidden="true">
                    {AGENT_STATUS_LABELS[agent.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {automations.length > 0 ? (
            <section className="glassri-agent-panel__section" aria-label="Automations">
              <h3 className="glassri-agent-panel__section-title">Automations</h3>
              <ul className="glassri-agent-panel__automations">
                {automations.map((automation) => {
                  const enabled = automationEnabled(automation);
                  return (
                    <li key={automation.id} className="glassri-agent-panel__automation">
                      <span className="glassri-agent-panel__automation-text">
                        <span>{automation.name}</span>
                        {automation.detail ? <small>{automation.detail}</small> : null}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={automation.name}
                        className="glassri-switch glassri-agent-panel__switch"
                        onClick={() => {
                          const next = !enabled;
                          if (automation.enabled === undefined) {
                            setLocalEnabled((prev) => ({ ...prev, [automation.id]: next }));
                          }
                          onAutomationToggle?.(automation, next);
                        }}
                      >
                        <span className="glassri-switch__thumb" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {call ? (
            <section className="glassri-agent-panel__call" aria-label={`Live voice call with ${call.name}`}>
              <span className="glassri-agent-panel__call-pulse" aria-hidden="true" />
              <span className="glassri-agent-panel__call-text" role="status">
                <span>Live voice call</span>
                <small>
                  {call.name}
                  {call.detail ? ` · ${call.detail}` : ""}
                  {call.durationLabel ? ` · ${call.durationLabel}` : ""}
                </small>
              </span>
              <button type="button" className="glassri-btn glassri-btn--danger glassri-btn--sm" onClick={call.onEndCall}>
                End call
              </button>
            </section>
          ) : null}
        </div>
      )}
    </aside>
  );
}

/* Pick 16: craft applications, material dials */

export interface GlassMaterialValues {
  /** Edge bending strength, 0 to 100. */
  refraction: number;
  /** Shadow and lift depth, 0 to 100. */
  depth: number;
  /** Color fringing, 0 to 100. Ships at 0, matte first. */
  dispersion: number;
  /** Backdrop frost, 0 to 100. */
  frost: number;
}

export type GlassMaterialVars = Record<string, string>;

export interface GlassMaterialDialsProps {
  value?: GlassMaterialValues;
  defaultValue?: Partial<GlassMaterialValues>;
  /** Receives the values and a ready to apply CSS variable map for any target. */
  onChange?: (values: GlassMaterialValues, vars: GlassMaterialVars) => void;
  label?: string;
  className?: string;
}

const MATERIAL_DEFAULTS: GlassMaterialValues = { refraction: 35, depth: 50, dispersion: 0, frost: 55 };

function materialVars(values: GlassMaterialValues): GlassMaterialVars {
  return {
    "--glassri-material-refraction": String(values.refraction),
    "--glassri-material-depth": String(values.depth),
    "--glassri-material-dispersion": String(values.dispersion),
    "--glassri-material-frost": String(values.frost),
    "--glassri-material-blur": `${Math.round(2 + values.frost * 0.26)}px`,
    "--glassri-material-lift": `${Math.round(values.depth * 0.36)}px`,
    "--glassri-material-edge": `${(values.refraction / 100).toFixed(2)}`,
    "--glassri-material-fringe": `${(values.dispersion / 25).toFixed(2)}px`,
  };
}

const MATERIAL_DIALS: Array<{ key: keyof GlassMaterialValues; label: string; hint: string }> = [
  { key: "refraction", label: "Refraction", hint: "How strongly edges bend the backdrop" },
  { key: "depth", label: "Depth", hint: "Lift and shadow under the surface" },
  { key: "dispersion", label: "Dispersion", hint: "Color fringing at the rim, zero by default" },
  { key: "frost", label: "Frost", hint: "Backdrop blur and matte finish" },
];

export function GlassMaterialDials({
  value,
  defaultValue,
  onChange,
  label = "Material dials",
  className,
}: GlassMaterialDialsProps) {
  const [inner, setInner] = useState<GlassMaterialValues>({ ...MATERIAL_DEFAULTS, ...defaultValue });
  const values = value ?? inner;
  const vars = materialVars(values);

  const update = (key: keyof GlassMaterialValues, next: number) => {
    const updated = { ...values, [key]: clamp(next, 0, 100) };
    if (value === undefined) setInner(updated);
    onChange?.(updated, materialVars(updated));
  };

  return (
    <div
      className={cx("glassri-material-dials", className)}
      role="group"
      aria-label={label}
      style={vars as CSSProperties}
    >
      <div className="glassri-material-dials__preview glassri-squircle" aria-hidden="true">
        <span className="glassri-material-dials__preview-dot" />
        <span className="glassri-material-dials__preview-text">
          <strong>Matte glass</strong>
          <small>
            Refraction {values.refraction} · Depth {values.depth} · Dispersion {values.dispersion} · Frost {values.frost}
          </small>
        </span>
      </div>
      {MATERIAL_DIALS.map((dial) => (
        <div key={dial.key} className="glassri-slider glassri-material-dials__dial">
          <div className="glassri-slider__head">
            <span className="glassri-field__label">{dial.label}</span>
            <span className="glassri-slider__value">{values[dial.key]}%</span>
          </div>
          <input
            type="range"
            aria-label={`${dial.label}. ${dial.hint}`}
            min={0}
            max={100}
            step={1}
            value={values[dial.key]}
            style={{ "--glassri-fill": `${values[dial.key]}%` } as CSSProperties}
            onChange={(event) => update(dial.key, Number(event.target.value))}
          />
          <span className="glassri-material-dials__hint">{dial.hint}</span>
        </div>
      ))}
    </div>
  );
}
