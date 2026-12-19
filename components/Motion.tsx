"use client";
// Culinaria motion helpers (Dec 2026). Every effect respects "reduce motion":
// the interface works the same, it just doesn't move.
import { useId, useLayoutEffect, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import "./Motion.css";

const OUT = "cubic-bezier(.22,1,.36,1)";
const SPRING_FALLBACK = "cubic-bezier(.34,1.56,.64,1)";
const SPRING =
  "linear(0,.009,.035 2.1%,.141 4.4%,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121 24%,1.149 26.3%,1.159,1.163 30.6%,1.154 33%,1.129 35.6%,1.051 42.1%,1.017 45.4%,.991 48.6%,.977 51.5%,.974 54.6%,.975 57.8%,.982 61.3%,1.003 71.6%,1.008 78.4%,1.001 98.3%,1)";

export const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const spring = () =>
  typeof CSS !== "undefined" && CSS.supports?.("transition-timing-function", "linear(0,1)") ? SPRING : SPRING_FALLBACK;

/** Keeps a `.mo-ind` element inside `ref` under the child matching `selector`, gliding (with a stretch) when it moves. */
export function useGlide(ref: RefObject<HTMLElement | null>, selector: string, deps: unknown[]) {
  const placed = useRef(false);
  useLayoutEffect(() => {
    const box = ref.current;
    const ind = box?.querySelector<HTMLElement>(":scope > .mo-ind");
    if (!box || !ind) return;
    const place = (animate: boolean) => {
      const target = box.querySelector<HTMLElement>(selector);
      if (!target) { ind.style.opacity = "0"; return; }
      const to = { l: target.offsetLeft, t: target.offsetTop, w: target.offsetWidth, h: target.offsetHeight };
      const from = { l: ind.offsetLeft, t: ind.offsetTop, w: ind.offsetWidth };
      if (animate && !reducedMotion() && from.w && from.t === to.t && ind.style.opacity !== "0") {
        const l = Math.min(from.l, to.l), w = Math.max(from.l + from.w, to.l + to.w) - l;
        ind.animate(
          [{ left: `${from.l}px`, width: `${from.w}px` }, { left: `${l}px`, width: `${w}px`, offset: 0.45 }, { left: `${to.l}px`, width: `${to.w}px` }],
          { duration: 420, easing: OUT },
        );
      }
      Object.assign(ind.style, { left: `${to.l}px`, top: `${to.t}px`, width: `${to.w}px`, height: `${to.h}px`, opacity: "1" });
    };
    place(placed.current);
    placed.current = true;
    // Watch the items too: a fixed-width row doesn't resize when a label changes length.
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    Array.from(box.children).forEach(child => { if (child !== ind) ro.observe(child); });
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * FLIP for lists: children of `ref` with a `data-flip` key glide to their new place when items
 * are added, removed or reordered, and new items fade in.
 */
export function useFlip(ref: RefObject<HTMLElement | null>, deps: unknown[]) {
  const last = useRef<Map<string, DOMRect>>(new Map());
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const next = new Map<string, DOMRect>();
    const first = last.current.size > 0;
    box.querySelectorAll<HTMLElement>(":scope > [data-flip]").forEach(el => {
      const key = el.dataset.flip!;
      const r = el.getBoundingClientRect();
      next.set(key, r);
      if (!first || reducedMotion()) return;
      const prev = last.current.get(key);
      if (!prev) {
        el.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: OUT });
        return;
      }
      const dx = prev.left - r.left, dy = prev.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) {
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 480, easing: spring() });
      }
    });
    last.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Fades an element out (slide right, slight shrink) before `remove` runs. */
export function exitThen(el: Element | null | undefined, remove: () => void) {
  const node = el as HTMLElement | null | undefined;
  if (node?.dataset.moLeaving) return; // already on its way out: ignore repeat clicks
  if (!node || reducedMotion()) { remove(); return; }
  node.dataset.moLeaving = "1";
  const anim = node.animate(
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(24px) scale(.97)" }],
    { duration: 220, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" },
  );
  const done = () => {
    // Commit the removal first, then drop the faded-out state: React may reuse this
    // DOM node for the next item, which must not stay invisible.
    flushSync(remove);
    anim.cancel();
    delete node.dataset.moLeaving;
  };
  anim.finished.then(done, done);
}

/** Switches theme with a circle that spreads from the button that was pressed. */
export function themeWipe(event: { clientX: number; clientY: number; currentTarget: EventTarget }, apply: (root: HTMLElement) => void) {
  const root = document.documentElement;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reducedMotion()) { apply(root); return; }
  const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const x = event.clientX || r.left + r.width / 2, y = event.clientY || r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("mo-wiping");
  const vt = doc.startViewTransition(() => flushSync(() => apply(root)));
  vt.ready
    .then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 620, easing: OUT, pseudoElement: "::view-transition-new(root)" },
    ).finished)
    .catch(() => {})
    .finally(() => root.classList.remove("mo-wiping"));
}

/** Heart that fills with liquid when `filled` is true. */
export function LiquidHeart({ filled }: { filled: boolean }) {
  const d = "M16 28.5S2 19.6 2 10.2C2 5.6 5.5 2 9.8 2c2.7 0 4.9 1.4 6.2 3.5C17.3 3.4 19.5 2 22.2 2 26.5 2 30 5.6 30 10.2 30 19.6 16 28.5 16 28.5z";
  const id = `lh-${useId().replace(/:/g, "")}`;
  return (
    <svg className={`mo-heart${filled ? " on" : ""}`} viewBox="0 0 32 30" aria-hidden="true">
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><g className="mo-heart-liq"><path className="mo-heart-wave" d="M0 3q4-3 8 0t8 0 8 0 8 0 8 0 8 0V40H0z" /></g></g>
      <path className="mo-heart-out" d={d} />
    </svg>
  );
}

/** A tick drawn like a pen stroke. */
export function DrawnTick({ className = "" }: { className?: string }) {
  return (
    <svg className={`mo-tick ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Rolls each digit of an already formatted number (separators stay put). */
export function Odometer({ text }: { text: string }) {
  const chars = [...text];
  return (
    <span className="mo-odo">
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => {
        const key = chars.length - i;
        if (!/\d/.test(ch)) return <span key={`s${key}`} aria-hidden="true">{ch}</span>;
        return (
          <span key={`d${key}`} className="mo-odo-c" aria-hidden="true">
            <span className="mo-odo-s" style={{ transform: `translateY(${-Number(ch) * 1.1}em)` }}>
              {"0123456789".split("").map(n => <i key={n}>{n}</i>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
