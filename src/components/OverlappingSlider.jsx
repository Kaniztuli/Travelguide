// OverlappingSlider: cards that overlap each other. Drag, swipe, click a card
// or use the arrows. This is the plain React + CSS version of the "Overlapping
// Slider" you chose (no Tailwind, no shadcn, no extra package needed).
//
//   <OverlappingSlider
//     items={list}
//     renderItem={(item, index, isActive) => <MyCard item={item} />}
//     cardWidth={340}
//     cardHeight={460}
//   />

import { useLayoutEffect, useRef, useState } from "react";

// How far one card moves when the slider goes to the next card
export function sliderStep(cardWidth, overlapFactor, cardGap) {
  return Math.round(cardWidth - cardWidth * overlapFactor + cardGap);
}

// After a drag, decides which card to stop on (a fast swipe goes further)
export function snapSliderIndex(offsetX, step, velocity, total) {
  if (total <= 1) return 0;
  let index = -offsetX / step;
  if (velocity < -350) index = Math.ceil(index);
  else if (velocity > 350) index = Math.floor(index);
  else index = Math.round(index);
  return Math.max(0, Math.min(index, total - 1));
}

// diff = index - activeExact. Cards on the left shrink a little and sink down.
export function cardLeave(diff) {
  const t = Math.min(1, Math.max(0, -diff));
  return { scale: 1 - t * 0.16, y: t * 36, rotate: 0 };
}

const clampIndex = (value, total) => Math.max(0, Math.min(value, total - 1));

function Chevron({ direction }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OverlappingSlider({
  items,
  renderItem,
  cardWidth = 340,
  cardHeight = 460,
  overlapFactor = 0.04,
  cardGap = 18,
  maxRotation = 0,
  transformOrigin = "50% 90%",
  showDots = true,
  showArrows = true,
  className = "",
  onActiveChange,
}) {
  const total = items.length;
  const step = sliderStep(cardWidth, overlapFactor, cardGap);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const dragRef = useRef({
    down: false,
    startX: 0,
    origin: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: 0,
  });

  // Moves the track and gives every card its size, height and tilt
  const apply = (x, animate) => {
    offsetRef.current = x;
    const track = trackRef.current;
    if (!track) return;

    const transition = animate ? "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    track.style.transition = transition;
    track.style.setProperty("--ox", `${x}px`);

    const activeExact = -x / step;

    for (let i = 0; i < track.children.length; i++) {
      const card = track.children[i];
      const diff = i - activeExact;
      const leave = cardLeave(diff);
      const rotate = maxRotation
        ? Math.min(Math.max(diff * 1.6, -maxRotation), maxRotation)
        : 0;

      card.style.transition = transition;
      card.style.zIndex = String(i);
      card.style.setProperty("--y", `${leave.y}px`);
      card.style.setProperty("--r", `${rotate}deg`);
      card.style.setProperty("--s", String(leave.scale));
    }
  };

  const setActive = (index) => {
    activeRef.current = index;
    setActiveIndex(index);
    if (onActiveChange) onActiveChange(index);
  };

  const goTo = (index) => {
    const next = clampIndex(index, total);
    setActive(next);
    apply(-next * step, true);
  };

  // Paint again when the card size changes (for example on a phone)
  useLayoutEffect(() => {
    apply(-activeRef.current * step, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardWidth, cardHeight, overlapFactor, cardGap, maxRotation, total]);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    // Buttons and links inside a card must work normally (no dragging from them)
    if (event.target.closest("a, button")) return;

    const drag = dragRef.current;
    drag.down = true;
    drag.startX = event.clientX;
    drag.origin = offsetRef.current;
    drag.lastX = event.clientX;
    drag.lastT = performance.now();
    drag.velocity = 0;
    drag.moved = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.down) return;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.velocity = ((event.clientX - drag.lastX) / dt) * 1000;
    drag.lastX = event.clientX;
    drag.lastT = now;
    drag.moved = Math.max(drag.moved, Math.abs(event.clientX - drag.startX));

    const x = drag.origin + (event.clientX - drag.startX);
    apply(x, false);

    const predicted = clampIndex(Math.round(-x / step), total);
    if (predicted !== activeRef.current) setActive(predicted);
  };

  const onPointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag.down) return;
    drag.down = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    goTo(snapSliderIndex(offsetRef.current, step, drag.velocity, total));
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") goTo(activeRef.current - 1);
    if (event.key === "ArrowRight") goTo(activeRef.current + 1);
  };

  return (
    <div className={`os-root ${className}`}>
      <div
        className="os-viewport"
        style={{ minHeight: cardHeight + 72 }}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={trackRef} className="os-track">
          {items.map((item, index) => (
            <div
              key={item.id !== undefined ? item.id : index}
              className="os-slide"
              style={{
                width: cardWidth,
                height: cardHeight,
                marginRight: cardGap - cardWidth * overlapFactor,
                zIndex: index,
                transformOrigin,
                transform:
                  "translateY(var(--y, 0px)) rotate(var(--r, 0deg)) scale(var(--s, 1))",
              }}
              onClick={() => {
                if (dragRef.current.moved < 8) goTo(index);
              }}
            >
              {renderItem(item, index, activeIndex === index)}
            </div>
          ))}
        </div>
      </div>

      {(showDots || showArrows) && total > 1 && (
        <div className="os-controls">
          {showArrows && (
            <div className="os-arrows">
              <button
                type="button"
                className="os-arrow"
                aria-label="Previous place"
                disabled={activeIndex === 0}
                onClick={() => goTo(activeIndex - 1)}
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                className="os-arrow"
                aria-label="Next place"
                disabled={activeIndex === total - 1}
                onClick={() => goTo(activeIndex + 1)}
              >
                <Chevron direction="right" />
              </button>
            </div>
          )}

          {showDots && (
            <div className="os-dots">
              {items.map((item, index) => (
                <button
                  key={item.id !== undefined ? item.id : index}
                  type="button"
                  className={`os-dot ${activeIndex === index ? "active" : ""}`}
                  onClick={() => goTo(index)}
                  aria-label={`Go to place ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OverlappingSlider;
