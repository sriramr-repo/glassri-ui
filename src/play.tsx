import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/* Glassri UI 0.5.0 Wave F play set.
   Gravity tags, number ticker, stacking cards, elastic line, and
   letter swap. Original implementation, zero runtime dependencies,
   matte Liquid Glass, champagne accents, reading first. Styles live
   in src/play.css until the coordinator merges them into the main
   stylesheet. */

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
/* 8. GlassGravityTags                                                 */
/* ------------------------------------------------------------------ */

export type GlassGravityTagTone = "champagne" | "emerald" | "sapphire" | "amethyst" | "rose" | "neutral";

export interface GlassGravityTag {
  id?: string;
  label: string;
  tone?: GlassGravityTagTone;
}

export interface GlassGravityTagsProps {
  items: GlassGravityTag[];
  /** Accessible name for the play area. */
  label?: string;
  /** Container height in pixels. Width follows the parent. */
  height?: number;
  /** Downward acceleration in pixels per second squared. */
  gravity?: number;
  /** Bounce energy kept on floor and wall hits, 0 to 1. */
  restitution?: number;
  onSelect?: (tag: GlassGravityTag, index: number) => void;
  className?: string;
  style?: CSSProperties;
}

interface TagBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  dragging: boolean;
  sleeping: boolean;
}

/* Draggable glass pills with hand rolled lightweight physics.
   Gravity pulls pills to the floor, walls and floor bounce with
   damping, pills separate when they overlap, and a drag ends in a
   throw that carries the pointer velocity. The animation loop
   pauses while the container is off screen and stops once every
   pill has settled. Pills stay real buttons: Tab reaches them,
   arrow keys nudge with an impulse, Enter or Space selects.
   Reduced motion renders a calm wrapped row with no physics. */
