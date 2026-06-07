import React, { useState, useEffect, useMemo } from "react";
import {
  initDatabase,
  getAllCategories,
  getAllArticles,
  saveCategory,
  deleteCategory,
  saveArticle,
  deleteArticle,
  initSampleData,
} from "./db";
import { locales } from "./i18n";
import LoadingScreen from "./components/LoadingScreen";
import DesktopLayout from "./components/DesktopLayout";
import ArticleEditorModal from "./components/ArticleEditorModal";
import CategoryDialog from "./components/CategoryDialog";
import MoveTargetDialog from "./components/MoveTargetDialog";
import BatchExportDialog from "./components/BatchExportDialog";
import MobileHome from "./components/MobileHome";
import MobileTreeItem from "./components/MobileTreeItem";
import ThemeToggle from "./components/ThemeToggle";
import LangToggle from "./components/LangToggle";
import { generateId, embedVideoLinks } from "./utils";

function App() {
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [expandedCatIds, setExpandedCatIds] = useState(new Set());
  const [categoryDialog, setCategoryDialog] = useState({
    open: false,
    mode: "add",
    targetCategory: null,
    parentId: null,
    name: "",
    icon: "📁",
  });
  const [importData, setImportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [movingArticle, setMovingArticle] = useState(null);
  const [movingCategory, setMovingCategory] = useState(null);
  const [moveTargetOpen, setMoveTargetOpen] = useState(false);
  const [articleContextMenu, setArticleContextMenu] = useState(null);
  const [locale, setLocale] = useState(localStorage.getItem("locale") || "zh");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState("home");
  const [mobileExpandedSet, setMobileExpandedSet] = useState(new Set());
  const t = locales[locale];

  // 初始化数据库
  useEffect(() => {
    const init = async () => {
      try {
        await initDatabase();
        await initSampleData();
        const cats = await getAllCategories();
        const arts = await getAllArticles();
        setCategories(cats);
        setArticles(arts);
      } catch (err) {
        console.error("初始化失败:", err);
        alert("数据库初始化失败: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    localStorage.setItem("locale", locale);
    document.body.classList.toggle("en", locale === "en");
  }, [locale]);

  // 计算派生数据（所有 useMemo 放在条件返回之前）
  const artsMap = useMemo(() => {
    const map = {};
    articles.forEach((a) => {
      if (!map[a.categoryId]) map[a.categoryId] = [];
      map[a.categoryId].push(a);
    });
    return map;
  }, [articles]);

  const treeData = useMemo(() => {
    const map = new Map();
    const roots = [];
    categories.forEach((c) => map.set(c.id, { ...c, children: [] }));
    categories.forEach((c) => {
      const node = map.get(c.id);
      if (c.parentId && map.has(c.parentId)) {
        map.get(c.parentId).children.push(node);
      } else {
        roots.push(node);
      }
    });
    roots.forEach((r) =>
      r.children.sort((a, b) => (a.order || 0) - (b.order || 0)),
    );
    return roots;
  }, [categories]);

  const getAllSubIds = (catId) => {
    const result = [catId];
    const stack = [catId];
    while (stack.length) {
      const cur = stack.pop();
      const children = categories.filter((c) => c.parentId === cur);
      children.forEach((ch) => {
        result.push(ch.id);
        stack.push(ch.id);
      });
    }
    return result;
  };

  const filteredArticles = useMemo(() => {
    const targetIds =
      selectedCategoryId === null
        ? categories.map((c) => c.id)
        : getAllSubIds(selectedCategoryId);
    let filtered = articles.filter((art) => targetIds.includes(art.categoryId));
    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase();
      filtered = filtered.filter(
        (art) =>
          art.title.toLowerCase().includes(kw) ||
          (art.content && art.content.toLowerCase().includes(kw)),
      );
    }
    return filtered.sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    );
  }, [articles, selectedCategoryId, categories, searchKeyword]);

  const recentArticles = useMemo(() => {
    return [...articles]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 3);
  }, [articles]);

  const getCategoryPath = (catId) => {
    const find = (id, arr) => {
      const cat = arr.find((c) => c.id === id);
      if (!cat) return [];
      if (!cat.parentId) return [cat.name];
      return [...find(cat.parentId, arr), cat.name];
    };
    return find(catId, categories).join(" / ");
  };

  // 业务逻辑处理函数（增删改查）
  const handleSaveArticle = async (data) => {
    try {
      if (data.id) {
        const updated = { ...data, updatedAt: new Date().toISOString() };
        await saveArticle(updated);
        setArticles(await getAllArticles());
        if (selectedArticle && selectedArticle.id === data.id)
          setSelectedArticle(updated);
      } else {
        const newArt = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await saveArticle(newArt);
        setArticles(await getAllArticles());
        setSelectedArticle(newArt);
      }
      setIsEditorOpen(false);
      setImportData(null);
    } catch (e) {
      alert("保存失败");
    }
  };

  const handleDeleteArticle = async (id) => {
    if (window.confirm(t.confirmDelete)) {
      await deleteArticle(id);
      setArticles(await getAllArticles());
      if (selectedArticle && selectedArticle.id === id)
        setSelectedArticle(null);
    }
  };

  const handleMoveArticle = async (targetId) => {
    if (!movingArticle) return;
    const updated = {
      ...movingArticle,
      categoryId: targetId,
      updatedAt: new Date().toISOString(),
    };
    await saveArticle(updated);
    setArticles(await getAllArticles());
    if (selectedArticle && selectedArticle.id === movingArticle.id)
      setSelectedArticle(updated);
    setMovingArticle(null);
    setMoveTargetOpen(false);
    alert(t.moveSuccess);
  };

  const handleMoveCategory = async (targetId) => {
    if (!movingCategory) return;
    const isDescendant = (anc, des) => {
      if (anc === des) return true;
      const children = categories.filter((c) => c.parentId === anc);
      return children.some((c) => isDescendant(c.id, des));
    };
    if (
      targetId === movingCategory.id ||
      isDescendant(movingCategory.id, targetId)
    ) {
      alert(t.invalidMove);
      setMovingCategory(null);
      setMoveTargetOpen(false);
      return;
    }
    const updated = { ...movingCategory, parentId: targetId || null };
    await saveCategory(updated);
    setCategories(await getAllCategories());
    setMovingCategory(null);
    setMoveTargetOpen(false);
    alert(t.moveSuccess);
  };

  const addOrUpdateCategory = async (mode, target, parentId, name, icon) => {
    if (!name.trim()) return;
    try {
      if (mode === "add") {
        const newId = generateId();
        const maxOrder =
          categories
            .filter((c) => c.parentId === parentId)
            .reduce((m, c) => Math.max(m, c.order || 0), 0) + 1;
        await saveCategory({
          id: newId,
          name,
          icon: icon || "📁",
          parentId: parentId || null,
          order: maxOrder,
        });
        if (parentId) setExpandedCatIds((prev) => new Set(prev).add(parentId));
      } else if (mode === "edit" && target) {
        await saveCategory({ ...target, name, icon: icon || target.icon });
      }
      setCategories(await getAllCategories());
      setCategoryDialog({
        open: false,
        mode: "add",
        targetCategory: null,
        parentId: null,
        name: "",
        icon: "📁",
      });
    } catch (e) {
      alert("操作失败");
    }
  };

  const deleteCategoryHandler = async (catId) => {
    const children = categories.filter((c) => c.parentId === catId);
    const arts = articles.filter((a) => a.categoryId === catId);
    if (children.length || arts.length) {
      alert(
        `${t.cannotDelete} ${children.length} ${t.subCategories} ${arts.length} ${t.articles}`,
      );
      return;
    }
    if (
      window.confirm(
        `${t.confirmDeleteCat} "${categories.find((c) => c.id === catId)?.name}"？`,
      )
    ) {
      await deleteCategory(catId);
      setCategories(await getAllCategories());
      if (selectedCategoryId === catId) setSelectedCategoryId(null);
    }
  };

  // 导出功能
  const exportAsMarkdown = (art) => {
    const Turndown = window.TurndownService;
    const md = new Turndown().turndown(art.content || "");
    const content = `# ${art.title}\n\n> 作者：${art.author || t.anonymous}  |  出处：${art.source || t.unknownSource}\n> 分类：${getCategoryPath(art.categoryId)}\n> 更新：${new Date(art.updatedAt).toLocaleString()}\n\n${md}`;
    const blob = new Blob([content], { type: "text/markdown" });
    saveAs(blob, `${art.title.replace(/[/\\:*?"<>|]/g, "")}.md`);
  };

  const exportAsDocx = async (art) => {
    const style =
      '<style>body{font-family:"Times New Roman","SimSun",serif;margin:2rem;}</style>';
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">${style}</head><body><h1>${art.title}</h1><div>作者：${art.author || t.anonymous} | 出处：${art.source || t.unknownSource} | 分类：${getCategoryPath(art.categoryId)} | 更新于 ${new Date(art.updatedAt).toLocaleString()}</div><hr/>${art.content || ""}</body></html>`;
    const blob = await window.htmlDocx.asBlob(html);
    saveAs(blob, `${art.title.replace(/[/\\:*?"<>|]/g, "")}.docx`);
  };

  const exportAsPdf = (art) => {
    const win = window.open("", "_blank");
    win.document.write(
      `<html><head><title>${art.title}</title><style>body{font-family:'Times New Roman','SimSun',serif;padding:2rem;}</style></head><body><h1>${art.title}</h1><div>作者：${art.author || t.anonymous} | 出处：${art.source || t.unknownSource} | ${getCategoryPath(art.categoryId)} · ${new Date(art.updatedAt).toLocaleString()}</div><hr/>${art.content || ""}</body></html>`,
    );
    win.document.close();
    win.print();
  };

  const handleBatchExport = async (selectedArts, format) => {
    if (format === "json") {
      const data = {
        categories,
        articles: selectedArts,
        exportDate: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      saveAs(
        blob,
        `inkstudio_export_${new Date().toISOString().slice(0, 19)}.json`,
      );
    } else if (format === "zip") {
      const JSZip = window.JSZip;
      const zip = new JSZip();
      const turndown = new TurndownService();
      selectedArts.forEach((art) => {
        const cat = categories.find((c) => c.id === art.categoryId);
        const md = `# ${art.title}\n\n> 作者：${art.author || t.anonymous}  |  出处：${art.source || t.unknownSource}\n> 分类：${cat ? cat.name : ""}\n> 更新：${new Date(art.updatedAt).toLocaleString()}\n\n${turndown.turndown(art.content || "")}`;
        zip.file(`${art.title.replace(/[/\\:*?"<>|]/g, "")}.md`, md);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(
        blob,
        `inkstudio_export_${new Date().toISOString().slice(0, 19)}.zip`,
      );
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    const title = file.name.replace(/\.[^/.]+$/, "");
    if (ext === "md" || ext === "txt") {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target.result;
        const content = "<p>" + text.replace(/\n/g, "<br>") + "</p>";
        const author = text.match(/作者[：:]\s*(.+)/)?.[1] || "";
        const source = text.match(/出处[：:]\s*(.+)/)?.[1] || "";
        setImportData({ title, content, author, source });
        setSelectedArticle(null);
        setIsEditorOpen(true);
      };
      reader.readAsText(file);
    } else if (ext === "docx") {
      const reader = new FileReader();
      reader.onload = (ev) => {
        mammoth
          .convertToHtml({ arrayBuffer: ev.target.result })
          .then((result) => {
            setImportData({
              title,
              content: result.value,
              author: "",
              source: "",
            });
            setSelectedArticle(null);
            setIsEditorOpen(true);
          })
          .catch(() => alert("解析失败"));
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert("仅支持 .docx, .md, .txt");
    }
    e.target.value = "";
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const mobileContent = (
    <div className="mobile-layout">
      <div className="top-bar">
        <ThemeToggle />
        <LangToggle locale={locale} setLocale={setLocale} t={t} />
        <button
          className="home-btn"
          onClick={() => {
            setSelectedArticle(null);
            setMobileTab("home");
            setSelectedCategoryId(null);
          }}
        >
          <span className="material-symbols-outlined">home</span>
        </button>
      </div>
      <div className="mobile-main">
        {mobileTab === "home" && (
          <MobileHome
            t={t}
            recent={recentArticles}
            getPath={getCategoryPath}
            onNew={() => {
              setImportData(null);
              setSelectedArticle(null);
              setIsEditorOpen(true);
            }}
            onSelectArt={(art) => {
              setSelectedArticle(art);
              setMobileTab("preview");
            }}
            onExport={() => setExportDialogOpen(true)}
          />
        )}
        {mobileTab === "list" && (
          <div className="mobile-article-list" style={{ padding: "16px" }}>
            <div className="search-bar">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            {filteredArticles.map((art) => (
              <div
                key={art.id}
                className="article-card"
                onClick={() => {
                  setSelectedArticle(art);
                  setMobileTab("preview");
                }}
              >
                <div className="article-title">{art.title}</div>
                <div className="article-meta">
                  {art.author || t.anonymous} · {art.source || t.unknownSource}
                </div>
                <div className="article-path">
                  {getCategoryPath(art.categoryId)}
                </div>
              </div>
            ))}
          </div>
        )}
        {mobileTab === "preview" && selectedArticle && (
          <div className="mobile-preview">
            <button
              className="back-button"
              onClick={() => setMobileTab("list")}
            >
              ← {t.back}
            </button>
            <h1>{selectedArticle.title}</h1>
            <div className="metadata">
              <span>✍️ {selectedArticle.author || t.anonymous}</span>
              <span>📌 {selectedArticle.source || t.unknownSource}</span>
              <span>📁 {getCategoryPath(selectedArticle.categoryId)}</span>
              <span>
                🕒 {new Date(selectedArticle.updatedAt).toLocaleString()}
              </span>
            </div>
            <div
              className="ql-editor preview-content"
              dangerouslySetInnerHTML={{
                __html: embedVideoLinks(selectedArticle.content || ""),
              }}
            />
          </div>
        )}
      </div>
      <div className="mobile-nav">
        <button
          className={`nav-btn ${mobileTab === "home" ? "active" : ""}`}
          onClick={() => setMobileTab("home")}
        >
          🏠<span>{t.navHome}</span>
        </button>
        <button
          className={`nav-btn ${mobileTab === "list" ? "active" : ""}`}
          onClick={() => setMobileTab("list")}
        >
          📂<span>{t.navCategories}</span>
        </button>
        <button
          className={`nav-btn ${mobileTab === "preview" ? "active" : ""}`}
          onClick={() => selectedArticle && setMobileTab("preview")}
        >
          📄<span>{t.navArticle}</span>
        </button>
      </div>
      <button className="menu-fab" onClick={() => setSidebarOpen(true)}>
        ☰
      </button>
      <div
        className={`mobile-sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      ></div>
      <div className={`mobile-sidebar ${sidebarOpen ? "open" : ""}`}>
        <h3>{t.categories}</h3>
        {treeData.map((node) => (
          <MobileTreeItem
            key={node.id}
            node={node}
            level={0}
            onSelect={(catId) => {
              setSelectedCategoryId(catId);
              setMobileTab("list");
              setSidebarOpen(false);
            }}
            expandedSet={mobileExpandedSet}
            onToggle={(id) =>
              setMobileExpandedSet((prev) => {
                const ns = new Set(prev);
                ns.has(id) ? ns.delete(id) : ns.add(id);
                return ns;
              })
            }
            artsMap={artsMap}
            onArticleSelect={(art) => {
              setSelectedArticle(art);
              setMobileTab("preview");
              setSidebarOpen(false);
            }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <DesktopLayout
        categories={categories}
        articles={articles}
        selectedCategoryId={selectedCategoryId}
        setSelectedCategoryId={setSelectedCategoryId}
        searchKeyword={searchKeyword}
        setSearchKeyword={setSearchKeyword}
        selectedArticle={selectedArticle}
        setSelectedArticle={setSelectedArticle}
        setIsEditorOpen={setIsEditorOpen}
        setImportData={setImportData}
        handleDeleteArticle={handleDeleteArticle}
        setMovingArticle={setMovingArticle}
        setMoveTargetOpen={setMoveTargetOpen}
        getCategoryPath={getCategoryPath}
        exportAsMarkdown={exportAsMarkdown}
        exportAsDocx={exportAsDocx}
        exportAsPdf={exportAsPdf}
        treeData={treeData}
        setCategoryDialog={setCategoryDialog}
        deleteCategory={deleteCategoryHandler}
        setMovingCategory={setMovingCategory}
        expandedCatIds={expandedCatIds}
        setExpandedCatIds={setExpandedCatIds}
        t={t}
        filteredArticles={filteredArticles}
        handleImportFile={handleImportFile}
        setExportDialogOpen={setExportDialogOpen}
        recentArticles={recentArticles}
        locale={locale}
        setLocale={setLocale}
        setArticleContextMenu={setArticleContextMenu}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      {mobileContent}
      <ArticleEditorModal
        article={selectedArticle}
        open={isEditorOpen}
        onClose={() => {
          setIsEditorOpen(false);
          setImportData(null);
          if (!selectedArticle) setSelectedArticle(null);
        }}
        onSave={handleSaveArticle}
        categoriesList={categories}
        importData={importData}
        t={t}
      />
      <CategoryDialog
        open={categoryDialog.open}
        mode={categoryDialog.mode}
        targetCategory={categoryDialog.targetCategory}
        parentId={categoryDialog.parentId}
        initialName={categoryDialog.name}
        initialIcon={categoryDialog.icon}
        onConfirm={(name, icon) =>
          addOrUpdateCategory(
            categoryDialog.mode,
            categoryDialog.targetCategory,
            categoryDialog.parentId,
            name,
            icon,
          )
        }
        onClose={() =>
          setCategoryDialog({
            open: false,
            mode: "add",
            targetCategory: null,
            parentId: null,
            name: "",
            icon: "📁",
          })
        }
        t={t}
      />
      <MoveTargetDialog
        open={moveTargetOpen}
        onClose={() => {
          setMoveTargetOpen(false);
          setMovingArticle(null);
          setMovingCategory(null);
        }}
        onConfirm={
          movingArticle
            ? handleMoveArticle
            : movingCategory
              ? handleMoveCategory
              : null
        }
        excludeId={movingCategory?.id}
        title={t.moveTo}
        treeData={treeData}
        t={t}
      />
      <BatchExportDialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        categories={categories}
        articles={articles}
        treeData={treeData}
        t={t}
        onExport={handleBatchExport}
      />
      {articleContextMenu && (
        <ContextMenu
          x={articleContextMenu.x}
          y={articleContextMenu.y}
          items={articleContextMenu.items}
          onClose={() => setArticleContextMenu(null)}
        />
      )}
    </>
  );
}

export default App;
