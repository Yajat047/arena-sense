"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const EASE = "power2.out";

/**
 * Reveal a container on mount and stagger any `.as-reveal` children inside it.
 * Returns a ref to attach to the scope element.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  deps: unknown[] = []
) {
  const scope = useRef<T>(null);

  useEffect(() => {
    if (!scope.current) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".as-reveal");
      if (items.length) {
        gsap.from(items, {
          opacity: 0,
          y: 16,
          duration: 0.4,
          ease: EASE,
          stagger: 0.06,
        });
      } else {
        gsap.from(scope.current, {
          opacity: 0,
          y: 8,
          duration: 0.3,
          ease: EASE,
        });
      }
    }, scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}

/** Animate a numeric value counting up. Attach ref to a text node. */
export function useCountUp(
  target: number,
  { decimals = 0, duration = 1.1 }: { decimals?: number; duration?: number } = {}
) {
  const ref = useRef<HTMLSpanElement>(null);
  const current = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Animate from the last displayed value so live updates don't restart at 0.
    const obj = { v: current.current };
    const tween = gsap.to(obj, {
      v: target,
      duration,
      ease: "power1.out",
      onUpdate: () => {
        current.current = obj.v;
        el.textContent = obj.v.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      },
    });
    return () => {
      tween.kill();
    };
  }, [target, decimals, duration]);

  return ref;
}

/** Infinite soft pulse (for live indicators). */
export function usePulse<T extends HTMLElement = HTMLSpanElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tween = gsap.to(el, {
      opacity: 0.35,
      repeat: -1,
      yoyo: true,
      duration: 1.5,
      ease: "sine.inOut",
    });
    return () => {
      tween.kill();
    };
  }, []);
  return ref;
}