export function GlassGravityTags({
  items,
  label = "Tags. Drag to throw, arrow keys to nudge.",
  height = 280,
  gravity = 1500,
  restitution = 0.52,
  onSelect,
  className,
  style,
}: GlassGravityTagsProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bodies = useRef<TagBody[]>([]);
  const frame = useRef(0);
  const running = useRef(false);
  const visible = useRef(true);
  const lastTime = useRef(0);
  const drag = useRef<{
    index: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    moved: boolean;
    samples: Array<{ x: number; y: number; time: number }>;
  } | null>(null);
  const suppressClick = useRef(false);
  const [ready, setReady] = useState(false);
  const itemsKey = items.map((item) => item.id ?? item.label).join("|");

  const paint = useCallback(() => {
    bodies.current.forEach((body, index) => {
      const node = pillRefs.current[index];
      if (!node) return;
      node.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) rotate(${body.angle.toFixed(2)}deg)`;
    });
  }, []);

  const step = useCallback(
    (now: number) => {
      const root = rootRef.current;
      if (!root) {
        running.current = false;
        return;
      }
      const dt = clamp((now - lastTime.current) / 1000, 0.001, 0.033);
      lastTime.current = now;
      const width = root.clientWidth;
      const floor = root.clientHeight;
      const list = bodies.current;
      let awake = false;

      for (const body of list) {
        if (body.dragging) {
          awake = true;
          continue;
        }
        if (body.sleeping) continue;
        awake = true;
        body.vy += gravity * dt;
        body.vx *= Math.pow(0.12, dt);
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.angle = clamp(body.vx * 0.012, -7, 7);

        if (body.x < 0) {
          body.x = 0;
          body.vx = Math.abs(body.vx) * restitution;
        } else if (body.x + body.w > width) {
          body.x = Math.max(0, width - body.w);
          body.vx = -Math.abs(body.vx) * restitution;
        }
        if (body.y < 0) {
          body.y = 0;
          body.vy = Math.abs(body.vy) * restitution;
        } else if (body.y + body.h >= floor) {
          body.y = floor - body.h;
          if (Math.abs(body.vy) > 70) {
            body.vy = -Math.abs(body.vy) * restitution;
          } else {
            body.vy = 0;
            body.vx *= Math.pow(0.001, dt);
            body.angle *= Math.pow(0.001, dt);
            if (Math.abs(body.vx) < 6) {
              body.vx = 0;
              body.angle = 0;
              body.sleeping = true;
            }
          }
        }
      }

      /* Simple pill to pill separation. Overlapping boxes push apart
         along the shallower axis and trade a little velocity, which
         reads as a soft pile without a full rigid body solver. */
      for (let i = 0; i < list.length; i += 1) {
        for (let j = i + 1; j < list.length; j += 1) {
          const a = list[i];
          const b = list[j];
          const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (overlapX <= 0 || overlapY <= 0) continue;
          if (a.sleeping && b.sleeping) continue;
          awake = true;
          if (overlapY <= overlapX) {
            const push = overlapY / 2 + 0.5;
            const upper = a.y < b.y ? a : b;
            const lower = upper === a ? b : a;
            if (!upper.dragging) upper.y -= push;
            if (!lower.dragging) lower.y += push * 0.25;
            if (!upper.dragging && upper.vy > 0) upper.vy *= -0.18;
            upper.sleeping = false;
            if (Math.abs(upper.vy) < 24 && lower.sleeping) {
              upper.vy = 0;
              upper.vx *= 0.8;
              if (Math.abs(upper.vx) < 6) upper.sleeping = true;
            }
          } else {
            const push = overlapX / 2 + 0.5;
            const left = a.x < b.x ? a : b;
            const right = left === a ? b : a;
            if (!left.dragging) {
              left.x -= push;
              left.vx = Math.min(left.vx, -18);
              left.sleeping = false;
            }
            if (!right.dragging) {
              right.x += push;
              right.vx = Math.max(right.vx, 18);
              right.sleeping = false;
            }
          }
        }
      }

      for (const body of list) {
        body.x = clamp(body.x, 0, Math.max(0, width - body.w));
        body.y = clamp(body.y, 0, Math.max(0, floor - body.h));
      }
      paint();

      if (awake && visible.current) {
        frame.current = window.requestAnimationFrame(step);
      } else {
        running.current = false;
      }
    },
    [gravity, restitution, paint],
  );

  const wake = useCallback(() => {
    if (reduced || running.current || !visible.current) return;
    running.current = true;
    lastTime.current = performance.now();
    frame.current = window.requestAnimationFrame(step);
  }, [reduced, step]);

  /* Seed bodies from measured pill sizes with a deterministic scatter
     so first paint drops in gently and stays stable across renders. */
  useLayoutEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;
    const width = root.clientWidth || 320;
    bodies.current = items.map((item, index) => {
      const node = pillRefs.current[index];
      const w = node?.offsetWidth ?? 96;
      const h = node?.offsetHeight ?? 38;
      const seed = Math.sin((index + 1) * 127.1 + item.label.length * 311.7) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const lane = items.length > 1 ? index / (items.length - 1) : 0.5;
      return {
        x: clamp(lane * Math.max(0, width - w) + (frac - 0.5) * 36, 0, Math.max(0, width - w)),
        y: 8 + frac * Math.max(24, height * 0.28),
        vx: (frac - 0.5) * 90,
        vy: 0,
        w,
        h,
        angle: 0,
        dragging: false,
        sleeping: false,
      };
    });
    paint();
    setReady(true);
    wake();
    // itemsKey captures identity changes; items read for seeding only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, height, reduced, paint, wake]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const observer = new IntersectionObserver(
      (entries) => {
        visible.current = entries[0]?.isIntersecting ?? true;
        if (visible.current) wake();
        else {
          window.cancelAnimationFrame(frame.current);
          running.current = false;
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(root);
    const resize = new ResizeObserver(() => {
      bodies.current.forEach((body, index) => {
        const node = pillRefs.current[index];
        if (node) {
          body.w = node.offsetWidth;
          body.h = node.offsetHeight;
        }
        body.sleeping = false;
      });
      wake();
    });
    resize.observe(root);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.cancelAnimationFrame(frame.current);
      running.current = false;
    };
  }, [reduced, wake]);

  const onPointerDown = (index: number) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduced) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const root = rootRef.current;
    const body = bodies.current[index];
    if (!root || !body) return;
    const rect = root.getBoundingClientRect();
    drag.current = {
      index,
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left - body.x,
      offsetY: event.clientY - rect.top - body.y,
      moved: false,
      samples: [{ x: event.clientX, y: event.clientY, time: performance.now() }],
    };
    body.dragging = true;
    body.sleeping = false;
    body.vx = 0;
    body.vy = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    wake();
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    const root = rootRef.current;
    if (!state || !root || event.pointerId !== state.pointerId) return;
    const body = bodies.current[state.index];
    if (!body) return;
    const rect = root.getBoundingClientRect();
    const nextX = clamp(event.clientX - rect.left - state.offsetX, 0, Math.max(0, root.clientWidth - body.w));
    const nextY = clamp(event.clientY - rect.top - state.offsetY, 0, Math.max(0, root.clientHeight - body.h));
    if (Math.abs(nextX - body.x) + Math.abs(nextY - body.y) > 3) state.moved = true;
    body.x = nextX;
    body.y = nextY;
    const now = performance.now();
    state.samples.push({ x: event.clientX, y: event.clientY, time: now });
    state.samples = state.samples.filter((sample) => now - sample.time < 110);
    paint();
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const state = drag.current;
    if (!state || event.pointerId !== state.pointerId) return;
    drag.current = null;
    const body = bodies.current[state.index];
    if (!body) return;
    body.dragging = false;
    if (cancelled || !state.moved) {
      body.sleeping = false;
      wake();
      return;
    }
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    const first = state.samples[0];
    const last = state.samples[state.samples.length - 1];
    const span = Math.max(16, last.time - first.time) / 1000;
    body.vx = clamp(((last.x - first.x) / span) * 0.9, -1100, 1100);
    body.vy = clamp(((last.y - first.y) / span) * 0.9, -1100, 1100);
    body.sleeping = false;
    wake();
  };

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    if (reduced) return;
    const body = bodies.current[index];
    if (!body) return;
    const impulse = event.shiftKey ? 520 : 300;
    if (event.key === "ArrowLeft") body.vx -= impulse;
    else if (event.key === "ArrowRight") body.vx += impulse;
    else if (event.key === "ArrowUp") body.vy -= impulse * 1.5;
    else if (event.key === "ArrowDown") body.vy += impulse;
    else return;
    event.preventDefault();
    body.sleeping = false;
    wake();
  };

  if (reduced) {
    return (
      <div className={cx("glassri-gravity-tags", "glassri-gravity-tags--static", className)} role="group" aria-label={label} style={style}>
        {items.map((item, index) => (
          <button
            key={item.id ?? `${item.label}-${index}`}
            type="button"
            className="glassri-gravity-tags__pill"
            data-tone={item.tone ?? "champagne"}
            onClick={() => onSelect?.(item, index)}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cx("glassri-gravity-tags", className)}
      role="group"
      aria-label={label}
      data-ready={ready || undefined}
      style={{ height, ...style }}
    >
      {items.map((item, index) => (
        <button
          key={item.id ?? `${item.label}-${index}`}
          ref={(node) => {
            pillRefs.current[index] = node;
          }}
          type="button"
          className="glassri-gravity-tags__pill glassri-gravity-tags__pill--physics"
          data-tone={item.tone ?? "champagne"}
          onPointerDown={onPointerDown(index)}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => endDrag(event, false)}
          onPointerCancel={(event) => endDrag(event, true)}
          onKeyDown={onKeyDown(index)}
          onClick={() => {
            if (suppressClick.current) return;
            onSelect?.(item, index);
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9a. GlassNumberTicker                                               */
/* ------------------------------------------------------------------ */

export interface GlassNumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Roll in from zero on first mount. Default true. */
  animateOnMount?: boolean;
  /** Accessible name prefix, for example "Revenue". */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

function formatTickerValue(value: number, decimals: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/* Odometer digit columns that roll to the value and roll again on
   every change. Digits are keyed from the right so a value that
   gains a digit keeps the existing columns rolling in place.
   Prefix, suffix, grouping commas, decimals, and a minus sign are
   static glyphs. The accessible label always carries the final
   formatted value, and reduced motion shows it instantly. */
export function GlassNumberTicker({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  animateOnMount = true,
  label,
  className,
  style,
}: GlassNumberTickerProps) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState<number | null>(animateOnMount ? null : value);

  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setShown(value));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [value, reduced]);

  const finalText = `${prefix}${formatTickerValue(value, decimals)}${suffix}`;
  const display = shown === null ? formatTickerValue(0, decimals) : formatTickerValue(shown, decimals);
  const chars = display.split("");

  return (
    <span
      className={cx("glassri-ticker", className)}
      role="img"
      aria-label={label ? `${label}: ${finalText}` : finalText}
      style={style}
    >
      {prefix ? (
        <span className="glassri-ticker__affix" aria-hidden="true">
          {prefix}
        </span>
      ) : null}
      <span className="glassri-ticker__digits" aria-hidden="true">
        {chars.map((char, index) => {
          const fromRight = chars.length - 1 - index;
          if (!/[0-9]/.test(char)) {
            return (
              <span key={`glyph-${fromRight}`} className="glassri-ticker__glyph">
                {char}
              </span>
            );
          }
          const digit = Number(char);
          return (
            <span key={`digit-${fromRight}`} className="glassri-ticker__column">
              <span
                className="glassri-ticker__strip"
                style={{
                  transform: `translateY(${-digit}em)`,
                  transitionDelay: `${Math.min(fromRight, 6) * 40}ms`,
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n} className="glassri-ticker__digit">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      {suffix ? (
        <span className="glassri-ticker__affix" aria-hidden="true">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 9b. GlassStackingCards                                              */
/* ------------------------------------------------------------------ */

export interface GlassStackingCardItem {
  id?: string;
  title?: ReactNode;
  content: ReactNode;
}

export interface GlassStackingCardsProps {
  items?: GlassStackingCardItem[];
  children?: ReactNode;
  /** Accessible name for the scroll region. */
  label?: string;
  /** Scroll container height in pixels. */
  height?: number;
  /** Visible offset each stacked card keeps at the top, in pixels. */
  peek?: number;
  className?: string;
  style?: CSSProperties;
}

/* Scroll driven card stack inside its own scroll container. Each
   card sticks near the top with a small peek offset, and as the
   next card arrives the covered card scales down and dims a touch,
   so depth reads without hiding text. The container is a focusable
   region for keyboard scrolling. Reduced motion renders a plain
   list with no sticky stacking and no scroll trap. */
export function GlassStackingCards({
  items,
  children,
  label = "Stacked cards",
  height = 440,
  peek = 14,
  className,
  style,
}: GlassStackingCardsProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frame = useRef(0);
  const cards: GlassStackingCardItem[] =
    items ?? (Array.isArray(children) ? children.map((child) => ({ content: child })) : children ? [{ content: children }] : []);

  const update = useCallback(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const rootTop = root.getBoundingClientRect().top;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const next = cardRefs.current[index + 1];
      if (!next) {
        card.style.transform = "";
        card.style.filter = "";
        return;
      }
      const stickyTop = 16 + index * peek;
      const nextTop = next.getBoundingClientRect().top - rootTop;
      const travel = Math.max(1, card.offsetHeight);
      const progress = clamp((stickyTop + travel - nextTop) / travel, 0, 1);
      const scale = 1 - progress * 0.055;
      card.style.transform = `scale(${scale.toFixed(4)}) translateY(${(-progress * 6).toFixed(1)}px)`;
      card.style.filter = progress > 0 ? `brightness(${(1 - progress * 0.14).toFixed(3)})` : "";
    });
  }, [peek, reduced]);

  useEffect(() => {
    update();
    const onResize = () => update();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(frame.current);
    };
  }, [update, cards.length]);

  const onScroll = () => {
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(update);
  };

  if (reduced) {
    return (
      <div className={cx("glassri-stack-cards", "glassri-stack-cards--static", className)} role="list" aria-label={label} style={style}>
        {cards.map((card, index) => (
          <div key={card.id ?? index} role="listitem" className="glassri-stack-cards__card">
            {card.title ? <div className="glassri-stack-cards__title">{card.title}</div> : null}
            <div className="glassri-stack-cards__body">{card.content}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cx("glassri-stack-cards", className)}
      role="region"
      aria-label={label}
      tabIndex={0}
      style={{ height, ...style }}
      onScroll={onScroll}
    >
      {cards.map((card, index) => (
        <div
          key={card.id ?? index}
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
          className="glassri-stack-cards__card glassri-stack-cards__card--sticky"
          style={{ top: 16 + index * peek, zIndex: index + 1 }}
        >
          {card.title ? <div className="glassri-stack-cards__title">{card.title}</div> : null}
          <div className="glassri-stack-cards__body">{card.content}</div>
        </div>
      ))}
      <div className="glassri-stack-cards__tail" aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 12a. GlassElasticLine                                               */
/* ------------------------------------------------------------------ */

export interface GlassElasticLineProps {
  /** Accessible name. Set interactive false for a purely decorative line. */
  label?: string;
  interactive?: boolean;
  /** Hit area height in pixels. The line rests at its center. */
  height?: number;
  className?: string;
  style?: CSSProperties;
}

/* A pluckable divider. Pointer drag bends the line toward the
   pointer as a quadratic curve, release springs it home with a
   damped oscillation. Arrow keys pluck it from the keyboard.
   Reduced motion, or interactive false, renders a static line. */
export function GlassElasticLine({
  label = "Elastic divider. Drag, or use arrow keys, to pluck.",
  interactive = true,
  height = 48,
  className,
  style,
}: GlassElasticLineProps) {
  const reduced = useReducedMotion();
  const [bend, setBend] = useState({ x: 50, y: 0 });
  const [dragging, setDragging] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const velocity = useRef({ x: 0, y: 0 });
  const bendRef = useRef(bend);
  bendRef.current = bend;
  const active = interactive && !reduced;

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  const springHome = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.033);
      last = now;
      const current = bendRef.current;
      const stiffness = 170;
      const damping = 9.5;
      velocity.current.x += (-(current.x - 50) * stiffness - velocity.current.x * damping) * dt;
      velocity.current.y += (-current.y * stiffness - velocity.current.y * damping) * dt;
      const next = {
        x: current.x + velocity.current.x * dt,
        y: current.y + velocity.current.y * dt,
      };
      setBend(next);
      if (Math.abs(next.x - 50) > 0.08 || Math.abs(next.y) > 0.08 || Math.abs(velocity.current.y) > 0.6) {
        frame.current = window.requestAnimationFrame(tick);
      } else {
        setBend({ x: 50, y: 0 });
        velocity.current = { x: 0, y: 0 };
      }
    };
    frame.current = window.requestAnimationFrame(tick);
  }, []);

  const bendFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / Math.max(1, rect.width)) * 100, 8, 92);
    const y = clamp(((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 36, -17, 17);
    velocity.current = { x: 0, y: 0 };
    setBend({ x, y });
  };

  const pluck = (direction: 1 | -1) => {
    window.cancelAnimationFrame(frame.current);
    setBend({ x: 50, y: direction * 13 });
    velocity.current = { x: 0, y: 0 };
    window.requestAnimationFrame(() => springHome());
  };

  const path = `M 0 20 Q ${bend.x.toFixed(2)} ${(20 + bend.y * 2).toFixed(2)} 100 20`;

  return (
    <div
      ref={rootRef}
      className={cx("glassri-elastic-line", className)}
      data-dragging={dragging || undefined}
      data-interactive={active || undefined}
      role={active ? "button" : "separator"}
      aria-label={active ? label : undefined}
      aria-hidden={active ? undefined : true}
      tabIndex={active ? 0 : undefined}
      style={{ height, ...style }}
      onPointerDown={
        active
          ? (event) => {
              if (event.button !== 0 && event.pointerType === "mouse") return;
              window.cancelAnimationFrame(frame.current);
              event.currentTarget.setPointerCapture(event.pointerId);
              setDragging(true);
              bendFromPointer(event);
            }
          : undefined
      }
      onPointerMove={active && dragging ? bendFromPointer : undefined}
      onPointerUp={
        active
          ? () => {
              setDragging(false);
              springHome();
            }
          : undefined
      }
      onPointerCancel={
        active
          ? () => {
              setDragging(false);
              springHome();
            }
          : undefined
      }
      onKeyDown={
        active
          ? (event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                pluck(1);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                pluck(-1);
              } else if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                pluck(1);
              }
            }
          : undefined
      }
    >
      <svg className="glassri-elastic-line__svg" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="glassri-elastic-line__glow" d={path} />
        <path className="glassri-elastic-line__path" d={path} />
      </svg>
      <span className="glassri-elastic-line__knob" aria-hidden="true" style={{ left: `${bend.x}%`, top: `${(50 + bend.y * 2.5).toFixed(2)}%` }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 12b. GlassLetterSwap                                                */
/* ------------------------------------------------------------------ */

export interface GlassLetterSwapProps {
  text: string;
  className?: string;
  style?: CSSProperties;
}

/* Letter roll on hover and keyboard focus. Each letter column
   rolls up one step with a small stagger, low amplitude, and the
   duplicate copy lands in the same place so layout never shifts.
   The real text stays available to assistive tech as visually
   hidden text while the rolling letters are hidden from it.
   Touch devices and reduced motion keep the label still. */
export function GlassLetterSwap({ text, className, style }: GlassLetterSwapProps) {
  return (
    <span className={cx("glassri-letter-swap", className)} style={style}>
      <span className="glassri-visually-hidden">{text}</span>
      <span className="glassri-letter-swap__visual" aria-hidden="true">
        {text.split("").map((char, index) => (
          <span key={`${char}-${index}`} className="glassri-letter-swap__column">
            <span
              className="glassri-letter-swap__strip"
              style={{ transitionDelay: `${Math.min(index, 18) * 22}ms` }}
            >
              <span className="glassri-letter-swap__letter">{char === " " ? "\u00A0" : char}</span>
              <span className="glassri-letter-swap__letter glassri-letter-swap__letter--echo">
                {char === " " ? "\u00A0" : char}
              </span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
