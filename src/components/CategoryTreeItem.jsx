import React, { useState, useRef } from "react";
import ContextMenu from "./ContextMenu";
import Tooltip from "./Tooltip";

const CategoryTreeItem = ({
  node,
  level,
  selectedId,
  onSelect,
  onExpandToggle,
  expandedSet,
  onAddSub,
  onEdit,
  onDelete,
  onMove,
  t,
}) => {
  const isExpanded = expandedSet.has(node.id);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;
  const [moreOpen, setMoreOpen] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null);
  const btnRef = useRef(null);
  const items = [
    {
      icon: "create_new_folder",
      label: t.addSubCategory,
      onClick: () => onAddSub(node.id),
    },
    { icon: "edit", label: t.rename, onClick: () => onEdit(node) },
    { icon: "drive_file_move", label: t.move, onClick: () => onMove(node) },
    { icon: "delete", label: t.delete, onClick: () => onDelete(node.id) },
  ];
  return (
    <div
      style={{ marginLeft: level * 16 }}
      onContextMenu={(e) => {
        e.preventDefault();
        setCtxMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <div
        className={`category-item ${isSelected ? "selected-category" : ""}`}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 12px",
          margin: "2px 4px",
          cursor: "pointer",
          minWidth: 0,
        }}
        onClick={() => onSelect(node.id)}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flex: 1,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <span
            style={{
              width: 26,
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            {hasChildren && (
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 18, cursor: "pointer" }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExpandToggle(node.id);
                }}
              >
                {isExpanded ? "expand_more" : "chevron_right"}
              </span>
            )}
          </span>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 20, flexShrink: 0 }}
          >
            folder
          </span>
          <Tooltip text={node.name}>
            <span
              style={{
                flex: 1,
                fontWeight: isSelected ? 500 : 400,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {node.icon ? node.icon + " " + node.name : node.name}
            </span>
          </Tooltip>
        </div>
        <span
          ref={btnRef}
          className="material-symbols-outlined"
          style={{ fontSize: 20, cursor: "pointer", flexShrink: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            setMoreOpen(true);
          }}
        >
          more_vert
        </span>
      </div>
      {moreOpen && (
        <ContextMenu
          x={btnRef.current?.getBoundingClientRect().right - 160}
          y={btnRef.current?.getBoundingClientRect().bottom + 4}
          items={items}
          onClose={() => setMoreOpen(false)}
        />
      )}
      {ctxMenu && (
        <ContextMenu
          x={ctxMenu.x}
          y={ctxMenu.y}
          items={items}
          onClose={() => setCtxMenu(null)}
        />
      )}
      {isExpanded &&
        node.children.map((child) => (
          <CategoryTreeItem
            key={child.id}
            node={child}
            level={level + 1}
            selectedId={selectedId}
            onSelect={onSelect}
            onExpandToggle={onExpandToggle}
            expandedSet={expandedSet}
            onAddSub={onAddSub}
            onEdit={onEdit}
            onDelete={onDelete}
            onMove={onMove}
            t={t}
          />
        ))}
    </div>
  );
};

export default CategoryTreeItem;
