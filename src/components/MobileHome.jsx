import React from "react";

const MobileHome = ({ t, recent, getPath, onNew, onSelectArt, onExport }) => {
  return (
    <div className="home-animate">
      <div style={{ marginBottom: "32px", textAlign: "center" }}>
        <span
          className="material-symbols-outlined"
          style={{ fontSize: "72px", color: "var(--accent)" }}
        >
          menu_book
        </span>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: 500,
            marginTop: "16px",
            color: "var(--text-primary)",
          }}
        >
          {t.homeGreeting}
        </h1>
        <p style={{ marginTop: "8px", color: "var(--text-secondary)" }}>
          {t.homeDesc}
        </p>
      </div>
      <div
        style={{
          display: "flex",
          gap: "12px",
          justifyContent: "center",
          marginBottom: "32px",
        }}
      >
        <button
          onClick={onNew}
          style={{
            background: "var(--accent)",
            color: "var(--accent-text)",
            border: "none",
            borderRadius: "40px",
            padding: "10px 24px",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontWeight: 500,
          }}
        >
          <span className="material-symbols-outlined">edit_note</span>{" "}
          {t.newArticle}
        </button>
        <button onClick={onExport} className="export-btn equal-width-btn">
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
        {recent.map((art) => (
          <div
            key={art.id}
            className="recent-item"
            onClick={() => onSelectArt(art)}
          >
            <div style={{ fontWeight: 500 }}>{art.title}</div>
            <div
              style={{
                fontSize: "0.7rem",
                color: "var(--text-muted)",
                marginTop: 4,
              }}
            >
              {art.author || t.anonymous} · {getPath(art.categoryId)} ·{" "}
              {new Date(art.updatedAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MobileHome;
