import { appDataDir, join } from "@tauri-apps/api/path";
import Database from "@tauri-apps/plugin-sql";

let db = null;

export async function initDatabase() {
  if (db) return db;

  try {
    // 获取应用数据目录（可写）
    const appDir = await appDataDir();
    const dbPath = await join(appDir, "manuscripts.db");
    console.log("数据库路径:", dbPath);

    // 加载数据库（如果文件不存在会自动创建）
    db = await Database.load(`sqlite:${dbPath}`);

    // 创建分类表
    await db.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT,
        parent_id TEXT,
        order_num INTEGER
      )
    `);
    console.log("categories 表已就绪");

    // 创建文章表
    await db.execute(`
      CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        author TEXT,
        source TEXT,
        content TEXT,
        category_id TEXT,
        created_at TEXT,
        updated_at TEXT
      )
    `);
    console.log("articles 表已就绪");

    return db;
  } catch (error) {
    console.error("数据库初始化失败:", error);
    throw error;
  }
}

// 获取所有分类（已映射字段）
export async function getAllCategories() {
  const db = await initDatabase();
  const rows = await db.select("SELECT * FROM categories ORDER BY order_num");
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    icon: row.icon,
    parentId: row.parent_id,
    order: row.order_num,
  }));
}

// 保存分类
export async function saveCategory(category) {
  const db = await initDatabase();
  await db.execute(
    `INSERT OR REPLACE INTO categories (id, name, icon, parent_id, order_num)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      category.id,
      category.name,
      category.icon,
      category.parentId,
      category.order,
    ],
  );
}

// 删除分类
export async function deleteCategory(id) {
  const db = await initDatabase();
  await db.execute("DELETE FROM categories WHERE id = $1", [id]);
}

// 获取所有文章（已映射字段）
export async function getAllArticles() {
  const db = await initDatabase();
  const rows = await db.select(
    "SELECT * FROM articles ORDER BY updated_at DESC",
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    source: row.source,
    content: row.content,
    categoryId: row.category_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

// 保存文章
export async function saveArticle(article) {
  const db = await initDatabase();
  await db.execute(
    `INSERT OR REPLACE INTO articles 
     (id, title, author, source, content, category_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      article.id,
      article.title,
      article.author,
      article.source,
      article.content,
      article.categoryId,
      article.createdAt,
      article.updatedAt,
    ],
  );
}

// 删除文章
export async function deleteArticle(id) {
  const db = await initDatabase();
  await db.execute("DELETE FROM articles WHERE id = $1", [id]);
}

// 初始化示例数据
export async function initSampleData() {
  const db = await initDatabase();
  const count = await db.select("SELECT COUNT(*) as cnt FROM categories");
  if (count[0].cnt === 0) {
    console.log("插入示例分类...");
    const sampleCats = [
      { id: "cat1", name: "学术论文", icon: "📄", parentId: null, order: 1 },
      { id: "cat2", name: "文学创作", icon: "✍️", parentId: null, order: 2 },
      { id: "cat3", name: "日常随笔", icon: "📝", parentId: null, order: 3 },
      {
        id: "cat1_1",
        name: "计算机科学",
        icon: "💻",
        parentId: "cat1",
        order: 1,
      },
      {
        id: "cat1_2",
        name: "社会科学",
        icon: "📚",
        parentId: "cat1",
        order: 2,
      },
      { id: "cat2_1", name: "小说", icon: "📖", parentId: "cat2", order: 1 },
      {
        id: "cat2_2",
        name: "诗歌散文",
        icon: "✒️",
        parentId: "cat2",
        order: 2,
      },
      {
        id: "cat1_1_1",
        name: "人工智能",
        icon: "💡",
        parentId: "cat1_1",
        order: 1,
      },
      {
        id: "cat3_note",
        name: "旅行笔记",
        icon: "🗂️",
        parentId: "cat3",
        order: 1,
      },
    ];
    for (const cat of sampleCats) {
      await saveCategory(cat);
    }

    console.log("插入示例文章...");
    const now = new Date().toISOString();
    const sampleArts = [
      {
        id: "art1",
        title: "Transformer 架构在 NLP 中的应用",
        author: "张伟",
        source: "计算机学报",
        content: "<p><strong>摘要</strong>：本文探讨自注意力机制...</p>",
        categoryId: "cat1_1_1",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "art2",
        title: "乡村治理数字化转型路径",
        author: "李华",
        source: "社会科学研究",
        content: "<p>基于多案例比较...</p>",
        categoryId: "cat1_2",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "art3",
        title: "星河·序章",
        author: "王明",
        source: "科幻世界",
        content: "<p>公元2157年...</p>",
        categoryId: "cat2_1",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "art4",
        title: "秋日登高偶得",
        author: "赵雅",
        source: "散文月刊",
        content: "<p>山明水净夜来霜...</p>",
        categoryId: "cat2_2",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "art5",
        title: "大理骑行日记",
        author: "陈远",
        source: "旅行者",
        content: "<p>洱海的风...</p>",
        categoryId: "cat3_note",
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const art of sampleArts) {
      await saveArticle(art);
    }
    console.log("示例数据插入完成");
  }
}
