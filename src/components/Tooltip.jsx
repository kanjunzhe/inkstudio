import React, { useState, useRef } from "react";

const Tooltip = ({ children, text }) => {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const timeout = useRef(null);
  const onEnter = () => {
    if (!ref.current) return;
    if (ref.current.scrollWidth > ref.current.clientWidth) {
      const rect = ref.current.getBoundingClientRect();
      setPos({ x: rect.left + rect.width / 2, y: rect.top - 8 });
      timeout.current = setTimeout(() => setShow(true), 500);
    }
  };
  const onLeave = () => {
    if (timeout.current) clearTimeout(timeout.current);
    setShow(false);
  };
  return (
    <span
      ref={ref}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        display: "inline-block",
        width: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {children}
      {show && (
        <div
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y,
            transform: "translateX(-50%) translateY(-100%)",
            background: "#1c1b1f",
            color: "white",
            padding: "6px 12px",
            borderRadius: "8px",
            fontSize: "0.8rem",
            maxWidth: "280px",
            wordBreak: "break-word",
            whiteSpace: "normal",
            zIndex: 2000,
            pointerEvents: "none",
          }}
        >
          {text}
        </div>
      )}
    </span>
  );
};

export default Tooltip;
