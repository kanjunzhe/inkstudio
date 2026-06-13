import React, { useState, useEffect } from "react";

const iconList = [
  "📄",
  "✍️",
  "📝",
  "📚",
  "💡",
  "🎓",
  "🔬",
  "💻",
  "🎨",
  "📖",
  "✒️",
  "🗂️",
  "📁",
  "📌",
  "🔖",
  "📑",
];

const CategoryDialog = ({
  open,
  mode,
  targetCategory,
  parentId,
  initialName,
  initialIcon,
  onConfirm,
  onClose,
  t,
}) => {
  const [name, setName] = useState(initialName);
  const [icon, setIcon] = useState(initialIcon || "📁");

  useEffect(() => {
    setName(initialName);
    setIcon(initialIcon || "📁");
  }, [initialName, initialIcon]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        className="modal-fade-enter"
        style={{
          background: "var(--bg-tertiary)",
          borderRadius: 28,
          padding: 24,
          minWidth: 320,
          boxShadow: "var(--shadow-lg)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          style={{
            marginBottom: 16,
            fontWeight: 500,
            color: "var(--text-primary)",
          }}
        >
          {mode === "add"
            ? parentId
              ? t.addSubCategory
              : t.addSubCategory
            : t.rename}
        </h3>
        <div style={{ marginBottom: 16 }}>
          <label
            style={{
              display: "block",
              marginBottom: 8,
              color: "var(--text-secondary)",
            }}
          >
            {t.selectIcon}
          </label>
          <div className="icon-selector">
            {iconList.map((ic) => (
              <div
                key={ic}
                className={`icon-option ${icon === ic ? "selected" : ""}`}
                onClick={() => setIcon(ic)}
              >
                {ic}
              </div>
            ))}
          </div>
        </div>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.title}
          style={{
            width: "100%",
            marginBottom: 16,
            padding: "12px",
            borderRadius: 28,
            border: "1px solid var(--border-color)",
            fontSize: "1rem",
            background: "var(--bg-secondary)",
            color: "var(--text-primary)",
          }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button
            onClick={onClose}
            className="m3-dialog-btn m3-dialog-btn-secondary"
          >
            {t.cancel}
          </button>
          <button
            onClick={() => {
              if (name.trim()) onConfirm(name.trim(), icon);
            }}
            className="m3-dialog-btn m3-dialog-btn-primary"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryDialog;
