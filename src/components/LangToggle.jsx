import React from "react";

const LangToggle = ({ locale, setLocale, t }) => {
  return (
    <button
      className="lang-toggle"
      onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
    >
      <span className="material-symbols-outlined">translate</span>
    </button>
  );
};

export default LangToggle;
