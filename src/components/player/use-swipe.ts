import { useRef, type TouchEvent } from "react";

export function useSwipe(axis: "x" | "y", swipe: (delta: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const consumed = useRef(false);
  return {
    onTouchStart(event: TouchEvent) {
      const finger = event.touches[0];
      consumed.current = false;
      start.current = event.touches.length === 1 && finger ? { x: finger.clientX, y: finger.clientY } : null;
    },
    onTouchCancel() { start.current = null; },
    onTouchEnd(event: TouchEvent) {
      const finger = event.changedTouches[0];
      if (!finger || !start.current) return;
      const dx = finger.clientX - start.current.x;
      const dy = finger.clientY - start.current.y;
      start.current = null;
      const [main, cross] = axis === "x" ? [dx, dy] : [dy, dx];
      if (Math.abs(main) < 55 || Math.abs(main) < 1.25 * Math.abs(cross)) return;
      consumed.current = true;
      swipe(main);
    },
    onClickCapture(event: React.MouseEvent) {
      if (!consumed.current || event.detail === 0) return;
      consumed.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
