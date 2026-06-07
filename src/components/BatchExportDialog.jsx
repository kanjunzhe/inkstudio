import React, { useState, useMemo } from "react";

const BatchExportDialog = ({
  open,
  onClose,
  categories,
  articles,
  treeData,
  t,
  onExport,
}) => {
  const [selectedIds, setSelectedIds] = useState({});
  const [format, setFormat] = useState("json");
  const [expanded, setExpanded] = useState(new Set());

  const getAllArticlesInCategory = (catId) => {
    let result = articles.filter((a) => a.categoryId === catId);
    const children = categories.filter((c) => c.parentId === catId);
    children.forEach((child) => {
      result = result.concat(getAllArticlesInCategory(child.id));
    });
    return result;
  };

  const directMap = useMemo(() => {
    const m = {};
    categories.forEach((cat) => {
      m[cat.id] = getAllArticlesInCategory(cat.id);
    });
    return m;
  }, [categories, articles]);

  const getAllArticleIdsInCategory = (catId) =>
    directMap[catId].map((a) => a.id);

  const toggleCat = (catId) => {
    const ids = getAllArticleIdsInCategory(catId);
    const all = ids.length && ids.every((id) => selectedIds[id]);
    const ns = { ...selectedIds };
    if (all) ids.forEach((id) => delete ns[id]);
    else ids.forEach((id) => (ns[id] = true));
    setSelectedIds(ns);
  };

  const toggleArt = (id) => {
    const ns = { ...selectedIds };
    if (ns[id]) delete ns[id];
    else ns[id] = true;
    setSelectedIds(ns);
  };

  const selectAll = () => {
    const all = {};
    articles.forEach((a) => (all[a.id] = true));
    setSelectedIds(all);
  };

  const deselectAll = () => setSelectedIds({});

  const confirm = () => {
    const sel = Object.keys(selectedIds);
    const selectedArts = articles.filter((a) => sel.includes(a.id));
    if (!selectedArts.length) return alert("请至少选择一篇文章");
    onExport(selectedArts, format);
    onClose();
  };

  const toggleExpand = (id) => {
    const ns = new Set(expanded);
    if (ns.has(id)) ns.delete(id);
    else ns.add(id);
    setExpanded(ns);
  };

  const renderTree = (nodes, level = 0) => {
    return nodes.map((node) => {
      const artsInNode = directMap[node.id] || [];
      const hasChildren = node.children && node.children.length > 0;
      const isExp = expanded.has(node.id);
      const ids = artsInNode.map((a) => a.id);
      const some = ids.some((id) => selectedIds[id]);
      const all = ids.length && ids.every((id) => selectedIds[id]);
      const ind = some && !all;
      return (
        <div key={node.id}>
          <div
            className="tree-checkbox-item"
            style={{ marginLeft: level * 20 }}
          >
            {hasChildren && (
              <span
                className="tree-toggle-icon material-symbols-outlined"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(node.id);
                }}
              >
                {isExp ? "expand_more" : "chevron_right"}
              </span>
            )}
            {!hasChildren && <span style={{ width: 24 }}></span>}
            <input
              type="checkbox"
              checked={all}
              ref={(el) => el && (el.indeterminate = ind)}
              onChange={() => toggleCat(node.id)}
            />
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 20 }}
            >
              folder
            </span>
            <span>
              {node.name} ({artsInNode.length})
            </span>
          </div>
          {isExp &&
            node.children &&
            node.children.map((c) => renderTree([c], level + 1))}
          {isExp &&
            artsInNode.map((art) => (
              <div key={art.id} style={{ marginLeft: (level + 1) * 20 + 24 }}>
                <div
                  className="tree-checkbox-item"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleArt(art.id);
                  }}
                >
                  <span style={{ width: 24 }}></span>
                  <input
                    type="checkbox"
                    checked={!!selectedIds[art.id]}
                    onChange={() => {}}
                  />
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                  >
                    description
                  </span>
                  <span>{art.title}</span>
                </div>
              </div>
            ))}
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
        zIndex: 1700,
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
          width: "90%",
          maxWidth: 700,
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "var(--shadow-lg)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border-color)",
          }}
        >
          <h3
            style={{
              fontSize: "1.5rem",
              fontWeight: 500,
              color: "var(--text-primary)",
            }}
          >
            {t.batchExportTitle}
          </h3>
          <div className="batch-actions">
            <button onClick={selectAll} className="action-btn">
              {t.selectAll}
            </button>
            <button onClick={deselectAll} className="action-btn">
              {t.deselectAll}
            </button>
          </div>
        </div>
        <div
          className="export-modal-body"
          style={{ overflow: "auto", padding: "16px 24px", flex: 1 }}
        >
          {renderTree(treeData)}
        </div>
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span>{t.exportFormat}:</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "32px",
                border: "1px solid var(--border-color)",
                background: "var(--surface)",
                color: "var(--text-primary)",
              }}
            >
              <option value="json">JSON</option>
              <option value="zip">ZIP (Markdown)</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={onClose}
              className="m3-dialog-btn m3-dialog-btn-secondary"
            >
              {t.cancel}
            </button>
            <button
              onClick={confirm}
              className="m3-dialog-btn m3-dialog-btn-primary"
            >
              {t.confirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchExportDialog;
