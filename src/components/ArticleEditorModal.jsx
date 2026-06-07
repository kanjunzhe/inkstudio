import React, { useState, useEffect, useRef } from "react";

const ArticleEditorModal = ({
  article,
  open,
  onClose,
  onSave,
  categoriesList,
  importData,
  t,
}) => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [source, setSource] = useState("");
  const [catId, setCatId] = useState("");
  const quill = useRef(null);
  const container = useRef(null);

  useEffect(() => {
    if (open && container.current) {
      if (quill.current) quill.current = null;
      container.current.innerHTML = "";
      quill.current = new Quill(container.current, {
        theme: "snow",
        placeholder: t.content,
      });
      if (article) {
        setTitle(article.title || "");
        setAuthor(article.author || "");
        setSource(article.source || "");
        setCatId(article.categoryId || categoriesList[0]?.id);
        quill.current.root.innerHTML = article.content || "";
      } else if (importData) {
        setTitle(importData.title);
        setAuthor(importData.author || "");
        setSource(importData.source || "");
        setCatId(categoriesList[0]?.id);
        quill.current.root.innerHTML = importData.content;
      } else {
        setTitle("");
        setAuthor("");
        setSource("");
        setCatId(categoriesList[0]?.id);
        quill.current.root.innerHTML = "";
      }
    }
  }, [open, article, importData, categoriesList, t]);

  const save = () => {
    if (!title.trim()) return alert("请填写标题");
    if (!catId) return alert("请选择分类");
    onSave({
      id: article?.id,
      title: title.trim(),
      author: author.trim(),
      source: source.trim(),
      categoryId: catId,
      content: quill.current?.root.innerHTML,
    });
  };

  if (!open) return null;

  const buildFlatCats = (cats, lvl = 0, pid = null) => {
    let res = [];
    const children = cats
      .filter((c) => c.parentId === pid)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    children.forEach((c) => {
      res.push({
        id: c.id,
        name: (c.icon ? c.icon + " " : "") + "—".repeat(lvl) + " " + c.name,
      });
      res.push(...buildFlatCats(cats, lvl + 1, c.id));
    });
    return res;
  };
  const flatCats = buildFlatCats(categoriesList);

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1300,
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
          maxWidth: 900,
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "var(--shadow-lg)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: "24px 24px 0 24px" }}>
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: 500,
              marginBottom: 20,
              color: "var(--text-primary)",
            }}
          >
            {article ? t.edit : t.newArticle}
          </h2>
        </div>
        <div style={{ padding: "0 24px", overflowY: "auto", flex: 1 }}>
          <input
            type="text"
            placeholder={t.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 16px",
              fontSize: "1rem",
              border: "1px solid var(--border-color)",
              borderRadius: "40px",
              marginBottom: 20,
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
            }}
          />
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <input
              type="text"
              placeholder={t.author}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: "40px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-secondary)",
                color: "var(--text-primary)",
              }}
            />
            <input
              type="text"
              placeholder={t.source}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: "40px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-secondary)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <select
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "40px",
              border: "1px solid var(--border-color)",
              marginBottom: 20,
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
            }}
          >
            {flatCats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div
            ref={container}
            style={{ minHeight: 300, borderRadius: "20px", marginBottom: 24 }}
          ></div>
        </div>
        <div
          style={{
            padding: "16px 24px 24px",
            display: "flex",
            justifyContent: "flex-end",
            gap: 12,
            borderTop: "1px solid var(--border-color)",
          }}
        >
          <button
            onClick={onClose}
            className="m3-dialog-btn m3-dialog-btn-secondary"
          >
            {t.cancel}
          </button>
          <button
            onClick={save}
            className="m3-dialog-btn m3-dialog-btn-primary"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleEditorModal;
