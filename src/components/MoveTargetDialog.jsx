import React, { useState } from "react";

const MoveTargetDialog = ({
  open,
  onClose,
  onConfirm,
  excludeId,
  title,
  treeData,
  t,
}) => {
  const [selected, setSelected] = useState(null);

  const isDescendant = (anc, des) => {
    if (anc === des) return true;
    const find = (nodes) => {
      for (const n of nodes) {
        if (n.id === des) return true;
        if (n.children && find(n.children)) return true;
      }
      return false;
    };
    return find(treeData.filter((n) => n.id === anc));
  };

  const renderTree = (nodes, level = 0) => {
    return nodes.map((node) => {
      if (excludeId === node.id) return null;
      const disabled =
        excludeId &&
        (node.id === excludeId || isDescendant(node.id, excludeId));
      return (
        <div key={node.id} style={{ marginLeft: level * 20 }}>
          <div
            style={{
              padding: "8px 12px",
              cursor: disabled ? "not-allowed" : "pointer",
              borderRadius: 28,
              backgroundColor:
                selected === node.id ? "var(--accent-light)" : "transparent",
              opacity: disabled ? 0.5 : 1,
              color: "var(--text-primary)",
            }}
            onClick={() => {
              if (!disabled) setSelected(node.id);
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18, verticalAlign: "middle", marginRight: 8 }}
            >
              folder
            </span>
            <span>{node.name}</span>
          </div>
          {node.children && renderTree(node.children, level + 1)}
        </div>
      );
    });
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1600,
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
          width: 360,
          maxHeight: "70vh",
          display: "flex",
          flexDirection: "column",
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
          {title}
        </h3>
        <div style={{ overflow: "auto", flex: 1, marginBottom: 20 }}>
          {renderTree(treeData)}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button
            onClick={onClose}
            className="m3-dialog-btn m3-dialog-btn-secondary"
          >
            {t.cancel}
          </button>
          <button
            onClick={() => {
              if (selected) onConfirm(selected);
            }}
            className="m3-dialog-btn m3-dialog-btn-primary"
          >
            {t.move}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveTargetDialog;
