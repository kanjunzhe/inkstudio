import React from "react";

const LoadingScreen = () => {
  return (
    <div className="loading-screen">
      <div className="loading-animation">
        <div className="book-loader">
          <div className="book-page"></div>
          <div className="book-page"></div>
          <div className="book-page"></div>
        </div>
      </div>
      <div className="loading-text">墨斋 · 墨香盈袖，文思如泉</div>
      <div className="loading-subtext">正在为您打开知识的大门...</div>
    </div>
  );
};

export default LoadingScreen;
