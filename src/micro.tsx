import {
  type CSSProperties,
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

/* Glassri UI micro interactions.
   Lensing controls, morphing overlays, confirm gestures, touch glass,
   and a merge droplet async button. Original implementation, zero
   runtime dependencies, matte Liquid Glass, reading first. */

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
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
/* Pointer specular rim light                                          */
/* ------------------------------------------------------------------ */

export interface GlassPointerRimOptions {
  disabled?: boolean;
}

export interface GlassPointerRim<T extends HTMLElement> {
  ref: RefObject<T | null>;
  onPointerMove: (event: ReactPointerEvent<T>) => void;
  onPointerLeave: (event: ReactPointerEvent<T>) => void;
}

/* Sets --glassri-rim-x and --glassri-rim-y on the element from the
   pointer position, throttled to one write per animation frame.
   Pair with the glassri-touch-glass or glassri-rim class so the
   masked rim ring can follow the pointer at matte low strength. */
export function usePointerRim<T extends HTMLElement>(options?: GlassPointerRimOptions): GlassPointerRim<T> {
  const ref = useRef<T | null>(null);
  const frame = useRef(0);
  const disabled = options?.disabled ?? false;

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      if (disabled) return;
      const node = event.currentTarget;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      window.cancelAnimationFrame(frame.current);
      frame.current = window.requestAnimationFrame(() => {
        node.style.setProperty("--glassri-rim-x", `${clamp(x, 0, 100).toFixed(2)}%`);
        node.style.setProperty("--glassri-rim-y", `${clamp(y, 0, 100).toFixed(2)}%`);
      });
    },
    [disabled],
  );

  const onPointerLeave = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--glassri-rim-x", "50%");
    node.style.setProperty("--glassri-rim-y", "50%");
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}

/* ------------------------------------------------------------------ */
/* 5. Lensing controls                                                 */
/* ------------------------------------------------------------------ */

export interface GlassLensSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  title: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/* Press and the thumb swells into a clear lens: it stretches, its
   backdrop blur drops so the track shows through, then it settles
   with a spring on release. Native button, so Space and Enter work. */
export function GlassLensSwitch({
  checked,
  defaultChecked = false,
  onChange,
  title,
  description,
  disabled,
  className,
}: GlassLensSwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const current = checked !== undefined ? checked : inner;

  const toggle = () => {
    if (disabled) return;
    setInner(!current);
    onChange?.(!current);
  };

  return (
    <div className={cx("glassri-lens-switch-row", className)}>
      <span className="glassri-lens-switch-row__text">
        <span className="glassri-lens-switch-row__title">{title}</span>
        {description ? <span className="glassri-lens-switch-row__desc">{description}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={current}
        aria-label={title}
        disabled={disabled}
        className="glassri-lens-switch"
        data-pressed={pressed || undefined}
        onClick={toggle}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") setPressed(true);
        }}
        onKeyUp={() => setPressed(false)}
        onBlur={() => setPressed(false)}
      >
        <span className="glassri-lens-switch__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

interface RangeCoreProps {
  variant: "lens" | "elastic";
  label: string;
  value?: number;
  defaultValue?: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  onChange?: (value: number) => void;
  className?: string;
}

/* Shared range core. A native range input covers the track and owns
   keyboard, focus, and value semantics. The visible thumb, fill, and
   bubble are decoration driven by the same value, so pointer drag,
   arrow keys, Home, End, PageUp, and PageDown all stay native. */
function RangeCore({ variant, label, value, defaultValue, min, max, step, disabled, formatValue, onChange, className }: RangeCoreProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stretch, setStretch] = useState(0);
  const [shift, setShift] = useState(0);
  const lastPointer = useRef<{ x: number; time: number } | null>(null);
  const decay = useRef(0);
  const current = clamp(value !== undefined ? value : inner, min, max);
  const percent = max === min ? 0 : ((current - min) / (max - min)) * 100;
  const shown = formatValue ? formatValue(current) : String(current);
  const prefix = variant === "lens" ? "glassri-lens-slider" : "glassri-elastic-slider";

  useEffect(() => () => window.clearTimeout(decay.current), []);

  const settle = useCallback(() => {
    window.clearTimeout(decay.current);
    decay.current = window.setTimeout(() => {
      setStretch(0);
      setShift(0);
    }, 90);
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    const now = performance.now();
    const last = lastPointer.current;
    if (last && now > last.time) {
      const velocity = Math.abs(event.clientX - last.x) / (now - last.time);
      setStretch(clamp(velocity * 0.55, 0, 0.42));
    }
    lastPointer.current = { x: event.clientX, time: now };
    if (variant === "elastic") {
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left) setShift(clamp((event.clientX - rect.left) * 0.22, -7, 0));
      else if (event.clientX > rect.right) setShift(clamp((event.clientX - rect.right) * 0.22, 0, 7));
      else setShift(0);
    }
    settle();
  };

  const endDrag = () => {
    setDragging(false);
    lastPointer.current = null;
    setStretch(0);
    setShift(0);
  };

  const thumbScale = variant === "lens" ? (dragging || focused ? 1.42 : 1) : dragging ? 1.12 : 1;
  const thumbTransform =
    variant === "lens"
      ? `translate(-50%, -50%) scaleX(${(thumbScale * (1 + stretch)).toFixed(3)}) scaleY(${(thumbScale * (1 - stretch * 0.28)).toFixed(3)})`
      : `translate(-50%, -50%) scaleX(${(thumbScale * (1 + stretch * 1.5)).toFixed(3)}) scaleY(${(thumbScale * (1 - stretch * 0.4)).toFixed(3)})`;

  return (
    <div className={cx(prefix, className)} data-disabled={disabled || undefined}>
      <div className={`${prefix}__head`}>
        <span className="glassri-field__label">{label}</span>
        <span className={`${prefix}__value`}>{shown}</span>
      </div>
      <div
        className={`${prefix}__track-wrap`}
        data-dragging={dragging || undefined}
        data-focused={focused || undefined}
        style={{ transform: shift ? `translateX(${shift.toFixed(1)}px)` : undefined }}
        onPointerDown={(event) => {
          if (disabled) return;
          setDragging(true);
          lastPointer.current = { x: event.clientX, time: performance.now() };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span
          className={`${prefix}__track`}
          aria-hidden="true"
          style={
            variant === "elastic"
              ? { transform: `translateY(-50%) scaleY(${(1 + stretch * 1.1).toFixed(3)})` }
              : undefined
          }
        >
          <span className={`${prefix}__fill`} style={{ width: `${percent}%` }} />
        </span>
        <span
          className={`${prefix}__thumb`}
          aria-hidden="true"
          style={{ left: `${percent}%`, transform: thumbTransform }}
        />
        {variant === "lens" ? (
          <span
            className="glassri-lens-slider__bubble"
            aria-hidden="true"
            data-active={dragging || focused || undefined}
            style={{ left: `${percent}%` }}
          >
            {shown}
          </span>
        ) : null}
        <input
          type="range"
          className={`${prefix}__input`}
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          onChange={(event) => {
            const next = Number(event.target.value);
            setInner(next);
            onChange?.(next);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            endDrag();
          }}
        />
      </div>
    </div>
  );
}

export interface GlassLensSliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  onChange?: (value: number) => void;
  className?: string;
}

/* The thumb magnifies into a clear lens while dragging or focused,
   stretches with drag velocity, and carries a value bubble. */
export function GlassLensSlider({ min = 0, max = 100, step = 1, ...rest }: GlassLensSliderProps) {
  return <RangeCore variant="lens" min={min} max={max} step={step} {...rest} />;
}

export interface GlassElasticSliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  onChange?: (value: number) => void;
  className?: string;
}

