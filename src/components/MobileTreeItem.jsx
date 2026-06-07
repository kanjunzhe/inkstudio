import React from "react";

const MobileTreeItem = ({
  node,
  level,
  onSelect,
  expandedSet,
  onToggle,
  artsMap,
  onArticleSelect,
}) => {
  const isExpanded = expandedSet.has(node.id);
  const hasChildren = node.children && node.children.length > 0;
  const arts = artsMap[node.id] || [];

  return (
    <div className="mobile-tree-item" style={{ marginLeft: level * 16 }}>
      <div className="mobile-tree-header" onClick={() => onSelect(node.id)}>
        {hasChildren && (
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 18, cursor: "pointer" }}
            onClick={(e) => {
              e.stopPropagation();
              onToggle(node.id);
            }}
          >
            {isExpanded ? "expand_more" : "chevron_right"}
          </span>
        )}
        {!hasChildren && <span style={{ width: 24 }}></span>}
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
          folder
        </span>
        <span style={{ fontWeight: 500 }}>
          {node.icon ? node.icon + " " + node.name : node.name}
        </span>
      </div>
      {isExpanded &&
        node.children.map((child) => (
          <MobileTreeItem
            key={child.id}
            node={child}
            level={level + 1}
            onSelect={onSelect}
            expandedSet={expandedSet}
            onToggle={onToggle}
            artsMap={artsMap}
            onArticleSelect={onArticleSelect}
          />
        ))}
      {isExpanded &&
        arts.map((art) => (
          <div
            key={art.id}
            style={{
              marginLeft: (level + 1) * 16 + 24,
              padding: "6px 0",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
            onClick={() => onArticleSelect(art)}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18 }}
            >
              description
            </span>
            <span>{art.title}</span>
          </div>
        ))}
    </div>
  );
};

export default MobileTreeItem;
