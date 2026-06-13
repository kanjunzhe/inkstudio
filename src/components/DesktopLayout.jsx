import React from "react";
import CategoryTreeItem from "./CategoryTreeItem";
import ThemeToggle from "./ThemeToggle";
import LangToggle from "./LangToggle";
import { embedVideoLinks } from "../utils";

const DesktopLayout = ({
  categories,
  articles,
  selectedCategoryId,
  setSelectedCategoryId,
  searchKeyword,
  setSearchKeyword,
  selectedArticle,
  setSelectedArticle,
  setIsEditorOpen,
  setImportData,
  handleDeleteArticle,
  setMovingArticle,
  setMoveTargetOpen,
  getCategoryPath,
  exportAsMarkdown,
  exportAsDocx,
  exportAsPdf,
  treeData,
  setCategoryDialog,
  deleteCategory,
  setMovingCategory,
  expandedCatIds,
  setExpandedCatIds,
  t,
  filteredArticles,
  handleImportFile,
  setExportDialogOpen,
  recentArticles,
  locale,
  setLocale,
  setArticleContextMenu,
  sidebarOpen,
  setSidebarOpen,
}) => {
  return (
    <div className="desktop-layout">
      <div
        className="top-bar"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          background: "var(--bg-secondary)",
          zIndex: 60,
          display: "flex",
          justifyContent: "flex-end",
          padding: "8px 16px",
        }}
      >
        <ThemeToggle />
        <LangToggle locale={locale} setLocale={setLocale} t={t} />
        <button
          className="home-btn"
          onClick={() => {
            setSelectedArticle(null);
            setSelectedCategoryId(null);
          }}
        >
          <span className="material-symbols-outlined">home</span>
        </button>
      </div>

      <div className="sidebar">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            padding: "0 8px",
          }}
        >
          <h3
            style={{
              fontWeight: 600,
              fontSize: "1.3rem",
              color: "var(--text-primary)",
            }}
          >
            {t.appName} - {t.categories}
          </h3>
          <button
            onClick={() =>
              setCategoryDialog({
                open: true,
                mode: "add",
                targetCategory: null,
                parentId: null,
                name: "",
                icon: "📁",
              })
            }
            style={{
              background: "var(--surface-hover)",
              border: "none",
              borderRadius: 40,
              width: 36,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--button-text)",
            }}
          >
            <span className="material-symbols-outlined">add</span>
          </button>
        </div>
        <div
          className={`category-item ${selectedCategoryId === null ? "selected-category" : ""}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            margin: "4px",
            cursor: "pointer",
            borderRadius: 28,
            color: "var(--text-primary)",
          }}
          onClick={() => setSelectedCategoryId(null)}
        >
          <span className="material-symbols-outlined">apps</span>
          <span style={{ fontWeight: selectedCategoryId === null ? 500 : 400 }}>
            {t.allArticles}
          </span>
        </div>
        <div style={{ flex: 1 }}>
          {treeData.map((node) => (
            <CategoryTreeItem
              key={node.id}
              node={node}
              level={0}
              selectedId={selectedCategoryId}
              onSelect={setSelectedCategoryId}
              onExpandToggle={(id) =>
                setExpandedCatIds((prev) => {
                  const ns = new Set(prev);
                  ns.has(id) ? ns.delete(id) : ns.add(id);
                  return ns;
                })
              }
              expandedSet={expandedCatIds}
              onAddSub={(pid) =>
                setCategoryDialog({
                  open: true,
                  mode: "add",
                  targetCategory: null,
                  parentId: pid,
                  name: "",
                  icon: "📁",
                })
              }
              onEdit={(cat) =>
                setCategoryDialog({
                  open: true,
                  mode: "edit",
                  targetCategory: cat,
                  parentId: null,
                  name: cat.name,
                  icon: cat.icon,
                })
              }
              onDelete={deleteCategory}
              onMove={(cat) => {
                setMovingCategory(cat);
                setMoveTargetOpen(true);
              }}
              t={t}
            />
          ))}
        </div>
      </div>

      <div className="article-list">
        <div style={{ marginBottom: 20, padding: "0 16px" }}>
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              backgroundColor: "var(--surface-hover)",
              borderRadius: 32,
              padding: "4px 12px",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ color: "var(--text-muted)" }}
            >
              search
            </span>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                padding: "10px 0",
                width: "100%",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button
              onClick={() => {
                setImportData(null);
                setSelectedArticle(null);
                setIsEditorOpen(true);
              }}
              style={{
                flex: 1,
                background: "var(--accent)",
                color: "var(--accent-text)",
                border: "none",
                borderRadius: 40,
                padding: "10px",
                fontWeight: "bold",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                minWidth: "120px",
              }}
            >
              <span className="material-symbols-outlined">edit_note</span>{" "}
              {t.newArticle}
            </button>
            <label
              className="file-upload-btn"
              style={{
                flex: 1,
                justifyContent: "center",
                cursor: "pointer",
                minWidth: "120px",
              }}
            >
              <span className="material-symbols-outlined">upload_file</span>{" "}
              {t.import}
              <input
                type="file"
                accept=".docx,.md,.txt"
                onChange={handleImportFile}
                style={{ display: "none" }}
              />
            </label>
          </div>
          <div style={{ marginTop: 12 }}>
            <label
              className="file-upload-btn"
              style={{
                width: "100%",
                justifyContent: "center",
                cursor: "pointer",
                background: "var(--accent-light)",
              }}
            >
              <span className="material-symbols-outlined">inbox</span>{" "}
              {t.batchImport}
              <input
                type="file"
                accept=".json,.zip"
                onChange={async (e) => {
                  /* handleBatchImport 已在 App 中处理 */
                }}
                style={{ display: "none" }}
              />
            </label>
          </div>
        </div>
        <div
          className="article-list-container"
          style={{ padding: "0 16px", overflowY: "auto", flex: 1 }}
        >
          {filteredArticles.map((art) => (
            <div
              key={art.id}
              className="article-card"
              style={{
                background:
                  selectedArticle && selectedArticle.id === art.id
                    ? "var(--accent-light)"
                    : "var(--surface)",
                borderRadius: 20,
                padding: "12px",
                marginBottom: 12,
                boxShadow: "var(--shadow)",
                color: "var(--text-primary)",
              }}
              onClick={() => setSelectedArticle(art)}
              onContextMenu={(e) => {
                e.preventDefault();
                setArticleContextMenu({
                  x: e.clientX,
                  y: e.clientY,
                  items: [
                    {
                      icon: "edit",
                      label: t.edit,
                      onClick: () => setIsEditorOpen(true),
                    },
                    {
                      icon: "drive_file_move",
                      label: t.move,
                      onClick: () => {
                        setMovingArticle(art);
                        setMoveTargetOpen(true);
                      },
                    },
                    {
                      icon: "delete",
                      label: t.delete,
                      onClick: () => handleDeleteArticle(art.id),
                    },
                  ],
                });
              }}
            >
              <div
                style={{ fontWeight: 600, fontSize: "1rem", marginBottom: 6 }}
              >
                {art.title}
              </div>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "var(--text-muted)",
                  marginBottom: 4,
                }}
              >
                {art.author || t.anonymous} · {art.source || t.unknownSource}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 4,
                }}
              >
                <span
                  style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}
                >
                  {getCategoryPath(art.categoryId)}
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: 18,
                      cursor: "pointer",
                      color: "var(--accent)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMovingArticle(art);
                      setMoveTargetOpen(true);
                    }}
                  >
                    drive_file_move
                  </span>
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: 18,
                      cursor: "pointer",
                      color: "var(--text-muted)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteArticle(art.id);
                    }}
                  >
                    delete
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="preview">
        {selectedArticle ? (
          <div className="animate-in" style={{ padding: "0 32px" }}>
            <div className="preview-header">
              <h1
                className="preview-title"
                style={{ color: "var(--text-primary)" }}
              >
                {selectedArticle.title}
              </h1>
              <div className="preview-actions">
                <button
                  onClick={() => exportAsMarkdown(selectedArticle)}
                  className="action-btn"
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                  >
                    description
                  </span>{" "}
                  MD
                </button>
                <button
                  onClick={() => exportAsDocx(selectedArticle)}
                  className="action-btn"
                >
                  <span className="material-symbols-outlined">article</span>{" "}
                  DOCX
                </button>
                <button
                  onClick={() => exportAsPdf(selectedArticle)}
                  className="action-btn"
                >
                  <span className="material-symbols-outlined">
                    picture_as_pdf
                  </span>{" "}
                  PDF
                </button>
                <button
                  onClick={() => setIsEditorOpen(true)}
                  className="action-btn"
                  style={{
                    background: "var(--accent)",
                    color: "var(--accent-text)",
                  }}
                >
                  {t.edit}
                </button>
                <button
                  onClick={() => handleDeleteArticle(selectedArticle.id)}
                  className="action-btn"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t.delete}
                </button>
              </div>
            </div>
            <div className="metadata">
              <div className="metadata-item">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 20 }}
                >
                  person
                </span>{" "}
                {selectedArticle.author || t.anonymous}
              </div>
              <div className="metadata-item">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 20 }}
                >
                  source
                </span>{" "}
                {selectedArticle.source || t.unknownSource}
              </div>
              <div className="metadata-item">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 20 }}
                >
                  folder
                </span>{" "}
                {getCategoryPath(selectedArticle.categoryId)}
              </div>
              <div className="metadata-item">
                <span className="material-symbols-outlined">update</span>
                {new Date(selectedArticle.updatedAt).toLocaleString()}
              </div>
            </div>
            <div
              className="ql-snow"
              style={{
                background: "var(--surface)",
                borderRadius: 24,
                padding: 20,
                border: "none",
                boxShadow: "var(--shadow)",
              }}
            >
              <div
                className="ql-editor preview-content"
                style={{ padding: 0 }}
                dangerouslySetInnerHTML={{
                  __html: embedVideoLinks(
                    selectedArticle.content || "<em>暂无内容</em>",
                  ),
                }}
              />
            </div>
          </div>
        ) : (
          <div className="empty-state" style={{ margin: "40px" }}>
            <span className="material-symbols-outlined empty-state-icon">
              menu_book
            </span>
            <div className="empty-state-title">{t.startWriting}</div>
            <div className="empty-state-desc">{t.emptyDesc}</div>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                marginBottom: "20px",
              }}
            >
              <button
                onClick={() => setIsEditorOpen(true)}
                style={{
                  background: "var(--accent)",
                  color: "var(--accent-text)",
                  border: "none",
                  borderRadius: 40,
                  padding: "10px 28px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontWeight: 500,
                }}
              >
                <span className="material-symbols-outlined">edit_note</span>{" "}
                {t.writeNew}
              </button>
              <button
                onClick={() => setExportDialogOpen(true)}
                className="export-btn equal-width-btn"
              >
                <span className="material-symbols-outlined">download</span>{" "}
                {t.exportAll}
              </button>
            </div>
            <div className="recent-list">
              <div
                style={{
                  fontWeight: 500,
                  marginBottom: 12,
                  fontSize: "0.9rem",
                  color: "var(--accent)",
                }}
              >
                {t.recentEdited}
              </div>
              {recentArticles.map((art) => (
                <div
                  key={art.id}
                  className="recent-item"
                  onClick={() => setSelectedArticle(art)}
                  style={{ color: "var(--text-primary)" }}
                >
                  <div style={{ fontWeight: 500 }}>{art.title}</div>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: "var(--text-muted)",
                      marginTop: 4,
                    }}
                  >
                    {art.author || t.anonymous} ·{" "}
                    {getCategoryPath(art.categoryId)} ·{" "}
                    {new Date(art.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DesktopLayout;