/* The thumb stretches and the track bulges while dragging, the whole
   control gives a little when pulled past either end, and the value
   snaps to step. Keyboard behavior stays native to the range input. */
export function GlassElasticSlider({ min = 0, max = 100, step = 1, ...rest }: GlassElasticSliderProps) {
  return <RangeCore variant="elastic" min={min} max={max} step={step} {...rest} />;
}

export interface GlassLensSegmentedOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface GlassLensSegmentedProps {
  options: GlassLensSegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
}

/* A clear lens sits on the selected option. Drag it across the track
   and it stretches with travel velocity, then snaps to the nearest
   enabled option on release. Arrow keys, Home, and End move the
   selection and focus together, radiogroup style. */
export function GlassLensSegmented({ options, value, defaultValue, onChange, label = "View", className }: GlassLensSegmentedProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value !== undefined ? value : inner;
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === current));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);
  const [drag, setDrag] = useState<{ x: number; stretch: number; near: number } | null>(null);
  const dragState = useRef<{ pointerId: number; startX: number; lastX: number; lastTime: number; moved: boolean; downIndex: number } | null>(null);
  const suppressClick = useRef(false);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const button = buttonRefs.current[activeIndex];
    if (!root || !button) return;
    const rootRect = root.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    setIndicator({ x: rect.left - rootRect.left - root.clientLeft, width: rect.width });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, options]);

  const select = useCallback(
    (index: number, focus = false) => {
      const option = options[index];
      if (!option || option.disabled) return;
      setInner(option.value);
      onChange?.(option.value);
      if (focus) buttonRefs.current[index]?.focus();
    },
    [options, onChange],
  );

  const nearestEnabled = useCallback(
    (x: number): number => {
      const root = rootRef.current;
      if (!root) return activeIndex;
      const rootRect = root.getBoundingClientRect();
      let best = activeIndex;
      let bestDistance = Number.POSITIVE_INFINITY;
      options.forEach((option, index) => {
        const button = buttonRefs.current[index];
        if (!button || option.disabled) return;
        const rect = button.getBoundingClientRect();
        const center = rect.left - rootRect.left - root.clientLeft + rect.width / 2;
        const distance = Math.abs(center - x);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    },
    [options, activeIndex],
  );

  const centers = useCallback((): { min: number; max: number } => {
    const root = rootRef.current;
    if (!root) return { min: 0, max: 0 };
    const rootRect = root.getBoundingClientRect();
    const points: number[] = [];
    options.forEach((option, index) => {
      const button = buttonRefs.current[index];
      if (!button || option.disabled) return;
      const rect = button.getBoundingClientRect();
      points.push(rect.left - rootRect.left - root.clientLeft + rect.width / 2);
    });
    if (points.length === 0) return { min: 0, max: 0 };
    return { min: Math.min(...points), max: Math.max(...points) };
  }, [options]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: performance.now(),
      moved: false,
      downIndex: target ? Number(target.dataset.index) : -1,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    const root = rootRef.current;
    if (!state || !root || event.pointerId !== state.pointerId) return;
    if (!state.moved && Math.abs(event.clientX - state.startX) < 5) return;
    state.moved = true;
    const now = performance.now();
    const velocity = now > state.lastTime ? Math.abs(event.clientX - state.lastX) / (now - state.lastTime) : 0;
    state.lastX = event.clientX;
    state.lastTime = now;
    const rootRect = root.getBoundingClientRect();
    const rawX = event.clientX - rootRect.left - root.clientLeft;
    const bounds = centers();
    const x = clamp(rawX, bounds.min, bounds.max);
    setDrag({ x, stretch: clamp(velocity * 0.22, 0, 0.38), near: nearestEnabled(x) });
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const state = dragState.current;
    if (!state || event.pointerId !== state.pointerId) return;
    dragState.current = null;
    if (cancelled) {
      setDrag(null);
      return;
    }
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    if (state.moved) {
      const root = rootRef.current;
      if (root) {
        const rootRect = root.getBoundingClientRect();
        const bounds = centers();
        const x = clamp(event.clientX - rootRect.left - root.clientLeft, bounds.min, bounds.max);
        select(nearestEnabled(x), true);
      }
      setDrag(null);
    } else if (state.downIndex >= 0) {
      select(state.downIndex);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const position = enabled.indexOf(activeIndex);
    let next: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(position + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabled[(position - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  };

  const lensWidth = indicator?.width ?? 0;
  const lensX = drag ? drag.x - lensWidth / 2 : (indicator?.x ?? 0);
  const lensStretch = drag ? drag.stretch : 0;

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      className={cx("glassri-lens-segmented", className)}
      data-dragging={drag ? true : undefined}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => endPointer(event, false)}
      onPointerCancel={(event) => endPointer(event, true)}
    >
      <span
        className="glassri-lens-segmented__lens"
        aria-hidden="true"
        data-ready={indicator ? true : undefined}
        style={{
          width: lensWidth,
          transform: `translateX(${lensX.toFixed(1)}px) scaleX(${(1 + lensStretch).toFixed(3)}) scaleY(${(1 - lensStretch * 0.22).toFixed(3)})`,
        }}
      />
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(node) => {
            buttonRefs.current[index] = node;
          }}
          type="button"
          role="radio"
          aria-checked={option.value === current}
          tabIndex={index === activeIndex ? 0 : -1}
          disabled={option.disabled}
          data-index={index}
          className="glassri-lens-segmented__option"
          data-near={drag && drag.near === index ? true : undefined}
          onClick={() => {
            if (suppressClick.current) return;
            select(index);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Morphing menu and select                                         */
/* ------------------------------------------------------------------ */

type MorphPhase = "closed" | "opening" | "open" | "closing";

function useOutsideClose(active: boolean, rootRef: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [active, rootRef, close]);
}

export interface GlassMorphMenuItem {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassMorphMenuProps {
  label: ReactNode;
  items: GlassMorphMenuItem[];
  align?: "start" | "end";
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/* The trigger grows into the menu panel. On open the panel is placed
   under the trigger, measured, then transformed back to the trigger
   bounds with the transform origin at the trigger center, and the
   transform is released so it springs open from the button itself.
   Closing folds it back into the trigger. Arrow keys, Home, End,
   typeahead, Escape, and a light focus trap are built in, and focus
   returns to the trigger on select or Escape. */
export function GlassMorphMenu({ label, items, align = "start", disabled, onOpenChange, className }: GlassMorphMenuProps) {
  const [phase, setPhase] = useState<MorphPhase>("closed");
  const [geometry, setGeometry] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocus = useRef<"first" | "last">("first");
  const typeahead = useRef<{ buffer: string; time: number }>({ buffer: "", time: 0 });
  const closeTimer = useRef(0);
  const reduced = useReducedMotion();
  const rim = usePointerRim<HTMLButtonElement>({ disabled });
  const menuId = useId();
  const open = phase === "opening" || phase === "open";

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const close = useCallback(
    (returnFocus: boolean) => {
      setPhase((currentPhase) => {
        if (currentPhase === "closed" || currentPhase === "closing") return currentPhase;
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setPhase("closed"), reduced ? 0 : 300);
        return "closing";
      });
      onOpenChange?.(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [onOpenChange, reduced],
  );

  const closeOutside = useCallback(() => close(false), [close]);
  useOutsideClose(open, rootRef, closeOutside);

  const openMenu = (focus: "first" | "last") => {
    if (disabled) return;
    pendingFocus.current = focus;
    window.clearTimeout(closeTimer.current);
    setPhase("opening");
    onOpenChange?.(true);
  };

  useLayoutEffect(() => {
    if (phase !== "opening") return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (trigger && panel) {
      const originX = trigger.offsetLeft + trigger.offsetWidth / 2 - panel.offsetLeft;
      const originY = trigger.offsetTop + trigger.offsetHeight / 2 - panel.offsetTop;
      const scaleX = panel.offsetWidth > 0 ? trigger.offsetWidth / panel.offsetWidth : 0.4;
      const scaleY = panel.offsetHeight > 0 ? trigger.offsetHeight / panel.offsetHeight : 0.3;
      setGeometry({
        "--glassri-morph-ox": `${originX.toFixed(1)}px`,
        "--glassri-morph-oy": `${originY.toFixed(1)}px`,
        "--glassri-morph-sx": clamp(scaleX, 0.08, 1).toFixed(3),
        "--glassri-morph-sy": clamp(scaleY, 0.08, 1).toFixed(3),
        minWidth: Math.max(trigger.offsetWidth, 240),
      } as CSSProperties);
    }
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        setPhase("open");
        const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0);
        const target = pendingFocus.current === "last" ? enabled[enabled.length - 1] : enabled[0];
        if (target !== undefined) itemRefs.current[target]?.focus();
      });
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
    // items read for the initial focus target only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const moveFocus = (from: number, step: 1 | -1) => {
    const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const position = enabled.indexOf(from);
    const next = enabled[(position + step + enabled.length) % enabled.length];
    itemRefs.current[next]?.focus();
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    const active = itemRefs.current.findIndex((node) => node === document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(active, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(active, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = items.findIndex((item) => !item.disabled);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      for (let index = items.length - 1; index >= 0; index -= 1) {
        if (!items[index].disabled) {
          itemRefs.current[index]?.focus();
          break;
        }
      }
    } else if (event.key === "Tab") {
      const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0);
      if (enabled.length === 0) return;
      event.preventDefault();
      moveFocus(active, event.shiftKey ? -1 : 1);
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = performance.now();
      const buffer = now - typeahead.current.time > 600 ? event.key : typeahead.current.buffer + event.key;
      typeahead.current = { buffer, time: now };
      const match = items.findIndex(
        (item) => !item.disabled && item.label.toLowerCase().startsWith(buffer.toLowerCase()),
      );
      if (match >= 0) itemRefs.current[match]?.focus();
    }
  };

  return (
    <span ref={rootRef} className={cx("glassri-morph-menu", className)}>
      <button
        ref={(node) => {
          triggerRef.current = node;
          rim.ref.current = node;
        }}
        type="button"
        disabled={disabled}
        className="glassri-morph-menu__trigger glassri-touch-glass"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-open={open || undefined}
        onPointerMove={rim.onPointerMove}
        onPointerLeave={rim.onPointerLeave}
        onClick={() => (open ? close(true) : openMenu("first"))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openMenu("first");
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            openMenu("last");
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            close(true);
          }
        }}
      >
        <span className="glassri-morph-menu__trigger-label">{label}</span>
        <span className="glassri-morph-menu__chevron" aria-hidden="true">
          ⌄
        </span>
      </button>
      {phase !== "closed" ? (
        <span
          ref={panelRef}
          id={menuId}
          role="menu"
          aria-label={typeof label === "string" ? label : undefined}
          className={cx("glassri-morph-menu__panel", align === "end" && "glassri-morph-menu__panel--end")}
          data-phase={phase}
          style={geometry}
          onKeyDown={onPanelKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={cx("glassri-morph-menu__item", item.danger && "glassri-morph-menu__item--danger")}
              onClick={() => {
                item.onSelect?.();
                close(true);
              }}
            >
              {item.icon ? (
                <span className="glassri-morph-menu__icon" aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              <span>{item.label}</span>
              {item.shortcut ? <kbd>{item.shortcut}</kbd> : null}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}

export interface GlassMorphSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface GlassMorphSelectProps {
  options: GlassMorphSelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/* The trigger melts into the option list: the panel stretches down
   from the trigger with a neck effect, scaleY from the top edge,
   while the trigger corners soften into it. Enter, Space, arrows,
   Home, End, typeahead, and Escape all work, listbox semantics. */
export function GlassMorphSelect({
  options,
  value,
  defaultValue,
  onChange,
  label,
  placeholder = "Select",
  disabled,
  className,
}: GlassMorphSelectProps) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value !== undefined ? value : inner;
  const selectedIndex = options.findIndex((option) => option.value === current);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const [phase, setPhase] = useState<MorphPhase>("closed");
  const [active, setActive] = useState(Math.max(0, selectedIndex));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeTimer = useRef(0);
  const typeahead = useRef<{ buffer: string; time: number }>({ buffer: "", time: 0 });
  const reduced = useReducedMotion();
  const rim = usePointerRim<HTMLButtonElement>({ disabled });
  const listId = useId();
  const labelId = useId();
  const valueId = useId();
  const open = phase === "opening" || phase === "open";

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const close = useCallback(
    (returnFocus: boolean) => {
      setPhase((currentPhase) => {
        if (currentPhase === "closed" || currentPhase === "closing") return currentPhase;
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setPhase("closed"), reduced ? 0 : 280);
        return "closing";
      });
      if (returnFocus) triggerRef.current?.focus();
    },
    [reduced],
  );

  const closeOutside = useCallback(() => close(false), [close]);
  useOutsideClose(open, rootRef, closeOutside);

  const openList = (startAt: number) => {
    if (disabled) return;
    window.clearTimeout(closeTimer.current);
    setActive(startAt);
    setPhase("opening");
  };

  useLayoutEffect(() => {
    if (phase !== "opening") return;
    let innerFrame = 0;
    const outer = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        setPhase("open");
        optionRefs.current[active]?.focus();
      });
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(innerFrame);
    };
    // active is the intended starting option at open time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    setInner(option.value);
    onChange?.(option.value);
    close(true);
  };

  const moveActive = (from: number, step: 1 | -1) => {
    const enabled = options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const position = enabled.indexOf(from);
    const next = enabled[(position + step + enabled.length) % enabled.length];
    setActive(next);
    optionRefs.current[next]?.focus();
  };

  const typeaheadTo = (key: string, chooseNow: boolean) => {
    const now = performance.now();
    const buffer = now - typeahead.current.time > 600 ? key : typeahead.current.buffer + key;
    typeahead.current = { buffer, time: now };
    const match = options.findIndex(
      (option) => !option.disabled && option.label.toLowerCase().startsWith(buffer.toLowerCase()),
    );
    if (match < 0) return;
    if (chooseNow) choose(match);
    else {
      setActive(match);
      optionRefs.current[match]?.focus();
    }
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openList(selectedIndex >= 0 ? selectedIndex : 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openList(selectedIndex >= 0 ? selectedIndex : options.length - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      openList(0);
    } else if (event.key === "End") {
      event.preventDefault();
      openList(options.length - 1);
    } else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
      typeaheadTo(event.key, true);
    }
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(active, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(active, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = options.findIndex((option) => !option.disabled);
      if (first >= 0) {
        setActive(first);
        optionRefs.current[first]?.focus();
      }
    } else if (event.key === "End") {
      event.preventDefault();
      for (let index = options.length - 1; index >= 0; index -= 1) {
        if (!options[index].disabled) {
          setActive(index);
          optionRefs.current[index]?.focus();
          break;
        }
      }
    } else if (event.key === "Tab") {
      close(false);
    } else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
      typeaheadTo(event.key, false);
    }
  };

  return (
    <div ref={rootRef} className={cx("glassri-morph-select", className)}>
      {label ? (
        <span id={labelId} className="glassri-field__label">
          {label}
        </span>
      ) : null}
      <button
        ref={(node) => {
          triggerRef.current = node;
          rim.ref.current = node;
        }}
        type="button"
        disabled={disabled}
        className="glassri-morph-select__trigger glassri-touch-glass"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={label ? `${labelId} ${valueId}` : undefined}
        aria-label={label ? undefined : placeholder}
        data-open={open || undefined}
        data-placeholder={selected ? undefined : true}
        onPointerMove={rim.onPointerMove}
        onPointerLeave={rim.onPointerLeave}
        onClick={() => (open ? close(true) : openList(selectedIndex >= 0 ? selectedIndex : 0))}
        onKeyDown={onTriggerKeyDown}
      >
        <span id={valueId} className="glassri-morph-select__value">
          {selected ? selected.label : placeholder}
        </span>
        <span className="glassri-morph-select__chevron" aria-hidden="true">
          ⌄
        </span>
      </button>
      {phase !== "closed" ? (
        <div
          id={listId}
          role="listbox"
          aria-label={label ?? placeholder}
          className="glassri-morph-select__panel"
          data-phase={phase}
          onKeyDown={onPanelKeyDown}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              id={`${listId}-${index}`}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              type="button"
              role="option"
              aria-selected={option.value === current}
              disabled={option.disabled}
              tabIndex={index === active ? 0 : -1}
              className="glassri-morph-select__option"
              data-active={index === active || undefined}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.value === current ? (
                <span className="glassri-morph-select__check" aria-hidden="true">
                  ✓
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Micro interactions                                               */
/* ------------------------------------------------------------------ */

export interface GlassHoldToConfirmProps {
  label: string;
  doneLabel?: string;
  hint?: string;
  duration?: number;
  resetDelay?: number;
  disabled?: boolean;
  onConfirm?: () => void;
  className?: string;
}

/* Press and hold. A progress ring and fill bar track the hold, early
   release cancels and drains, reaching the duration confirms once.
   Holding Enter or Space runs the same progress for keyboard users. */
export function GlassHoldToConfirm({
  label,
  doneLabel = "Confirmed",
  hint = "Press and hold to confirm",
  duration = 1400,
  resetDelay = 1800,
  disabled,
  onConfirm,
  className,
}: GlassHoldToConfirmProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "holding" | "done">("idle");
  const frame = useRef(0);
  const resetTimer = useRef(0);
  const holding = useRef(false);
  const hintId = useId();
  const rim = usePointerRim<HTMLButtonElement>({ disabled });

  useEffect(
    () => () => {
      window.cancelAnimationFrame(frame.current);
      window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const cancel = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    window.cancelAnimationFrame(frame.current);
    setStatus((currentStatus) => (currentStatus === "done" ? currentStatus : "idle"));
    setProgress((currentProgress) => (currentProgress >= 1 ? currentProgress : 0));
  }, []);

  const start = useCallback(() => {
    if (disabled || holding.current || status === "done") return;
    holding.current = true;
    setStatus("holding");
    const startedAt = performance.now();
    const tick = (now: number) => {
      if (!holding.current) return;
      const next = clamp((now - startedAt) / Math.max(duration, 1), 0, 1);
      setProgress(next);
      if (next >= 1) {
        holding.current = false;
        setStatus("done");
        onConfirm?.();
        if (resetDelay > 0) {
          window.clearTimeout(resetTimer.current);
          resetTimer.current = window.setTimeout(() => {
            setStatus("idle");
            setProgress(0);
          }, resetDelay);
        }
        return;
      }
      frame.current = window.requestAnimationFrame(tick);
    };
    frame.current = window.requestAnimationFrame(tick);
  }, [disabled, status, duration, resetDelay, onConfirm]);

  const circumference = 2 * Math.PI * 9;

  return (
    <span className={cx("glassri-hold", className)}>
      <button
        ref={rim.ref}
        type="button"
        disabled={disabled}
        className="glassri-hold__button glassri-touch-glass"
        data-status={status}
        data-pressed={status === "holding" || undefined}
        aria-describedby={hintId}
        aria-label={label}
        style={{ "--glassri-hold-progress": progress.toFixed(3) } as CSSProperties}
        onPointerMove={rim.onPointerMove}
        onPointerDown={(event) => {
          if (event.button !== 0 && event.pointerType === "mouse") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onPointerLeave={(event) => {
          rim.onPointerLeave(event);
          cancel();
        }}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
            event.preventDefault();
            start();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            cancel();
          }
        }}
        onClick={(event) => event.preventDefault()}
        onBlur={cancel}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="glassri-hold__fill" aria-hidden="true" />
        <svg className="glassri-hold__ring" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle className="glassri-hold__ring-track" cx="12" cy="12" r="9" />
          <circle
            className="glassri-hold__ring-progress"
            cx="12"
            cy="12"
            r="9"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </svg>
        <span className="glassri-hold__labels" aria-hidden="true">
          <span data-visible={status !== "done" || undefined}>{label}</span>
          <span data-visible={status === "done" || undefined}>✓ {doneLabel}</span>
        </span>
      </button>
      <span id={hintId} className="glassri-hold__hint">
        {hint}
      </span>
      <span className="glassri-visually-hidden" role="status">
        {status === "done" ? doneLabel : ""}
      </span>
    </span>
  );
}

export interface GlassSlideToConfirmProps {
  label: string;
  doneLabel?: string;
  hint?: string;
  threshold?: number;
  resetDelay?: number;
  disabled?: boolean;
  onConfirm?: () => void;
  className?: string;
}

/* Drag the thumb across the track. Release past the threshold and it
   snaps home confirmed, release early and it springs back. Keyboard:
   arrow keys slide the thumb, Enter or Space confirms once the thumb
   is past the threshold, Home resets, End slides to the end. */
export function GlassSlideToConfirm({
  label,
  doneLabel = "Confirmed",
  hint = "Slide to confirm, or use arrow keys then Enter",
  threshold = 0.85,
  resetDelay = 1800,
  disabled,
  onConfirm,
  className,
}: GlassSlideToConfirmProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "dragging" | "done">("idle");
  const [travel, setTravel] = useState(220);
  const trackRef = useRef<HTMLDivElement>(null);
  const resetTimer = useRef(0);
  const hintId = useId();

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setTravel(Math.max(0, track.clientWidth - 52));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const confirm = useCallback(() => {
    setProgress(1);
    setStatus("done");
    onConfirm?.();
    if (resetDelay > 0) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        setStatus("idle");
        setProgress(0);
      }, resetDelay);
    }
  }, [onConfirm, resetDelay]);

  const progressFromPointer = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const usable = Math.max(1, rect.width - 52);
    return clamp((clientX - rect.left - 26) / usable, 0, 1);
  };

  const release = (clientX?: number) => {
    if (status !== "dragging") return;
    const finalProgress = clientX !== undefined ? progressFromPointer(clientX) : progress;
    if (finalProgress >= threshold) confirm();
    else {
      setStatus("idle");
      setProgress(0);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || status === "done") return;
    const stepSize = event.shiftKey ? 0.25 : 0.1;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setProgress((currentProgress) => clamp(currentProgress + stepSize, 0, 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setProgress((currentProgress) => clamp(currentProgress - stepSize, 0, 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setProgress(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setProgress(1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (progress >= threshold) confirm();
    }
  };

  return (
    <span className={cx("glassri-slide-confirm", className)}>
      <div
        ref={trackRef}
        className="glassri-slide-confirm__track glassri-touch-glass"
        data-status={status}
        data-pressed={status === "dragging" || undefined}
        style={
          {
            "--glassri-slide-progress": progress.toFixed(3),
            "--glassri-slide-travel": `${travel}px`,
          } as CSSProperties
        }
        onPointerDown={(event) => {
          if (disabled || status === "done") return;
          if (event.button !== 0 && event.pointerType === "mouse") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setStatus("dragging");
          setProgress(progressFromPointer(event.clientX));
        }}
        onPointerMove={(event) => {
          if (status !== "dragging") return;
          setProgress(progressFromPointer(event.clientX));
        }}
        onPointerUp={(event) => release(event.clientX)}
        onPointerCancel={() => {
          if (status === "dragging") {
            setStatus("idle");
            setProgress(0);
          }
        }}
      >
        <span className="glassri-slide-confirm__fill" aria-hidden="true" />
        <span className="glassri-slide-confirm__label" aria-hidden="true">
          {status === "done" ? `✓ ${doneLabel}` : label}
        </span>
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-describedby={hintId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuetext={status === "done" ? doneLabel : `${Math.round(progress * 100)} percent`}
          aria-disabled={disabled || undefined}
          className="glassri-slide-confirm__thumb"
          onKeyDown={onKeyDown}
        >
          <span aria-hidden="true">{status === "done" ? "✓" : "›"}</span>
        </div>
      </div>
      <span id={hintId} className="glassri-slide-confirm__hint">
        {hint}
      </span>
      <span className="glassri-visually-hidden" role="status">
        {status === "done" ? doneLabel : ""}
      </span>
    </span>
  );
}

export interface GlassCopyPillProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  revertDelay?: number;
  disabled?: boolean;
  onCopy?: (text: string) => void;
  className?: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    throw new Error("Clipboard API unavailable");
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(area);
      return copied;
    } catch {
      return false;
    }
  }
}

/* Tap to copy. The pill morphs into a champagne Copied state with a
   check, then reverts. Falls back to a selection copy when the
   Clipboard API is unavailable. */
export function GlassCopyPill({
  text,
  label,
  copiedLabel = "Copied",
  failedLabel = "Copy failed",
  revertDelay = 1600,
  disabled,
  onCopy,
  className,
}: GlassCopyPillProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  const rim = usePointerRim<HTMLButtonElement>({ disabled });
  const shownLabel = label ?? text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (disabled) return;
    const copied = await copyText(text);
    setStatus(copied ? "copied" : "failed");
    if (copied) onCopy?.(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), revertDelay);
  };

  return (
    <button
      ref={rim.ref}
      type="button"
      disabled={disabled}
      className={cx("glassri-copy-pill", "glassri-touch-glass", className)}
      data-status={status}
      aria-label={status === "copied" ? copiedLabel : `Copy ${shownLabel}`}
      onPointerMove={rim.onPointerMove}
      onPointerLeave={rim.onPointerLeave}
      onClick={() => void handleCopy()}
    >
      <span className="glassri-copy-pill__icon" aria-hidden="true">
        <span data-visible={status === "idle" || undefined}>⧉</span>
        <span data-visible={status === "copied" || undefined}>✓</span>
        <span data-visible={status === "failed" || undefined}>!</span>
      </span>
      <span className="glassri-copy-pill__labels" aria-hidden="true">
        <span data-visible={status === "idle" || undefined}>{shownLabel}</span>
        <span data-visible={status === "copied" || undefined}>{copiedLabel}</span>
        <span data-visible={status === "failed" || undefined}>{failedLabel}</span>
      </span>
      <span className="glassri-visually-hidden" role="status">
        {status === "copied" ? copiedLabel : status === "failed" ? failedLabel : ""}
      </span>
    </button>
  );
}

export interface GlassShareBloomAction {
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassShareBloomProps {
  actions: GlassShareBloomAction[];
  label?: string;
  icon?: ReactNode;
  radius?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/* An icon button blooms radial share actions in an arc above it,
   staggered with a spring. Escape closes and returns focus, arrow
   keys walk the arc, clicking outside closes. Leave room above and
   beside the trigger in the layout, the bloom overflows its box. */
export function GlassShareBloom({
  actions,
  label = "Share",
  icon = "↗",
  radius = 80,
  disabled,
  onOpenChange,
  className,
}: GlassShareBloomProps) {
  const [phase, setPhase] = useState<MorphPhase>("closed");
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const actionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeTimer = useRef(0);
  const reduced = useReducedMotion();
  const rim = usePointerRim<HTMLButtonElement>({ disabled });
  const groupId = useId();
  const open = phase === "opening" || phase === "open";

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const close = useCallback(
    (returnFocus: boolean) => {
      setPhase((currentPhase) => {
        if (currentPhase === "closed" || currentPhase === "closing") return currentPhase;
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setPhase("closed"), reduced ? 0 : 320);
        return "closing";
      });
      onOpenChange?.(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [onOpenChange, reduced],
  );

  const closeOutside = useCallback(() => close(false), [close]);
  useOutsideClose(open, rootRef, closeOutside);

  const openBloom = (focusFirst: boolean) => {
    if (disabled) return;
    window.clearTimeout(closeTimer.current);
    setPhase("opening");
    onOpenChange?.(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setPhase("open");
        if (focusFirst) {
          const first = actions.findIndex((action) => !action.disabled);
          if (first >= 0) actionRefs.current[first]?.focus();
        }
      });
    });
  };

  const moveFocus = (from: number, step: 1 | -1) => {
    const enabled = actions.map((action, index) => (action.disabled ? -1 : index)).filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const position = enabled.indexOf(from);
    const next = enabled[(position + step + enabled.length) % enabled.length];
    actionRefs.current[next]?.focus();
  };

  const onGroupKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    const active = actionRefs.current.findIndex((node) => node === document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(active, 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(active, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = actions.findIndex((action) => !action.disabled);
      if (first >= 0) actionRefs.current[first]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      for (let index = actions.length - 1; index >= 0; index -= 1) {
        if (!actions[index].disabled) {
          actionRefs.current[index]?.focus();
          break;
        }
      }
    } else if (event.key === "Tab") {
      close(false);
    }
  };

  const positionFor = (index: number): CSSProperties => {
    const count = actions.length;
    const angle = count === 1 ? -90 : -165 + (150 / Math.max(1, count - 1)) * index;
    const radians = (angle * Math.PI) / 180;
    const x = Math.cos(radians) * radius;
    const y = Math.sin(radians) * radius;
    const delay = open ? index * 45 : (count - 1 - index) * 30;
    return {
      "--glassri-bloom-x": `${x.toFixed(1)}px`,
      "--glassri-bloom-y": `${y.toFixed(1)}px`,
      "--glassri-bloom-delay": `${reduced ? 0 : delay}ms`,
    } as CSSProperties;
  };

  return (
    <span ref={rootRef} className={cx("glassri-share-bloom", className)} data-phase={phase}>
      <span id={groupId} role="menu" aria-label={label} className="glassri-share-bloom__actions" onKeyDown={onGroupKeyDown}>
        {actions.map((action, index) => (
          <button
            key={`${action.label}-${index}`}
            ref={(node) => {
              actionRefs.current[index] = node;
            }}
            type="button"
            role="menuitem"
            disabled={action.disabled}
            tabIndex={open ? 0 : -1}
            aria-label={action.label}
            title={action.label}
            className="glassri-share-bloom__action glassri-touch-glass"
            style={positionFor(index)}
            onClick={() => {
              action.onSelect?.();
              close(true);
            }}
          >
            <span aria-hidden="true">{action.icon ?? action.label.slice(0, 1)}</span>
          </button>
        ))}
      </span>
      <button
        ref={(node) => {
          triggerRef.current = node;
          rim.ref.current = node;
        }}
        type="button"
        disabled={disabled}
        className="glassri-share-bloom__trigger glassri-touch-glass"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={groupId}
        data-open={open || undefined}
        onPointerMove={rim.onPointerMove}
        onPointerLeave={rim.onPointerLeave}
        onClick={() => (open ? close(true) : openBloom(false))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowRight") {
            event.preventDefault();
            openBloom(true);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            close(true);
          }
        }}
      >
        <span className="glassri-share-bloom__trigger-icon" aria-hidden="true">
          {icon}
        </span>
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Merge droplet async button                                       */
/* ------------------------------------------------------------------ */

export type GlassMergeButtonState = "idle" | "working" | "done";

export interface GlassMergeButtonProps {
  label: string;
  workingLabel?: string;
  doneLabel?: string;
  state?: GlassMergeButtonState;
  onAction?: () => Promise<void> | void;
  onStateChange?: (state: GlassMergeButtonState) => void;
  onError?: (error: unknown) => void;
  resetDelay?: number;
  disabled?: boolean;
  className?: string;
}

/* A champagne droplet rests against the button body. On action it
   melts into the body through a gooey threshold filter while the
   label crossfades to the working state, then the droplet settles
   as a check badge in the done state. Drive it with an async
   onAction promise, or control it outright with the state prop. */
export function GlassMergeButton({
  label,
  workingLabel = "Working",
  doneLabel = "Done",
  state,
  onAction,
  onStateChange,
  onError,
  resetDelay = 1800,
  disabled,
  className,
}: GlassMergeButtonProps) {
  const [inner, setInner] = useState<GlassMergeButtonState>("idle");
  const current = state !== undefined ? state : inner;
  const resetTimer = useRef(0);
  const rim = usePointerRim<HTMLButtonElement>({ disabled: disabled || current === "working" });
  const rawId = useId();
  const filterId = `glassri-goo-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const setState = useCallback(
    (next: GlassMergeButtonState) => {
      setInner(next);
      onStateChange?.(next);
    },
    [onStateChange],
  );

  const handleClick = async () => {
    if (disabled || current === "working") return;
    if (state === undefined) setState("working");
    try {
      await onAction?.();
      if (state === undefined) {
        setState("done");
        if (resetDelay > 0) {
          window.clearTimeout(resetTimer.current);
          resetTimer.current = window.setTimeout(() => setState("idle"), resetDelay);
        }
      }
    } catch (error) {
      if (state === undefined) setState("idle");
      onError?.(error);
    }
  };

  return (
    <button
      ref={rim.ref}
      type="button"
      disabled={disabled || current === "working"}
      className={cx("glassri-merge-button", "glassri-rim", className)}
      data-state={current}
      aria-busy={current === "working" || undefined}
      aria-label={current === "working" ? workingLabel : current === "done" ? doneLabel : label}
      onPointerMove={rim.onPointerMove}
      onPointerLeave={rim.onPointerLeave}
      onClick={() => void handleClick()}
    >
      <svg className="glassri-merge-button__defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <span className="glassri-merge-button__goo" aria-hidden="true" style={{ filter: `url(#${filterId})` }}>
        <span className="glassri-merge-button__body" />
        <span className="glassri-merge-button__droplet" />
      </span>
      <span className="glassri-merge-button__badge" aria-hidden="true">
        ✓
      </span>
      <span className="glassri-merge-button__labels" aria-hidden="true">
        <span data-visible={current === "idle" || undefined}>{label}</span>
        <span data-visible={current === "working" || undefined}>{workingLabel}</span>
        <span data-visible={current === "done" || undefined}>{doneLabel}</span>
      </span>
      <span className="glassri-visually-hidden" role="status">
        {current === "working" ? workingLabel : current === "done" ? doneLabel : ""}
      </span>
    </button>
  );
}
