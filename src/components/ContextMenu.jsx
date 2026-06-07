import React, { useState, useEffect, useRef } from "react";

const ContextMenu = ({ x, y, items, onClose }) => {
  const [closing, setClosing] = useState(false);
  const ref = useRef(null);
  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 100);
  };
  useEffect(() => {
    const click = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handleClose();
    };
    const key = (e) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`menu-popup ${closing ? "menu-popup-closing" : ""}`}
      style={{ position: "fixed", left: x, top: y }}
    >
      {items.map((item, idx) => (
        <div
          key={idx}
          className="menu-item"
          onClick={() => {
            item.onClick();
            handleClose();
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
            {item.icon}
          </span>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;
