import React, { useRef, useState, useEffect, useCallback } from "react";

/**
 * BottomSheet (mobile‑first)
 * ---------------------------------------
 * Reusable, swipeable bottom sheet used by all game pages.
 *
 * Props:
 *  - open (bool)                : controlled open/closed state
 *  - onOpenChange (fn<bool>)    : state setter (receives target open state)
 *  - children (node)            : sheet content
 *  - minHeight (number)         : visible "peek" height when closed (default 64)
 *  - className (string)         : extra classes for sheet container
 *  - handleClassName (string)   : extra classes for the handle/header button
 *  - labelClosed (string)       : text shown when sheet is closed (default "More info")
 *  - labelOpen (string)         : text shown when sheet is open (default "Hide info")
 *
 * Behavior:
 *  - Tap the handle or overlay to toggle.
 *  - Drag up/down to open/close; snaps at halfway.
 *  - No flicker on first render or content reflow; animations only on user/state changes.
 */
export default function BottomSheet({
  open,
  onOpenChange,
  children,
  minHeight = 64,
  className = "",
  handleClassName = "",
  labelClosed = "More info",
  labelOpen = "Hide info",
}) {
  const sheetRef = useRef(null);
  // For restoring focus to whatever opened the sheet
  const previouslyFocusedElRef = useRef(null);

  const startY = useRef(0);
  const currentY = useRef(0);

  const [translate, setTranslate] = useState(0);
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [measured, setMeasured] = useState(false); // gate animations until first layout

  // ---- Measure helpers ------------------------------------------------------
  const measureAndSet = (animate = false) => {
    const el = sheetRef.current;
    if (!el) return;

    const h = el.getBoundingClientRect().height;
    const closedOffset = Math.max(0, h - minHeight);

    setMaxTranslate(closedOffset);

    // Apply transition only when requested (after first layout or user change)
    if (animate) {
      el.style.transition = "transform 180ms ease";
      setTranslate(open ? 0 : closedOffset);
      // clear transition after it runs
      window.setTimeout(() => {
        if (el) el.style.transition = "";
      }, 200);
    } else {
      // No transition: immediate layout (prevents flicker)
      const prev = el.style.transition;
      el.style.transition = "none";
      setTranslate(open ? 0 : closedOffset);
      // allow browser to apply style then clear
      requestAnimationFrame(() => {
        if (el) el.style.transition = prev || "";
      });
    }
  };

  // Initial measure (no animation) — handles StrictMode double invoke safely
  useEffect(() => {
    // wait a frame for fonts/layout to settle
    const id = requestAnimationFrame(() => {
      measureAndSet(false);
      setMeasured(true);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minHeight]);

  // Animate only when `open` changes AFTER initial measure
  useEffect(() => {
    if (!measured) return;
    measureAndSet(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, measured, minHeight]);

  // Observe size changes (content updates, responsive reflows) WITHOUT animating
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      // keep current logical state (open/closed), but recompute offsets
      measureAndSet(false);
    });

    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measured, minHeight]);

  // Overlay opacity based on how far open we are
  const openness = maxTranslate === 0 ? 0 : 1 - translate / maxTranslate;
  // Move focus into the sheet on open; restore on close
  useEffect(() => {
    if (!open) return;
    previouslyFocusedElRef.current = document.activeElement;
    const t = setTimeout(() => sheetRef.current?.focus?.(), 0);
    return () => clearTimeout(t);
  }, [open]);

  // ESC to close (keep your existing body-scroll lock effect as-is)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onOpenChange?.(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocusedElRef.current?.focus?.();
    };
  }, [open, onOpenChange]);

  // ---- Touch drag handlers --------------------------------------------------
  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    currentY.current = translate;
  };
  const onTouchMove = (e) => {
    const dy = e.touches[0].clientY - startY.current;
    const next = Math.min(Math.max(0, currentY.current + dy), maxTranslate);
    setTranslate(next);
  };
  const onTouchEnd = () => {
    const shouldOpen = translate < maxTranslate / 2;
    onOpenChange?.(shouldOpen);
  };

  // Mouse drag (desktop)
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
    const next = Math.min(Math.max(0, currentY.current + dy), maxTranslate);
    setTranslate(next);
  };
  const onMouseUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
    const shouldOpen = translate < maxTranslate / 2;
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

  const toggle = () => onOpenChange?.(!open);

  // Prevent body scroll while sheet is open
  useEffect(() => {
    if (openness > 0.01) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [openness]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-30 transition-opacity ${
          openness > 0 ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{ background: `rgba(16, 24, 40, ${0.5 * openness})` }}
        onClick={() => onOpenChange?.(false)}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={open ? labelOpen : labelClosed}
        tabIndex={-1}
        onKeyDown={trapFocus}
        className={`fixed inset-x-0 bottom-0 z-40 rounded-t-3xl bg-white shadow-[0_-10px_30px_rgba(16,24,40,0.12)] ${className}`}
        style={{
          transform: `translateY(${translate}px)`,
          willChange: "transform",
          touchAction: "none",
          // hide until first non-animated layout is done => no flash
          visibility: measured ? "visible" : "hidden",
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Handle + label (tap/drag area) */}
        <button
          type="button"
          onClick={toggle}
          onMouseDown={onMouseDown}
          aria-expanded={open}
          aria-controls="bottom-sheet-content"
          className={`w-full select-none pt-3 pb-2 flex flex-col items-center ${handleClassName}`}
        >
          <span className="h-1.5 w-12 rounded-full bg-slate-300" />
          <span className="mt-2 text-[13px] font-medium text-slate-500">
            {open ? labelOpen : labelClosed}
          </span>
        </button>

        {/* Content */}
        <div id="bottom-sheet-content" className="px-4 pb-6">
          {children}
        </div>
      </div>
    </>
  );
}
