// src/components/TopSheet.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";

/**
 * TopSheet — modal sheet that slides DOWN from the top (no flicker).
 * Matches the look/feel of BottomSheet but inverted.
 *
 * Props:
 *  - open: boolean
 *  - onOpenChange(nextOpen: boolean)
 *  - className?: string (extra classes on the sheet)
 *  - children
 *  - labelClosed?: string (default: "Settings")
 *  - labelOpen?: string (default: "Swipe up to close")
 */
export default function TopSheet({
  open,
  onOpenChange,
  className = "",
  children,
  labelClosed = "Settings",
  labelOpen = "Swipe up to close",
}) {
  const sheetRef = useRef(null);
  const startY = useRef(0);
  const currentY = useRef(0);
  // For restoring focus to whatever opened the sheet
  const previouslyFocusedElRef = useRef(null);


  const [translate, setTranslate] = useState(0);
  const [maxTranslate, setMaxTranslate] = useState(0); // how far it must travel to be fully hidden (negative)
  const [measured, setMeasured] = useState(false);

  const measureAndSet = (animate = false) => {
    const el = sheetRef.current;
    if (!el) return;
    const h = el.getBoundingClientRect().height;
    const closedOffset = -h; // fully above the viewport when closed
    setMaxTranslate(closedOffset);

    if (animate) {
      el.style.transition = "transform 180ms ease";
      setTranslate(open ? 0 : closedOffset);
      window.setTimeout(() => {
        if (el) el.style.transition = "";
      }, 200);
    } else {
      const prev = el.style.transition;
      el.style.transition = "none";
      setTranslate(open ? 0 : closedOffset);
      requestAnimationFrame(() => {
        if (el) el.style.transition = prev || "";
      });
    }
  };

  // Initial measure — no animation
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      measureAndSet(false);
      setMeasured(true);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate only when open changes after measure
  useEffect(() => {
    if (!measured) return;
    measureAndSet(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, measured]);

  // Keep layout in sync if content height changes (no animation)
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measureAndSet(false));
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measured]);

  // Overlay opacity (0..1) based on how open we are
  const openness = maxTranslate === 0 ? 0 : 1 - Math.abs(translate / maxTranslate);
  
  // Move focus into the sheet on open; restore focus on close
  useEffect(() => {
    if (!open) return;
    previouslyFocusedElRef.current = document.activeElement;
    // focus the panel itself
    const t = setTimeout(() => sheetRef.current?.focus?.(), 0);
    return () => clearTimeout(t);
  }, [open]);

  // ESC to close + scroll lock while open
  useEffect(() => {
    if (!open) return;

    const onKey = (e) => { if (e.key === "Escape") onOpenChange?.(false); };
    window.addEventListener("keydown", onKey);

    // lock background scroll (iOS-safe)
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      // restore focus to the opener
      previouslyFocusedElRef.current?.focus?.();
    };
  }, [open, onOpenChange]);

  // Touch drag handlers (drag UP to close, DOWN to open more)
  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    currentY.current = translate;
  };
  const onTouchMove = (e) => {
    const dy = e.touches[0].clientY - startY.current;
    // Moving finger DOWN should increase translate toward 0
    // Moving UP should decrease translate toward negative (closedOffset)
    let next = currentY.current + dy;
    if (next > 0) next = 0;
    if (next < maxTranslate) next = maxTranslate;
    setTranslate(next);
  };
  const onTouchEnd = () => {
    const shouldOpen = Math.abs(translate) < Math.abs(maxTranslate) / 2;
    onOpenChange?.(shouldOpen);
  };

  // Mouse drag for desktop
  const dragging = useRef(false);
  const onMouseDown = (e) => {
    dragging.current = true;
    startY.current = e.clientY;
    currentY.current = translate;
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };
  const onMouseMove = (e) => {
    if (!dragging.current) return;
    const dy = e.clientY - startY.current;
    let next = currentY.current + dy;
    if (next > 0) next = 0;
    if (next < maxTranslate) next = maxTranslate;
    setTranslate(next);
  };
  const onMouseUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
    const shouldOpen = Math.abs(translate) < Math.abs(maxTranslate) / 2;
    onOpenChange?.(shouldOpen);
  };
  
  // Trap focus within the sheet panel
  const trapFocus = useCallback((e) => {
    if (e.key !== "Tab" || !sheetRef.current) return;
    const focusables = sheetRef.current.querySelectorAll(
      [
        "a[href]",
        "area[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])",
      ].join(",")
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last  = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }, []);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 transition-opacity ${
          openness > 0 ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{ background: `rgba(16, 24, 40, ${0.5 * openness})` }}
        onClick={() => onOpenChange?.(false)}
        aria-hidden="true"
      />

      {/* The sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={open ? labelOpen : labelClosed}
        tabIndex={-1}
        onKeyDown={trapFocus}
        className={`fixed inset-x-0 top-0 z-50 rounded-b-3xl bg-white shadow-[0_10px_30px_rgba(16,24,40,0.12)] ${className}`}
        style={{
          transform: `translateY(${translate}px)`,
          willChange: "transform",
          visibility: measured ? "visible" : "hidden",
          touchAction: "none",
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Content area */}
        <div className="px-4 pt-4 pb-2">{children}</div>

        {/* Bottom handle + label (mirrors BottomSheet) */}
        <button
          type="button"
          onClick={() => onOpenChange?.(!open)}
          onMouseDown={onMouseDown}
          aria-expanded={open}
          className="w-full select-none pt-2 pb-4 flex flex-col items-center"
        >
          <span className="h-1.5 w-12 rounded-full bg-slate-300" />
          <span className="mt-2 text-[13px] font-medium text-slate-500">
            {open ? labelOpen : labelClosed}
          </span>
        </button>
      </div>
    </>
  );
}
